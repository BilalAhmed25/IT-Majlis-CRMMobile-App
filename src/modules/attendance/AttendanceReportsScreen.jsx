import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Platform,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
    ArrowLeft,
    Building2,
    Calendar,
    CalendarCheck,
    ChevronLeft,
    ChevronRight,
    Clock,
    Layers,
    LogOut,
    RefreshCw,
    Search,
    ShieldAlert,
    User,
    X
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { BottomSheetModal, BottomSheetScrollView } from '../../components/BottomSheetModal/BottomSheetModal';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './attendance.styles';
import {
    formatDateFull,
    formatDateShort,
    formatTime12Hour,
    formatYearMonthLabel,
    getAvailableCampuses,
    getInitials,
    getLocalTodayStr,
    getRecentMonthOptions,
    getStatusTone,
    resolvePhotoUri,
    shiftDateStr
} from './attendanceUtils';

const DAILY_STATUS_OPTIONS = [
    { value: 'all', label: 'All Statuses' },
    { value: 'On-Time', label: 'On-Time' },
    { value: 'Late', label: 'Late' },
    { value: 'Absent', label: 'Absent' },
    { value: 'Sunday Off', label: 'Sunday Off' },
    { value: 'Friday Off', label: 'Friday Off' },
    { value: 'Overtime', label: 'Overtime' }
];

function computeLessMinutes(emp) {
    const s = emp?.summary || {};
    if (s.totalLessMinutes !== undefined) return s.totalLessMinutes;
    const allowedGrace = parseInt(emp?.user?.allowedLateMins ?? 10, 10);
    const lateExcl =
        s.totalLateExcludingGraceMinutes !== undefined
            ? s.totalLateExcludingGraceMinutes
            : Math.max(0, (s.totalLateMinutes || 0) - (s.lateDays || 0) * allowedGrace);
    return (s.totalOutsideMinutes || 0) + lateExcl;
}

function buildTrips(record) {
    if (Array.isArray(record?.trips) && record.trips.length > 0) return record.trips;
    const punches = Array.isArray(record?.punches) ? [...record.punches].sort() : [];
    const trips = [];
    const limit = punches.length % 2 === 0 ? punches.length - 1 : punches.length;
    for (let i = 1; i < limit; i += 2) {
        const left = punches[i];
        const ret = punches[i + 1];
        if (!left || !ret) continue;
        const [lh, lm] = left.split(':').map(Number);
        const [rh, rm] = ret.split(':').map(Number);
        const diff = Math.max(0, rh * 60 + rm - (lh * 60 + lm));
        trips.push({
            leftAt: left.slice(0, 5),
            returnedAt: ret.slice(0, 5),
            durationMinutes: diff,
            durationFormatted: `${diff}m`
        });
    }
    return trips;
}

export function AttendanceReportsScreen() {
    const router = useRouter();
    const { user, selectedInstituteId } = useAuth();
    const todayStr = useMemo(() => getLocalTodayStr(), []);
    const monthOptions = useMemo(() => getRecentMonthOptions(18), []);

    const [viewMode, setViewMode] = useState('daily');
    const [selectedDate, setSelectedDate] = useState(todayStr);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(monthOptions[0]?.value || todayStr.slice(0, 7));

    const [institutes, setInstitutes] = useState([]);
    const [sections, setSections] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [usersList, setUsersList] = useState([]);

    const [campusId, setCampusId] = useState(
        selectedInstituteId && selectedInstituteId !== 'all' ? selectedInstituteId : 'inst-default'
    );
    const [sectionId, setSectionId] = useState('all');
    const [designation, setDesignation] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const [dailyReport, setDailyReport] = useState(null);
    const [monthlyReport, setMonthlyReport] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);

    // Excursions & Punches Modal
    const [tripRecord, setTripRecord] = useState(null);
    const [tripLogs, setTripLogs] = useState([]);
    const [tripLogsLoading, setTripLogsLoading] = useState(false);

    // Individual Employee Slip Modal
    const [slipUser, setSlipUser] = useState(null);
    const [slipReport, setSlipReport] = useState(null);
    const [slipLoading, setSlipLoading] = useState(false);
    const [slipError, setSlipError] = useState(null);
    const [failedAvatars, setFailedAvatars] = useState({});

    const userPhotoById = useMemo(() => {
        const map = {};
        usersList.forEach((u) => {
            const raw = u.photoUrl || u.photo_url;
            if (raw && u.userId !== undefined && u.userId !== null) {
                map[String(u.userId)] = raw;
            }
        });
        return map;
    }, [usersList]);

    const renderAvatar = (emp) => {
        const key = String(emp?.userId || emp?.id || '');
        const rawUrl = emp?.photoUrl || emp?.photo_url || userPhotoById[key];
        const uri = resolvePhotoUri(rawUrl);
        const showImg = Boolean(uri) && !failedAvatars[key];
        return (
            <View style={styles.avatarBox}>
                {showImg ? (
                    <Image
                        source={{ uri }}
                        style={styles.avatarImg}
                        resizeMode="cover"
                        onError={() =>
                            setFailedAvatars((prev) => ({ ...prev, [key]: true }))
                        }
                    />
                ) : (
                    <Text style={styles.avatarInitials}>
                        {getInitials(emp?.name, emp?.userId)}
                    </Text>
                )}
            </View>
        );
    };

    const availableCampuses = useMemo(
        () => getAvailableCampuses(user, institutes),
        [user, institutes]
    );

    useEffect(() => {
        if (availableCampuses.length > 0 && !availableCampuses.some((c) => c.id === campusId)) {
            setCampusId(availableCampuses[0].id);
        }
    }, [availableCampuses, campusId]);

    useEffect(() => {
        const loadMeta = async () => {
            try {
                const [instRes, secRes, desigRes, usersRes] = await Promise.all([
                    apiClient.get('/api/institutes'),
                    apiClient.get('/api/sections?instituteId=all'),
                    apiClient.get('/api/designations?instituteId=all'),
                    apiClient.get('/api/users?instituteId=all')
                ]);
                if (instRes?.success && Array.isArray(instRes.institutes)) {
                    setInstitutes(instRes.institutes);
                }
                if (secRes?.success && Array.isArray(secRes.sections)) {
                    setSections(secRes.sections);
                }
                if (desigRes?.success && Array.isArray(desigRes.designations)) {
                    setDesignations(desigRes.designations);
                }
                if (usersRes?.success && Array.isArray(usersRes.users)) {
                    setUsersList(usersRes.users);
                }
            } catch (_) {
            }
        };
        loadMeta();
    }, []);

    const fetchReport = useCallback(async (isPull = false) => {
        if (isPull) setRefreshing(true);
        else setIsLoading(true);
        setErrorMsg(null);

        try {
            if (viewMode === 'daily') {
                const safeDate = selectedDate > todayStr ? todayStr : selectedDate;
                const params = new URLSearchParams({
                    date: safeDate,
                    instituteId: campusId
                });
                if (sectionId !== 'all') params.set('sectionId', sectionId);
                const res = await apiClient.get(`/api/reports/daily-attendance?${params.toString()}`);
                if (res?.success && res.report) {
                    setDailyReport(res.report);
                } else {
                    setErrorMsg(res?.error || 'Failed to load daily report.');
                }
            } else {
                const params = new URLSearchParams({
                    month: selectedMonth,
                    instituteId: campusId,
                    userId: 'all'
                });
                if (sectionId !== 'all') params.set('sectionId', sectionId);
                const res = await apiClient.get(`/api/reports/monthly-attendance?${params.toString()}`);
                if (res?.success && res.report) {
                    setMonthlyReport(res.report);
                } else {
                    setErrorMsg(res?.error || 'Failed to load monthly report.');
                }
            }
        } catch (err) {
            setErrorMsg(err?.message || 'Error loading attendance report.');
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }, [viewMode, selectedDate, todayStr, selectedMonth, campusId, sectionId]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

    const openTripModal = async (record) => {
        setTripRecord(record);
        setTripLogs([]);
        const uId = record?.user?.userId || record?.user?.id;
        if (!uId) return;
        setTripLogsLoading(true);
        try {
            const inst = record?.user?.instituteId || campusId || 'all';
            const res = await apiClient.get(
                `/api/logs?startDate=${selectedDate}&endDate=${selectedDate}&userId=${uId}&instituteId=${inst}&limit=500`
            );
            if (res?.success && Array.isArray(res.logs)) {
                const filtered = res.logs
                    .filter((l) => String(l.timestamp || '').slice(0, 10) === selectedDate)
                    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
                setTripLogs(filtered);
            }
        } catch (_) {
        } finally {
            setTripLogsLoading(false);
        }
    };

    const openSlipModal = async (targetUser) => {
        if (!targetUser) return;
        setSlipUser(targetUser);
        setSlipReport(null);
        setSlipError(null);
        setSlipLoading(true);
        try {
            const ym = viewMode === 'monthly' ? selectedMonth : selectedDate.slice(0, 7);
            const [y, m] = ym.split('-').map(Number);
            const lastDay = new Date(y, m, 0).getDate();
            const start = `${ym}-01`;
            const end = `${ym}-${String(lastDay).padStart(2, '0')}`;
            const uId = targetUser.userId || targetUser.id;
            const inst = targetUser.instituteId || campusId || 'all';
            const res = await apiClient.get(
                `/api/reports/profile-attendance?userId=${encodeURIComponent(
                    uId
                )}&startDate=${start}&endDate=${end}&instituteId=${inst}`
            );
            if (res?.success && res.report) {
                setSlipReport(res.report);
            } else {
                setSlipError(res?.error || 'Could not load staff attendance slip.');
            }
        } catch (err) {
            setSlipError(err?.message || 'Error loading staff slip.');
        } finally {
            setSlipLoading(false);
        }
    };

    const campusSections = useMemo(
        () => sections.filter((s) => (s.instituteId || 'inst-default') === campusId),
        [sections, campusId]
    );

    const designationOptions = useMemo(() => {
        const opts = [{ value: 'all', label: 'All Designations' }];
        const seen = new Set();
        designations.forEach((d) => {
            const title = d.title || d.name;
            if (title && !seen.has(title.toLowerCase())) {
                seen.add(title.toLowerCase());
                opts.push({ value: title, label: title });
            }
        });
        return opts;
    }, [designations]);

    const filterEmployeeList = useCallback((rows = [], applyStatus = false) => {
        const q = searchQuery.trim().toLowerCase();
        return rows.filter((row) => {
            const emp = row?.user || {};
            if (designation !== 'all') {
                if (String(emp.designation || '').toLowerCase() !== designation.toLowerCase()) {
                    return false;
                }
            }
            if (sectionId !== 'all') {
                const uSec =
                    emp.sectionId ||
                    usersList.find((u) => String(u.userId) === String(emp.userId))?.sectionId;
                if (sectionId === '__NONE__' && uSec) return false;
                if (sectionId !== '__NONE__' && uSec !== sectionId) return false;
            }
            if (applyStatus && statusFilter !== 'all' && row.status !== statusFilter) {
                return false;
            }
            if (q) {
                const hay = `${emp.name || ''} ${emp.userId || ''} ${emp.designation || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [designation, sectionId, statusFilter, searchQuery, usersList]);

    const dailyEmployees = useMemo(
        () => filterEmployeeList(dailyReport?.employees || [], true),
        [filterEmployeeList, dailyReport]
    );
    const monthlyEmployees = useMemo(
        () => filterEmployeeList(monthlyReport?.employees || [], false),
        [filterEmployeeList, monthlyReport]
    );

    const dailyStats = useMemo(() => {
        const all = dailyReport?.employees || [];
        const present = all.filter((e) => e.status === 'On-Time' || e.status === 'Late' || e.status === 'Overtime').length;
        const late = all.filter((e) => e.status === 'Late').length;
        const absent = all.filter((e) => e.status === 'Absent').length;
        return { total: all.length, present, late, absent };
    }, [dailyReport]);

    const monthlyStats = useMemo(() => {
        const all = monthlyEmployees;
        const count = all.length;
        const avgRate = count
            ? Math.round(all.reduce((acc, r) => acc + (r.summary?.attendanceRate || 0), 0) / count)
            : 0;
        const absents = all.reduce((acc, r) => acc + (r.summary?.absentDays || 0), 0);
        const lates = all.reduce((acc, r) => acc + (r.summary?.lateDays || 0), 0);
        return { count, avgRate, absents, lates };
    }, [monthlyEmployees]);

    const modalTrips = useMemo(() => buildTrips(tripRecord), [tripRecord]);

    return (
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
                        <ArrowLeft size={19} color={COLORS.textPrimary} />
                    </Pressable>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.headerTitle} numberOfLines={1}>Attendance Reports</Text>
                        <Text style={styles.headerSubtitle} numberOfLines={1}>
                            {viewMode === 'daily'
                                ? `Daily Audit · ${formatDateShort(selectedDate)}`
                                : `Monthly Audit · ${formatYearMonthLabel(selectedMonth)}`}
                        </Text>
                    </View>
                </View>
                <Pressable
                    onPress={() => fetchReport()}
                    disabled={isLoading}
                    style={styles.iconActionBtn}
                    accessibilityLabel="Refresh report"
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : (
                        <RefreshCw size={17} color={COLORS.textPrimary} />
                    )}
                </Pressable>
            </View>

            <PermissionGate
                permission="monthly"
                fallback={
                    <View style={styles.deniedCard}>
                        <ShieldAlert size={32} color={COLORS.dangerText} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to view attendance reports.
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
                            onRefresh={() => fetchReport(true)}
                            colors={[COLORS.primary]}
                            tintColor={COLORS.primary}
                        />
                    }
                >
                    {/* View Switcher */}
                    <View style={styles.tabRow}>
                        <Pressable
                            onPress={() => setViewMode('daily')}
                            style={[styles.tabBtn, viewMode === 'daily' && styles.tabBtnActive]}
                        >
                            <Clock size={14} color={viewMode === 'daily' ? COLORS.primary : COLORS.textMuted} />
                            <Text style={[styles.tabBtnText, viewMode === 'daily' && styles.tabBtnTextActive]}>
                                Daily Attendance
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={() => setViewMode('monthly')}
                            style={[styles.tabBtn, viewMode === 'monthly' && styles.tabBtnActive]}
                        >
                            <CalendarCheck size={14} color={viewMode === 'monthly' ? COLORS.primary : COLORS.textMuted} />
                            <Text style={[styles.tabBtnText, viewMode === 'monthly' && styles.tabBtnTextActive]}>
                                Monthly Summary
                            </Text>
                        </Pressable>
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

                        {viewMode === 'daily' ? (
                            <View style={{ gap: 8, marginBottom: 10 }}>
                                <View style={styles.toolbarRow}>
                                    <Pressable
                                        onPress={() => setShowDatePicker(true)}
                                        style={[styles.dateBtn, { flex: 1 }]}
                                    >
                                        <View style={styles.dateBtnLeft}>
                                            <Calendar size={16} color={COLORS.primary} />
                                            <Text style={styles.dateBtnValue}>{formatDateShort(selectedDate)}</Text>
                                        </View>
                                    </Pressable>
                                    <View style={styles.navGroup}>
                                        <Pressable
                                            onPress={() => setSelectedDate((d) => shiftDateStr(d, -1))}
                                            style={styles.navIconBtn}
                                        >
                                            <ChevronLeft size={16} color={COLORS.textPrimary} />
                                        </Pressable>
                                        <Pressable
                                            onPress={() => setSelectedDate(todayStr)}
                                            style={styles.navTodayBtn}
                                        >
                                            <Text style={styles.navTodayText}>Today</Text>
                                        </Pressable>
                                        <Pressable
                                            onPress={() =>
                                                setSelectedDate((d) => {
                                                    const next = shiftDateStr(d, 1);
                                                    return next > todayStr ? todayStr : next;
                                                })
                                            }
                                            style={styles.navIconBtn}
                                        >
                                            <ChevronRight size={16} color={COLORS.textPrimary} />
                                        </Pressable>
                                    </View>
                                </View>

                                {showDatePicker && (
                                    <DateTimePicker
                                        value={new Date(`${selectedDate}T00:00:00`)}
                                        mode="date"
                                        maximumDate={new Date()}
                                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                        onChange={(_, chosen) => {
                                            if (Platform.OS !== 'ios') setShowDatePicker(false);
                                            if (chosen) {
                                                const y = chosen.getFullYear();
                                                const m = String(chosen.getMonth() + 1).padStart(2, '0');
                                                const d = String(chosen.getDate()).padStart(2, '0');
                                                setSelectedDate(`${y}-${m}-${d}`);
                                            }
                                        }}
                                    />
                                )}
                            </View>
                        ) : (
                            <FloatingSelect
                                label="Month"
                                icon={Calendar}
                                value={selectedMonth}
                                options={monthOptions}
                                onChange={setSelectedMonth}
                            />
                        )}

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
                            label="Designation"
                            icon={User}
                            value={designation}
                            options={designationOptions}
                            onChange={setDesignation}
                        />

                        {viewMode === 'daily' && (
                            <FloatingSelect
                                label="Attendance Status"
                                icon={Clock}
                                value={statusFilter}
                                options={DAILY_STATUS_OPTIONS}
                                onChange={setStatusFilter}
                            />
                        )}

                        <View style={styles.searchBox}>
                            <Search size={16} color={COLORS.textPlaceholder} />
                            <TextInput
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                placeholder="Search staff name or ID..."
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

                    {/* Summary Strip */}
                    {viewMode === 'daily' ? (
                        <View style={styles.metricsGrid}>
                            <View style={styles.metricTile}>
                                <Text style={styles.metricLabel}>Present</Text>
                                <Text style={[styles.metricValue, { color: COLORS.successText }]}>
                                    {dailyStats.present} / {dailyStats.total}
                                </Text>
                            </View>
                            <View style={styles.metricTile}>
                                <Text style={styles.metricLabel}>Late / Absent</Text>
                                <Text style={[styles.metricValue, { color: COLORS.warningText }]}>
                                    {dailyStats.late}L · {dailyStats.absent}A
                                </Text>
                            </View>
                        </View>
                    ) : (
                        <View style={styles.metricsGrid}>
                            <View style={styles.metricTileThird}>
                                <Text style={styles.metricLabel}>Staff</Text>
                                <Text style={styles.metricValue}>{monthlyStats.count}</Text>
                            </View>
                            <View style={styles.metricTileThird}>
                                <Text style={styles.metricLabel}>Avg Rate</Text>
                                <Text style={[styles.metricValue, { color: COLORS.primary }]}>
                                    {monthlyStats.avgRate}%
                                </Text>
                            </View>
                            <View style={styles.metricTileThird}>
                                <Text style={styles.metricLabel}>Lates / Abs</Text>
                                <Text style={[styles.metricValue, { color: COLORS.warningText, fontSize: 17 }]}>
                                    {monthlyStats.lates} / {monthlyStats.absents}
                                </Text>
                            </View>
                        </View>
                    )}

                    {errorMsg && (
                        <View style={styles.errorBanner}>
                            <Text style={styles.errorBannerText}>{errorMsg}</Text>
                        </View>
                    )}

                    {/* List Body */}
                    {isLoading ? (
                        <View style={{ gap: 10 }}>
                            {[0, 1, 2, 3].map((i) => (
                                <View key={i} style={styles.listItemCard}>
                                    <SkeletonBox height={18} width="65%" />
                                    <SkeletonBox height={14} width="45%" />
                                    <SkeletonBox height={42} />
                                </View>
                            ))}
                        </View>
                    ) : viewMode === 'daily' ? (
                        dailyEmployees.length === 0 ? (
                            <View style={styles.card}>
                                <View style={styles.emptyBox}>
                                    <CalendarCheck size={28} color={COLORS.textMuted} />
                                    <Text style={styles.emptyTitle}>No Daily Records</Text>
                                    <Text style={styles.emptySubtitle}>
                                        Try adjusting filters or selecting a different date.
                                    </Text>
                                </View>
                            </View>
                        ) : (
                            dailyEmployees.map((row, idx) => {
                                const emp = row.user || {};
                                const tone = getStatusTone(row.status);
                                const missingOut =
                                    row.isMissingCheckout ||
                                    (row.punches?.length > 0 && row.punches.length % 2 !== 0) ||
                                    (!row.lastOut && Boolean(row.firstIn));

                                return (
                                    <View key={emp.id || emp.userId || String(idx)} style={styles.listItemCard}>
                                        <View style={styles.itemTopRow}>
                                            {renderAvatar(emp)}
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.itemTitle} numberOfLines={1}>
                                                    {emp.name}
                                                </Text>
                                                <Text style={styles.itemSubtitle} numberOfLines={1}>
                                                    {emp.designation || 'Staff'} · ID {emp.userId}
                                                </Text>
                                            </View>
                                            <View
                                                style={[
                                                    styles.statusBadge,
                                                    { backgroundColor: tone.bg, borderColor: tone.border }
                                                ]}
                                            >
                                                <Text style={[styles.statusBadgeText, { color: tone.text }]}>
                                                    {row.status}
                                                    {row.lateMinutes > 0 ? ` +${row.lateMinutes}m` : ''}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.kvGrid}>
                                            <View style={styles.kvBox}>
                                                <Text style={styles.kvLabel}>In / Out</Text>
                                                <Text style={styles.kvValue} numberOfLines={1}>
                                                    {row.firstIn ? formatTime12Hour(row.firstIn) : '--'}
                                                    {' → '}
                                                    {missingOut ? 'Missing' : row.lastOut ? formatTime12Hour(row.lastOut) : '--'}
                                                </Text>
                                            </View>
                                            <View style={styles.kvBox}>
                                                <Text style={styles.kvLabel}>Net Work</Text>
                                                <Text style={styles.kvValue} numberOfLines={1}>
                                                    {row.netWorkingHoursFormatted || '—'}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.itemActionsRow}>
                                            <Pressable
                                                onPress={() => openTripModal(row)}
                                                style={[
                                                    styles.smallBtn,
                                                    (row.tripsOutside || 0) > 0 && styles.smallBtnWarning
                                                ]}
                                            >
                                                <LogOut
                                                    size={13}
                                                    color={(row.tripsOutside || 0) > 0 ? COLORS.warningText : COLORS.textSecondary}
                                                />
                                                <Text
                                                    style={[
                                                        styles.smallBtnText,
                                                        (row.tripsOutside || 0) > 0 && styles.smallBtnTextWarning
                                                    ]}
                                                >
                                                    {row.tripsOutside || 0} trips ({row.outsideFormatted || '0m'})
                                                </Text>
                                            </Pressable>

                                            <Pressable
                                                onPress={() => openSlipModal(emp)}
                                                style={[styles.smallBtn, styles.smallBtnPrimary]}
                                            >
                                                <Calendar size={13} color={COLORS.primary} />
                                                <Text style={[styles.smallBtnText, styles.smallBtnTextPrimary]}>
                                                    Monthly Slip
                                                </Text>
                                            </Pressable>
                                        </View>
                                    </View>
                                );
                            })
                        )
                    ) : monthlyEmployees.length === 0 ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <CalendarCheck size={28} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No Monthly Summary</Text>
                                <Text style={styles.emptySubtitle}>
                                    No staff records matched for {formatYearMonthLabel(selectedMonth)}.
                                </Text>
                            </View>
                        </View>
                    ) : (
                        monthlyEmployees.map((row, idx) => {
                            const emp = row.user || {};
                            const s = row.summary || {};
                            const rate = s.attendanceRate || 0;
                            const lessMins = computeLessMinutes(row);
                            const rateColor =
                                rate < 70
                                    ? COLORS.dangerText
                                    : rate < 85
                                        ? COLORS.warningText
                                        : COLORS.primary;

                            return (
                                <View key={emp.id || emp.userId || String(idx)} style={styles.listItemCard}>
                                    <View style={styles.itemTopRow}>
                                        {renderAvatar(emp)}
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.itemTitle} numberOfLines={1}>
                                                {emp.name}
                                            </Text>
                                            <Text style={styles.itemSubtitle} numberOfLines={1}>
                                                {emp.designation || 'Staff'} · ID {emp.userId}
                                            </Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.statusBadge,
                                                { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primaryBorder }
                                            ]}
                                        >
                                            <Text style={[styles.statusBadgeText, { color: rateColor }]}>
                                                {rate}%
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.progressTrack}>
                                        <View
                                            style={[
                                                styles.progressFill,
                                                {
                                                    width: `${Math.min(100, Math.max(0, rate))}%`,
                                                    backgroundColor: rateColor
                                                }
                                            ]}
                                        />
                                    </View>

                                    <View style={styles.kvGrid}>
                                        <View style={styles.kvBox}>
                                            <Text style={styles.kvLabel}>Present</Text>
                                            <Text style={styles.kvValue}>
                                                {s.presentDays || 0} / {s.workingDays || 0}d
                                            </Text>
                                        </View>
                                        <View style={styles.kvBox}>
                                            <Text style={styles.kvLabel}>Late / Abs</Text>
                                            <Text style={styles.kvValue}>
                                                {s.lateDays || 0}L · {s.absentDays || 0}A
                                            </Text>
                                        </View>
                                        <View style={styles.kvBox}>
                                            <Text style={styles.kvLabel}>Kam Mins</Text>
                                            <Text
                                                style={[
                                                    styles.kvValue,
                                                    { color: lessMins > 0 ? COLORS.warningText : COLORS.textPrimary }
                                                ]}
                                            >
                                                {lessMins}m
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.itemActionsRow}>
                                        <Text style={styles.itemMeta}>
                                            On-Time: {s.onTimeDays || 0} · Trips: {s.totalOutsideMinutes || 0}m
                                        </Text>
                                        <Pressable
                                            onPress={() => openSlipModal(emp)}
                                            style={[styles.smallBtn, styles.smallBtnPrimary]}
                                        >
                                            <Calendar size={13} color={COLORS.primary} />
                                            <Text style={[styles.smallBtnText, styles.smallBtnTextPrimary]}>
                                                Attendance Slip
                                            </Text>
                                        </Pressable>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </ScrollView>
            </PermissionGate>

            {/* Trips & Punch Transactions Modal */}
            <BottomSheetModal visible={Boolean(tripRecord)} onClose={() => setTripRecord(null)}>
                <View style={styles.modalHeader}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.modalTitle} numberOfLines={1}>
                            {tripRecord?.user?.name || 'Daily Punches'}
                        </Text>
                        <Text style={styles.itemMeta}>{formatDateFull(selectedDate)}</Text>
                    </View>
                    <Pressable onPress={() => setTripRecord(null)} hitSlop={8}>
                        <X size={20} color={COLORS.textPrimary} />
                    </Pressable>
                </View>

                <BottomSheetScrollView showsVerticalScrollIndicator={false}>
                    <Text style={styles.fieldLabel}>Out-of-Premises Excursions ({modalTrips.length})</Text>
                    {modalTrips.length === 0 ? (
                        <Text style={[styles.itemMeta, { marginBottom: 10 }]}>
                            No intermediate out-of-premises trips recorded.
                        </Text>
                    ) : (
                        <View style={{ gap: 6, marginBottom: 12 }}>
                            {modalTrips.map((tr, i) => (
                                <View key={i} style={[styles.kvBox, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
                                    <Text style={styles.detailValue}>
                                        Trip #{i + 1}: {formatTime12Hour(tr.leftAt)} → {formatTime12Hour(tr.returnedAt)}
                                    </Text>
                                    <Text style={[styles.detailValue, { color: COLORS.warningText }]}>
                                        -{tr.durationFormatted}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    )}

                    <Text style={styles.fieldLabel}>Biometric Scan Timeline</Text>
                    {tripLogsLoading ? (
                        <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 14 }} />
                    ) : tripLogs.length > 0 ? (
                        tripLogs.map((log, i) => (
                            <View key={log.id || String(i)} style={styles.detailRow}>
                                <Text style={styles.detailLabel}>
                                    #{i + 1} · {log.verifyType || 'Biometric'}
                                    {log.isVoided ? ' (Voided)' : ''}
                                </Text>
                                <Text style={styles.detailValue}>
                                    {formatTime12Hour(String(log.timestamp || '').slice(11, 19))}
                                </Text>
                            </View>
                        ))
                    ) : (
                        <View style={styles.punchPillRow}>
                            {(tripRecord?.punches || []).map((p, i) => (
                                <View key={`${p}-${i}`} style={styles.punchPill}>
                                    <Text style={styles.punchPillText}>{formatTime12Hour(p)}</Text>
                                </View>
                            ))}
                        </View>
                    )}
                </BottomSheetScrollView>
            </BottomSheetModal>

            {/* Employee Monthly Attendance Slip Modal */}
            <BottomSheetModal visible={Boolean(slipUser)} onClose={() => setSlipUser(null)}>
                <View style={styles.modalHeader}>
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        {slipUser && renderAvatar(slipUser)}
                        <View style={{ flex: 1 }}>
                            <Text style={styles.modalTitle} numberOfLines={1}>
                                {slipUser?.name || 'Attendance Slip'}
                            </Text>
                            <Text style={styles.itemMeta}>
                                {slipUser?.designation || 'Staff'} · ID {slipUser?.userId}
                            </Text>
                        </View>
                    </View>
                    <Pressable onPress={() => setSlipUser(null)} hitSlop={8}>
                        <X size={20} color={COLORS.textPrimary} />
                    </Pressable>
                </View>

                {slipError && (
                    <View style={styles.errorBanner}>
                        <Text style={styles.errorBannerText}>{slipError}</Text>
                    </View>
                )}

                {slipLoading ? (
                    <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 24 }} />
                ) : slipReport ? (
                    <BottomSheetScrollView showsVerticalScrollIndicator={false}>
                        <View style={[styles.kvGrid, { marginBottom: 10 }]}>
                            <View style={styles.kvBox}>
                                <Text style={styles.kvLabel}>Present</Text>
                                <Text style={[styles.kvValue, { color: COLORS.successText }]}>
                                    {slipReport.summary?.presentDays || 0}/{slipReport.summary?.workingDays || 0}d
                                </Text>
                            </View>
                            <View style={styles.kvBox}>
                                <Text style={styles.kvLabel}>Late / Abs</Text>
                                <Text style={styles.kvValue}>
                                    {slipReport.summary?.lateDays || 0}L · {slipReport.summary?.absentDays || 0}A
                                </Text>
                            </View>
                            <View style={styles.kvBox}>
                                <Text style={styles.kvLabel}>Rate</Text>
                                <Text style={[styles.kvValue, { color: COLORS.primary }]}>
                                    {slipReport.summary?.attendanceRate || 0}%
                                </Text>
                            </View>
                        </View>

                        {(slipReport.dailyRecords || []).map((rec) => {
                            const tone = getStatusTone(rec.status);
                            return (
                                <View key={rec.date} style={styles.detailRow}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.detailValue}>{formatDateShort(rec.date)}</Text>
                                        <Text style={styles.itemMeta}>
                                            {rec.firstIn
                                                ? `${formatTime12Hour(rec.firstIn)} → ${formatTime12Hour(rec.lastOut)}`
                                                : rec.status}
                                        </Text>
                                    </View>
                                    <View
                                        style={[
                                            styles.statusBadge,
                                            { backgroundColor: tone.bg, borderColor: tone.border }
                                        ]}
                                    >
                                        <Text style={[styles.statusBadgeText, { color: tone.text }]}>
                                            {rec.status}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })}
                    </BottomSheetScrollView>
                ) : null}
            </BottomSheetModal>
        </SafeAreaView>
    );
}

export default AttendanceReportsScreen;
