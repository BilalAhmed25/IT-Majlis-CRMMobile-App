import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    Pressable,
    Image,
    RefreshControl,
    Switch,
    Alert,
    ActivityIndicator
} from 'react-native';
import { BottomSheetModal, BottomSheetScrollView } from '../../components/BottomSheetModal/BottomSheetModal';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    Building2,
    ChevronLeft,
    ChevronRight,
    FileSpreadsheet,
    Search,
    User,
    X,
    Lock,
    CheckCircle2
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth, isITManager } from '../../context/AuthContext';
import { API_BASE_URL, apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { COLORS, FONTS } from '../../theme/theme.styles';
import { styles } from './gazette.styles';

const EN_MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
];

function getMonthRange(year, monthIndex) {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const lastDay = new Date(year, monthIndex + 1, 0).getDate();
    return {
        dateFrom: `${year}-${mm}-01`,
        dateTo: `${year}-${mm}-${String(lastDay).padStart(2, '0')}`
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

function getInitials(name) {
    if (!name) return 'ST';
    return String(name)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase();
}

function getResultLabel(item) {
    if (item?.isAbsent || item?.status === 'Absent') return 'Absent';
    if (item?.status === 'Pass' || Number(item?.percentage) >= 50) return 'Pass';
    return 'Fail';
}

function getKaifiyatStyle(item) {
    if (item?.isAbsent || item?.status === 'Absent') return styles.kaifiyatAbsent;
    if (item?.status === 'Pass' || Number(item?.percentage) >= 50) return styles.kaifiyatPass;
    return styles.kaifiyatFail;
}

export function GazetteScreen() {
    const router = useRouter();
    const { user, selectedInstituteId, hasPermission } = useAuth();
    const isMasterAdmin = useMemo(() => isITManager(user), [user]);

    const now = useMemo(() => new Date(), []);
    const [year, setYear] = useState(now.getFullYear());
    const [monthIndex, setMonthIndex] = useState(now.getMonth());

    const [institutes, setInstitutes] = useState([]);
    const [isLoadingInstitutes, setIsLoadingInstitutes] = useState(true);
    const [campusId, setCampusId] = useState(
        selectedInstituteId && selectedInstituteId !== 'all'
            ? selectedInstituteId
            : user?.instituteId || ''
    );

    const [teachers, setTeachers] = useState([]);
    const [teacherId, setTeacherId] = useState('all');
    const [isLoadingTeachers, setIsLoadingTeachers] = useState(true);

    const [report, setReport] = useState(null);
    const [englishNameMap, setEnglishNameMap] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [failedAvatars, setFailedAvatars] = useState({});
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [isPublishing, setIsPublishing] = useState(false);
    const [sendSmsOnPublish, setSendSmsOnPublish] = useState(false);

    useEffect(() => {
        let mounted = true;
        setIsLoadingInstitutes(true);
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
                if (list.length > 0 && !list.some((i) => i.id === campusId)) {
                    setCampusId(list[0].id);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (mounted) setIsLoadingInstitutes(false);
            });
        return () => {
            mounted = false;
        };
    }, [isMasterAdmin, user]);

    useEffect(() => {
        if (!hasPermission('monthly-reports')) return;
        let mounted = true;
        let url = '/api/students';
        if (campusId && campusId !== 'all') {
            url += `?instituteId=${encodeURIComponent(campusId)}`;
        }
        apiClient
            .get(url)
            .then((res) => {
                if (!mounted || !res?.success || !Array.isArray(res.students)) return;
                const map = {};
                res.students.forEach((s) => {
                    const enName = s.studentName || s.student_name;
                    const enFather = s.fatherName || s.father_name || '';
                    if (enName) {
                        const entry = { studentName: enName, fatherName: enFather };
                        if (s.id) map[String(s.id)] = entry;
                        if (s.regNo) map[String(s.regNo)] = entry;
                        if (s.reg_no) map[String(s.reg_no)] = entry;
                    }
                });
                setEnglishNameMap(map);
            })
            .catch(() => {});
        return () => {
            mounted = false;
        };
    }, [campusId, hasPermission]);

    useEffect(() => {
        if (!hasPermission('monthly-reports')) return;
        let mounted = true;
        setIsLoadingTeachers(true);
        let url = '/api/students/teachers';
        if (campusId && campusId !== 'all') {
            url += `?instituteId=${encodeURIComponent(campusId)}`;
        }
        apiClient
            .get(url)
            .then((res) => {
                if (!mounted) return;
                if (res?.success && Array.isArray(res.teachers)) {
                    setTeachers(res.teachers);
                } else {
                    setTeachers([]);
                }
                setTeacherId('all');
            })
            .catch(() => {
                if (mounted) setTeachers([]);
            })
            .finally(() => {
                if (mounted) setIsLoadingTeachers(false);
            });
        return () => {
            mounted = false;
        };
    }, [campusId, hasPermission]);

    const fetchRosterReport = useCallback(
        async (refresh = false) => {
            if (!hasPermission('monthly-reports')) return;
            if (refresh) setIsRefreshing(true);
            else setIsLoading(true);

            try {
                const { dateFrom, dateTo } = getMonthRange(year, monthIndex);
                let url = `/api/tests/monthly/teacher-roster-report?teacherId=${encodeURIComponent(
                    teacherId || 'all'
                )}&dateFrom=${dateFrom}&dateTo=${dateTo}`;
                if (campusId && campusId !== 'all') {
                    url += `&instituteId=${encodeURIComponent(campusId)}`;
                }
                const res = await apiClient.get(url);
                if (res?.success) {
                    setReport(res);
                    setFailedAvatars({});
                } else {
                    setReport(null);
                }
            } catch (_) {
                setReport(null);
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [year, monthIndex, teacherId, campusId, hasPermission]
    );

    useEffect(() => {
        fetchRosterReport(false);
    }, [fetchRosterReport]);

    const handlePublishResults = async () => {
        if (!hasPermission('monthly-reports') || isPublishing) return;
        setIsPublishing(true);
        try {
            const { dateFrom, dateTo } = getMonthRange(year, monthIndex);
            const res = await apiClient.post('/api/tests/monthly/publish', {
                instituteId: campusId || 'all',
                teacherId: teacherId || 'all',
                dateFrom,
                dateTo,
                sendSms: sendSmsOnPublish
            });
            if (res?.success) {
                const smsNote = res.smsQueuedCount > 0 ? ` (${res.smsQueuedCount} parent SMS queued)` : '';
                Alert.alert('Published', `Monthly exam results published successfully${smsNote}.`);
                await fetchRosterReport(true);
            } else {
                Alert.alert('Publish Failed', res?.error || 'Could not publish results.');
            }
        } catch (err) {
            Alert.alert('Error', err?.message || 'Could not reach server to publish results.');
        } finally {
            setIsPublishing(false);
        }
    };

    const handleUnpublishResults = async () => {
        if (!hasPermission('monthly-reports') || isPublishing) return;
        setIsPublishing(true);
        try {
            const { dateFrom, dateTo } = getMonthRange(year, monthIndex);
            const res = await apiClient.post('/api/tests/monthly/unpublish', {
                instituteId: campusId || 'all',
                teacherId: teacherId || 'all',
                dateFrom,
                dateTo
            });
            if (res?.success) {
                await fetchRosterReport(true);
            } else {
                Alert.alert('Error', res?.error || 'Could not unpublish results.');
            }
        } catch (err) {
            Alert.alert('Error', err?.message || 'Could not reach server.');
        } finally {
            setIsPublishing(false);
        }
    };

    const isAtCurrentMonth =
        year > now.getFullYear() ||
        (year === now.getFullYear() && monthIndex >= now.getMonth());

    const handlePrevMonth = () => {
        if (monthIndex === 0) {
            setYear((y) => y - 1);
            setMonthIndex(11);
        } else {
            setMonthIndex((m) => m - 1);
        }
    };

    const handleNextMonth = () => {
        if (isAtCurrentMonth) return;
        if (monthIndex === 11) {
            setYear((y) => y + 1);
            setMonthIndex(0);
        } else {
            setMonthIndex((m) => m + 1);
        }
    };

    const teacherOptions = useMemo(() => {
        const opts = [{ value: 'all', label: 'All Teachers' }];
        teachers.forEach((t) => {
            const idVal = String(t.user_id || t.userId || t.id);
            const labelText = t.name || t.name_urdu || t.nameUrdu || 'Teacher';
            opts.push({ value: idVal, label: labelText });
        });
        return opts;
    }, [teachers]);

    const getEnName = useCallback(
        (item) => {
            if (!item) return '';
            if (item.studentNameEn) return item.studentNameEn;
            const mapped =
                englishNameMap[String(item.studentId || item.id || '')] ||
                englishNameMap[String(item.regNo || '')];
            return mapped?.studentName || item.studentName || '';
        },
        [englishNameMap]
    );

    const getEnFather = useCallback(
        (item) => {
            if (!item) return '';
            if (item.fatherNameEn) return item.fatherNameEn;
            const mapped =
                englishNameMap[String(item.studentId || item.id || '')] ||
                englishNameMap[String(item.regNo || '')];
            return mapped?.fatherName || item.fatherName || '';
        },
        [englishNameMap]
    );

    const filteredStudents = useMemo(() => {
        const list = Array.isArray(report?.students) ? report.students : [];
        const q = searchQuery.trim().toLowerCase();
        return list.filter((s) => {
            if (statusFilter === 'pass' && (s.isAbsent || s.status !== 'Pass')) return false;
            if (statusFilter === 'fail' && (s.isAbsent || s.status === 'Pass')) return false;
            if (statusFilter === 'absent' && !s.isAbsent && s.status !== 'Absent') return false;
            if (!q) return true;
            return (
                String(getEnName(s)).toLowerCase().includes(q) ||
                String(s.studentName || '').toLowerCase().includes(q) ||
                String(s.regNo || '').toLowerCase().includes(q) ||
                String(s.darja || '').toLowerCase().includes(q)
            );
        });
    }, [report, searchQuery, statusFilter, getEnName]);

    const stats = report?.stats || {
        totalStudents: 0,
        evaluatedCount: 0,
        absentCount: 0,
        passCount: 0,
        failCount: 0,
        avgPercentage: 0
    };

    const selectedQuestions = useMemo(() => {
        if (!selectedStudent) return [];
        if (Array.isArray(selectedStudent.questions) && selectedStudent.questions.length > 0) {
            return selectedStudent.questions;
        }
        const qm = selectedStudent.questionMarks || {};
        const fallback = [];
        for (let i = 1; i <= 8; i++) {
            if (qm[`q${i}`] !== undefined) {
                fallback.push({
                    qNo: i,
                    title: `Question ${i}`,
                    maxMarks: 5,
                    obtained: qm[`q${i}`]
                });
            }
        }
        return fallback;
    }, [selectedStudent]);

    const selectedPhotoUri = resolvePhotoUri(selectedStudent?.photoUrl);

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
                        <Text style={styles.headerTitle}>Gazette &amp; Marksheets</Text>
                        <Text style={styles.headerSubtitle}>Monthly Exam Results</Text>
                    </View>
                </View>
            </View>

            <PermissionGate
                permission="monthly-reports"
                fallback={
                    <View style={styles.deniedCard}>
                        <Lock size={28} color={COLORS.textMuted} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to view monthly exam gazette &amp; marksheets.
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
                            onRefresh={() => fetchRosterReport(true)}
                            tintColor={COLORS.primary}
                        />
                    }
                >
                    <View style={styles.card}>
                        <View style={styles.sectionTitleRow}>
                            <FileSpreadsheet size={18} color={COLORS.primary} />
                            <Text style={styles.sectionTitle}>Gazette Filters</Text>
                        </View>

                        {isLoadingInstitutes ? (
                            (isMasterAdmin || (user?.instituteIds?.length || 0) > 1) && (
                                <SkeletonBox height={54} borderRadius={12} />
                            )
                        ) : (
                            institutes.length > 1 && (
                                <FloatingSelect
                                    label="Campus"
                                    icon={Building2}
                                    value={campusId}
                                    options={institutes.map((inst) => ({
                                        value: inst.id,
                                        label: inst.name || inst.code
                                    }))}
                                    onChange={(val) => setCampusId(val)}
                                    noMargin
                                />
                            )
                        )}

                        {isLoadingTeachers ? (
                            <SkeletonBox height={54} borderRadius={12} />
                        ) : (
                            <FloatingSelect
                                label="Teacher / Class"
                                icon={User}
                                value={teacherId}
                                options={teacherOptions}
                                onChange={(val) => setTeacherId(val)}
                                noMargin
                            />
                        )}

                        <View style={styles.monthBar}>
                            <Pressable
                                onPress={handlePrevMonth}
                                style={styles.monthArrowBtn}
                                accessibilityLabel="Previous month"
                            >
                                <ChevronLeft size={18} color={COLORS.textPrimary} />
                            </Pressable>
                            <View style={styles.monthLabelCol}>
                                <Text style={styles.monthLabelEn}>
                                    {EN_MONTHS[monthIndex]} {year}
                                </Text>
                            </View>
                            <Pressable
                                onPress={handleNextMonth}
                                disabled={isAtCurrentMonth}
                                style={[
                                    styles.monthArrowBtn,
                                    isAtCurrentMonth && { opacity: 0.38 }
                                ]}
                                accessibilityLabel="Next month"
                            >
                                <ChevronRight
                                    size={18}
                                    color={isAtCurrentMonth ? COLORS.textPlaceholder : COLORS.textPrimary}
                                />
                            </Pressable>
                        </View>
                    </View>

                    {!isLoading && report && !report.isPublished ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <Lock size={28} color={COLORS.warning || '#d97706'} />
                                <Text style={styles.emptyTitle}>Results Not Published Yet</Text>
                                <Text style={styles.emptySubtitle}>
                                    None of the mark sheets (present or absent) will appear until results are published.
                                </Text>
                                {report.pendingSummary ? (
                                    <Text style={[styles.emptySubtitle, { marginTop: 6, fontFamily: FONTS.semiBold, includeFontPadding: false }]}>
                                        Students: {report.pendingSummary.totalStudents || 0} • Graded: {report.pendingSummary.gradedCount || 0} • Remaining/Absent: {report.pendingSummary.ungradedCount || 0}
                                    </Text>
                                ) : null}
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border }}>
                                <Text style={{ fontSize: 13, fontFamily: FONTS.medium, includeFontPadding: false, color: COLORS.textPrimary }}>
                                    Notify parents via SMS on publish
                                </Text>
                                <Switch
                                    value={sendSmsOnPublish}
                                    onValueChange={setSendSmsOnPublish}
                                    trackColor={{ false: COLORS.border, true: COLORS.primaryBorder }}
                                    thumbColor={sendSmsOnPublish ? COLORS.primary : COLORS.surface}
                                />
                            </View>

                            <Pressable
                                onPress={handlePublishResults}
                                disabled={isPublishing}
                                style={{
                                    marginTop: 14,
                                    backgroundColor: COLORS.primary,
                                    borderRadius: 12,
                                    paddingVertical: 13,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexDirection: 'row',
                                    gap: 8,
                                    opacity: isPublishing ? 0.65 : 1
                                }}
                            >
                                {isPublishing ? (
                                    <ActivityIndicator size="small" color="#ffffff" />
                                ) : (
                                    <>
                                        <CheckCircle2 size={18} color="#ffffff" />
                                        <Text style={{ color: '#ffffff', fontSize: 14, fontFamily: FONTS.bold, includeFontPadding: false }}>
                                            Publish Results
                                        </Text>
                                    </>
                                )}
                            </Pressable>
                        </View>
                    ) : null}

                    {isLoading || report?.isPublished ? (
                    <>
                    {report?.isPublished ? (
                        <View style={[styles.card, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 }]}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                                <CheckCircle2 size={16} color={COLORS.primary} />
                                <Text style={{ fontSize: 12.5, fontFamily: FONTS.semiBold, includeFontPadding: false, color: COLORS.textPrimary }} numberOfLines={1}>
                                    Published{report?.publication?.publishedByName ? ` by ${report.publication.publishedByName}` : ''}
                                </Text>
                            </View>
                            <Pressable
                                onPress={handleUnpublishResults}
                                disabled={isPublishing}
                                style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: COLORS.canvas, borderWidth: 1, borderColor: COLORS.border }}
                            >
                                <Text style={{ fontSize: 11.5, fontFamily: FONTS.semiBold, includeFontPadding: false, color: COLORS.textSecondary }}>
                                    Unpublish
                                </Text>
                            </Pressable>
                        </View>
                    ) : null}

                    <View style={styles.statsCard}>
                        <View style={styles.statsHeaderRow}>
                            <Text style={styles.statsTitle} numberOfLines={1}>
                                Monthly Exam Gazette
                            </Text>
                            <Text style={styles.statsSubtitle}>
                                Pass Rate {stats.avgPercentage}%
                            </Text>
                        </View>
                        <View style={styles.statsGrid}>
                            <View style={styles.statBox}>
                                <Text style={styles.statValue}>
                                    {isLoading ? '—' : stats.totalStudents}
                                </Text>
                                <Text style={styles.statLabel}>Students</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statValue}>
                                    {isLoading ? '—' : stats.evaluatedCount}
                                </Text>
                                <Text style={styles.statLabel}>Graded</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statValue}>
                                    {isLoading ? '—' : stats.passCount}
                                </Text>
                                <Text style={styles.statLabel}>Pass</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statValue}>
                                    {isLoading ? '—' : stats.absentCount}
                                </Text>
                                <Text style={styles.statLabel}>Absent</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.card}>
                        <View style={styles.searchBox}>
                            <Search size={16} color={COLORS.textMuted} />
                            <TextInput
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                placeholder="Search student name or reg no..."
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
                                { id: 'pass', label: 'Pass' },
                                { id: 'fail', label: 'Fail' },
                                { id: 'absent', label: 'Absent' }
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

                        {isLoading ? (
                            <View>
                                {[0, 1, 2, 3].map((idx) => (
                                    <View key={idx} style={styles.rosterRow}>
                                        <SkeletonBox width={48} height={60} />
                                        <View style={styles.rosterInfoCol}>
                                            <SkeletonBox width="65%" height={15} />
                                            <SkeletonBox
                                                width="45%"
                                                height={12}
                                                style={styles.skeletonGap}
                                            />
                                        </View>
                                        <SkeletonBox width={54} height={24} />
                                    </View>
                                ))}
                            </View>
                        ) : filteredStudents.length === 0 ? (
                            <View style={styles.emptyBox}>
                                <FileSpreadsheet size={24} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No gazette records</Text>
                                <Text style={styles.emptySubtitle}>
                                    Try changing the teacher, month, or status filter.
                                </Text>
                            </View>
                        ) : (
                            <View>
                                {filteredStudents.map((item, idx) => {
                                    const photoUri = resolvePhotoUri(item.photoUrl);
                                    const showImg = Boolean(photoUri) && !failedAvatars[item.id];
                                    return (
                                        <Pressable
                                            key={item.id || `${item.regNo}_${idx}`}
                                            onPress={() => {
                                                setSelectedStudent(item);
                                            }}
                                            style={[
                                                styles.rosterRow,
                                                idx === filteredStudents.length - 1 &&
                                                    styles.rosterRowLast
                                            ]}
                                        >
                                            <View style={styles.rosterAvatar}>
                                                {showImg ? (
                                                    <Image
                                                        source={{ uri: photoUri }}
                                                        style={styles.rosterAvatarImg}
                                                        resizeMode="cover"
                                                        onError={() =>
                                                            setFailedAvatars((prev) => ({
                                                                ...prev,
                                                                [item.id]: true
                                                            }))
                                                        }
                                                    />
                                                ) : (
                                                    <Text style={styles.rosterAvatarInitials}>
                                                        {getInitials(getEnName(item))}
                                                    </Text>
                                                )}
                                            </View>

                                            <View style={styles.rosterInfoCol}>
                                                <Text style={styles.rosterName} numberOfLines={1}>
                                                    {getEnName(item)}
                                                </Text>
                                                <Text style={styles.rosterMeta} numberOfLines={1}>
                                                    {item.regNo} • {item.darja || '—'}
                                                </Text>
                                            </View>

                                            <View style={styles.rosterScoreCol}>
                                                <Text style={styles.rosterScore}>
                                                    {item.isAbsent
                                                        ? '—'
                                                        : `${item.obtainedMarks}/${item.totalMarks}`}
                                                </Text>
                                                {!item.isAbsent && (
                                                    <Text style={styles.rosterPct}>
                                                        {item.percentage}%
                                                    </Text>
                                                )}
                                                <Text style={getKaifiyatStyle(item)}>
                                                    {getResultLabel(item)}
                                                </Text>
                                            </View>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}
                    </View>
                    </>
                    ) : null}
                </ScrollView>
            </PermissionGate>

            <BottomSheetModal
                visible={Boolean(selectedStudent)}
                onClose={() => setSelectedStudent(null)}
            >
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Student Marksheet</Text>
                            <Pressable
                                onPress={() => setSelectedStudent(null)}
                                hitSlop={8}
                                accessibilityLabel="Close marksheet"
                            >
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>

                        {selectedStudent && (
                            <BottomSheetScrollView
                                contentContainerStyle={styles.modalScroll}
                                showsVerticalScrollIndicator={false}
                            >
                                <View style={styles.modalStudentBanner}>
                                    <View style={styles.modalAvatar}>
                                        {selectedPhotoUri && !failedAvatars[selectedStudent.id] ? (
                                            <Image
                                                source={{ uri: selectedPhotoUri }}
                                                style={styles.rosterAvatarImg}
                                                resizeMode="cover"
                                            />
                                        ) : (
                                            <Text style={styles.rosterAvatarInitials}>
                                                {getInitials(getEnName(selectedStudent))}
                                            </Text>
                                        )}
                                    </View>
                                    <View style={styles.modalStudentInfo}>
                                        <Text style={styles.modalStudentName}>
                                            {getEnName(selectedStudent)}
                                            {getEnFather(selectedStudent)
                                                ? ` S/O ${getEnFather(selectedStudent)}`
                                                : ''}
                                        </Text>
                                        <Text style={styles.modalStudentMeta}>
                                            {selectedStudent.regNo} • {selectedStudent.darja || '—'}
                                        </Text>
                                        {selectedStudent.date ? (
                                            <Text style={styles.rosterMeta}>
                                                Date: {selectedStudent.date}
                                            </Text>
                                        ) : null}
                                    </View>
                                </View>

                                <View style={styles.modalMetaGrid}>
                                    <View style={styles.modalMetaBox}>
                                        <Text style={styles.modalMetaLabel}>Total Paras</Text>
                                        <Text style={styles.modalMetaValue}>
                                            {selectedStudent.totalParas || '—'}
                                        </Text>
                                    </View>
                                    <View style={styles.modalMetaBox}>
                                        <Text style={styles.modalMetaLabel}>Exam Paras</Text>
                                        <Text style={styles.modalMetaValue}>
                                            {selectedStudent.examParas || '—'}
                                        </Text>
                                    </View>
                                    <View style={styles.modalMetaBox}>
                                        <Text style={styles.modalMetaLabel}>Qawaid</Text>
                                        <Text style={styles.modalMetaValue}>
                                            {selectedStudent.qawaidMarks !== '' &&
                                            selectedStudent.qawaidMarks !== undefined
                                                ? `${selectedStudent.qawaidMarks}/5`
                                                : '—'}
                                        </Text>
                                    </View>
                                    <View style={styles.modalMetaBox}>
                                        <Text style={styles.modalMetaLabel}>Ijra</Text>
                                        <Text style={styles.modalMetaValue}>
                                            {selectedStudent.ijraMarks !== '' &&
                                            selectedStudent.ijraMarks !== undefined
                                                ? `${selectedStudent.ijraMarks}/5`
                                                : '—'}
                                        </Text>
                                    </View>
                                </View>

                                {selectedQuestions.length > 0 && (
                                    <>
                                        <Text style={styles.modalSectionTitle}>
                                            Question Marks
                                        </Text>
                                        {selectedQuestions.map((q, idx) => (
                                            <View
                                                key={`${q.qNo || idx}`}
                                                style={styles.modalQuestionRow}
                                            >
                                                <Text style={styles.modalQuestionTitle}>
                                                    Question {q.qNo || idx + 1}
                                                </Text>
                                                <Text style={styles.modalQuestionScore}>
                                                    {q.obtained ?? 0} / {q.maxMarks ?? 10}
                                                </Text>
                                            </View>
                                        ))}
                                    </>
                                )}

                                <View style={styles.modalSummaryStrip}>
                                    <View style={styles.modalSummaryItem}>
                                        <Text style={styles.modalMetaLabel}>Total Marks</Text>
                                        <Text style={styles.modalMetaValue}>
                                            {selectedStudent.isAbsent
                                                ? '—'
                                                : `${selectedStudent.obtainedMarks} / ${selectedStudent.totalMarks}`}
                                        </Text>
                                    </View>
                                    <View style={styles.modalSummaryItem}>
                                        <Text style={styles.modalMetaLabel}>Percentage</Text>
                                        <Text style={styles.modalMetaValue}>
                                            {selectedStudent.isAbsent
                                                ? '—'
                                                : `${selectedStudent.percentage}%`}
                                        </Text>
                                    </View>
                                    <View style={styles.modalSummaryItem}>
                                        <Text style={styles.modalMetaLabel}>Result</Text>
                                        <Text style={getKaifiyatStyle(selectedStudent)}>
                                            {getResultLabel(selectedStudent)}
                                        </Text>
                                    </View>
                                </View>

                                {selectedStudent.remarks ? (
                                    <View style={styles.modalRemarksBox}>
                                        <Text style={styles.modalMetaLabel}>Remarks</Text>
                                        <Text style={styles.modalRemarksText}>
                                            {selectedStudent.remarks}
                                        </Text>
                                    </View>
                                ) : null}
                            </BottomSheetScrollView>
                        )}
            </BottomSheetModal>
        </SafeAreaView>
    );
}

export default GazetteScreen;
