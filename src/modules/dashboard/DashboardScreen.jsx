import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Image, ScrollView, RefreshControl, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
    Users,
    GraduationCap,
    Clock,
    CheckCircle2,
    Building2,
    LogOut,
    Activity
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { SoftCard } from '../../components/SoftCard/SoftCard';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { COLORS, MOTION } from '../../theme/theme.styles';
import itMajlisLogo from '../../../assets/it-majlis-logo.png';
import { styles } from './dashboard.styles';

function getInitials(name) {
    if (!name) return 'CR';
    return String(name)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

function getStatusStyles(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'on-time' || s === 'present' || s === 'active') {
        return { box: styles.statusPillSuccess, text: styles.statusTextSuccess };
    }
    if (s === 'late') {
        return { box: styles.statusPillWarning, text: styles.statusTextWarning };
    }
    if (s === 'absent') {
        return { box: styles.statusPillDanger, text: styles.statusTextDanger };
    }
    return { box: styles.statusPillNeutral, text: styles.statusTextNeutral };
}

export function DashboardScreen() {
    const router = useRouter();
    const { user, selectedInstituteId, selectInstitute, logout, hasPermission } = useAuth();

    const [institutes, setInstitutes] = useState([]);
    const [dailySummary, setDailySummary] = useState(null);
    const [studentStats, setStudentStats] = useState(null);
    const [recentActivity, setRecentActivity] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const loadDashboard = useCallback(
        async (isRefresh = false) => {
            if (isRefresh) setIsRefreshing(true);
            else setIsLoading(true);

            try {
                const instParam = selectedInstituteId || 'all';
                const requests = [apiClient.get('/api/institutes').catch(() => null)];

                if (hasPermission('monthly') || hasPermission('live')) {
                    requests.push(
                        apiClient
                            .get(`/api/reports/daily-attendance?instituteId=${instParam}`)
                            .catch(() => null)
                    );
                } else {
                    requests.push(Promise.resolve(null));
                }

                if (hasPermission('admissions') || hasPermission('leads')) {
                    requests.push(
                        apiClient
                            .get(`/api/students/stats?instituteId=${instParam}`)
                            .catch(() => null)
                    );
                } else {
                    requests.push(Promise.resolve(null));
                }

                const [instRes, dailyRes, statsRes] = await Promise.all(requests);

                if (instRes?.success && Array.isArray(instRes.institutes)) {
                    setInstitutes(instRes.institutes);
                }

                if (dailyRes?.success && dailyRes?.report) {
                    setDailySummary(dailyRes.report.summary || null);
                    const emps = Array.isArray(dailyRes.report.employees)
                        ? dailyRes.report.employees
                        : [];
                    const activeRows = emps
                        .filter((e) => e.hasPunches)
                        .slice(0, 6)
                        .map((e) => ({
                            id: `${e.user?.userId || e.user?.id}`,
                            title: e.user?.name || 'Employee',
                            meta: `ID ${e.user?.userId || '—'}  •  In ${e.firstIn || '—'}`,
                            status: e.status || 'Present'
                        }));
                    setRecentActivity(activeRows);
                } else {
                    setDailySummary(null);
                    setRecentActivity([]);
                }

                if (statsRes?.success && statsRes?.stats) {
                    setStudentStats(statsRes.stats);
                } else {
                    setStudentStats(null);
                }
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [selectedInstituteId, hasPermission]
    );

    useEffect(() => {
        loadDashboard(false);
    }, [loadDashboard]);

    const handleSelectCampus = async (instId) => {
        Haptics.selectionAsync().catch(() => {});
        await selectInstitute(instId);
    };

    const handleLogout = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        await logout();
        router.replace('/login');
    };

    const todayLabel = new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={() => loadDashboard(true)}
                        tintColor={COLORS.primary}
                    />
                }
            >
                <View style={styles.headerRow}>
                    <View style={styles.headerBrandWrap}>
                        <Image
                            source={itMajlisLogo}
                            style={styles.headerLogo}
                            resizeMode="contain"
                        />
                        <View style={styles.headerTextCol}>
                            <Text style={styles.greetingLabel}>Welcome back</Text>
                            <Text style={styles.userName} numberOfLines={1}>
                                {user?.name || 'CRM User'}
                            </Text>
                            <View style={styles.rolePillRow}>
                                <View style={styles.rolePill}>
                                    <Text style={styles.rolePillText}>
                                        {user?.designation || user?.role || 'Staff'}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>
                    <Pressable
                        onPress={handleLogout}
                        style={styles.logoutBtn}
                        accessibilityLabel="Sign out"
                    >
                        <LogOut size={18} color={COLORS.textSecondary} />
                    </Pressable>
                </View>

                {institutes.length > 1 && (
                    <View style={styles.campusSelectWrap}>
                        <FloatingSelect
                            label="Active Campus"
                            icon={Building2}
                            value={selectedInstituteId}
                            options={institutes.map((inst) => ({
                                value: inst.id,
                                label: inst.name || inst.code
                            }))}
                            onChange={handleSelectCampus}
                            noMargin
                        />
                    </View>
                )}

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Today Overview</Text>
                    <Text style={styles.sectionSubtitle}>{todayLabel}</Text>
                </View>

                {isLoading ? (
                    <View style={styles.kpiGrid}>
                        {[0, 1, 2, 3].map((idx) => (
                            <View key={idx} style={styles.kpiCardWrap}>
                                <SoftCard delay={idx * MOTION.staggerDelay}>
                                    <SkeletonBox width={34} height={34} borderRadius={10} />
                                    <SkeletonBox
                                        width="60%"
                                        height={26}
                                        style={styles.skeletonGap}
                                    />
                                    <SkeletonBox
                                        width="80%"
                                        height={12}
                                        style={styles.skeletonGap}
                                    />
                                </SoftCard>
                            </View>
                        ))}
                    </View>
                ) : (
                    <View style={styles.kpiGrid}>
                        <PermissionGate permission={['monthly', 'live']}>
                            <View style={styles.kpiCardWrap}>
                                <SoftCard delay={0}>
                                    <View style={styles.kpiHeader}>
                                        <View style={[styles.kpiIconBox, styles.kpiIconBoxSuccess]}>
                                            <CheckCircle2 size={18} color={COLORS.successText} />
                                        </View>
                                    </View>
                                    <Text style={styles.kpiValue}>
                                        {dailySummary?.presentCount ?? 0}
                                    </Text>
                                    <Text style={styles.kpiLabel}>Staff Present</Text>
                                </SoftCard>
                            </View>

                            <View style={styles.kpiCardWrap}>
                                <SoftCard delay={MOTION.staggerDelay}>
                                    <View style={styles.kpiHeader}>
                                        <View style={[styles.kpiIconBox, styles.kpiIconBoxWarning]}>
                                            <Clock size={18} color={COLORS.warningText} />
                                        </View>
                                    </View>
                                    <Text style={styles.kpiValue}>
                                        {dailySummary?.lateCount ?? 0}
                                    </Text>
                                    <Text style={styles.kpiLabel}>Late Arrivals</Text>
                                </SoftCard>
                            </View>

                            <View style={styles.kpiCardWrap}>
                                <SoftCard delay={MOTION.staggerDelay * 2}>
                                    <View style={styles.kpiHeader}>
                                        <View style={styles.kpiIconBox}>
                                            <Users size={18} color={COLORS.primary} />
                                        </View>
                                    </View>
                                    <Text style={styles.kpiValue}>
                                        {dailySummary?.totalEmployees ?? 0}
                                    </Text>
                                    <Text style={styles.kpiLabel}>Active Staff</Text>
                                </SoftCard>
                            </View>
                        </PermissionGate>

                        <PermissionGate permission={['admissions', 'leads']}>
                            <View style={styles.kpiCardWrap}>
                                <SoftCard
                                    delay={MOTION.staggerDelay * 3}
                                    onPress={() => router.push('/(tabs)/leads')}
                                >
                                    <View style={styles.kpiHeader}>
                                        <View style={[styles.kpiIconBox, styles.kpiIconBoxNeutral]}>
                                            <GraduationCap size={18} color={COLORS.neutralText} />
                                        </View>
                                    </View>
                                    <Text style={styles.kpiValue}>
                                        {studentStats?.totalStudents ?? 0}
                                    </Text>
                                    <Text style={styles.kpiLabel}>Enrolled Students</Text>
                                </SoftCard>
                            </View>
                        </PermissionGate>
                    </View>
                )}

                <PermissionGate permission={['monthly', 'live']}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Activity</Text>
                        <Text style={styles.sectionSubtitle}>Today</Text>
                    </View>

                    {isLoading ? (
                        <View style={styles.activityList}>
                            {[0, 1, 2].map((idx) => (
                                <SoftCard key={idx} compact delay={idx * MOTION.staggerDelay}>
                                    <SkeletonBox width="70%" height={15} />
                                    <SkeletonBox
                                        width="45%"
                                        height={12}
                                        style={styles.skeletonGap}
                                    />
                                </SoftCard>
                            ))}
                        </View>
                    ) : recentActivity.length === 0 ? (
                        <SoftCard style={styles.emptyCard}>
                            <Activity size={24} color={COLORS.textMuted} />
                            <Text style={styles.emptyTitle}>No check-ins recorded yet</Text>
                            <Text style={styles.emptySubtitle}>
                                Pull down to refresh live campus telemetry.
                            </Text>
                        </SoftCard>
                    ) : (
                        <View style={styles.activityList}>
                            {recentActivity.map((item, idx) => {
                                const badge = getStatusStyles(item.status);
                                return (
                                    <SoftCard
                                        key={item.id}
                                        compact
                                        delay={idx * MOTION.staggerDelay}
                                    >
                                        <View style={styles.activityRow}>
                                            <View style={styles.activityLeft}>
                                                <View style={styles.activityAvatar}>
                                                    <Text style={styles.activityAvatarText}>
                                                        {getInitials(item.title)}
                                                    </Text>
                                                </View>
                                                <View>
                                                    <Text style={styles.activityTitle}>
                                                        {item.title}
                                                    </Text>
                                                    <Text style={styles.activityMeta}>
                                                        {item.meta}
                                                    </Text>
                                                </View>
                                            </View>
                                            <View style={[styles.statusPill, badge.box]}>
                                                <Text style={badge.text}>{item.status}</Text>
                                            </View>
                                        </View>
                                    </SoftCard>
                                );
                            })}
                        </View>
                    )}
                </PermissionGate>
            </ScrollView>
        </SafeAreaView>
    );
}

export default DashboardScreen;
