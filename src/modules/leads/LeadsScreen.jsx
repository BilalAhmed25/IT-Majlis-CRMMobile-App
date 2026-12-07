import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    Image,
    FlatList,
    Pressable,
    RefreshControl,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    Easing
} from 'react-native-reanimated';
import {
    Search,
    X,
    Plus,
    Download,
    Phone,
    GraduationCap,
    Filter
} from 'lucide-react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL, apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { SoftCard } from '../../components/SoftCard/SoftCard';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { StudentFormModal } from './StudentFormModal';
import { COLORS, MOTION } from '../../theme/theme.styles';
import { styles } from './leads.styles';

const FILTER_OPTIONS = [
    { value: 'all', label: 'All Students' },
    { value: 'Active', label: 'Active Only' },
    { value: 'Qul Waqti', label: 'Qul Waqti' },
    { value: 'Juz Waqti', label: 'Juz Waqti' }
];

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

function StudentGridCard({ item, photoUri, showPhoto, onImageError, onPress }) {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }]
    }));

    return (
        <Animated.View style={[styles.gridCardWrap, animatedStyle]}>
            <Pressable
                onPressIn={() => {
                    scale.value = withTiming(0.96, {
                        duration: 85,
                        easing: Easing.out(Easing.quad)
                    });
                }}
                onPressOut={() => {
                    scale.value = withTiming(1, {
                        duration: 110,
                        easing: Easing.out(Easing.quad)
                    });
                }}
                onPress={onPress}
                style={styles.gridCard}
            >
                <View style={styles.gridAvatar}>
                    {showPhoto ? (
                        <Image
                            source={{ uri: photoUri }}
                            style={styles.leadAvatarImg}
                            resizeMode="cover"
                            onError={onImageError}
                        />
                    ) : (
                        <Text style={styles.leadAvatarText}>
                            {getInitials(item.studentName)}
                        </Text>
                    )}
                </View>

                <Text style={styles.leadName} numberOfLines={1}>
                    {item.studentName || 'Unnamed'}
                </Text>
                <Text style={styles.leadSub} numberOfLines={1}>
                    {item.fatherName ? `S/O ${item.fatherName}` : item.instituteName || '—'}
                </Text>

                <View style={styles.gridFooter}>
                    <Text style={styles.metaText} numberOfLines={1}>
                        {item.darja || item.sectionName || 'General'}
                        {item.admissionType ? ` • ${item.admissionType}` : ''}
                    </Text>
                    <View style={styles.metaItem}>
                        <Phone size={11} color={COLORS.textMuted} />
                        <Text style={styles.metaText} numberOfLines={1}>
                            {item.parentPhone || '—'}
                        </Text>
                    </View>
                </View>
            </Pressable>
        </Animated.View>
    );
}

export function LeadsScreen() {
    const router = useRouter();
    const { selectedInstituteId } = useAuth();

    const [records, setRecords] = useState([]);
    const [failedPhotos, setFailedPhotos] = useState({});
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);

    const fetchRecords = useCallback(
        async (isRefresh = false) => {
            if (isRefresh) setIsRefreshing(true);
            else setIsLoading(true);
            try {
                const instParam = selectedInstituteId || 'all';
                const res = await apiClient.get(`/api/students?instituteId=${instParam}`);
                if (res?.success && Array.isArray(res.students)) {
                    setRecords(res.students);
                }
            } catch (_) {
                // Keep existing list if network fails
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [selectedInstituteId]
    );

    useFocusEffect(
        useCallback(() => {
            fetchRecords(false);
        }, [fetchRecords])
    );

    const filteredRecords = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return records.filter((item) => {
            if (activeFilter !== 'all') {
                const matchesStatus =
                    String(item.status || '').toLowerCase() === activeFilter.toLowerCase();
                const matchesType =
                    String(item.admissionType || '').toLowerCase() === activeFilter.toLowerCase();
                if (!matchesStatus && !matchesType) return false;
            }
            if (!q) return true;
            return (
                String(item.studentName || '').toLowerCase().includes(q) ||
                String(item.studentNameUrdu || '').toLowerCase().includes(q) ||
                String(item.fatherName || '').toLowerCase().includes(q) ||
                String(item.regNo || '').toLowerCase().includes(q) ||
                String(item.parentPhone || '').toLowerCase().includes(q)
            );
        });
    }, [records, searchQuery, activeFilter]);

    const handleCreatePress = () => {
        setCreateModalOpen(true);
    };

    const handleExportPress = () => {
        Alert.alert(
            'Export Ready',
            `${filteredRecords.length} record(s) ready for export.`
        );
    };

    const renderItem = ({ item }) => {
        const photoUri = resolvePhotoUri(item.photoUrl || item.photo_url);
        const key = String(item.id || item.regNo);
        const showPhoto = Boolean(photoUri) && !failedPhotos[key];

        return (
            <StudentGridCard
                item={item}
                photoUri={photoUri}
                showPhoto={showPhoto}
                onImageError={() =>
                    setFailedPhotos((prev) => ({ ...prev, [key]: true }))
                }
                onPress={() => {
                    router.push(`/leads/${item.id}`);
                }}
            />
        );
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.headerBar}>
                <View>
                    <Text style={styles.headerTitle}>Enrolled Students</Text>
                    <Text style={styles.headerCount}>
                        {filteredRecords.length} student{filteredRecords.length === 1 ? '' : 's'}
                    </Text>
                </View>
                <View style={styles.headerActions}>
                    <PermissionGate permission="admissions.export">
                        <Pressable onPress={handleExportPress} style={styles.iconActionBtn}>
                            <Download size={17} color={COLORS.textSecondary} />
                        </Pressable>
                    </PermissionGate>
                    <PermissionGate permission="admissions.create">
                        <Pressable onPress={handleCreatePress} style={styles.primaryActionBtn}>
                            <Plus size={16} color={COLORS.textOnPrimary} />
                            <Text style={styles.primaryActionText}>New</Text>
                        </Pressable>
                    </PermissionGate>
                </View>
            </View>

            <View style={styles.controlsRow}>
                <FloatingInput
                    label="Search name, Reg No, or phone"
                    icon={Search}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    autoCorrect={false}
                    noMargin
                    rightElement={
                        Boolean(searchQuery) ? (
                            <Pressable
                                onPress={() => setSearchQuery('')}
                                style={styles.clearBtn}
                                hitSlop={8}
                            >
                                <X size={16} color={COLORS.textMuted} />
                            </Pressable>
                        ) : null
                    }
                />

                <FloatingSelect
                    label="Filter by Status / Type"
                    icon={Filter}
                    value={activeFilter}
                    options={FILTER_OPTIONS}
                    onChange={setActiveFilter}
                    noMargin
                />
            </View>

            {isLoading ? (
                <View style={styles.skeletonList}>
                    {[0, 1, 2, 3, 4, 5].map((idx) => (
                        <View key={idx} style={styles.skeletonGridCard}>
                            <SkeletonBox width={64} height={64} borderRadius={999} />
                            <SkeletonBox width="78%" height={14} style={styles.skeletonGap} />
                            <SkeletonBox width="56%" height={11} style={styles.skeletonGapSm} />
                            <SkeletonBox width="84%" height={11} style={styles.skeletonGap} />
                            <SkeletonBox width="66%" height={11} style={styles.skeletonGapSm} />
                        </View>
                    ))}
                </View>
            ) : (
                <FlatList
                    data={filteredRecords}
                    keyExtractor={(item) => String(item.id || item.regNo)}
                    renderItem={renderItem}
                    numColumns={2}
                    columnWrapperStyle={styles.gridRow}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefreshing}
                            onRefresh={() => fetchRecords(true)}
                            tintColor={COLORS.primary}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <GraduationCap size={32} color={COLORS.textMuted} />
                            <Text style={styles.emptyTitle}>No matching records</Text>
                            <Text style={styles.emptySub}>
                                Try adjusting your search query or selected filter.
                            </Text>
                        </View>
                    }
                />
            )}

            <StudentFormModal
                visible={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                onSuccess={() => fetchRecords(true)}
            />
        </SafeAreaView>
    );
}

export default LeadsScreen;
