import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    Image,
    TextInput,
    ScrollView,
    RefreshControl,
    Pressable,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    Building2,
    Menu,
    Search,
    Activity,
    X,
    GraduationCap,
    Edit3,
    FileSpreadsheet,
    TrendingUp,
    FileText,
    ArrowRight
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL, apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { SidebarDrawer } from '../../components/SidebarDrawer/SidebarDrawer';
import { TodayOverviewCard } from '../../components/TodayOverviewCard/TodayOverviewCard';
import { getVisibleModules } from '../../constants/crmModules';
import { COLORS } from '../../theme/theme.styles';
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

function getStatusBadge(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'on-time' || s === 'present' || s === 'active') {
        return {
            pill: styles.statusPillSuccess,
            text: styles.statusTextSuccess,
            dot: styles.activityDotSuccess
        };
    }
    if (s === 'late') {
        return {
            pill: styles.statusPillWarning,
            text: styles.statusTextWarning,
            dot: styles.activityDotWarning
        };
    }
    if (s === 'absent') {
        return {
            pill: styles.statusPillDanger,
            text: styles.statusTextDanger,
            dot: styles.activityDotDanger
        };
    }
    return {
        pill: styles.statusPillNeutral,
        text: styles.statusTextNeutral,
        dot: styles.activityDotNeutral
    };
}

function resolvePhotoUri(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    if (/^(https?:\/\/|data:image\/|file:\/\/)/i.test(trimmed)) return trimmed;
    const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    return `${API_BASE_URL}${cleanPath}`;
}

export function DashboardScreen() {
    const router = useRouter();
    const { user, selectedInstituteId, selectInstitute, hasPermission } = useAuth();

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [avatarFailed, setAvatarFailed] = useState(false);
    const [failedActivityAvatars, setFailedActivityAvatars] = useState({});
    const [showSearch, setShowSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [institutes, setInstitutes] = useState([]);
    const [institutesLoaded, setInstitutesLoaded] = useState(false);
    const [dailySummary, setDailySummary] = useState(null);
    const [studentStats, setStudentStats] = useState(null);
    const [myAttendanceSummary, setMyAttendanceSummary] = useState(null);
    const [recentActivity, setRecentActivity] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const visibleModules = useMemo(() => getVisibleModules(hasPermission), [hasPermission]);
    const filteredModules = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return visibleModules;
        return visibleModules.filter(
            (m) =>
                m.title.toLowerCase().includes(q) ||
                m.shortTitle.toLowerCase().includes(q) ||
                m.desc.toLowerCase().includes(q)
        );
    }, [visibleModules, searchQuery]);

    const photoUri = resolvePhotoUri(user?.photoUrl || user?.photo_url);

    useEffect(() => {
        setAvatarFailed(false);
    }, [photoUri]);

    const canSeeStaffStats = hasPermission('monthly') || hasPermission('live');
    const canSeeStudentStats = hasPermission('admissions') || hasPermission('leads');
    const myUserId = user?.bioUserId || user?.userId || user?.id;

    const loadDashboard = useCallback(
        async (isRefresh = false) => {
            if (isRefresh) setIsRefreshing(true);
            else setIsLoading(true);

            try {
                const instParam = selectedInstituteId || 'all';
                const requests = [apiClient.get('/api/institutes').catch(() => null)];

                if (canSeeStaffStats) {
                    requests.push(
                        apiClient
                            .get(`/api/reports/daily-attendance?instituteId=${instParam}`)
                            .catch(() => null)
                    );
                } else {
                    requests.push(Promise.resolve(null));
                }

                if (canSeeStudentStats) {
                    requests.push(
                        apiClient
                            .get(`/api/students/stats?instituteId=${instParam}`)
                            .catch(() => null)
                    );
                } else {
                    requests.push(Promise.resolve(null));
                }

                if (hasPermission('users')) {
                    requests.push(apiClient.get('/api/users').catch(() => null));
                } else {
                    requests.push(Promise.resolve(null));
                }

                if ((!canSeeStaffStats || !canSeeStudentStats) && myUserId) {
                    const now = new Date();
                    const yyyy = now.getFullYear();
                    const mm = String(now.getMonth() + 1).padStart(2, '0');
                    const dd = String(now.getDate()).padStart(2, '0');
                    const startDate = `${yyyy}-${mm}-01`;
                    const endDate = `${yyyy}-${mm}-${dd}`;
                    requests.push(
                        apiClient
                            .get(
                                `/api/reports/profile-attendance?userId=${encodeURIComponent(
                                    myUserId
                                )}&startDate=${startDate}&endDate=${endDate}&instituteId=${instParam}`
                            )
                            .catch(() => null)
                    );
                } else {
                    requests.push(Promise.resolve(null));
                }

                const [instRes, dailyRes, statsRes, usersRes, myAttRes] = await Promise.all(
                    requests
                );

                const photoMap = {};
                if (usersRes?.success && Array.isArray(usersRes.users)) {
                    usersRes.users.forEach((u) => {
                        const uri = resolvePhotoUri(u.photoUrl || u.photo_url);
                        if (uri) {
                            if (u.userId) photoMap[String(u.userId)] = uri;
                            if (u.id) photoMap[String(u.id)] = uri;
                        }
                    });
                }

                if (instRes?.success && Array.isArray(instRes.institutes)) {
                    setInstitutes(instRes.institutes);
                }
                setInstitutesLoaded(true);

                if (dailyRes?.success && dailyRes?.report) {
                    setDailySummary(dailyRes.report.summary || null);
                    const emps = Array.isArray(dailyRes.report.employees)
                        ? dailyRes.report.employees
                        : [];
                    const activeRows = emps
                        .filter((e) => e.hasPunches)
                        .slice(0, 5)
                        .map((e) => {
                            const uid = e.user?.userId || e.user?.id;
                            const rawPhoto =
                                e.user?.photoUrl ||
                                e.user?.photo_url ||
                                photoMap[String(e.user?.userId || '')] ||
                                photoMap[String(e.user?.id || '')];
                            return {
                                id: `${uid}`,
                                title: e.user?.name || 'Employee',
                                meta: `ID ${e.user?.userId || '—'} • In ${e.firstIn || '—'}`,
                                status: e.status || 'Present',
                                photoUri: resolvePhotoUri(rawPhoto)
                            };
                        });
                    setRecentActivity(activeRows);
                    setFailedActivityAvatars({});
                } else {
                    setDailySummary(null);
                    setRecentActivity([]);
                }

                if (statsRes?.success && statsRes?.stats) {
                    setStudentStats(statsRes.stats);
                } else {
                    setStudentStats(null);
                }

                if (myAttRes?.success && myAttRes?.report?.summary) {
                    setMyAttendanceSummary(myAttRes.report.summary);
                } else {
                    setMyAttendanceSummary(null);
                }
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [selectedInstituteId, hasPermission, canSeeStaffStats, canSeeStudentStats, myUserId]
    );

    useEffect(() => {
        loadDashboard(false);
    }, [loadDashboard]);

    const handleSelectCampus = async (instId) => {
        await selectInstitute(instId);
    };

    const handleModulePress = (mod) => {
        if (mod?.route) {
            router.push(mod.route);
            return;
        }
        Alert.alert(
            mod?.title || 'CRM Module',
            `${mod?.title || 'This module'} is queued in the mobile build plan and will be added next.`
        );
    };

    const firstName = String(user?.name || 'User').trim().split(/\s+/)[0];
    const todayLabel = new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    const modById = useMemo(() => {
        const map = {};
        visibleModules.forEach((m) => {
            map[m.id] = m;
        });
        return map;
    }, [visibleModules]);

    const featuredMod = modById.admissions || visibleModules[0];
    const topRightMod = modById['monthly-tests'] || visibleModules[1];
    const bottomRightMod = modById['monthly-reports'] || visibleModules[2];
    const quickRowMods = ['users', 'access-management', 'institutes']
        .map((id) => modById[id])
        .filter(Boolean);

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={() => loadDashboard(true)}
                        tintColor={COLORS.primary}
                    />
                }
            >
                <View style={styles.headerRow}>
                    <Pressable
                        onPress={() => {
                            router.push('/profile');
                        }}
                        style={styles.headerLeft}
                    >
                        <View style={styles.avatarBtn}>
                            {photoUri && !avatarFailed ? (
                                <Image
                                    source={{ uri: photoUri }}
                                    style={styles.avatarImg}
                                    resizeMode="cover"
                                    onError={() => setAvatarFailed(true)}
                                />
                            ) : (
                                <Text style={styles.avatarInitials}>
                                    {getInitials(user?.name)}
                                </Text>
                            )}
                        </View>
                        <View style={styles.headerTextCol}>
                            <Text style={styles.greetingTitle} numberOfLines={1}>
                                Hello, {firstName}!
                            </Text>
                            <Text style={styles.greetingSubtitle} numberOfLines={1}>
                                {user?.designation || user?.role || 'IT Majlis CRM'}
                            </Text>
                        </View>
                    </Pressable>

                    <View style={styles.headerActions}>
                        <Pressable
                            onPress={() => {
                                setShowSearch((prev) => {
                                    if (prev) setSearchQuery('');
                                    return !prev;
                                });
                            }}
                            style={styles.iconActionBtn}
                            accessibilityLabel="Search modules"
                        >
                            <Search size={20} color={COLORS.textPrimary} />
                        </Pressable>

                        <Pressable
                            onPress={() => {
                                setDrawerOpen(true);
                            }}
                            style={styles.iconActionBtn}
                            accessibilityLabel="Open navigation menu"
                        >
                            <Menu size={20} color={COLORS.textPrimary} />
                        </Pressable>
                    </View>
                </View>

                {showSearch && (
                    <View style={styles.searchBar}>
                        <Search size={17} color={COLORS.textMuted} />
                        <TextInput
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholder="Search modules..."
                            placeholderTextColor={COLORS.textPlaceholder}
                            style={styles.searchInput}
                            autoFocus
                            returnKeyType="search"
                        />
                        {searchQuery.length > 0 && (
                            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                                <X size={16} color={COLORS.textMuted} />
                            </Pressable>
                        )}
                    </View>
                )}

                {!institutesLoaded ? (
                    <View style={styles.campusSelectWrap}>
                        <SkeletonBox width="100%" height={54} borderRadius={12} />
                    </View>
                ) : (
                    institutes.length > 1 && (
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
                    )
                )}

                <TodayOverviewCard
                    dateLabel={todayLabel}
                    presentCount={dailySummary?.presentCount ?? 0}
                    totalEmployees={dailySummary?.totalEmployees ?? 0}
                    totalStudents={studentStats?.totalStudents ?? 0}
                    showStaffStats={canSeeStaffStats}
                    showStudentStats={canSeeStudentStats}
                    myPresentDays={myAttendanceSummary?.presentDays ?? 0}
                    myWorkingDays={myAttendanceSummary?.workingDays ?? 0}
                    myLateDays={myAttendanceSummary?.lateDays ?? 0}
                    isLoading={isLoading}
                />

                {visibleModules.length > 0 && (
                    <>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>CRM Modules</Text>
                            <Pressable
                                onPress={() => {
                                    setDrawerOpen(true);
                                }}
                                hitSlop={8}
                            >
                                <Text style={styles.sectionActionText}>All Modules</Text>
                            </Pressable>
                        </View>

                        {searchQuery.trim().length > 0 ? (
                            <View style={styles.searchGrid}>
                                {filteredModules.map((mod) => {
                                    const IconComponent = mod.icon;
                                    return (
                                        <Pressable
                                            key={mod.id}
                                            onPress={() => handleModulePress(mod)}
                                            style={styles.searchModuleCard}
                                        >
                                            <View
                                                style={[
                                                    styles.searchIconCircle,
                                                    { backgroundColor: mod.palette.bg }
                                                ]}
                                            >
                                                <IconComponent
                                                    size={20}
                                                    color={mod.palette.bottom}
                                                />
                                            </View>
                                            <Text style={styles.quickTileLabel} numberOfLines={2}>
                                                {mod.shortTitle}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        ) : (
                            <>
                                <View style={styles.bentoTopRow}>
                                    {featuredMod && (
                                        <Pressable
                                            onPress={() => handleModulePress(featuredMod)}
                                            style={styles.bentoFeaturedCard}
                                        >
                                            <View>
                                                <View style={styles.featuredIconCircle}>
                                                    <GraduationCap size={24} color="#FACC15" />
                                                </View>
                                                <Text style={styles.featuredTitle}>
                                                    {featuredMod.shortTitle}
                                                </Text>
                                                <Text
                                                    style={styles.featuredSubtitle}
                                                    numberOfLines={2}
                                                >
                                                    Student Directory &amp; Records
                                                </Text>
                                            </View>

                                            <View style={styles.featuredFooterRow}>
                                                <Text style={styles.featuredBadgeText}>
                                                    {studentStats?.totalStudents ?? 0} Enrolled
                                                </Text>
                                                <ArrowRight size={15} color="#0A3B27" />
                                            </View>
                                        </Pressable>
                                    )}

                                    <View style={styles.bentoRightStack}>
                                        {topRightMod && (
                                            <Pressable
                                                onPress={() => handleModulePress(topRightMod)}
                                                style={styles.bentoStackCard}
                                            >
                                                <View style={styles.stackCardTop}>
                                                    <View style={styles.stackIconCircleGold}>
                                                        <Edit3 size={17} color="#B45309" />
                                                    </View>
                                                    <TrendingUp size={16} color={COLORS.textMuted} />
                                                </View>
                                                <View style={styles.stackCardBottom}>
                                                    <Text style={styles.stackCardTitle}>
                                                        {topRightMod.shortTitle}
                                                    </Text>
                                                    <View style={styles.miniBarTrack}>
                                                        <View style={styles.miniBarFillGold} />
                                                    </View>
                                                </View>
                                            </Pressable>
                                        )}

                                        {bottomRightMod && (
                                            <Pressable
                                                onPress={() => handleModulePress(bottomRightMod)}
                                                style={styles.bentoStackCard}
                                            >
                                                <View style={styles.stackCardTop}>
                                                    <View style={styles.stackIconCircleSlate}>
                                                        <FileSpreadsheet size={17} color="#334155" />
                                                    </View>
                                                    <FileText size={16} color={COLORS.textMuted} />
                                                </View>
                                                <View style={styles.stackCardBottom}>
                                                    <Text style={styles.stackCardTitle}>
                                                        {bottomRightMod.shortTitle}
                                                    </Text>
                                                    <View style={styles.miniBarTrack}>
                                                        <View style={styles.miniBarFillSlate} />
                                                    </View>
                                                </View>
                                            </Pressable>
                                        )}
                                    </View>
                                </View>

                                <View style={styles.quickRow}>
                                    {quickRowMods.map((mod) => {
                                        const IconComponent = mod.icon;
                                        return (
                                            <Pressable
                                                key={mod.id}
                                                onPress={() => handleModulePress(mod)}
                                                style={styles.quickTile}
                                            >
                                                <View
                                                    style={[
                                                        styles.quickIconCircle,
                                                        { backgroundColor: mod.palette.bg }
                                                    ]}
                                                >
                                                    <IconComponent
                                                        size={18}
                                                        color={mod.palette.bottom}
                                                    />
                                                </View>
                                                <Text
                                                    style={styles.quickTileLabel}
                                                    numberOfLines={1}
                                                >
                                                    {mod.shortTitle}
                                                </Text>
                                            </Pressable>
                                        );
                                    })}

                                    <Pressable
                                        onPress={() => {
                                            setDrawerOpen(true);
                                        }}
                                        style={styles.quickTile}
                                    >
                                        <Text style={styles.morePlusText}>+</Text>
                                        <Text style={styles.quickTileLabel}>More</Text>
                                    </Pressable>
                                </View>
                            </>
                        )}
                    </>
                )}

                <PermissionGate permission={['monthly', 'live']}>
                    <View style={styles.activitySheet}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Recent Activity</Text>
                            <Text style={styles.sectionSubtitle}>Today</Text>
                        </View>

                        {isLoading ? (
                            <View style={styles.activityList}>
                                {[0, 1, 2].map((idx) => (
                                    <View key={idx}>
                                        <SkeletonBox width="70%" height={14} />
                                        <SkeletonBox
                                            width="45%"
                                            height={11}
                                            style={styles.skeletonGap}
                                        />
                                    </View>
                                ))}
                            </View>
                        ) : recentActivity.length === 0 ? (
                            <View style={styles.emptyBox}>
                                <Activity size={22} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No check-ins recorded yet</Text>
                                <Text style={styles.emptySubtitle}>
                                    Pull down to refresh live campus telemetry.
                                </Text>
                            </View>
                        ) : (
                            <View style={styles.activityList}>
                                {recentActivity.map((item, idx) => {
                                    const badge = getStatusBadge(item.status);
                                    const showPhoto =
                                        Boolean(item.photoUri) && !failedActivityAvatars[item.id];
                                    return (
                                        <View
                                            key={item.id}
                                            style={[
                                                styles.activityRow,
                                                idx === recentActivity.length - 1 &&
                                                    styles.activityRowLast
                                            ]}
                                        >
                                            <View style={styles.activityLeft}>
                                                <View style={styles.activityAvatarWrap}>
                                                    <View style={styles.activityAvatar}>
                                                        {showPhoto ? (
                                                            <Image
                                                                source={{ uri: item.photoUri }}
                                                                style={styles.activityAvatarImg}
                                                                resizeMode="cover"
                                                                onError={() =>
                                                                    setFailedActivityAvatars(
                                                                        (prev) => ({
                                                                            ...prev,
                                                                            [item.id]: true
                                                                        })
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            <Text style={styles.activityAvatarText}>
                                                                {getInitials(item.title)}
                                                            </Text>
                                                        )}
                                                    </View>
                                                    <View style={[styles.activityDot, badge.dot]} />
                                                </View>
                                                <View style={styles.activityTextCol}>
                                                    <Text
                                                        style={styles.activityTitle}
                                                        numberOfLines={1}
                                                    >
                                                        {item.title}
                                                    </Text>
                                                    <Text
                                                        style={styles.activityMeta}
                                                        numberOfLines={1}
                                                    >
                                                        {item.meta}
                                                    </Text>
                                                </View>
                                            </View>
                                            <View style={[styles.statusPill, badge.pill]}>
                                                <Text style={badge.text}>{item.status}</Text>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        )}
                    </View>
                </PermissionGate>
            </ScrollView>

            <SidebarDrawer
                visible={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                activeId="dashboard"
            />
        </SafeAreaView>
    );
}

export default DashboardScreen;
