import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    Pressable,
    Modal,
    ActivityIndicator,
    RefreshControl,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    MessageSquare,
    Building2,
    Search,
    Plus,
    Send,
    RotateCcw,
    X,
    Lock,
    AlertCircle,
    Phone,
    User
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth, isITManager } from '../../context/AuthContext';
import { apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './communication.styles';

function formatDateTime(raw) {
    if (!raw) return '—';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return String(raw);
    return d.toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getStatusTextStyle(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'sent') return styles.statusTextSuccess;
    if (s === 'failed') return styles.statusTextDanger;
    if (s === 'voided') return styles.statusTextNeutral;
    return styles.statusTextWarning;
}

const URDU_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

function isUrduText(text) {
    if (!text) return false;
    const matches = String(text).match(
        /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g
    );
    return Boolean(matches && matches.length >= 2);
}

function normalizePhoneKey(phone) {
    return String(phone || '').replace(/\D/g, '').slice(-10);
}

export function SmsLogsScreen() {
    const router = useRouter();
    const { user, selectedInstituteId, hasPermission } = useAuth();
    const isMasterAdmin = useMemo(() => isITManager(user), [user]);

    const [institutes, setInstitutes] = useState([]);
    const [campusId, setCampusId] = useState(
        selectedInstituteId && selectedInstituteId !== 'all'
            ? selectedInstituteId
            : isMasterAdmin
            ? 'all'
            : user?.instituteId || 'inst-default'
    );
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const [stats, setStats] = useState({ total: 0, sent: 0, pending: 0, failed: 0 });
    const [logs, setLogs] = useState([]);
    const [englishNameMap, setEnglishNameMap] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const [selectedLog, setSelectedLog] = useState(null);
    const [isRetrying, setIsRetrying] = useState(false);

    // Send SMS Modal
    const [sendOpen, setSendOpen] = useState(false);
    const [phoneInput, setPhoneInput] = useState('');
    const [nameInput, setNameInput] = useState('');
    const [messageInput, setMessageInput] = useState('');
    const [sendError, setSendError] = useState(null);
    const [isSending, setIsSending] = useState(false);

    useEffect(() => {
        let mounted = true;
        apiClient
            .get('/api/institutes')
            .then((res) => {
                if (!mounted || !res?.success || !Array.isArray(res.institutes)) return;
                let list = res.institutes;
                if (!isMasterAdmin) {
                    const allowed =
                        Array.isArray(user?.instituteIds) && user.instituteIds.length > 0
                            ? user.instituteIds
                            : user?.instituteId
                            ? [user.instituteId]
                            : [];
                    if (allowed.length > 0) {
                        list = list.filter((i) => allowed.includes(i.id));
                    }
                }
                setInstitutes(list);
                if (!isMasterAdmin && list.length > 0 && !list.some((i) => i.id === campusId)) {
                    setCampusId(list[0].id);
                }
            })
            .catch(() => {});
        return () => {
            mounted = false;
        };
    }, [isMasterAdmin, user]);

    useEffect(() => {
        if (!hasPermission('sms-logs')) return;
        let mounted = true;

        Promise.all([
            apiClient.get('/api/users').catch(() => null),
            apiClient
                .get(
                    campusId && campusId !== 'all'
                        ? `/api/students?instituteId=${encodeURIComponent(campusId)}`
                        : '/api/students'
                )
                .catch(() => null)
        ]).then(([usersRes, studentsRes]) => {
            if (!mounted) return;
            const map = {};
            if (usersRes?.success && Array.isArray(usersRes.users)) {
                usersRes.users.forEach((u) => {
                    const en = u.name;
                    if (!en) return;
                    if (u.id) map[`id:${u.id}`] = en;
                    if (u.userId) map[`id:${u.userId}`] = en;
                    const ph = normalizePhoneKey(u.phone);
                    if (ph) map[`ph:${ph}`] = en;
                });
            }
            if (studentsRes?.success && Array.isArray(studentsRes.students)) {
                studentsRes.students.forEach((s) => {
                    const en = s.studentName || s.student_name;
                    if (!en) return;
                    if (s.id) map[`id:${s.id}`] = en;
                    if (s.regNo) map[`id:${s.regNo}`] = en;
                    if (s.reg_no) map[`id:${s.reg_no}`] = en;
                    const ph = normalizePhoneKey(s.parentPhone || s.parent_phone);
                    if (ph) map[`ph:${ph}`] = en;
                });
            }
            setEnglishNameMap(map);
        });

        return () => {
            mounted = false;
        };
    }, [campusId, hasPermission]);

    const getRecipientDisplayName = useCallback(
        (item) => {
            if (!item) return '';
            if (item.recipientNameEn && !URDU_REGEX.test(item.recipientNameEn)) {
                return item.recipientNameEn;
            }
            if (item.recipientName && !URDU_REGEX.test(item.recipientName)) {
                return item.recipientName;
            }
            const byId = item.userId ? englishNameMap[`id:${item.userId}`] : null;
            if (byId) return byId;
            const ph = normalizePhoneKey(item.recipientPhone);
            const byPhone = ph ? englishNameMap[`ph:${ph}`] : null;
            if (byPhone) return byPhone;
            return item.recipientNameEn || item.recipientName || item.recipientPhone;
        },
        [englishNameMap]
    );

    const fetchAll = useCallback(
        async (refresh = false) => {
            if (!hasPermission('sms-logs')) return;
            if (refresh) setIsRefreshing(true);
            else setIsLoading(true);

            try {
                const statsUrl = `/api/sms/stats?instituteId=${encodeURIComponent(campusId)}`;
                const logParams = new URLSearchParams({
                    instituteId: campusId,
                    limit: '50',
                    offset: '0'
                });
                if (statusFilter !== 'all') logParams.set('status', statusFilter);
                if (searchQuery.trim()) logParams.set('search', searchQuery.trim());

                const [statsRes, logsRes] = await Promise.all([
                    apiClient.get(statsUrl).catch(() => null),
                    apiClient.get(`/api/sms/logs?${logParams.toString()}`).catch(() => null)
                ]);

                if (statsRes?.success && statsRes.stats) {
                    setStats(statsRes.stats);
                }
                if (logsRes?.success && Array.isArray(logsRes.logs)) {
                    setLogs(logsRes.logs);
                } else {
                    setLogs([]);
                }
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [campusId, statusFilter, searchQuery, hasPermission]
    );

    useEffect(() => {
        fetchAll(false);
    }, [fetchAll]);

    const handleRetry = async (log) => {
        setIsRetrying(true);
        try {
            const res = await apiClient.post(`/api/sms/retry/${log.id}`, {});
            if (res?.success) {
                setSelectedLog(null);
                fetchAll(false);
                Alert.alert('Queued', res.message || 'SMS re-queued for dispatch.');
            } else {
                Alert.alert('Notice', res?.error || 'Could not retry SMS.');
            }
        } catch (err) {
            Alert.alert('Error', err?.message || 'Retry request failed.');
        } finally {
            setIsRetrying(false);
        }
    };

    const handleSendSms = async () => {
        if (!phoneInput.trim()) {
            setSendError('Recipient phone number is required.');
            return;
        }
        if (!messageInput.trim()) {
            setSendError('Message content is required.');
            return;
        }

        setIsSending(true);
        setSendError(null);

        try {
            const res = await apiClient.post('/api/sms/send', {
                recipientPhone: phoneInput.trim(),
                recipientName: nameInput.trim() || null,
                message: messageInput.trim(),
                instituteId: campusId !== 'all' ? campusId : undefined
            });
            if (res?.success) {
                setSendOpen(false);
                setPhoneInput('');
                setNameInput('');
                setMessageInput('');
                fetchAll(false);
                Alert.alert('Queued', res.message || 'SMS queued successfully.');
            } else {
                setSendError(res?.error || 'Could not send SMS.');
            }
        } catch (err) {
            setSendError(err?.message || 'Failed to queue SMS.');
        } finally {
            setIsSending(false);
        }
    };

    const campusOptions = useMemo(() => {
        const opts = isMasterAdmin ? [{ value: 'all', label: 'All Campuses' }] : [];
        institutes.forEach((inst) => {
            opts.push({ value: inst.id, label: inst.name || inst.code });
        });
        return opts;
    }, [institutes, isMasterAdmin]);

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Pressable
                        onPress={() => {
                            router.back();
                        }}
                        style={styles.backBtn}
                        accessibilityLabel="Go back"
                    >
                        <ArrowLeft size={20} color={COLORS.textPrimary} />
                    </Pressable>
                    <View>
                        <Text style={styles.headerTitle}>SMS Logs</Text>
                        <Text style={styles.headerSubtitle}>Queue &amp; Delivery History</Text>
                    </View>
                </View>

                {hasPermission('sms-logs') && (
                    <Pressable
                        onPress={() => {
                            setSendError(null);
                            setSendOpen(true);
                        }}
                        style={styles.headerActionBtn}
                    >
                        <Plus size={16} color={COLORS.textOnPrimary} />
                        <Text style={styles.headerActionText}>Send SMS</Text>
                    </Pressable>
                )}
            </View>

            <PermissionGate
                permission="sms-logs"
                fallback={
                    <View style={styles.deniedCard}>
                        <Lock size={28} color={COLORS.textMuted} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to view SMS logs.
                        </Text>
                    </View>
                }
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefreshing}
                            onRefresh={() => fetchAll(true)}
                            tintColor={COLORS.primary}
                        />
                    }
                >
                    <View style={styles.statsCard}>
                        <View style={styles.statsGrid}>
                            <View style={styles.statBox}>
                                <Text style={styles.statValue}>{stats.total}</Text>
                                <Text style={styles.statLabel}>Total</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statValue}>{stats.sent}</Text>
                                <Text style={styles.statLabel}>Sent</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statValue}>{stats.pending}</Text>
                                <Text style={styles.statLabel}>Pending</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statValue}>{stats.failed}</Text>
                                <Text style={styles.statLabel}>Failed</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.card}>
                        {campusOptions.length > 1 && (
                            <FloatingSelect
                                label="Campus"
                                icon={Building2}
                                value={campusId}
                                options={campusOptions}
                                onChange={setCampusId}
                                noMargin
                            />
                        )}

                        <View style={styles.searchBox}>
                            <Search size={16} color={COLORS.textMuted} />
                            <TextInput
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                placeholder="Search phone, name or message..."
                                placeholderTextColor={COLORS.textPlaceholder}
                                style={styles.searchInput}
                            />
                            {searchQuery.length > 0 && (
                                <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                                    <X size={16} color={COLORS.textMuted} />
                                </Pressable>
                            )}
                        </View>

                        <View style={styles.filterRow}>
                            {[
                                { id: 'all', label: 'All' },
                                { id: 'sent', label: 'Sent' },
                                { id: 'pending', label: 'Pending' },
                                { id: 'failed', label: 'Failed' }
                            ].map((tab) => {
                                const active = statusFilter === tab.id;
                                return (
                                    <Pressable
                                        key={tab.id}
                                        onPress={() => {
                                            setStatusFilter(tab.id);
                                        }}
                                        style={[
                                            styles.filterChip,
                                            active && styles.filterChipActive
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.filterChipText,
                                                active && styles.filterChipTextActive
                                            ]}
                                        >
                                            {tab.label}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </View>

                    {isLoading ? (
                        <View style={styles.card}>
                            {[0, 1, 2, 3].map((idx) => (
                                <View key={idx} style={styles.recipientRow}>
                                    <View style={styles.flexOne}>
                                        <SkeletonBox width="60%" height={15} />
                                        <SkeletonBox
                                            width="85%"
                                            height={12}
                                            style={styles.skeletonGap}
                                        />
                                    </View>
                                </View>
                            ))}
                        </View>
                    ) : logs.length === 0 ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <MessageSquare size={26} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No SMS logs found</Text>
                                <Text style={styles.emptySubtitle}>
                                    Adjust your filters or tap Send SMS to queue a message.
                                </Text>
                            </View>
                        </View>
                    ) : (
                        logs.map((item) => {
                            const urduMsg = isUrduText(item.message);
                            return (
                                <Pressable
                                    key={item.id}
                                    onPress={() => {
                                        setSelectedLog(item);
                                    }}
                                    style={styles.itemCard}
                                >
                                    <View style={styles.itemTopRow}>
                                        <View style={styles.flexOne}>
                                            <Text style={styles.itemTitle} numberOfLines={1}>
                                                {getRecipientDisplayName(item)}
                                            </Text>
                                            <Text style={styles.itemMeta}>
                                                {item.recipientPhone}
                                                {item.instituteName
                                                    ? ` • ${item.instituteName}`
                                                    : ''}
                                            </Text>
                                        </View>
                                        <Text style={getStatusTextStyle(item.status)}>
                                            {String(item.status || 'pending').toUpperCase()}
                                        </Text>
                                    </View>

                                    <Text
                                        style={urduMsg ? styles.itemBodyRtl : styles.itemBody}
                                        numberOfLines={2}
                                    >
                                        {item.message}
                                    </Text>

                                    <View style={styles.itemFooterRow}>
                                        <Text style={styles.itemMeta}>
                                            {formatDateTime(item.sentAt || item.createdAt)}
                                        </Text>
                                        {item.sentByName || item.sentBy ? (
                                            <Text style={styles.itemMeta} numberOfLines={1}>
                                                Sent by: {item.sentByName ? `${item.sentByName} (${item.sentBy})` : item.sentBy}
                                            </Text>
                                        ) : item.status === 'sent' ? (
                                            <Text style={styles.itemMeta} numberOfLines={1}>
                                                Skipped by system
                                            </Text>
                                        ) : null}
                                    </View>
                                </Pressable>
                            );
                        })
                    )}
                </ScrollView>
            </PermissionGate>

            <Modal
                visible={sendOpen}
                transparent
                animationType="slide"
                onRequestClose={() => setSendOpen(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Send Quick SMS</Text>
                            <Pressable onPress={() => setSendOpen(false)} hitSlop={8}>
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>

                        <ScrollView
                            contentContainerStyle={styles.modalScroll}
                            keyboardShouldPersistTaps="handled"
                        >
                            {sendError && (
                                <View style={styles.bannerError}>
                                    <AlertCircle size={16} color={COLORS.dangerText} />
                                    <Text style={styles.bannerErrorText}>{sendError}</Text>
                                </View>
                            )}

                            <FloatingInput
                                label="Recipient Phone (e.g. 03001234567)"
                                icon={Phone}
                                value={phoneInput}
                                onChangeText={setPhoneInput}
                                keyboardType="phone-pad"
                                noMargin
                            />

                            <FloatingInput
                                label="Recipient Name (Optional)"
                                icon={User}
                                value={nameInput}
                                onChangeText={setNameInput}
                                noMargin
                            />

                            <View>
                                <Text style={styles.fieldLabel}>Message</Text>
                                <TextInput
                                    value={messageInput}
                                    onChangeText={setMessageInput}
                                    placeholder="Write SMS content (English or Urdu)..."
                                    placeholderTextColor={COLORS.textPlaceholder}
                                    multiline
                                    style={styles.multilineInput}
                                />
                            </View>

                            <Pressable
                                onPress={handleSendSms}
                                disabled={isSending}
                                style={[
                                    styles.primaryBtn,
                                    isSending && styles.primaryBtnDisabled
                                ]}
                            >
                                {isSending ? (
                                    <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                ) : (
                                    <>
                                        <Send size={16} color={COLORS.textOnPrimary} />
                                        <Text style={styles.primaryBtnText}>Queue &amp; Send SMS</Text>
                                    </>
                                )}
                            </Pressable>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            <Modal
                visible={Boolean(selectedLog)}
                transparent
                animationType="slide"
                onRequestClose={() => setSelectedLog(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>SMS Log Details</Text>
                            <Pressable onPress={() => setSelectedLog(null)} hitSlop={8}>
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>

                        {selectedLog && (
                            <ScrollView contentContainerStyle={styles.modalScroll}>
                                <View style={styles.itemTopRow}>
                                    <View style={styles.flexOne}>
                                        <Text style={styles.itemTitle}>
                                            {getRecipientDisplayName(selectedLog)}
                                        </Text>
                                        <Text style={styles.itemMeta}>
                                            {selectedLog.recipientPhone}
                                        </Text>
                                    </View>
                                    <Text style={getStatusTextStyle(selectedLog.status)}>
                                        {String(selectedLog.status || 'pending').toUpperCase()}
                                    </Text>
                                </View>

                                <Text style={styles.itemMeta}>
                                    Queued: {formatDateTime(selectedLog.createdAt)}
                                    {selectedLog.sentAt
                                        ? ` • Sent: ${formatDateTime(selectedLog.sentAt)}`
                                        : ''}
                                </Text>

                                <View style={styles.card}>
                                    <Text style={styles.fieldLabel}>Message Content</Text>
                                    <Text
                                        style={
                                            isUrduText(selectedLog.message)
                                                ? styles.itemBodyRtl
                                                : styles.itemBody
                                        }
                                    >
                                        {selectedLog.message}
                                    </Text>
                                </View>

                                {selectedLog.errorMessage ? (
                                    <View style={styles.bannerError}>
                                        <AlertCircle size={16} color={COLORS.dangerText} />
                                        <Text style={styles.bannerErrorText}>
                                            {selectedLog.errorMessage}
                                        </Text>
                                    </View>
                                ) : null}

                                {(selectedLog.status === 'failed' ||
                                    selectedLog.status === 'pending') && (
                                    <Pressable
                                        onPress={() => handleRetry(selectedLog)}
                                        disabled={isRetrying}
                                        style={styles.primaryBtn}
                                    >
                                        {isRetrying ? (
                                            <ActivityIndicator
                                                size="small"
                                                color={COLORS.textOnPrimary}
                                            />
                                        ) : (
                                            <>
                                                <RotateCcw
                                                    size={16}
                                                    color={COLORS.textOnPrimary}
                                                />
                                                <Text style={styles.primaryBtnText}>Retry SMS</Text>
                                            </>
                                        )}
                                    </Pressable>
                                )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

export default SmsLogsScreen;
