import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    Switch,
    Text,
    TextInput,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    ArrowRightLeft,
    Building2,
    Check,
    Clock,
    Edit3,
    History,
    Lock,
    Plus,
    RefreshCw,
    Search,
    ShieldAlert,
    Trash2,
    Users,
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
    getLocalTodayStr
} from './attendanceUtils';

const SHIFT_COLORS = [
    { value: '#006837', label: 'Emerald' },
    { value: '#0284C7', label: 'Sky' },
    { value: '#6366F1', label: 'Indigo' },
    { value: '#D97706', label: 'Amber' },
    { value: '#0D9488', label: 'Teal' },
    { value: '#475569', label: 'Slate' }
];

function calcDurationHours(start, end) {
    if (!start || !end) return 8;
    const [sh, sm] = String(start).split(':').map(Number);
    const [eh, em] = String(end).split(':').map(Number);
    if (Number.isNaN(sh) || Number.isNaN(eh)) return 8;
    let diff = eh * 60 + (em || 0) - (sh * 60 + (sm || 0));
    if (diff < 0) diff += 24 * 60;
    return parseFloat((diff / 60).toFixed(1));
}

export function ShiftsScreen() {
    const router = useRouter();
    const { user, selectedInstituteId } = useAuth();
    const todayStr = useMemo(() => getLocalTodayStr(), []);

    const [activeTab, setActiveTab] = useState('shifts');
    const [institutes, setInstitutes] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [users, setUsers] = useState([]);
    const [campusId, setCampusId] = useState(
        selectedInstituteId && selectedInstituteId !== 'all' ? selectedInstituteId : 'all'
    );
    const [searchQuery, setSearchQuery] = useState('');

    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [feedback, setFeedback] = useState(null);

    // Shift Create/Edit Modal
    const [shiftModalOpen, setShiftModalOpen] = useState(false);
    const [editingShift, setEditingShift] = useState(null);
    const [shiftName, setShiftName] = useState('');
    const [shiftCampusId, setShiftCampusId] = useState('inst-default');
    const [startTime, setStartTime] = useState('08:00');
    const [endTime, setEndTime] = useState('16:00');
    const [fridayStartTime, setFridayStartTime] = useState('08:00');
    const [fridayEndTime, setFridayEndTime] = useState('11:00');
    const [graceMins, setGraceMins] = useState('10');
    const [fridayOff, setFridayOff] = useState(false);
    const [shiftColor, setShiftColor] = useState('#006837');
    const [shiftError, setShiftError] = useState(null);

    // Assign / Change Shift Modal
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [assignTargetUser, setAssignTargetUser] = useState(null);
    const [assignShiftId, setAssignShiftId] = useState('');
    const [assignStartDate, setAssignStartDate] = useState(todayStr);
    const [assignError, setAssignError] = useState(null);

    // History Modal
    const [historyUser, setHistoryUser] = useState(null);
    const [historyRows, setHistoryRows] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    const availableCampuses = useMemo(
        () => getAvailableCampuses(user, institutes),
        [user, institutes]
    );

    const loadData = useCallback(async (isPull = false) => {
        if (isPull) setRefreshing(true);
        else setIsLoading(true);
        try {
            const [instRes, shiftsRes, assignRes, usersRes] = await Promise.all([
                apiClient.get('/api/institutes'),
                apiClient.get('/api/shifts?instituteId=all'),
                apiClient.get('/api/shift-assignments?instituteId=all'),
                apiClient.get('/api/users?instituteId=all')
            ]);
            if (instRes?.success && Array.isArray(instRes.institutes)) {
                setInstitutes(instRes.institutes);
            }
            if (shiftsRes?.success && Array.isArray(shiftsRes.shifts)) {
                setShifts(shiftsRes.shifts);
            }
            if (assignRes?.success && Array.isArray(assignRes.assignments)) {
                setAssignments(assignRes.assignments);
            }
            if (usersRes?.users && Array.isArray(usersRes.users)) {
                setUsers(usersRes.users.filter((u) => u.status === 'Active'));
            }
        } catch (err) {
            setFeedback({ type: 'error', message: err?.message || 'Failed to load shift data.' });
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const displayedShifts = useMemo(() => {
        if (campusId === 'all') return shifts;
        return shifts.filter(
            (s) => !s.instituteId || s.instituteId === 'all' || s.instituteId === campusId
        );
    }, [shifts, campusId]);

    const displayedUsers = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return users.filter((u) => {
            if (campusId !== 'all') {
                const uInst = u.instituteId || 'inst-default';
                const assignedList = Array.isArray(u.instituteIds) ? u.instituteIds : [];
                if (uInst !== campusId && !assignedList.includes(campusId)) return false;
            }
            if (q) {
                const hay = `${u.name || ''} ${u.userId || ''} ${u.designation || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [users, campusId, searchQuery]);

    const currentShiftByUser = useMemo(() => {
        const map = {};
        assignments.forEach((a) => {
            if (a.isCurrent || !a.endDate) {
                map[String(a.userId)] = a;
            }
        });
        return map;
    }, [assignments]);

    const openAddShift = () => {
        setEditingShift(null);
        setShiftName('');
        setShiftCampusId(
            campusId !== 'all' ? campusId : (availableCampuses[0]?.id || 'inst-default')
        );
        setStartTime('08:00');
        setEndTime('16:00');
        setFridayStartTime('08:00');
        setFridayEndTime('11:00');
        setGraceMins('10');
        setFridayOff(false);
        setShiftColor('#006837');
        setShiftError(null);
        setShiftModalOpen(true);
    };

    const openEditShift = (s) => {
        setEditingShift(s);
        setShiftName(s.name || '');
        setShiftCampusId(s.instituteId || 'inst-default');
        setStartTime(String(s.startTime || '08:00').slice(0, 5));
        setEndTime(String(s.endTime || '16:00').slice(0, 5));
        setFridayStartTime(
            s.fridayStartTime ? String(s.fridayStartTime).slice(0, 5) : String(s.startTime || '08:00').slice(0, 5)
        );
        setFridayEndTime(s.fridayEndTime ? String(s.fridayEndTime).slice(0, 5) : '11:00');
        setGraceMins(String(s.gracePeriodMins ?? 0));
        setFridayOff(Boolean(s.fridayOff));
        setShiftColor(s.color || '#006837');
        setShiftError(null);
        setShiftModalOpen(true);
    };

    const handleSaveShift = async () => {
        if (!shiftName.trim()) {
            setShiftError('Shift name is required.');
            return;
        }
        setActionLoading(true);
        setShiftError(null);
        try {
            const payload = {
                id: editingShift ? editingShift.id : undefined,
                name: shiftName.trim(),
                instituteId: shiftCampusId,
                startTime,
                endTime,
                fridayStartTime,
                fridayEndTime,
                durationHours: calcDurationHours(startTime, endTime),
                gracePeriodMins: parseInt(graceMins, 10) || 0,
                fridayOff,
                color: shiftColor,
                status: 'Active'
            };
            const res = await apiClient.post('/api/shifts', payload);
            if (res?.success) {
                setShiftModalOpen(false);
                setFeedback({
                    type: 'success',
                    message: editingShift ? 'Shift updated.' : 'New shift created.'
                });
                loadData();
            } else {
                setShiftError(res?.error || 'Failed to save shift.');
            }
        } catch (err) {
            setShiftError(err?.message || 'Error saving shift.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteShift = (shift) => {
        if ((shift.activeStaffCount || 0) > 0) {
            Alert.alert(
                'Cannot Delete Shift',
                `"${shift.name}" has active staff assigned to it.`
            );
            return;
        }
        if ((shift.totalAssignmentsCount || 0) > 0 || (shift.pastAssignmentsCount || 0) > 0) {
            Alert.alert(
                'Historical Shift Locked',
                `"${shift.name}" is referenced in historical shift logs and cannot be deleted.`
            );
            return;
        }
        Alert.alert('Delete Shift', `Delete "${shift.name}" permanently?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        const res = await apiClient.del(`/api/shifts/${shift.id}`);
                        if (res?.success) {
                            setFeedback({ type: 'success', message: 'Shift deleted.' });
                            loadData();
                        }
                    } catch (err) {
                        Alert.alert('Error', err?.message || 'Could not delete shift.');
                    }
                }
            }
        ]);
    };

    const openAssignModal = (targetUser) => {
        setAssignTargetUser(targetUser);
        const uInst = targetUser?.instituteId || 'inst-default';
        const validShifts = shifts.filter(
            (s) => !s.instituteId || s.instituteId === 'all' || s.instituteId === uInst
        );
        const activeAssign = currentShiftByUser[String(targetUser.userId)];
        setAssignShiftId(activeAssign?.shiftId || targetUser.currentShiftId || validShifts[0]?.id || '');
        setAssignStartDate(todayStr);
        setAssignError(null);
        setAssignModalOpen(true);
    };

    const handleSaveAssignment = async () => {
        if (!assignTargetUser || !assignShiftId) {
            setAssignError('Please select a target shift.');
            return;
        }
        setActionLoading(true);
        setAssignError(null);
        try {
            const res = await apiClient.post('/api/shift-assignments', {
                assignments: [
                    {
                        userId: String(assignTargetUser.userId),
                        shiftId: assignShiftId,
                        startDate: assignStartDate || todayStr,
                        instituteId: assignTargetUser.instituteId || 'inst-default'
                    }
                ]
            });
            if (res?.success) {
                setAssignModalOpen(false);
                setFeedback({
                    type: 'success',
                    message: res.message || `Updated shift for ${assignTargetUser.name}.`
                });
                loadData();
            } else {
                setAssignError(res?.error || 'Failed to assign shift.');
            }
        } catch (err) {
            setAssignError(err?.message || 'Error assigning shift.');
        } finally {
            setActionLoading(false);
        }
    };

    const openHistoryModal = async (targetUser) => {
        setHistoryUser(targetUser);
        setHistoryRows([]);
        setHistoryLoading(true);
        try {
            const res = await apiClient.get(`/api/shift-assignments/user/${targetUser.userId}`);
            if (res?.success && Array.isArray(res.history)) {
                setHistoryRows(res.history);
            }
        } catch (_) {
        } finally {
            setHistoryLoading(false);
        }
    };

    const campusSelectOptions = useMemo(
        () => [
            { value: 'all', label: 'All Campuses' },
            ...availableCampuses.map((c) => ({ value: c.id, label: c.name || c.code }))
        ],
        [availableCampuses]
    );

    const assignShiftOptions = useMemo(() => {
        if (!assignTargetUser) return [];
        const uInst = assignTargetUser.instituteId || 'inst-default';
        return shifts
            .filter((s) => !s.instituteId || s.instituteId === 'all' || s.instituteId === uInst)
            .map((s) => ({
                value: s.id,
                label: `${s.name} (${formatTime12Hour(s.startTime)} – ${formatTime12Hour(s.endTime)})`
            }));
    }, [assignTargetUser, shifts]);

    return (
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
                        <ArrowLeft size={19} color={COLORS.textPrimary} />
                    </Pressable>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.headerTitle} numberOfLines={1}>Shift Management</Text>
                        <Text style={styles.headerSubtitle} numberOfLines={1}>
                            {displayedShifts.length} Shifts · {displayedUsers.length} Active Staff
                        </Text>
                    </View>
                </View>
                <Pressable onPress={openAddShift} style={styles.primaryBtn}>
                    <Plus size={16} color={COLORS.textOnPrimary} />
                    <Text style={styles.primaryBtnText}>New Shift</Text>
                </Pressable>
            </View>

            <PermissionGate
                permission="shifts"
                fallback={
                    <View style={styles.deniedCard}>
                        <ShieldAlert size={32} color={COLORS.dangerText} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to manage shifts.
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
                            onRefresh={() => loadData(true)}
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

                    {/* Tabs */}
                    <View style={styles.tabRow}>
                        <Pressable
                            onPress={() => setActiveTab('shifts')}
                            style={[styles.tabBtn, activeTab === 'shifts' && styles.tabBtnActive]}
                        >
                            <Clock size={14} color={activeTab === 'shifts' ? COLORS.primary : COLORS.textMuted} />
                            <Text style={[styles.tabBtnText, activeTab === 'shifts' && styles.tabBtnTextActive]}>
                                Shifts ({displayedShifts.length})
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={() => setActiveTab('roster')}
                            style={[styles.tabBtn, activeTab === 'roster' && styles.tabBtnActive]}
                        >
                            <Users size={14} color={activeTab === 'roster' ? COLORS.primary : COLORS.textMuted} />
                            <Text style={[styles.tabBtnText, activeTab === 'roster' && styles.tabBtnTextActive]}>
                                Staff Roster ({displayedUsers.length})
                            </Text>
                        </Pressable>
                    </View>

                    {/* Filters */}
                    <View style={styles.card}>
                        <FloatingSelect
                            label="Campus"
                            icon={Building2}
                            value={campusId}
                            options={campusSelectOptions}
                            onChange={setCampusId}
                            noMargin={activeTab === 'shifts'}
                        />
                        {activeTab === 'roster' && (
                            <View style={styles.searchBox}>
                                <Search size={16} color={COLORS.textPlaceholder} />
                                <TextInput
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    placeholder="Search staff name, ID, role..."
                                    placeholderTextColor={COLORS.textPlaceholder}
                                    style={styles.searchInput}
                                />
                                {searchQuery.length > 0 && (
                                    <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                                        <X size={15} color={COLORS.textMuted} />
                                    </Pressable>
                                )}
                            </View>
                        )}
                    </View>

                    {isLoading ? (
                        <View style={{ gap: 10 }}>
                            {[0, 1, 2].map((i) => (
                                <View key={i} style={styles.listItemCard}>
                                    <SkeletonBox height={18} width="60%" />
                                    <SkeletonBox height={14} width="80%" />
                                    <SkeletonBox height={36} />
                                </View>
                            ))}
                        </View>
                    ) : activeTab === 'shifts' ? (
                        displayedShifts.length === 0 ? (
                            <View style={styles.card}>
                                <View style={styles.emptyBox}>
                                    <Clock size={28} color={COLORS.textMuted} />
                                    <Text style={styles.emptyTitle}>No Shifts Defined</Text>
                                    <Text style={styles.emptySubtitle}>
                                        Tap New Shift to configure campus working hours.
                                    </Text>
                                </View>
                            </View>
                        ) : (
                            displayedShifts.map((s) => {
                                const isLocked =
                                    (s.activeStaffCount || 0) > 0 ||
                                    (s.totalAssignmentsCount || 0) > 0 ||
                                    (s.pastAssignmentsCount || 0) > 0;
                                return (
                                    <View key={s.id} style={styles.listItemCard}>
                                        <View style={styles.itemTopRow}>
                                            <View
                                                style={[
                                                    styles.colorBar,
                                                    { backgroundColor: s.color || COLORS.primary }
                                                ]}
                                            />
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.itemTitle} numberOfLines={1}>
                                                    {s.name}
                                                </Text>
                                                <Text style={styles.itemSubtitle} numberOfLines={1}>
                                                    {s.instituteName || 'All Campuses'}
                                                </Text>
                                            </View>
                                            <View
                                                style={[
                                                    styles.statusBadge,
                                                    {
                                                        backgroundColor: COLORS.primarySoft,
                                                        borderColor: COLORS.primaryBorder
                                                    }
                                                ]}
                                            >
                                                <Text style={[styles.statusBadgeText, { color: COLORS.primary }]}>
                                                    {s.activeStaffCount || 0} Staff
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.kvGrid}>
                                            <View style={styles.kvBox}>
                                                <Text style={styles.kvLabel}>Timing</Text>
                                                <Text style={styles.kvValue} numberOfLines={1}>
                                                    {formatTime12Hour(s.startTime)} – {formatTime12Hour(s.endTime)}
                                                </Text>
                                            </View>
                                            <View style={styles.kvBox}>
                                                <Text style={styles.kvLabel}>Grace / Friday</Text>
                                                <Text style={styles.kvValue} numberOfLines={1}>
                                                    {s.gracePeriodMins ?? 0}m ·{' '}
                                                    {s.fridayOff
                                                        ? 'Fri Off'
                                                        : s.fridayEndTime
                                                            ? `Fri ${formatTime12Hour(s.fridayEndTime)}`
                                                            : `${s.durationHours || 8}h`}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.itemActionsRow}>
                                            <Text style={styles.itemMeta}>
                                                Duration: {s.durationHours || calcDurationHours(s.startTime, s.endTime)} hrs
                                            </Text>
                                            <View style={styles.actionGroup}>
                                                <Pressable
                                                    onPress={() => openEditShift(s)}
                                                    style={[styles.smallBtn, styles.smallBtnPrimary]}
                                                >
                                                    <Edit3 size={13} color={COLORS.primary} />
                                                    <Text style={[styles.smallBtnText, styles.smallBtnTextPrimary]}>
                                                        Edit
                                                    </Text>
                                                </Pressable>
                                                <Pressable
                                                    onPress={() => handleDeleteShift(s)}
                                                    style={[
                                                        styles.smallBtn,
                                                        !isLocked && styles.smallBtnDanger
                                                    ]}
                                                >
                                                    {isLocked ? (
                                                        <Lock size={13} color={COLORS.textMuted} />
                                                    ) : (
                                                        <Trash2 size={13} color={COLORS.dangerText} />
                                                    )}
                                                    <Text
                                                        style={[
                                                            styles.smallBtnText,
                                                            !isLocked && styles.smallBtnTextDanger
                                                        ]}
                                                    >
                                                        {isLocked ? 'Locked' : 'Delete'}
                                                    </Text>
                                                </Pressable>
                                            </View>
                                        </View>
                                    </View>
                                );
                            })
                        )
                    ) : displayedUsers.length === 0 ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <Users size={28} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No Staff Matched</Text>
                                <Text style={styles.emptySubtitle}>
                                    Try clearing search or changing the campus filter.
                                </Text>
                            </View>
                        </View>
                    ) : (
                        displayedUsers.map((emp, idx) => {
                            const assign = currentShiftByUser[String(emp.userId)];
                            const shiftTitle = assign?.shiftName || emp.currentShiftName || 'Default Shift';
                            const sTime = assign?.startTime || emp.shiftStartTime || '09:00';
                            const eTime = assign?.endTime || emp.shiftEndTime || '17:00';

                            return (
                                <View key={emp.id || emp.userId || String(idx)} style={styles.listItemCard}>
                                    <View style={styles.itemTopRow}>
                                        <View style={styles.avatarBox}>
                                            <Text style={styles.avatarInitials}>
                                                {getInitials(emp.name, emp.userId)}
                                            </Text>
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.itemTitle} numberOfLines={1}>
                                                {emp.name}
                                            </Text>
                                            <Text style={styles.itemSubtitle} numberOfLines={1}>
                                                {emp.designation || 'Staff'} · ID {emp.userId}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.kvBox}>
                                        <Text style={styles.kvLabel}>Assigned Shift</Text>
                                        <Text style={styles.kvValue} numberOfLines={1}>
                                            {shiftTitle} ({formatTime12Hour(sTime)} – {formatTime12Hour(eTime)})
                                        </Text>
                                    </View>

                                    <View style={styles.itemActionsRow}>
                                        <Pressable
                                            onPress={() => openHistoryModal(emp)}
                                            style={styles.smallBtn}
                                        >
                                            <History size={13} color={COLORS.textSecondary} />
                                            <Text style={styles.smallBtnText}>History</Text>
                                        </Pressable>
                                        <Pressable
                                            onPress={() => openAssignModal(emp)}
                                            style={[styles.smallBtn, styles.smallBtnPrimary]}
                                        >
                                            <ArrowRightLeft size={13} color={COLORS.primary} />
                                            <Text style={[styles.smallBtnText, styles.smallBtnTextPrimary]}>
                                                Change Shift
                                            </Text>
                                        </Pressable>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </ScrollView>
            </PermissionGate>

            {/* Shift Create/Edit Modal */}
            <BottomSheetModal visible={shiftModalOpen} onClose={() => setShiftModalOpen(false)}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                        {editingShift ? 'Edit Shift' : 'Create New Shift'}
                    </Text>
                    <Pressable onPress={() => setShiftModalOpen(false)} hitSlop={8}>
                        <X size={20} color={COLORS.textPrimary} />
                    </Pressable>
                </View>

                {shiftError && (
                    <View style={styles.errorBanner}>
                        <Text style={styles.errorBannerText}>{shiftError}</Text>
                    </View>
                )}

                <BottomSheetScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    <FloatingInput
                        label="Shift Name *"
                        icon={Clock}
                        value={shiftName}
                        onChangeText={setShiftName}
                    />
                    <FloatingSelect
                        label="Campus"
                        icon={Building2}
                        value={shiftCampusId}
                        options={availableCampuses.map((c) => ({ value: c.id, label: c.name || c.code }))}
                        onChange={setShiftCampusId}
                    />
                    <View style={styles.kvGrid}>
                        <View style={{ flex: 1 }}>
                            <FloatingInput
                                label="Start Time (HH:MM)"
                                icon={Clock}
                                value={startTime}
                                onChangeText={setStartTime}
                            />
                        </View>
                        <View style={{ flex: 1 }}>
                            <FloatingInput
                                label="End Time (HH:MM)"
                                icon={Clock}
                                value={endTime}
                                onChangeText={setEndTime}
                            />
                        </View>
                    </View>
                    <FloatingInput
                        label="Grace Period (Minutes)"
                        icon={Clock}
                        value={graceMins}
                        onChangeText={setGraceMins}
                        keyboardType="numeric"
                    />
                    {!fridayOff && (
                        <View style={styles.kvGrid}>
                            <View style={{ flex: 1 }}>
                                <FloatingInput
                                    label="Friday Start"
                                    icon={Clock}
                                    value={fridayStartTime}
                                    onChangeText={setFridayStartTime}
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <FloatingInput
                                    label="Friday End"
                                    icon={Clock}
                                    value={fridayEndTime}
                                    onChangeText={setFridayEndTime}
                                />
                            </View>
                        </View>
                    )}

                    <View style={styles.switchRow}>
                        <View style={{ flex: 1, marginRight: 10 }}>
                            <Text style={styles.switchLabel}>Friday Full Day Off</Text>
                            <Text style={styles.switchDesc}>Mark Fridays as non-working off day</Text>
                        </View>
                        <Switch
                            value={fridayOff}
                            onValueChange={setFridayOff}
                            trackColor={{ false: COLORS.border, true: COLORS.primaryBorder }}
                            thumbColor={fridayOff ? COLORS.primary : COLORS.surface}
                        />
                    </View>

                    <Text style={styles.fieldLabel}>Accent Color</Text>
                    <View style={[styles.chipRow, { marginBottom: 8 }]}>
                        {SHIFT_COLORS.map((c) => {
                            const active = shiftColor === c.value;
                            return (
                                <Pressable
                                    key={c.value}
                                    onPress={() => setShiftColor(c.value)}
                                    style={[
                                        styles.chip,
                                        { flexDirection: 'row', alignItems: 'center', gap: 6 },
                                        active && styles.chipActive
                                    ]}
                                >
                                    <View style={[styles.dot, { backgroundColor: c.value }]} />
                                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                        {c.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </BottomSheetScrollView>

                <View style={styles.modalFooter}>
                    <Pressable style={styles.cancelBtn} onPress={() => setShiftModalOpen(false)}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.submitBtn, actionLoading && { opacity: 0.65 }]}
                        onPress={handleSaveShift}
                        disabled={actionLoading}
                    >
                        {actionLoading ? (
                            <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                        ) : (
                            <>
                                <Check size={16} color={COLORS.textOnPrimary} />
                                <Text style={styles.submitBtnText}>Save Shift</Text>
                            </>
                        )}
                    </Pressable>
                </View>
            </BottomSheetModal>

            {/* Change Shift Modal */}
            <BottomSheetModal visible={assignModalOpen} onClose={() => setAssignModalOpen(false)}>
                <View style={styles.modalHeader}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.modalTitle} numberOfLines={1}>Change Staff Shift</Text>
                        <Text style={styles.itemMeta} numberOfLines={1}>
                            {assignTargetUser?.name} (ID {assignTargetUser?.userId})
                        </Text>
                    </View>
                    <Pressable onPress={() => setAssignModalOpen(false)} hitSlop={8}>
                        <X size={20} color={COLORS.textPrimary} />
                    </Pressable>
                </View>

                {assignError && (
                    <View style={styles.errorBanner}>
                        <Text style={styles.errorBannerText}>{assignError}</Text>
                    </View>
                )}

                <FloatingSelect
                    label="Target Shift"
                    icon={Clock}
                    value={assignShiftId}
                    options={assignShiftOptions}
                    onChange={setAssignShiftId}
                />
                <FloatingInput
                    label="Effective Start Date (YYYY-MM-DD)"
                    icon={Clock}
                    value={assignStartDate}
                    onChangeText={setAssignStartDate}
                />

                <View style={styles.modalFooter}>
                    <Pressable style={styles.cancelBtn} onPress={() => setAssignModalOpen(false)}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.submitBtn, actionLoading && { opacity: 0.65 }]}
                        onPress={handleSaveAssignment}
                        disabled={actionLoading}
                    >
                        {actionLoading ? (
                            <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                        ) : (
                            <>
                                <Check size={16} color={COLORS.textOnPrimary} />
                                <Text style={styles.submitBtnText}>Assign Shift</Text>
                            </>
                        )}
                    </Pressable>
                </View>
            </BottomSheetModal>

            {/* Shift History Modal */}
            <BottomSheetModal visible={Boolean(historyUser)} onClose={() => setHistoryUser(null)}>
                <View style={styles.modalHeader}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.modalTitle} numberOfLines={1}>Shift History</Text>
                        <Text style={styles.itemMeta} numberOfLines={1}>
                            {historyUser?.name} (ID {historyUser?.userId})
                        </Text>
                    </View>
                    <Pressable onPress={() => setHistoryUser(null)} hitSlop={8}>
                        <X size={20} color={COLORS.textPrimary} />
                    </Pressable>
                </View>

                {historyLoading ? (
                    <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 20 }} />
                ) : historyRows.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <History size={24} color={COLORS.textMuted} />
                        <Text style={styles.emptySubtitle}>No shift assignment history found.</Text>
                    </View>
                ) : (
                    <BottomSheetScrollView showsVerticalScrollIndicator={false}>
                        {historyRows.map((h, i) => (
                            <View key={h.id || String(i)} style={styles.detailRow}>
                                <View style={{ flex: 1, marginRight: 8 }}>
                                    <Text style={styles.detailValue}>{h.shiftName || 'Shift'}</Text>
                                    <Text style={styles.itemMeta}>
                                        {formatDateShort(h.startDate)} →{' '}
                                        {h.endDate ? formatDateShort(h.endDate) : 'Present'}
                                    </Text>
                                </View>
                                <View
                                    style={[
                                        styles.statusBadge,
                                        {
                                            backgroundColor:
                                                h.isCurrent || !h.endDate ? COLORS.successBg : COLORS.neutralBg,
                                            borderColor:
                                                h.isCurrent || !h.endDate
                                                    ? COLORS.successBorder
                                                    : COLORS.neutralBorder
                                        }
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.statusBadgeText,
                                            {
                                                color:
                                                    h.isCurrent || !h.endDate
                                                        ? COLORS.successText
                                                        : COLORS.neutralText
                                            }
                                        ]}
                                    >
                                        {h.isCurrent || !h.endDate ? 'Current' : 'Past'}
                                    </Text>
                                </View>
                            </View>
                        ))}
                    </BottomSheetScrollView>
                )}
            </BottomSheetModal>
        </SafeAreaView>
    );
}

export default ShiftsScreen;
