import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Image, Pressable, Linking, Alert } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
    useSharedValue,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    interpolate,
    Extrapolation,
    runOnJS
} from 'react-native-reanimated';
import {
    ArrowLeft,
    Edit3,
    Trash2,
    Phone,
    MessageSquare,
    User,
    History,
    GraduationCap,
    Building2,
    Layers,
    BookOpen,
    Clock,
    UserCheck,
    Calendar,
    Users,
    CreditCard,
    MapPin
} from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { API_BASE_URL, apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { SoftCard } from '../../components/SoftCard/SoftCard';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { StudentFormModal } from './StudentFormModal';
import { COLORS } from '../../theme/theme.styles';
import { styles, COLLAPSED_AVATAR_OFFSET_X } from './leads.styles';

function formatDdMmmYyyy(dateVal) {
    if (!dateVal) return '—';
    const str = String(dateVal).trim();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
        const mIdx = parseInt(match[2], 10) - 1;
        return `${match[3]}-${months[mIdx] || match[2]}-${match[1]}`;
    }
    return str;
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
        .map((w) => w[0])
        .join('')
        .toUpperCase();
}

export function LeadDetailScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { id } = useLocalSearchParams();

    const [record, setRecord] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('details');
    const [historyList, setHistoryList] = useState([]);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);

    const scrollY = useSharedValue(0);

    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (event) => {
            const y = event.contentOffset.y;
            scrollY.value = y;
            if (y > 85 && !isCollapsed) {
                runOnJS(setIsCollapsed)(true);
            } else if (y <= 85 && isCollapsed) {
                runOnJS(setIsCollapsed)(false);
            }
        }
    });

    const expandedBarStyle = useAnimatedStyle(() => ({
        opacity: interpolate(scrollY.value, [35, 95], [1, 0], Extrapolation.CLAMP)
    }));

    const collapsedBarStyle = useAnimatedStyle(() => ({
        opacity: interpolate(scrollY.value, [60, 115], [0, 1], Extrapolation.CLAMP),
        transform: [
            {
                translateX: interpolate(scrollY.value, [60, 115], [24, 0], Extrapolation.CLAMP)
            }
        ]
    }));

    const heroAvatarStyle = useAnimatedStyle(() => ({
        transform: [
            {
                translateY: interpolate(scrollY.value, [0, 110], [0, -99], Extrapolation.CLAMP)
            },
            {
                translateX: interpolate(
                    scrollY.value,
                    [0, 110],
                    [0, COLLAPSED_AVATAR_OFFSET_X],
                    Extrapolation.CLAMP
                )
            },
            {
                scale: interpolate(scrollY.value, [0, 110], [1, 38 / 140], Extrapolation.CLAMP)
            }
        ]
    }));

    const loadDetail = useCallback(async () => {
        if (!id) return;
        try {
            setIsLoading(true);
            const res = await apiClient.get(`/api/students/${id}`);
            if (res?.success && res?.student) {
                setRecord(res.student);
            }
        } catch (_) {
            setRecord(null);
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    const loadHistory = useCallback(async () => {
        if (!id) return;
        try {
            setIsLoadingHistory(true);
            const res = await apiClient.get(`/api/students/${id}/history`);
            if (res?.success && Array.isArray(res.history)) {
                setHistoryList(res.history);
            }
        } catch (_) {
            setHistoryList([]);
        } finally {
            setIsLoadingHistory(false);
        }
    }, [id]);

    useEffect(() => {
        loadDetail();
    }, [loadDetail]);

    useEffect(() => {
        if (activeTab === 'history') {
            loadHistory();
        }
    }, [activeTab, loadHistory]);

    const handleCall = () => {
        if (!record?.parentPhone) return;
        Linking.openURL(`tel:${record.parentPhone}`).catch(() => { });
    };

    const handleMessage = () => {
        if (!record?.parentPhone) return;
        const clean = String(record.parentPhone).replace(/\D/g, '').slice(-10);
        Linking.openURL(`https://wa.me/92${clean}`).catch(() => { });
    };

    const handleEdit = () => {
        if (!record) return;
        setEditModalOpen(true);
    };

    const handleDelete = () => {
        Alert.alert('Delete Record', 'Are you sure you want to remove this record?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await apiClient.del(`/api/students/${id}`);
                        router.back();
                    } catch (err) {
                        Alert.alert('Error', err?.message || 'Failed to delete record');
                    }
                }
            }
        ]);
    };

    const photoUri = resolvePhotoUri(record?.photoUrl || record?.photo_url);

    return (
        <SafeAreaView style={styles.detailSafeArea} edges={['top']}>
            <View style={styles.stickyTopBar}>
                <Animated.View
                    pointerEvents={isCollapsed ? 'none' : 'auto'}
                    style={[styles.stickyBarLayer, expandedBarStyle]}
                >
                    <Pressable onPress={() => router.back()} style={styles.backBtn}>
                        <ArrowLeft size={19} color={COLORS.textOnPrimary} />
                        <Text style={styles.backBtnLightText}>Back</Text>
                    </Pressable>
                    <View style={styles.detailActions}>
                        <PermissionGate permission="admissions.edit">
                            <Pressable onPress={handleEdit} style={styles.headerCircleAction}>
                                <Edit3 size={17} color={COLORS.textOnPrimary} />
                            </Pressable>
                        </PermissionGate>
                        <PermissionGate permission="admissions.delete">
                            <Pressable onPress={handleDelete} style={styles.dangerCircleAction}>
                                <Trash2 size={17} color="#FCA5A5" />
                            </Pressable>
                        </PermissionGate>
                    </View>
                </Animated.View>

                {Boolean(record) && (
                    <Animated.View
                        pointerEvents={isCollapsed ? 'auto' : 'none'}
                        style={[styles.stickyBarLayer, collapsedBarStyle]}
                    >
                        <View style={styles.collapsedLeft}>
                            <Text style={styles.collapsedName} numberOfLines={1}>
                                {record.studentName}
                            </Text>
                        </View>

                        <Pressable
                            onPress={() => router.back()}
                            style={styles.headerCircleAction}
                            hitSlop={8}
                        >
                            <ArrowLeft size={18} color={COLORS.textOnPrimary} />
                        </Pressable>
                    </Animated.View>
                )}
            </View>

            {!isLoading && Boolean(record) && (
                <Animated.View
                    pointerEvents="none"
                    style={[
                        styles.floatingAvatarWrap,
                        { top: insets.top + 56 },
                        heroAvatarStyle
                    ]}
                >
                    {photoUri ? (
                        <Image
                            source={{ uri: photoUri }}
                            style={styles.detailAvatarImg}
                            resizeMode="cover"
                        />
                    ) : (
                        <Text style={styles.detailAvatarText}>
                            {getInitials(record.studentName)}
                        </Text>
                    )}
                </Animated.View>
            )}

            <Animated.ScrollView
                style={styles.detailScrollView}
                contentContainerStyle={styles.detailScroll}
                showsVerticalScrollIndicator={false}
                onScroll={scrollHandler}
                scrollEventThrottle={16}
            >
                <View style={styles.detailTopBanner} />

                {isLoading ? (
                    <SoftCard>
                        <SkeletonBox width="70%" height={22} />
                        <SkeletonBox width="45%" height={14} style={styles.skeletonGap} />
                        <SkeletonBox width="90%" height={14} style={styles.skeletonGap} />
                    </SoftCard>
                ) : !record ? (
                    <SoftCard>
                        <Text style={styles.emptyTitle}>Record not found</Text>
                        <Text style={styles.emptySub}>
                            This student profile may have been removed or is outside your campus scope.
                        </Text>
                    </SoftCard>
                ) : (
                    <>
                        <View style={styles.detailIdentityCard}>

                            <Text style={styles.detailName}>{record.studentName}</Text>
                            {Boolean(record.studentNameUrdu) && (
                                <Text style={styles.detailUrduName}>
                                    {record.studentNameUrdu}
                                </Text>
                            )}

                            <View style={styles.detailInlineMeta}>
                                <Building2 size={14} color={COLORS.textMuted} />
                                <Text style={styles.detailRegText}>
                                    {record.darja || record.sectionName || 'General'}
                                </Text>
                                <Text style={styles.detailRegText}>•</Text>
                                <Text style={styles.detailRegText}>
                                    {record.regNo || '—'}
                                </Text>
                                <Text style={styles.detailRegText}>•</Text>
                                <Text style={styles.detailStatusText}>
                                    {record.status || 'Active'}
                                </Text>
                            </View>
                        </View>

                        {Boolean(record.parentPhone) && (
                            <View style={styles.contactActionsRow}>
                                <Pressable onPress={handleCall} style={styles.contactBtn}>
                                    <Phone size={16} color={COLORS.primary} />
                                    <Text style={styles.contactBtnText}>Call Parent</Text>
                                </Pressable>
                                <Pressable onPress={handleMessage} style={styles.contactBtn}>
                                    <MessageSquare size={16} color={COLORS.successText} />
                                    <Text style={styles.contactBtnText}>WhatsApp</Text>
                                </Pressable>
                            </View>
                        )}

                        <View style={styles.segmentRow}>
                            <Pressable
                                onPress={() => {
                                    setActiveTab('details');
                                }}
                                style={[
                                    styles.segmentBtn,
                                    activeTab === 'details' && styles.segmentBtnActive
                                ]}
                            >
                                <User
                                    size={15}
                                    color={
                                        activeTab === 'details'
                                            ? COLORS.primary
                                            : COLORS.textMuted
                                    }
                                />
                                <Text
                                    style={[
                                        styles.segmentText,
                                        activeTab === 'details' && styles.segmentTextActive
                                    ]}
                                >
                                    Details
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={() => {
                                    setActiveTab('history');
                                }}
                                style={[
                                    styles.segmentBtn,
                                    activeTab === 'history' && styles.segmentBtnActive
                                ]}
                            >
                                <History
                                    size={15}
                                    color={
                                        activeTab === 'history'
                                            ? COLORS.primary
                                            : COLORS.textMuted
                                    }
                                />
                                <Text
                                    style={[
                                        styles.segmentText,
                                        activeTab === 'history' && styles.segmentTextActive
                                    ]}
                                >
                                    Assignment History
                                </Text>
                            </Pressable>
                        </View>

                        {activeTab === 'details' ? (
                            <>
                                <SoftCard delay={40}>
                                    <View style={styles.detailSectionHeader}>
                                        <GraduationCap size={17} color={COLORS.primary} />
                                        <Text style={styles.detailSectionTitle}>
                                            Academic Placement
                                        </Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <View style={styles.detailRowLeft}>
                                            <Building2 size={15} color={COLORS.textMuted} />
                                            <Text style={styles.detailLabel}>Campus</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {record.instituteName || '—'}
                                        </Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <View style={styles.detailRowLeft}>
                                            <Layers size={15} color={COLORS.textMuted} />
                                            <Text style={styles.detailLabel}>Section</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {record.sectionName || 'Direct Campus'}
                                        </Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <View style={styles.detailRowLeft}>
                                            <BookOpen size={15} color={COLORS.textMuted} />
                                            <Text style={styles.detailLabel}>Class / Darja</Text>
                                        </View>
                                        <Text style={styles.detailValue}>{record.darja || '—'}</Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <View style={styles.detailRowLeft}>
                                            <Clock size={15} color={COLORS.textMuted} />
                                            <Text style={styles.detailLabel}>Admission Type</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {record.admissionType || '—'}
                                        </Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <View style={styles.detailRowLeft}>
                                            <UserCheck size={15} color={COLORS.textMuted} />
                                            <Text style={styles.detailLabel}>Teacher</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {record.assignedTeacherName || 'Unassigned'}
                                        </Text>
                                    </View>
                                    <View style={[styles.detailRow, styles.detailRowLast]}>
                                        <View style={styles.detailRowLeft}>
                                            <Calendar size={15} color={COLORS.textMuted} />
                                            <Text style={styles.detailLabel}>Admission Date</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {formatDdMmmYyyy(record.admissionDate)}
                                        </Text>
                                    </View>
                                </SoftCard>

                                <SoftCard delay={80}>
                                    <View style={styles.detailSectionHeader}>
                                        <Users size={17} color={COLORS.primary} />
                                        <Text style={styles.detailSectionTitle}>
                                            Guardian &amp; Contact
                                        </Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <View style={styles.detailRowLeft}>
                                            <User size={15} color={COLORS.textMuted} />
                                            <Text style={styles.detailLabel}>Father Name</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {record.fatherName || '—'}
                                        </Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <View style={styles.detailRowLeft}>
                                            <Phone size={15} color={COLORS.textMuted} />
                                            <Text style={styles.detailLabel}>Parent Phone</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {record.parentPhone || '—'}
                                        </Text>
                                    </View>
                                    <View style={styles.detailRow}>
                                        <View style={styles.detailRowLeft}>
                                            <CreditCard size={15} color={COLORS.textMuted} />
                                            <Text style={styles.detailLabel}>B-Form / CNIC</Text>
                                        </View>
                                        <Text style={styles.detailValue}>{record.nic || '—'}</Text>
                                    </View>
                                    <View style={[styles.detailRow, styles.detailRowLast]}>
                                        <View style={styles.detailRowLeft}>
                                            <MapPin size={15} color={COLORS.textMuted} />
                                            <Text style={styles.detailLabel}>Address</Text>
                                        </View>
                                        <Text style={styles.detailValue}>
                                            {record.address || '—'}
                                        </Text>
                                    </View>
                                </SoftCard>
                            </>
                        ) : isLoadingHistory ? (
                            <SoftCard>
                                <SkeletonBox width="60%" height={14} />
                                <SkeletonBox
                                    width="85%"
                                    height={12}
                                    style={styles.skeletonGap}
                                />
                            </SoftCard>
                        ) : historyList.length === 0 ? (
                            <SoftCard style={styles.historyEmptyCard}>
                                <History size={24} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No class or teacher changes</Text>
                                <Text style={styles.emptySub}>
                                    Class and teacher transfer records will appear here.
                                </Text>
                            </SoftCard>
                        ) : (
                            historyList.map((item, idx) => (
                                <SoftCard
                                    key={String(item.id || idx)}
                                    style={styles.historyItemCard}
                                >
                                    <View style={styles.historyTopRow}>
                                        <View style={styles.historyBadge}>
                                            <Text style={styles.historyBadgeText}>
                                                {item.changeType || 'Assignment Update'}
                                            </Text>
                                        </View>
                                        <Text style={styles.historyDate}>
                                            {formatDdMmmYyyy(item.createdAt || item.created_at)}
                                        </Text>
                                    </View>
                                    {Boolean(item.previousDarja || item.newDarja) && (
                                        <Text style={styles.historyChangeLine}>
                                            Class: {item.previousDarja || '—'} →{' '}
                                            {item.newDarja || '—'}
                                        </Text>
                                    )}
                                    {Boolean(
                                        item.previousTeacherName || item.newTeacherName
                                    ) && (
                                            <Text style={styles.historyChangeLine}>
                                                Teacher: {item.previousTeacherName || 'Unassigned'} →{' '}
                                                {item.newTeacherName || 'Unassigned'}
                                            </Text>
                                        )}
                                    {Boolean(item.changeReason) && (
                                        <Text style={styles.historyMetaText}>
                                            Reason: {item.changeReason}
                                        </Text>
                                    )}
                                    {Boolean(item.changedByName) && (
                                        <Text style={styles.historyMetaText}>
                                            Updated by: {item.changedByName}
                                        </Text>
                                    )}
                                </SoftCard>
                            ))
                        )}
                    </>
                )}
            </Animated.ScrollView>

            <StudentFormModal
                visible={editModalOpen}
                student={record}
                onClose={() => setEditModalOpen(false)}
                onSuccess={(updated) => {
                    setRecord(updated);
                    if (activeTab === 'history') loadHistory();
                }}
            />
        </SafeAreaView>
    );
}

export default LeadDetailScreen;
