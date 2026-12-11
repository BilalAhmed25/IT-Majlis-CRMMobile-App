import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    Activity,
    ArrowLeft,
    Building2,
    CheckCircle2,
    Download,
    Radio,
    RefreshCw,
    Server,
    ShieldAlert,
    WifiOff,
    X,
    Zap
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './attendance.styles';
import { formatDateShort, formatTime12Hour, getAvailableCampuses } from './attendanceUtils';

function formatIsoTimestamp(isoStr) {
    if (!isoStr) return 'Never';
    const str = String(isoStr);
    const datePart = str.slice(0, 10);
    const timePart = str.slice(11, 19);
    if (!datePart) return str;
    return `${formatDateShort(datePart)} ${formatTime12Hour(timePart)}`;
}

export function SentinelScreen() {
    const router = useRouter();
    const { user, selectedInstituteId, hasPermission } = useAuth();

    const [institutes, setInstitutes] = useState([]);
    const [devices, setDevices] = useState([]);
    const [serverInfo, setServerInfo] = useState(null);
    const [campusFilter, setCampusFilter] = useState(
        selectedInstituteId && selectedInstituteId !== 'all' ? selectedInstituteId : 'all'
    );

    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [busyKey, setBusyKey] = useState(null);
    const [feedback, setFeedback] = useState(null);

    const availableCampuses = useMemo(
        () => getAvailableCampuses(user, institutes),
        [user, institutes]
    );

    const fetchStatus = useCallback(async (isPull = false) => {
        if (isPull) setRefreshing(true);
        else setIsLoading(true);
        try {
            const [statusRes, instRes] = await Promise.all([
                apiClient.get('/api/status'),
                apiClient.get('/api/institutes')
            ]);
            if (instRes?.success && Array.isArray(instRes.institutes)) {
                setInstitutes(instRes.institutes);
            }
            if (statusRes?.success) {
                setServerInfo({
                    uptimeSeconds: statusRes.server?.uptimeSeconds || 0,
                    activeSockets: statusRes.clients?.activeSockets || 0
                });
                const list = Array.isArray(statusRes.devices) && statusRes.devices.length > 0
                    ? statusRes.devices
                    : statusRes.device
                        ? [statusRes.device]
                        : [];
                setDevices(list);
            }
        } catch (err) {
            setFeedback({ type: 'error', message: err?.message || 'Failed to load terminal status.' });
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchStatus();
    }, [fetchStatus]);

    const terminals = useMemo(() => {
        if (availableCampuses.length > 0) {
            return availableCampuses.map((inst) => {
                const live = devices.find((d) => d.instituteId === inst.id) || {};
                const status = live.status || 'disconnected';
                return {
                    instituteId: inst.id,
                    instituteName: inst.name || 'Campus',
                    instituteCode: inst.code || inst.id,
                    status,
                    isOnline: status === 'connected',
                    ip: live.ip || inst.deviceIp || '192.168.100.201',
                    port: live.port || inst.devicePort || 4370,
                    isAgentConnected: live.isAgentConnected ?? status === 'connected',
                    lastConnectedAt: live.lastConnectedAt || null,
                    lastLivePunchAt: live.lastLivePunchAt || null,
                    lastKnownLogCount: live.lastKnownLogCount || 0,
                    lastError:
                        live.lastError ||
                        (status === 'connected' ? null : 'Terminal offline / awaiting heartbeat')
                };
            });
        }
        return devices.map((d) => ({
            instituteId: d.instituteId || 'inst-default',
            instituteName: d.instituteName || 'Main Campus',
            instituteCode: d.instituteCode || 'QT',
            status: d.status || 'disconnected',
            isOnline: d.status === 'connected',
            ip: d.ip || '192.168.100.201',
            port: d.port || 4370,
            isAgentConnected: Boolean(d.isAgentConnected),
            lastConnectedAt: d.lastConnectedAt || null,
            lastLivePunchAt: d.lastLivePunchAt || null,
            lastKnownLogCount: d.lastKnownLogCount || 0,
            lastError: d.lastError || null
        }));
    }, [availableCampuses, devices]);

    const displayedTerminals = useMemo(() => {
        if (campusFilter === 'all') return terminals;
        return terminals.filter((t) => t.instituteId === campusFilter);
    }, [terminals, campusFilter]);

    const onlineCount = terminals.filter((t) => t.isOnline).length;
    const offlineCount = terminals.length - onlineCount;

    const handleReconnect = async (instId) => {
        setBusyKey(`recon-${instId}`);
        try {
            const res = await apiClient.post('/api/device/reconnect', { instituteId: instId });
            setFeedback({
                type: 'success',
                message: res?.message || 'Reconnect signal queued for terminal.'
            });
            setTimeout(() => fetchStatus(), 900);
        } catch (err) {
            setFeedback({ type: 'error', message: err?.message || 'Reconnect failed.' });
        } finally {
            setBusyKey(null);
        }
    };

    const handleSyncLogs = async (instId) => {
        setBusyKey(`sync-${instId}`);
        try {
            const res = await apiClient.post('/api/device/sync-logs', { instituteId: instId });
            setFeedback({
                type: 'success',
                message: res?.message || 'Log sync command queued for terminal.'
            });
        } catch (err) {
            setFeedback({ type: 'error', message: err?.message || 'Log sync failed.' });
        } finally {
            setBusyKey(null);
        }
    };

    const handleReconnectAll = async () => {
        setBusyKey('recon-all');
        try {
            for (const t of terminals) {
                await apiClient.post('/api/device/reconnect', { instituteId: t.instituteId });
            }
            setFeedback({
                type: 'success',
                message: `Reconnect command queued for ${terminals.length} terminal(s).`
            });
            setTimeout(() => fetchStatus(), 1000);
        } catch (err) {
            setFeedback({ type: 'error', message: err?.message || 'Reconnect all failed.' });
        } finally {
            setBusyKey(null);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
                        <ArrowLeft size={19} color={COLORS.textPrimary} />
                    </Pressable>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.headerTitle} numberOfLines={1}>Terminals Sentinel</Text>
                        <Text style={styles.headerSubtitle} numberOfLines={1}>
                            {onlineCount} of {terminals.length} Terminals Online
                        </Text>
                    </View>
                </View>
                <Pressable
                    onPress={handleReconnectAll}
                    disabled={Boolean(busyKey)}
                    style={styles.primaryBtn}
                >
                    {busyKey === 'recon-all' ? (
                        <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                    ) : (
                        <>
                            <Zap size={15} color={COLORS.textOnPrimary} />
                            <Text style={styles.primaryBtnText}>Reconnect</Text>
                        </>
                    )}
                </Pressable>
            </View>

            <PermissionGate
                permission="sentinel"
                fallback={
                    <View style={styles.deniedCard}>
                        <ShieldAlert size={32} color={COLORS.dangerText} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to view Terminals Sentinel.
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
                            onRefresh={() => fetchStatus(true)}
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

                    {/* Overview KPIs */}
                    <View style={styles.metricsGrid}>
                        <View style={styles.metricTileThird}>
                            <Text style={styles.metricLabel}>Online</Text>
                            <Text style={[styles.metricValue, { color: COLORS.successText }]}>
                                {onlineCount}
                            </Text>
                        </View>
                        <View style={styles.metricTileThird}>
                            <Text style={styles.metricLabel}>Offline</Text>
                            <Text
                                style={[
                                    styles.metricValue,
                                    { color: offlineCount > 0 ? COLORS.dangerText : COLORS.textPrimary }
                                ]}
                            >
                                {offlineCount}
                            </Text>
                        </View>
                        <View style={styles.metricTileThird}>
                            <Text style={styles.metricLabel}>Relay</Text>
                            <Text style={[styles.metricValue, { color: COLORS.primary }]}>
                                {serverInfo?.activeSockets ?? 0}
                            </Text>
                        </View>
                    </View>

                    {availableCampuses.length > 1 && (
                        <View style={styles.card}>
                            <FloatingSelect
                                label="Filter Campus"
                                icon={Building2}
                                value={campusFilter}
                                options={[
                                    { value: 'all', label: 'All Campuses' },
                                    ...availableCampuses.map((c) => ({ value: c.id, label: c.name || c.code }))
                                ]}
                                onChange={setCampusFilter}
                                noMargin
                            />
                        </View>
                    )}

                    {isLoading ? (
                        <View style={{ gap: 10 }}>
                            {[0, 1].map((i) => (
                                <View key={i} style={styles.listItemCard}>
                                    <SkeletonBox height={20} width="65%" />
                                    <SkeletonBox height={14} width="50%" />
                                    <SkeletonBox height={44} />
                                </View>
                            ))}
                        </View>
                    ) : displayedTerminals.length === 0 ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <Server size={28} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No Terminals Registered</Text>
                                <Text style={styles.emptySubtitle}>
                                    Add terminal IP and port in Campuses & Devices.
                                </Text>
                            </View>
                        </View>
                    ) : (
                        displayedTerminals.map((t) => {
                            const isReconBusy = busyKey === `recon-${t.instituteId}`;
                            const isSyncBusy = busyKey === `sync-${t.instituteId}`;
                            return (
                                <View key={t.instituteId} style={styles.listItemCard}>
                                    <View style={styles.itemTopRow}>
                                        <View
                                            style={[
                                                styles.avatarBox,
                                                {
                                                    backgroundColor: t.isOnline
                                                        ? COLORS.successBg
                                                        : COLORS.dangerBg,
                                                    borderColor: t.isOnline
                                                        ? COLORS.successBorder
                                                        : COLORS.dangerBorder
                                                }
                                            ]}
                                        >
                                            {t.isOnline ? (
                                                <CheckCircle2 size={20} color={COLORS.successText} />
                                            ) : (
                                                <WifiOff size={20} color={COLORS.dangerText} />
                                            )}
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.itemTitle} numberOfLines={1}>
                                                {t.instituteName}
                                            </Text>
                                            <Text style={styles.itemSubtitle} numberOfLines={1}>
                                                {t.ip}:{t.port} · Code {t.instituteCode}
                                            </Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.statusBadge,
                                                {
                                                    backgroundColor: t.isOnline
                                                        ? COLORS.successBg
                                                        : COLORS.dangerBg,
                                                    borderColor: t.isOnline
                                                        ? COLORS.successBorder
                                                        : COLORS.dangerBorder
                                                }
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.statusBadgeText,
                                                    { color: t.isOnline ? COLORS.successText : COLORS.dangerText }
                                                ]}
                                            >
                                                {t.isOnline ? 'Connected' : 'Offline'}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.kvGrid}>
                                        <View style={styles.kvBox}>
                                            <Text style={styles.kvLabel}>Local Agent</Text>
                                            <Text style={styles.kvValue} numberOfLines={1}>
                                                {t.isAgentConnected ? 'Online' : 'Offline'}
                                            </Text>
                                        </View>
                                        <View style={styles.kvBox}>
                                            <Text style={styles.kvLabel}>Known Logs</Text>
                                            <Text style={styles.kvValue}>{t.lastKnownLogCount}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.kvBox}>
                                        <Text style={styles.kvLabel}>Last Punch / Connected</Text>
                                        <Text style={styles.kvValue} numberOfLines={1}>
                                            {formatIsoTimestamp(t.lastLivePunchAt || t.lastConnectedAt)}
                                        </Text>
                                    </View>

                                    {t.lastError && !t.isOnline && (
                                        <View style={[styles.errorBanner, { marginBottom: 0 }]}>
                                            <Text style={styles.errorBannerText}>{t.lastError}</Text>
                                        </View>
                                    )}

                                    <View style={styles.itemActionsRow}>
                                        <View style={styles.actionGroup}>
                                            <Pressable
                                                onPress={() => handleReconnect(t.instituteId)}
                                                disabled={Boolean(busyKey)}
                                                style={[styles.smallBtn, styles.smallBtnPrimary]}
                                            >
                                                {isReconBusy ? (
                                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                                ) : (
                                                    <RefreshCw size={13} color={COLORS.primary} />
                                                )}
                                                <Text style={[styles.smallBtnText, styles.smallBtnTextPrimary]}>
                                                    Reconnect
                                                </Text>
                                            </Pressable>

                                            <Pressable
                                                onPress={() => handleSyncLogs(t.instituteId)}
                                                disabled={Boolean(busyKey)}
                                                style={styles.smallBtn}
                                            >
                                                {isSyncBusy ? (
                                                    <ActivityIndicator size="small" color={COLORS.textSecondary} />
                                                ) : (
                                                    <Download size={13} color={COLORS.textSecondary} />
                                                )}
                                                <Text style={styles.smallBtnText}>Sync Logs</Text>
                                            </Pressable>
                                        </View>

                                        {hasPermission('live') && (
                                            <Pressable
                                                onPress={() => router.push('/transaction-logs')}
                                                style={styles.smallBtn}
                                            >
                                                <Activity size={13} color={COLORS.textSecondary} />
                                                <Text style={styles.smallBtnText}>Logs</Text>
                                            </Pressable>
                                        )}
                                    </View>
                                </View>
                            );
                        })
                    )}
                </ScrollView>
            </PermissionGate>
        </SafeAreaView>
    );
}

export default SentinelScreen;
