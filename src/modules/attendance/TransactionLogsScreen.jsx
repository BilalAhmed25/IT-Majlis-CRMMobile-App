import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    Ban,
    Building2,
    Check,
    Clock,
    Download,
    Fingerprint,
    Layers,
    Plus,
    Radio,
    RefreshCw,
    Search,
    ShieldAlert,
    Undo2,
    User,
    X
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { BottomSheetModal, BottomSheetScrollView } from '../../components/BottomSheetModal/BottomSheetModal';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './attendance.styles';
import {
    formatDateShort,
    formatTime12Hour,
    getAvailableCampuses,
    getInitials,
    getLocalTodayStr,
    shiftDateStr
} from './attendanceUtils';

const DATE_PRESETS = [
    { key: 'today', label: 'Today' },
    { key: '7d', label: '7 Days' },
    { key: 'month', label: 'This Month' }
];

const VALIDITY_OPTIONS = [
    { value: 'all', label: 'All Punches' },
    { value: 'valid', label: 'Valid Only' },
    { value: 'voided', label: 'Voided Only' }
];

export function TransactionLogsScreen() {
    const router = useRouter();
    const { user, selectedInstituteId } = useAuth();
    const todayStr = useMemo(() => getLocalTodayStr(), []);

    const [institutes, setInstitutes] = useState([]);
    const [sections, setSections] = useState([]);
    const [usersList, setUsersList] = useState([]);
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState(null);

    const [campusId, setCampusId] = useState(
        selectedInstituteId && selectedInstituteId !== 'all' ? selectedInstituteId : 'inst-default'
    );
    const [sectionId, setSectionId] = useState('all');
    const [datePreset, setDatePreset] = useState('today');
    const [validityFilter, setValidityFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [feedback, setFeedback] = useState(null);

    // Void modal state
    const [voidTarget, setVoidTarget] = useState(null);
    const [voidReason, setVoidReason] = useState('');
    const [voidSubmitting, setVoidSubmitting] = useState(false);

    // Manual punch modal state
    const [manualOpen, setManualOpen] = useState(false);
    const [manualMode, setManualMode] = useState('single');
    const [manualUserId, setManualUserId] = useState('');
    const [manualDate, setManualDate] = useState(todayStr);
    const [manualTime, setManualTime] = useState('08:30');
    const [manualCheckIn, setManualCheckIn] = useState('08:00');
    const [manualCheckOut, setManualCheckOut] = useState('16:00');
    const [manualStatus, setManualStatus] = useState('Check-In');
    const [manualReason, setManualReason] = useState('Manual override / terminal failure');
    const [manualSaving, setManualSaving] = useState(false);
    const [manualError, setManualError] = useState(null);

    const availableCampuses = useMemo(
        () => getAvailableCampuses(user, institutes),
        [user, institutes]
    );

    useEffect(() => {
        if (availableCampuses.length > 0 && !availableCampuses.some((c) => c.id === campusId)) {
            setCampusId(availableCampuses[0].id);
        }
    }, [availableCampuses, campusId]);

    const { startDate, endDate } = useMemo(() => {
        if (datePreset === 'today') return { startDate: todayStr, endDate: todayStr };
        if (datePreset === '7d') return { startDate: shiftDateStr(todayStr, -6), endDate: todayStr };
        return { startDate: `${todayStr.slice(0, 7)}-01`, endDate: todayStr };
    }, [datePreset, todayStr]);

    useEffect(() => {
        const loadMeta = async () => {
            try {
                const [instRes, secRes, usersRes] = await Promise.all([
                    apiClient.get('/api/institutes'),
                    apiClient.get('/api/sections?instituteId=all'),
                    apiClient.get('/api/users?instituteId=all')
                ]);
                if (instRes?.success && Array.isArray(instRes.institutes)) setInstitutes(instRes.institutes);
                if (secRes?.success && Array.isArray(secRes.sections)) setSections(secRes.sections);
                if (usersRes?.success && Array.isArray(usersRes.users)) setUsersList(usersRes.users);
            } catch (_) {
            }
        };
        loadMeta();
    }, []);

    const fetchLogs = useCallback(async (isPull = false) => {
        if (isPull) setRefreshing(true);
        else setIsLoading(true);
        try {
            const params = new URLSearchParams({
                limit: '500',
                instituteId: campusId,
                startDate,
                endDate
            });
            const res = await apiClient.get(`/api/logs?${params.toString()}`);
            if (res?.success) {
                setLogs(Array.isArray(res.logs) ? res.logs : []);
                if (res.stats) setStats(res.stats);
            }
        } catch (err) {
            setFeedback({ type: 'error', message: err?.message || 'Failed to load biometric logs.' });
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }, [campusId, startDate, endDate]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    const handleSyncTerminal = async () => {
        setIsSyncing(true);
        try {
            const res = await apiClient.post('/api/device/sync-logs', { instituteId: campusId });
            setFeedback({
                type: 'success',
                message: res?.message || 'Sync command queued for campus terminal.'
            });
            setTimeout(() => fetchLogs(), 1200);
        } catch (err) {
            setFeedback({ type: 'error', message: err?.message || 'Could not queue terminal sync.' });
        } finally {
            setIsSyncing(false);
        }
    };

    const handleConfirmVoid = async () => {
        if (!voidTarget) return;
        setVoidSubmitting(true);
        try {
            const res = await apiClient.post(`/api/logs/${voidTarget.id}/void`, {
                reason: voidReason.trim() || 'Voided by administrator'
            });
            if (res?.success) {
                setVoidTarget(null);
                setVoidReason('');
                setFeedback({ type: 'success', message: 'Punch transaction voided.' });
                fetchLogs();
            }
        } catch (err) {
            Alert.alert('Error', err?.message || 'Could not void transaction.');
        } finally {
            setVoidSubmitting(false);
        }
    };

    const handleUnvoid = (log) => {
        Alert.alert('Restore Punch', `Restore transaction for ${log.userName || log.userId}?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Restore',
                onPress: async () => {
                    try {
                        const res = await apiClient.post(`/api/logs/${log.id}/unvoid`, {});
                        if (res?.success) {
                            setFeedback({ type: 'success', message: 'Transaction restored.' });
                            fetchLogs();
                        }
                    } catch (err) {
                        Alert.alert('Error', err?.message || 'Could not restore transaction.');
                    }
                }
            }
        ]);
    };

    const handleSaveManual = async () => {
        if (!manualUserId) {
            setManualError('Please select a staff member.');
            return;
        }
        setManualSaving(true);
        setManualError(null);
        const emp = usersList.find((u) => String(u.userId) === String(manualUserId));
        try {
            const payload =
                manualMode === 'pair'
                    ? {
                        instituteId: campusId,
                        punches: [
                            {
                                userId: manualUserId,
                                userName: emp?.name,
                                timestamp: `${manualDate} ${manualCheckIn}:00`,
                                verifyType: 'Manual',
                                status: 'Check-In',
                                reason: manualReason.trim() || 'Manual entry'
                            },
                            {
                                userId: manualUserId,
                                userName: emp?.name,
                                timestamp: `${manualDate} ${manualCheckOut}:00`,
                                verifyType: 'Manual',
                                status: 'Check-Out',
                                reason: manualReason.trim() || 'Manual entry'
                            }
                        ]
                    }
                    : {
                        instituteId: campusId,
                        userId: manualUserId,
                        userName: emp?.name,
                        timestamp: `${manualDate} ${manualTime}:00`,
                        verifyType: 'Manual',
                        status: manualStatus,
                        reason: manualReason.trim() || 'Manual entry'
                    };

            const res = await apiClient.post('/api/attendance/manual', payload);
            if (res?.success) {
                setManualOpen(false);
                setFeedback({ type: 'success', message: res.message || 'Manual punch recorded.' });
                fetchLogs();
            } else {
                setManualError(res?.error || 'Failed to record manual punch.');
            }
        } catch (err) {
            setManualError(err?.message || 'Error saving manual punch.');
        } finally {
            setManualSaving(false);
        }
    };

    const campusSections = useMemo(
        () => sections.filter((s) => (s.instituteId || 'inst-default') === campusId),
        [sections, campusId]
    );

    const campusUsers = useMemo(
        () =>
            usersList.filter(
                (u) =>
                    (u.instituteId || 'inst-default') === campusId ||
                    (Array.isArray(u.instituteIds) && u.instituteIds.includes(campusId))
            ),
        [usersList, campusId]
    );

    const filteredLogs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return logs.filter((log) => {
            const isVoided = Boolean(log.isVoided || String(log.status || '').toLowerCase() === 'voided');
            if (validityFilter === 'valid' && isVoided) return false;
            if (validityFilter === 'voided' && !isVoided) return false;
            if (sectionId !== 'all') {
                const logSec =
                    log.sectionId ||
                    usersList.find((u) => String(u.userId) === String(log.userId))?.sectionId;
                if (logSec !== sectionId) return false;
            }
            if (q) {
                const hay = `${log.userName || ''} ${log.userId || ''} ${log.verifyType || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [logs, validityFilter, sectionId, searchQuery, usersList]);

    const voidedCount = useMemo(
        () => logs.filter((l) => Boolean(l.isVoided || String(l.status || '').toLowerCase() === 'voided')).length,
        [logs]
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
                        <ArrowLeft size={19} color={COLORS.textPrimary} />
                    </Pressable>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.headerTitle} numberOfLines={1}>Transaction Logs</Text>
                        <Text style={styles.headerSubtitle} numberOfLines={1}>
                            {filteredLogs.length} Punches
                        </Text>
                    </View>
                </View>
                <View style={styles.actionGroup}>
                    <Pressable
                        onPress={handleSyncTerminal}
                        disabled={isSyncing}
                        style={styles.iconActionBtn}
                        accessibilityLabel="Sync terminal logs"
                    >
                        {isSyncing ? (
                            <ActivityIndicator size="small" color={COLORS.primary} />
                        ) : (
                            <Download size={17} color={COLORS.primary} />
                        )}
                    </Pressable>
                    <Pressable
                        onPress={() => {
                            setManualError(null);
                            setManualOpen(true);
                        }}
                        style={styles.primaryBtn}
                    >
                        <Plus size={16} color={COLORS.textOnPrimary} />
                        <Text style={styles.primaryBtnText}>Manual</Text>
                    </Pressable>
                </View>
            </View>

            <PermissionGate
                permission="live"
                fallback={
                    <View style={styles.deniedCard}>
                        <ShieldAlert size={32} color={COLORS.dangerText} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to view biometric transaction logs.
                        </Text>
                    </View>
                }
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => fetchLogs(true)}
                            colors={[COLORS.primary]}
                            tintColor={COLORS.primary}
                        />
                    }
                >
                    {feedback && (
                        <View
                            style={[
                                styles.feedbackBanner,
                                {
                                    backgroundColor:
                                        feedback.type === 'error' ? COLORS.dangerBg : COLORS.successBg,
                                    borderColor:
                                        feedback.type === 'error' ? COLORS.dangerBorder : COLORS.successBorder
                                }
                            ]}
                        >
                            <Text
                                style={[
                                    styles.errorBannerText,
                                    {
                                        color:
                                            feedback.type === 'error'
                                                ? COLORS.dangerText
                                                : COLORS.successText,
                                        flex: 1
                                    }
                                ]}
                            >
                                {feedback.message}
                            </Text>
                            <Pressable onPress={() => setFeedback(null)} hitSlop={8}>
                                <X size={15} color={COLORS.textMuted} />
                            </Pressable>
                        </View>
                    )}

                    {/* Metrics */}
                    <View style={styles.metricsGrid}>
                        <View style={styles.metricTileThird}>
                            <Text style={styles.metricLabel}>Loaded</Text>
                            <Text style={styles.metricValue}>{filteredLogs.length}</Text>
                        </View>
                        <View style={styles.metricTileThird}>
                            <Text style={styles.metricLabel}>Today</Text>
                            <Text style={[styles.metricValue, { color: COLORS.primary }]}>
                                {stats?.todayCount ?? stats?.today ?? '—'}
                            </Text>
                        </View>
                        <View style={styles.metricTileThird}>
                            <Text style={styles.metricLabel}>Voided</Text>
                            <Text style={[styles.metricValue, { color: COLORS.dangerText }]}>
                                {voidedCount}
                            </Text>
                        </View>
                    </View>

                    {/* Filters */}
                    <View style={styles.card}>
                        <FloatingSelect
                            label="Campus"
                            icon={Building2}
                            value={campusId}
                            options={availableCampuses.map((c) => ({ value: c.id, label: c.name || c.code }))}
                            onChange={(val) => {
                                setCampusId(val);
                                setSectionId('all');
                            }}
                        />

                        {campusSections.length > 0 && (
                            <FloatingSelect
                                label="Section / Wing"
                                icon={Layers}
                                value={sectionId}
                                options={[
                                    { value: 'all', label: 'All Sections' },
                                    ...campusSections.map((s) => ({ value: s.id, label: s.name }))
                                ]}
                                onChange={setSectionId}
                            />
                        )}

                        <FloatingSelect
                            label="Punch Validity"
                            icon={Radio}
                            value={validityFilter}
                            options={VALIDITY_OPTIONS}
                            onChange={setValidityFilter}
                        />

                        <View style={styles.chipRow}>
                            {DATE_PRESETS.map((p) => {
                                const active = datePreset === p.key;
                                return (
                                    <Pressable
                                        key={p.key}
                                        onPress={() => setDatePreset(p.key)}
                                        style={[styles.chip, active && styles.chipActive]}
                                    >
                                        <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                            {p.label}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>

                        <View style={styles.searchBox}>
                            <Search size={16} color={COLORS.textPlaceholder} />
                            <TextInput
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                placeholder="Search name, Bio ID, verify type..."
                                placeholderTextColor={COLORS.textPlaceholder}
                                style={styles.searchInput}
                            />
                            {searchQuery.length > 0 && (
                                <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                                    <X size={15} color={COLORS.textMuted} />
                                </Pressable>
                            )}
                        </View>
                    </View>

                    {isLoading ? (
                        <View style={{ gap: 10 }}>
                            {[0, 1, 2, 3].map((i) => (
                                <View key={i} style={styles.listItemCard}>
                                    <SkeletonBox height={16} width="55%" />
                                    <SkeletonBox height={13} width="75%" />
                                </View>
                            ))}
                        </View>
                    ) : filteredLogs.length === 0 ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <Fingerprint size={28} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No Transactions Found</Text>
                                <Text style={styles.emptySubtitle}>
                                    Adjust the date preset, campus filter, or tap Sync Terminal.
                                </Text>
                            </View>
                        </View>
                    ) : (
                        filteredLogs.map((log, idx) => {
                            const isVoided = Boolean(
                                log.isVoided || String(log.status || '').toLowerCase() === 'voided'
                            );
                            const ts = String(log.timestamp || '');
                            const datePart = ts.slice(0, 10);
                            const timePart = ts.includes('T') ? ts.slice(11, 19) : ts.slice(11, 19);

                            return (
                                <View
                                    key={log.id || `${log.userId}-${ts}-${idx}`}
                                    style={[
                                        styles.listItemCard,
                                        isVoided && { borderColor: COLORS.dangerBorder }
                                    ]}
                                >
                                    <View style={styles.itemTopRow}>
                                        <View style={styles.avatarBox}>
                                            <Text style={styles.avatarInitials}>
                                                {getInitials(log.userName, log.userId)}
                                            </Text>
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text
                                                style={[
                                                    styles.itemTitle,
                                                    isVoided && { textDecorationLine: 'line-through', color: COLORS.textMuted }
                                                ]}
                                                numberOfLines={1}
                                            >
                                                {log.userName || `User ${log.userId}`}
                                            </Text>
                                            <Text style={styles.itemSubtitle} numberOfLines={1}>
                                                ID {log.userId} · {formatDateShort(datePart)} · {formatTime12Hour(timePart)}
                                            </Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.statusBadge,
                                                {
                                                    backgroundColor: isVoided ? COLORS.dangerBg : COLORS.successBg,
                                                    borderColor: isVoided ? COLORS.dangerBorder : COLORS.successBorder
                                                }
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.statusBadgeText,
                                                    { color: isVoided ? COLORS.dangerText : COLORS.successText }
                                                ]}
                                            >
                                                {isVoided ? 'Voided' : log.verifyType || 'Biometric'}
                                            </Text>
                                        </View>
                                    </View>

                                    {(log.voidReason || log.notes) && (
                                        <Text style={styles.itemMeta} numberOfLines={2}>
                                            {isVoided ? `Void reason: ${log.voidReason || 'Admin'}` : log.notes}
                                        </Text>
                                    )}

                                    <View style={styles.itemActionsRow}>
                                        <Text style={styles.itemMeta}>
                                            Status: {log.status || 'Success'}
                                        </Text>
                                        {isVoided ? (
                                            <Pressable
                                                onPress={() => handleUnvoid(log)}
                                                style={[styles.smallBtn, styles.smallBtnPrimary]}
                                            >
                                                <Undo2 size={13} color={COLORS.primary} />
                                                <Text style={[styles.smallBtnText, styles.smallBtnTextPrimary]}>
                                                    Restore
                                                </Text>
                                            </Pressable>
                                        ) : (
                                            <Pressable
                                                onPress={() => {
                                                    setVoidTarget(log);
                                                    setVoidReason('');
                                                }}
                                                style={[styles.smallBtn, styles.smallBtnDanger]}
                                            >
                                                <Ban size={13} color={COLORS.dangerText} />
                                                <Text style={[styles.smallBtnText, styles.smallBtnTextDanger]}>
                                                    Void
                                                </Text>
                                            </Pressable>
                                        )}
                                    </View>
                                </View>
                            );
                        })
                    )}
                </ScrollView>
            </PermissionGate>

            {/* Void Reason Modal */}
            <BottomSheetModal visible={Boolean(voidTarget)} onClose={() => setVoidTarget(null)}>
                <View style={styles.modalHeader}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.modalTitle}>Void Punch Log</Text>
                        <Text style={styles.itemMeta}>
                            {voidTarget?.userName || voidTarget?.userId} ·{' '}
                            {formatTime12Hour(String(voidTarget?.timestamp || '').slice(11, 19))}
                        </Text>
                    </View>
                    <Pressable onPress={() => setVoidTarget(null)} hitSlop={8}>
                        <X size={20} color={COLORS.textPrimary} />
                    </Pressable>
                </View>

                <FloatingInput
                    label="Void Reason"
                    icon={Ban}
                    value={voidReason}
                    onChangeText={setVoidReason}
                />

                <View style={styles.modalFooter}>
                    <Pressable style={styles.cancelBtn} onPress={() => setVoidTarget(null)}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.submitBtn, styles.submitBtnDanger, voidSubmitting && { opacity: 0.65 }]}
                        onPress={handleConfirmVoid}
                        disabled={voidSubmitting}
                    >
                        {voidSubmitting ? (
                            <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                        ) : (
                            <Text style={styles.submitBtnText}>Confirm Void</Text>
                        )}
                    </Pressable>
                </View>
            </BottomSheetModal>

            {/* Manual Punch Modal */}
            <BottomSheetModal visible={manualOpen} onClose={() => setManualOpen(false)}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Manual Attendance Punch</Text>
                    <Pressable onPress={() => setManualOpen(false)} hitSlop={8}>
                        <X size={20} color={COLORS.textPrimary} />
                    </Pressable>
                </View>

                {manualError && (
                    <View style={styles.errorBanner}>
                        <Text style={styles.errorBannerText}>{manualError}</Text>
                    </View>
                )}

                <BottomSheetScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    <View style={[styles.tabRow, { marginBottom: 10 }]}>
                        <Pressable
                            onPress={() => setManualMode('single')}
                            style={[styles.tabBtn, manualMode === 'single' && styles.tabBtnActive]}
                        >
                            <Text style={[styles.tabBtnText, manualMode === 'single' && styles.tabBtnTextActive]}>
                                Single Punch
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={() => setManualMode('pair')}
                            style={[styles.tabBtn, manualMode === 'pair' && styles.tabBtnActive]}
                        >
                            <Text style={[styles.tabBtnText, manualMode === 'pair' && styles.tabBtnTextActive]}>
                                In + Out Pair
                            </Text>
                        </Pressable>
                    </View>

                    <FloatingSelect
                        label="Staff Member *"
                        icon={User}
                        value={manualUserId}
                        options={campusUsers.map((u) => ({
                            value: String(u.userId),
                            label: `${u.name || 'Staff'} (ID ${u.userId})`
                        }))}
                        onChange={setManualUserId}
                    />
                    <FloatingInput
                        label="Date (YYYY-MM-DD)"
                        icon={Clock}
                        value={manualDate}
                        onChangeText={setManualDate}
                    />

                    {manualMode === 'single' ? (
                        <>
                            <FloatingInput
                                label="Time (HH:MM)"
                                icon={Clock}
                                value={manualTime}
                                onChangeText={setManualTime}
                            />
                            <FloatingSelect
                                label="Punch Type"
                                icon={Radio}
                                value={manualStatus}
                                options={[
                                    { value: 'Check-In', label: 'Check-In' },
                                    { value: 'Check-Out', label: 'Check-Out' }
                                ]}
                                onChange={setManualStatus}
                            />
                        </>
                    ) : (
                        <View style={styles.kvGrid}>
                            <View style={{ flex: 1 }}>
                                <FloatingInput
                                    label="Check-In (HH:MM)"
                                    icon={Clock}
                                    value={manualCheckIn}
                                    onChangeText={setManualCheckIn}
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <FloatingInput
                                    label="Check-Out (HH:MM)"
                                    icon={Clock}
                                    value={manualCheckOut}
                                    onChangeText={setManualCheckOut}
                                />
                            </View>
                        </View>
                    )}

                    <FloatingInput
                        label="Reason / Notes"
                        icon={RefreshCw}
                        value={manualReason}
                        onChangeText={setManualReason}
                    />
                </BottomSheetScrollView>

                <View style={styles.modalFooter}>
                    <Pressable style={styles.cancelBtn} onPress={() => setManualOpen(false)}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.submitBtn, manualSaving && { opacity: 0.65 }]}
                        onPress={handleSaveManual}
                        disabled={manualSaving}
                    >
                        {manualSaving ? (
                            <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                        ) : (
                            <>
                                <Check size={16} color={COLORS.textOnPrimary} />
                                <Text style={styles.submitBtnText}>Save Punch</Text>
                            </>
                        )}
                    </Pressable>
                </View>
            </BottomSheetModal>
        </SafeAreaView>
    );
}

export default TransactionLogsScreen;
