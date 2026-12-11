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
    AlertCircle,
    ArrowLeft,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Clock,
    Fingerprint,
    LayoutGrid,
    List,
    RefreshCw,
    ShieldAlert,
    X
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { BottomSheetModal, BottomSheetScrollView } from '../../components/BottomSheetModal/BottomSheetModal';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './attendance.styles';
import {
    formatDateFull,
    formatTime12Hour,
    formatTimeShort,
    getDayMeta,
    getLocalTodayStr,
    getMonthLabel,
    getMonthRange,
    getStatusTone
} from './attendanceUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function MyAttendanceScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const todayStr = useMemo(() => getLocalTodayStr(), []);

    const [cursorMonth, setCursorMonth] = useState(() => {
        const now = new Date();
        return { year: now.getFullYear(), monthIndex: now.getMonth() };
    });
    const [viewMode, setViewMode] = useState('grid');
    const [reportData, setReportData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);
    const [selectedDay, setSelectedDay] = useState(null);
    const [detailDay, setDetailDay] = useState(null);

    const { startDate, endDate } = useMemo(
        () => getMonthRange(cursorMonth.year, cursorMonth.monthIndex),
        [cursorMonth]
    );

    const fetchAttendance = useCallback(async (isPull = false) => {
        const targetUserId = user?.bioUserId || user?.userId || user?.id;
        if (!targetUserId) {
            setIsLoading(false);
            setErrorMsg('No staff biometric ID linked to your account.');
            return;
        }
        if (isPull) setRefreshing(true);
        else setIsLoading(true);
        setErrorMsg(null);

        try {
            const res = await apiClient.get(
                `/api/reports/profile-attendance?userId=${encodeURIComponent(
                    targetUserId
                )}&startDate=${startDate}&endDate=${endDate}`
            );
            if (res?.success && res.report) {
                setReportData(res.report);
                const records = res.report.dailyRecords || [];
                if (records.length > 0) {
                    const todayRec = records.find((r) => r.date === todayStr);
                    setSelectedDay(todayRec || records[records.length - 1]);
                } else {
                    setSelectedDay(null);
                }
            } else {
                setErrorMsg(res?.error || 'Failed to load attendance calendar.');
            }
        } catch (err) {
            setErrorMsg(err?.message || 'Unable to load personal attendance.');
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }, [user, startDate, endDate, todayStr]);

    useEffect(() => {
        fetchAttendance();
    }, [fetchAttendance]);

    const stepMonth = (delta) => {
        setCursorMonth((prev) => {
            const d = new Date(prev.year, prev.monthIndex + delta, 1);
            return { year: d.getFullYear(), monthIndex: d.getMonth() };
        });
    };

    const jumpCurrentMonth = () => {
        const now = new Date();
        setCursorMonth({ year: now.getFullYear(), monthIndex: now.getMonth() });
    };

    const calendarCells = useMemo(() => {
        const records = reportData?.dailyRecords || [];
        if (records.length === 0) return [];
        const firstDow = getDayMeta(records[0].date).dayOfWeek;
        const leadingPads = Array.from({ length: firstDow }, (_, idx) => ({
            isEmpty: true,
            key: `pad-start-${idx}`
        }));
        const raw = [
            ...leadingPads,
            ...records.map((rec) => ({ ...rec, isEmpty: false, key: rec.date }))
        ];
        const trailingCount = (7 - (raw.length % 7)) % 7;
        const trailingPads = Array.from({ length: trailingCount }, (_, idx) => ({
            isEmpty: true,
            key: `pad-end-${idx}`
        }));
        return [...raw, ...trailingPads];
    }, [reportData]);

    const summary = reportData?.summary || {
        workingDays: 0,
        presentDays: 0,
        onTimeDays: 0,
        lateDays: 0,
        totalLateMinutes: 0,
        absentDays: 0,
        attendanceRate: 0
    };
    const userProfile = reportData?.user || user || {};

    return (
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
                        <ArrowLeft size={19} color={COLORS.textPrimary} />
                    </Pressable>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.headerTitle} numberOfLines={1}>My Attendance</Text>
                        <Text style={styles.headerSubtitle} numberOfLines={1}>
                            {userProfile.name || 'Personal Punch Calendar'}
                        </Text>
                    </View>
                </View>
                <Pressable
                    onPress={() => fetchAttendance()}
                    disabled={isLoading}
                    style={styles.iconActionBtn}
                    accessibilityLabel="Refresh attendance"
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : (
                        <RefreshCw size={17} color={COLORS.textPrimary} />
                    )}
                </Pressable>
            </View>

            <PermissionGate
                permission="my-attendance"
                fallback={
                    <View style={styles.deniedCard}>
                        <ShieldAlert size={32} color={COLORS.dangerText} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to view personal attendance.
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
                            onRefresh={() => fetchAttendance(true)}
                            colors={[COLORS.primary]}
                            tintColor={COLORS.primary}
                        />
                    }
                >
                    {/* Shift Info Banner */}
                    <View style={styles.bannerCard}>
                        <View style={styles.bannerRow}>
                            <Clock size={16} color={COLORS.primary} />
                            <Text style={styles.bannerTitle} numberOfLines={1}>
                                {userProfile.designation || 'Staff'} • {userProfile.instituteName || 'Main Campus'}
                            </Text>
                        </View>
                        <Text style={styles.bannerText}>
                            Shift: {formatTime12Hour(userProfile.shiftStartTime || '09:00:00')} –{' '}
                            {formatTime12Hour(userProfile.shiftEndTime || '17:00:00')} (Grace:{' '}
                            {userProfile.allowedLateMins ?? 10}m)
                        </Text>
                    </View>

                    {errorMsg && (
                        <View style={styles.errorBanner}>
                            <Text style={styles.errorBannerText}>{errorMsg}</Text>
                        </View>
                    )}

                    {/* Summary Metrics */}
                    <View style={styles.metricsGrid}>
                        <View style={styles.metricTileThird}>
                            <Text style={styles.metricLabel}>Working</Text>
                            <Text style={styles.metricValue}>{summary.workingDays}</Text>
                            <Text style={styles.metricSub}>days</Text>
                        </View>
                        <View style={styles.metricTileThird}>
                            <Text style={styles.metricLabel}>Present</Text>
                            <Text style={[styles.metricValue, { color: COLORS.successText }]}>
                                {summary.presentDays}
                            </Text>
                            <Text style={styles.metricSub}>{summary.onTimeDays} on-time</Text>
                        </View>
                        <View style={styles.metricTileThird}>
                            <Text style={styles.metricLabel}>Rate</Text>
                            <Text style={[styles.metricValue, { color: COLORS.primary }]}>
                                {summary.attendanceRate ?? 0}%
                            </Text>
                            <Text style={styles.metricSub}>monthly</Text>
                        </View>
                        <View style={styles.metricTile}>
                            <Text style={styles.metricLabel}>Late Incidents</Text>
                            <Text style={[styles.metricValue, { color: COLORS.warningText }]}>
                                {summary.lateDays}
                            </Text>
                            <Text style={styles.metricSub}>
                                {summary.totalLateMinutes || 0} mins total
                            </Text>
                        </View>
                        <View style={styles.metricTile}>
                            <Text style={styles.metricLabel}>Absents</Text>
                            <Text style={[styles.metricValue, { color: COLORS.dangerText }]}>
                                {summary.absentDays}
                            </Text>
                            <Text style={styles.metricSub}>unmarked / absent</Text>
                        </View>
                    </View>

                    {/* Calendar Controls + Grid / Agenda */}
                    <View style={styles.card}>
                        <View style={styles.toolbarRow}>
                            <Text style={styles.sectionTitle} numberOfLines={1}>
                                {getMonthLabel(cursorMonth.year, cursorMonth.monthIndex)}
                            </Text>
                            <View style={styles.navGroup}>
                                <Pressable onPress={() => stepMonth(-1)} style={styles.navIconBtn}>
                                    <ChevronLeft size={16} color={COLORS.textPrimary} />
                                </Pressable>
                                <Pressable onPress={jumpCurrentMonth} style={styles.navTodayBtn}>
                                    <Text style={styles.navTodayText}>Today</Text>
                                </Pressable>
                                <Pressable onPress={() => stepMonth(1)} style={styles.navIconBtn}>
                                    <ChevronRight size={16} color={COLORS.textPrimary} />
                                </Pressable>
                            </View>
                        </View>

                        <View style={styles.tabRow}>
                            <Pressable
                                onPress={() => setViewMode('grid')}
                                style={[styles.tabBtn, viewMode === 'grid' && styles.tabBtnActive]}
                            >
                                <LayoutGrid
                                    size={14}
                                    color={viewMode === 'grid' ? COLORS.primary : COLORS.textMuted}
                                />
                                <Text style={[styles.tabBtnText, viewMode === 'grid' && styles.tabBtnTextActive]}>
                                    Calendar Grid
                                </Text>
                            </Pressable>
                            <Pressable
                                onPress={() => setViewMode('list')}
                                style={[styles.tabBtn, viewMode === 'list' && styles.tabBtnActive]}
                            >
                                <List
                                    size={14}
                                    color={viewMode === 'list' ? COLORS.primary : COLORS.textMuted}
                                />
                                <Text style={[styles.tabBtnText, viewMode === 'list' && styles.tabBtnTextActive]}>
                                    Agenda List
                                </Text>
                            </Pressable>
                        </View>

                        {isLoading ? (
                            <View style={{ gap: 10, paddingVertical: 8 }}>
                                <SkeletonBox height={160} borderRadius={12} />
                                <SkeletonBox height={68} borderRadius={12} />
                            </View>
                        ) : calendarCells.length === 0 ? (
                            <View style={styles.emptyBox}>
                                <AlertCircle size={26} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No Attendance Records</Text>
                                <Text style={styles.emptySubtitle}>
                                    No attendance entries recorded for this period.
                                </Text>
                            </View>
                        ) : viewMode === 'grid' ? (
                            <>
                                <View style={styles.weekdaysRow}>
                                    {WEEKDAYS.map((day, dIdx) => (
                                        <View
                                            key={day}
                                            style={[
                                                styles.weekdayCell,
                                                dIdx < 6 && styles.tableCellRightBorder
                                            ]}
                                        >
                                            <Text style={styles.weekdayText}>{day}</Text>
                                        </View>
                                    ))}
                                </View>

                                <View style={styles.calendarGrid}>
                                    {(() => {
                                        const totalRows = Math.ceil(calendarCells.length / 7);
                                        return calendarCells.map((cell, cIdx) => {
                                            const col = cIdx % 7;
                                            const row = Math.floor(cIdx / 7);
                                            const borderStyle = [
                                                styles.calendarCell,
                                                col < 6 && styles.tableCellRightBorder,
                                                row < totalRows - 1 && styles.tableCellBottomBorder
                                            ];

                                            if (cell.isEmpty) {
                                                return (
                                                    <View key={cell.key} style={borderStyle}>
                                                        <View style={styles.calendarTile} />
                                                    </View>
                                                );
                                            }
                                            const meta = getDayMeta(cell.date);
                                            const tone = getStatusTone(cell.status);
                                            const isToday = cell.date === todayStr;
                                            const isSelected = selectedDay?.date === cell.date;
                                            const miniLabel =
                                                cell.status === 'On-Time' && cell.firstIn
                                                    ? formatTimeShort(cell.firstIn)
                                                    : cell.status === 'Late' && cell.lateMinutes > 0
                                                        ? `${cell.lateMinutes}m`
                                                        : tone.short;

                                            return (
                                                <View key={cell.key} style={borderStyle}>
                                                    <Pressable
                                                        onPress={() => setSelectedDay(cell)}
                                                        style={[
                                                            styles.calendarTile,
                                                            isSelected && styles.calendarTileSelected
                                                        ]}
                                                    >
                                                        <Text
                                                            style={[
                                                                styles.calendarDayNum,
                                                                isToday && styles.calendarDayToday
                                                            ]}
                                                        >
                                                            {meta.dayNum}
                                                        </Text>
                                                        <View
                                                            style={[
                                                                styles.calendarMiniPill,
                                                                { backgroundColor: tone.bg }
                                                            ]}
                                                        >
                                                            <Text
                                                                style={[
                                                                    styles.calendarMiniText,
                                                                    { color: tone.text }
                                                                ]}
                                                                numberOfLines={1}
                                                            >
                                                                {miniLabel}
                                                            </Text>
                                                        </View>
                                                    </Pressable>
                                                </View>
                                            );
                                        });
                                    })()}
                                </View>

                                {selectedDay && (
                                    <View style={[styles.listItemCard, { backgroundColor: COLORS.canvas, marginTop: 4 }]}>
                                        <View style={styles.itemTopRow}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.itemTitle} numberOfLines={1}>
                                                    {formatDateFull(selectedDay.date)}
                                                </Text>
                                                <Text style={styles.itemSubtitle}>
                                                    {selectedDay.date === todayStr
                                                        ? 'Today'
                                                        : selectedDay.isFuture
                                                            ? 'Upcoming Date'
                                                            : 'Recorded Attendance'}
                                                </Text>
                                            </View>
                                            {(() => {
                                                const tone = getStatusTone(selectedDay.status);
                                                return (
                                                    <View
                                                        style={[
                                                            styles.statusBadge,
                                                            { backgroundColor: tone.bg, borderColor: tone.border }
                                                        ]}
                                                    >
                                                        <Text style={[styles.statusBadgeText, { color: tone.text }]}>
                                                            {selectedDay.status || '—'}
                                                            {selectedDay.lateMinutes > 0
                                                                ? ` (+${selectedDay.lateMinutes}m)`
                                                                : ''}
                                                        </Text>
                                                    </View>
                                                );
                                            })()}
                                        </View>

                                        <View style={styles.kvGrid}>
                                            <View style={styles.kvBox}>
                                                <Text style={styles.kvLabel}>First In</Text>
                                                <Text style={[styles.kvValue, { color: COLORS.primary }]}>
                                                    {formatTime12Hour(selectedDay.firstIn)}
                                                </Text>
                                            </View>
                                            <View style={styles.kvBox}>
                                                <Text style={styles.kvLabel}>Last Out</Text>
                                                <Text style={styles.kvValue}>
                                                    {formatTime12Hour(selectedDay.lastOut)}
                                                </Text>
                                            </View>
                                            <View style={styles.kvBox}>
                                                <Text style={styles.kvLabel}>Net Work</Text>
                                                <Text style={styles.kvValue}>
                                                    {selectedDay.netWorkingHoursFormatted || selectedDay.netWorkingHours || '—'}
                                                </Text>
                                            </View>
                                        </View>

                                        <Pressable
                                            onPress={() => setDetailDay(selectedDay)}
                                            style={[styles.smallBtn, styles.smallBtnPrimary, { alignSelf: 'flex-start', paddingVertical: 7 }]}
                                        >
                                            <Fingerprint size={14} color={COLORS.primary} />
                                            <Text style={[styles.smallBtnText, styles.smallBtnTextPrimary]}>
                                                View Punch Logs ({selectedDay.allPunches?.length || 0})
                                            </Text>
                                        </Pressable>
                                    </View>
                                )}
                            </>
                        ) : (
                            <View style={{ gap: 8 }}>
                                {(reportData?.dailyRecords || []).map((rec) => {
                                    const tone = getStatusTone(rec.status);
                                    const isToday = rec.date === todayStr;
                                    return (
                                        <Pressable
                                            key={rec.date}
                                            onPress={() => setDetailDay(rec)}
                                            style={[
                                                styles.listItemCard,
                                                { backgroundColor: isToday ? COLORS.primarySoft : COLORS.canvas }
                                            ]}
                                        >
                                            <View style={styles.itemTopRow}>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={styles.itemTitle} numberOfLines={1}>
                                                        {formatDateFull(rec.date)}
                                                    </Text>
                                                    <Text style={styles.itemSubtitle}>
                                                        {rec.firstIn
                                                            ? `In: ${formatTime12Hour(rec.firstIn)}  ·  Out: ${formatTime12Hour(rec.lastOut)}`
                                                            : 'No biometric scans'}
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
                                                        {rec.lateMinutes > 0 ? ` +${rec.lateMinutes}m` : ''}
                                                    </Text>
                                                </View>
                                            </View>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}
                    </View>
                </ScrollView>
            </PermissionGate>

            <BottomSheetModal visible={Boolean(detailDay)} onClose={() => setDetailDay(null)}>
                <View style={styles.modalHeader}>
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Calendar size={18} color={COLORS.primary} />
                        <Text style={styles.modalTitle} numberOfLines={1}>
                            {detailDay ? formatDateFull(detailDay.date) : ''}
                        </Text>
                    </View>
                    <Pressable onPress={() => setDetailDay(null)} hitSlop={8}>
                        <X size={20} color={COLORS.textPrimary} />
                    </Pressable>
                </View>

                {detailDay && (
                    <BottomSheetScrollView showsVerticalScrollIndicator={false}>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Status</Text>
                            <Text style={styles.detailValue}>
                                {detailDay.status || '—'}
                                {detailDay.lateMinutes > 0 ? ` (${detailDay.lateMinutes}m late)` : ''}
                            </Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Scheduled Shift</Text>
                            <Text style={styles.detailValue}>
                                {formatTime12Hour(detailDay.shiftStartTime || userProfile.shiftStartTime || '09:00:00')} –{' '}
                                {formatTime12Hour(detailDay.shiftEndTime || userProfile.shiftEndTime || '17:00:00')}
                            </Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>First Check-In</Text>
                            <Text style={[styles.detailValue, { color: COLORS.primary }]}>
                                {formatTime12Hour(detailDay.firstIn)}
                            </Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Last Check-Out</Text>
                            <Text style={styles.detailValue}>{formatTime12Hour(detailDay.lastOut)}</Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Out of Premises</Text>
                            <Text style={styles.detailValue}>
                                {detailDay.tripsOutside || 0} trips ({detailDay.outsideFormatted || '0m'})
                            </Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Net Working Time</Text>
                            <Text style={styles.detailValue}>
                                {detailDay.netWorkingHoursFormatted || detailDay.netWorkingHours || '0h 0m'}
                            </Text>
                        </View>

                        <View style={{ paddingTop: 12, paddingBottom: 8 }}>
                            <Text style={styles.fieldLabel}>
                                Biometric Timestamp Logs ({detailDay.allPunches?.length || 0})
                            </Text>
                            {detailDay.allPunches?.length > 0 ? (
                                <View style={styles.punchPillRow}>
                                    {detailDay.allPunches.map((p, idx) => (
                                        <View key={`${p}-${idx}`} style={styles.punchPill}>
                                            <Text style={styles.punchPillText}>{formatTime12Hour(p)}</Text>
                                        </View>
                                    ))}
                                </View>
                            ) : (
                                <Text style={styles.itemMeta}>No biometric scans recorded on this date.</Text>
                            )}
                        </View>
                    </BottomSheetScrollView>
                )}
            </BottomSheetModal>
        </SafeAreaView>
    );
}

export default MyAttendanceScreen;
