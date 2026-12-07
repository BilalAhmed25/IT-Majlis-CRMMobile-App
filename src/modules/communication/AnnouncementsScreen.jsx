import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    Pressable,
    Modal,
    Switch,
    ActivityIndicator,
    RefreshControl,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    Megaphone,
    Building2,
    Search,
    Plus,
    Send,
    Trash2,
    RotateCcw,
    X,
    Lock,
    AlertCircle,
    Users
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

const QUICK_PRESETS = [
    { label: 'Urgent Notice', title: 'Urgent Notice' },
    { label: 'Holiday Notice', title: 'Holiday Notice' },
    { label: 'Exam Schedule', title: 'Examination Schedule' },
    { label: 'Staff Meeting', title: 'Staff Meeting' },
    { label: 'Fee Reminder', title: 'Fee Notification' }
];

function formatDateTime(raw) {
    if (!raw) return '—';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return String(raw);
    return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

function getAudienceLabel(aud) {
    if (aud === 'staff') return 'Staff Only';
    if (aud === 'students') return 'Parents & Students';
    return 'All (Staff & Parents)';
}

function getStatusTextStyle(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'sent' || s === 'delivered') return styles.statusTextSuccess;
    if (s === 'failed') return styles.statusTextDanger;
    return styles.statusTextWarning;
}

export function AnnouncementsScreen() {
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
    const [audienceFilter, setAudienceFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const [announcements, setAnnouncements] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Compose Modal State
    const [composeOpen, setComposeOpen] = useState(false);
    const [composeTitle, setComposeTitle] = useState('');
    const [composeMessage, setComposeMessage] = useState('');
    const [composeCampus, setComposeCampus] = useState(
        isMasterAdmin ? 'all' : user?.instituteId || 'inst-default'
    );
    const [composeAudience, setComposeAudience] = useState('both');
    const [composeSendSms, setComposeSendSms] = useState(true);
    const [estimate, setEstimate] = useState(null);
    const [estimateLoading, setEstimateLoading] = useState(false);
    const [composeError, setComposeError] = useState(null);
    const [isPublishing, setIsPublishing] = useState(false);

    // Detail Modal State
    const [selectedItem, setSelectedItem] = useState(null);
    const [recipients, setRecipients] = useState([]);
    const [recipientsLoading, setRecipientsLoading] = useState(false);
    const [isRetrying, setIsRetrying] = useState(false);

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
                    setComposeCampus(list[0].id);
                }
            })
            .catch(() => {});
        return () => {
            mounted = false;
        };
    }, [isMasterAdmin, user]);

    const fetchAnnouncements = useCallback(
        async (refresh = false) => {
            if (!hasPermission('announcements')) return;
            if (refresh) setIsRefreshing(true);
            else setIsLoading(true);

            try {
                const params = new URLSearchParams({
                    pageSize: '30',
                    audience: audienceFilter
                });
                if (campusId && campusId !== 'all') {
                    params.set('instituteId', campusId);
                }
                if (searchQuery.trim()) {
                    params.set('search', searchQuery.trim());
                }
                const res = await apiClient.get(`/api/announcements?${params.toString()}`);
                if (res?.success && Array.isArray(res.announcements)) {
                    setAnnouncements(res.announcements);
                } else {
                    setAnnouncements([]);
                }
            } catch (_) {
                setAnnouncements([]);
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [campusId, audienceFilter, searchQuery, hasPermission]
    );

    useEffect(() => {
        fetchAnnouncements(false);
    }, [fetchAnnouncements]);

    useEffect(() => {
        if (!composeOpen) return;
        let mounted = true;
        setEstimateLoading(true);

        const targetType = isMasterAdmin && composeCampus === 'all' ? 'all' : 'selected';
        const targetCampuses =
            targetType === 'selected' && composeCampus !== 'all' ? composeCampus : '';

        const params = new URLSearchParams({
            targetType,
            targetAudience: composeAudience
        });
        if (targetCampuses) params.set('targetCampuses', targetCampuses);

        apiClient
            .get(`/api/announcements/estimate?${params.toString()}`)
            .then((res) => {
                if (mounted && res?.success) setEstimate(res);
            })
            .catch(() => {
                if (mounted) setEstimate(null);
            })
            .finally(() => {
                if (mounted) setEstimateLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, [composeOpen, composeCampus, composeAudience, isMasterAdmin]);

    const openDetails = async (item) => {
        setSelectedItem(item);
        setRecipientsLoading(true);
        try {
            const res = await apiClient.get(
                `/api/announcements/${item.id}/recipients?pageSize=50`
            );
            if (res?.success && Array.isArray(res.recipients)) {
                setRecipients(res.recipients);
            } else {
                setRecipients([]);
            }
        } catch (_) {
            setRecipients([]);
        } finally {
            setRecipientsLoading(false);
        }
    };

    const handlePublish = async () => {
        if (!composeTitle.trim()) {
            setComposeError('Announcement title is required.');
            return;
        }
        if (!composeMessage.trim()) {
            setComposeError('Announcement message is required.');
            return;
        }

        setIsPublishing(true);
        setComposeError(null);

        try {
            const targetType = isMasterAdmin && composeCampus === 'all' ? 'all' : 'selected';
            const targetCampuses =
                targetType === 'selected' && composeCampus !== 'all' ? [composeCampus] : [];

            const res = await apiClient.post('/api/announcements', {
                title: composeTitle.trim(),
                message: composeMessage.trim(),
                targetType,
                targetCampuses,
                targetAudience: composeAudience,
                sendSms: composeSendSms
            });

            if (res?.success) {
                setComposeOpen(false);
                setComposeTitle('');
                setComposeMessage('');
                fetchAnnouncements(false);
                Alert.alert('Published', res.message || 'Announcement published successfully.');
            } else {
                setComposeError(res?.error || 'Failed to publish announcement.');
            }
        } catch (err) {
            setComposeError(err?.message || 'Could not reach server.');
        } finally {
            setIsPublishing(false);
        }
    };

    const handleRetryFailed = async () => {
        if (!selectedItem) return;
        setIsRetrying(true);
        try {
            const res = await apiClient.post(
                `/api/announcements/${selectedItem.id}/retry-failed`,
                {}
            );
            if (res?.success) {
                Alert.alert('Queued', res.message || 'Failed SMS re-queued.');
                openDetails(selectedItem);
                fetchAnnouncements(false);
            } else {
                Alert.alert('Notice', res?.error || 'Could not retry failed SMS.');
            }
        } catch (err) {
            Alert.alert('Error', err?.message || 'Retry request failed.');
        } finally {
            setIsRetrying(false);
        }
    };

    const handleDelete = (item) => {
        Alert.alert(
            'Delete Announcement',
            `Delete "${item.title}"? This action cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const res = await apiClient.delete(`/api/announcements/${item.id}`);
                            if (res?.success) {
                                setSelectedItem(null);
                                fetchAnnouncements(false);
                            } else {
                                Alert.alert('Error', res?.error || 'Could not delete.');
                            }
                        } catch (err) {
                            Alert.alert('Error', err?.message || 'Delete request failed.');
                        }
                    }
                }
            ]
        );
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
                        <Text style={styles.headerTitle}>Announcements</Text>
                        <Text style={styles.headerSubtitle}>Campus Broadcasts &amp; SMS</Text>
                    </View>
                </View>

                {hasPermission('announcements') && (
                    <Pressable
                        onPress={() => {
                            setComposeError(null);
                            setComposeOpen(true);
                        }}
                        style={styles.headerActionBtn}
                    >
                        <Plus size={16} color={COLORS.textOnPrimary} />
                        <Text style={styles.headerActionText}>Broadcast</Text>
                    </Pressable>
                )}
            </View>

            <PermissionGate
                permission="announcements"
                fallback={
                    <View style={styles.deniedCard}>
                        <Lock size={28} color={COLORS.textMuted} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to view or send announcements.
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
                            onRefresh={() => fetchAnnouncements(true)}
                            tintColor={COLORS.primary}
                        />
                    }
                >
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
                                placeholder="Search title or message..."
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
                                { id: 'both', label: 'Both' },
                                { id: 'staff', label: 'Staff' },
                                { id: 'students', label: 'Students' }
                            ].map((tab) => {
                                const active = audienceFilter === tab.id;
                                return (
                                    <Pressable
                                        key={tab.id}
                                        onPress={() => {
                                            setAudienceFilter(tab.id);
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
                            {[0, 1, 2].map((idx) => (
                                <View key={idx} style={styles.recipientRow}>
                                    <View style={styles.flexOne}>
                                        <SkeletonBox width="65%" height={15} />
                                        <SkeletonBox
                                            width="90%"
                                            height={12}
                                            style={styles.skeletonGap}
                                        />
                                    </View>
                                </View>
                            ))}
                        </View>
                    ) : announcements.length === 0 ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <Megaphone size={26} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No announcements yet</Text>
                                <Text style={styles.emptySubtitle}>
                                    Tap Broadcast above to publish a campus announcement.
                                </Text>
                            </View>
                        </View>
                    ) : (
                        announcements.map((item) => (
                            <Pressable
                                key={item.id}
                                onPress={() => openDetails(item)}
                                style={styles.itemCard}
                            >
                                <View style={styles.itemTopRow}>
                                    <Text style={styles.itemTitle} numberOfLines={2}>
                                        {item.title}
                                    </Text>
                                    <Text style={styles.itemMeta}>
                                        {formatDateTime(item.createdAt)}
                                    </Text>
                                </View>
                                <Text style={styles.itemBody} numberOfLines={2}>
                                    {item.message}
                                </Text>
                                <View style={styles.itemFooterRow}>
                                    <Text style={styles.itemMeta}>
                                        {getAudienceLabel(item.targetAudience)} •{' '}
                                        {item.totalRecipients ?? 0} recipients
                                    </Text>
                                    <Text style={styles.statusTextSuccess}>
                                        Sent {item.deliveredCount ?? 0}
                                    </Text>
                                </View>
                            </Pressable>
                        ))
                    )}
                </ScrollView>
            </PermissionGate>

            <Modal
                visible={composeOpen}
                transparent
                animationType="slide"
                onRequestClose={() => setComposeOpen(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>New Broadcast</Text>
                            <Pressable onPress={() => setComposeOpen(false)} hitSlop={8}>
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>

                        <ScrollView
                            contentContainerStyle={styles.modalScroll}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            {composeError && (
                                <View style={styles.bannerError}>
                                    <AlertCircle size={16} color={COLORS.dangerText} />
                                    <Text style={styles.bannerErrorText}>{composeError}</Text>
                                </View>
                            )}

                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.presetScroll}
                            >
                                {QUICK_PRESETS.map((p) => (
                                    <Pressable
                                        key={p.label}
                                        onPress={() => setComposeTitle(p.title)}
                                        style={styles.presetChip}
                                    >
                                        <Text style={styles.presetChipText}>{p.label}</Text>
                                    </Pressable>
                                ))}
                            </ScrollView>

                            {campusOptions.length > 1 && (
                                <FloatingSelect
                                    label="Target Campus"
                                    icon={Building2}
                                    value={composeCampus}
                                    options={campusOptions}
                                    onChange={setComposeCampus}
                                    noMargin
                                />
                            )}

                            <FloatingSelect
                                label="Target Audience"
                                icon={Users}
                                value={composeAudience}
                                options={[
                                    { value: 'both', label: 'Staff & Parents (All)' },
                                    { value: 'staff', label: 'Staff Members Only' },
                                    { value: 'students', label: 'Students / Parents Only' }
                                ]}
                                onChange={setComposeAudience}
                                noMargin
                            />

                            <View style={styles.estimateBanner}>
                                <Text style={styles.estimateText}>Estimated Recipients</Text>
                                <Text style={styles.estimateText}>
                                    {estimateLoading
                                        ? '...'
                                        : `${estimate?.totalRecipients ?? 0} total`}
                                </Text>
                            </View>

                            <FloatingInput
                                label="Announcement Title"
                                value={composeTitle}
                                onChangeText={setComposeTitle}
                                noMargin
                            />

                            <View>
                                <Text style={styles.fieldLabel}>Message Content</Text>
                                <TextInput
                                    value={composeMessage}
                                    onChangeText={setComposeMessage}
                                    placeholder="Write announcement details (English or Urdu)..."
                                    placeholderTextColor={COLORS.textPlaceholder}
                                    multiline
                                    style={styles.multilineInput}
                                />
                            </View>

                            <View style={styles.switchRow}>
                                <Text style={styles.switchLabel}>
                                    Queue &amp; Dispatch SMS Alerts
                                </Text>
                                <Switch
                                    value={composeSendSms}
                                    onValueChange={setComposeSendSms}
                                    trackColor={{
                                        false: COLORS.border,
                                        true: COLORS.primaryBorder
                                    }}
                                    thumbColor={composeSendSms ? COLORS.primary : COLORS.surface}
                                />
                            </View>

                            <Pressable
                                onPress={handlePublish}
                                disabled={isPublishing}
                                style={[
                                    styles.primaryBtn,
                                    isPublishing && styles.primaryBtnDisabled
                                ]}
                            >
                                {isPublishing ? (
                                    <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                ) : (
                                    <>
                                        <Send size={16} color={COLORS.textOnPrimary} />
                                        <Text style={styles.primaryBtnText}>
                                            Publish Announcement
                                        </Text>
                                    </>
                                )}
                            </Pressable>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            <Modal
                visible={Boolean(selectedItem)}
                transparent
                animationType="slide"
                onRequestClose={() => setSelectedItem(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle} numberOfLines={1}>
                                Announcement Details
                            </Text>
                            <Pressable onPress={() => setSelectedItem(null)} hitSlop={8}>
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>

                        {selectedItem && (
                            <ScrollView
                                contentContainerStyle={styles.modalScroll}
                                showsVerticalScrollIndicator={false}
                            >
                                <Text style={styles.itemTitle}>{selectedItem.title}</Text>
                                <Text style={styles.itemMeta}>
                                    By {selectedItem.createdByName || 'Admin'} •{' '}
                                    {formatDateTime(selectedItem.createdAt)} •{' '}
                                    {getAudienceLabel(selectedItem.targetAudience)}
                                </Text>
                                <Text style={styles.itemBody}>{selectedItem.message}</Text>

                                <View style={styles.modalActionsRow}>
                                    {Number(selectedItem.failedCount || 0) > 0 && (
                                        <Pressable
                                            onPress={handleRetryFailed}
                                            disabled={isRetrying}
                                            style={[styles.secondaryBtn, styles.flexOne]}
                                        >
                                            <RotateCcw size={15} color={COLORS.textPrimary} />
                                            <Text style={styles.secondaryBtnText}>
                                                {isRetrying ? 'Retrying...' : 'Retry Failed SMS'}
                                            </Text>
                                        </Pressable>
                                    )}
                                    <Pressable
                                        onPress={() => handleDelete(selectedItem)}
                                        style={[styles.dangerBtn, styles.flexOne]}
                                    >
                                        <Trash2 size={15} color={COLORS.dangerText} />
                                        <Text style={styles.dangerBtnText}>Delete</Text>
                                    </Pressable>
                                </View>

                                <Text style={styles.fieldLabel}>
                                    Recipients ({selectedItem.totalRecipients ?? recipients.length})
                                </Text>

                                {recipientsLoading ? (
                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                ) : recipients.length === 0 ? (
                                    <Text style={styles.itemMeta}>No recipient log entries.</Text>
                                ) : (
                                    recipients.map((r, idx) => (
                                        <View
                                            key={r.id || `${r.recipientPhone}_${idx}`}
                                            style={[
                                                styles.recipientRow,
                                                idx === recipients.length - 1 &&
                                                    styles.recipientRowLast
                                            ]}
                                        >
                                            <View style={styles.flexOne}>
                                                <Text style={styles.itemTitle} numberOfLines={1}>
                                                    {r.recipientName || 'Recipient'}
                                                </Text>
                                                <Text style={styles.itemMeta}>
                                                    {r.recipientPhone}
                                                </Text>
                                            </View>
                                            <Text style={getStatusTextStyle(r.status)}>
                                                {String(r.status || 'pending').toUpperCase()}
                                            </Text>
                                        </View>
                                    ))
                                )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

export default AnnouncementsScreen;
