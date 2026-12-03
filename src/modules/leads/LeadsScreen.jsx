import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    Pressable,
    RefreshControl,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
    Search,
    X,
    Plus,
    Download,
    Phone,
    BookOpen,
    GraduationCap,
    Filter
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { SoftCard } from '../../components/SoftCard/SoftCard';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { COLORS, MOTION } from '../../theme/theme.styles';
import { styles } from './leads.styles';

const FILTER_OPTIONS = [
    { value: 'all', label: 'All Students' },
    { value: 'Active', label: 'Active Only' },
    { value: 'Qul Waqti', label: 'Qul Waqti' },
    { value: 'Juz Waqti', label: 'Juz Waqti' }
];

export function LeadsScreen() {
    const router = useRouter();
    const { selectedInstituteId } = useAuth();

    const [records, setRecords] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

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

    useEffect(() => {
        fetchRecords(false);
    }, [fetchRecords]);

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
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        Alert.alert('New Record', 'Create form can be connected to POST /api/students.');
    };

    const handleExportPress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        Alert.alert(
            'Export Ready',
            `${filteredRecords.length} record(s) ready for export.`
        );
    };

    const renderItem = ({ item, index }) => (
        <SoftCard
            delay={Math.min(index, 8) * MOTION.staggerDelay}
            onPress={() => router.push(`/leads/${item.id}`)}
        >
            <View style={styles.leadCardTop}>
                <View style={styles.leadIdentity}>
                    <Text style={styles.leadName} numberOfLines={1}>
                        {item.studentName || 'Unnamed'}
                    </Text>
                    <Text style={styles.leadSub} numberOfLines={1}>
                        {item.fatherName ? `S/O ${item.fatherName}` : item.instituteName || '—'}
                    </Text>
                </View>
                <View style={styles.regBadge}>
                    <Text style={styles.regBadgeText}>{item.regNo || '—'}</Text>
                </View>
            </View>

            <View style={styles.leadMetaRow}>
                <View style={styles.metaItem}>
                    <BookOpen size={13} color={COLORS.textMuted} />
                    <Text style={styles.metaText}>{item.darja || 'General'}</Text>
                </View>
                <View style={styles.metaItem}>
                    <Phone size={13} color={COLORS.textMuted} />
                    <Text style={styles.metaText}>{item.parentPhone || '—'}</Text>
                </View>
                <View style={styles.statusPill}>
                    <Text style={styles.statusPillText}>{item.status || 'Active'}</Text>
                </View>
            </View>
        </SoftCard>
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.headerBar}>
                <View>
                    <Text style={styles.headerTitle}>Students &amp; Leads</Text>
                    <Text style={styles.headerCount}>
                        {filteredRecords.length} record{filteredRecords.length === 1 ? '' : 's'}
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
                            <Text style={styles.primaryActionText}>Add</Text>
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
                    {[0, 1, 2, 3, 4].map((idx) => (
                        <SoftCard key={idx} delay={idx * MOTION.staggerDelay}>
                            <SkeletonBox width="62%" height={16} />
                            <SkeletonBox width="40%" height={12} style={styles.skeletonGap} />
                            <SkeletonBox width="90%" height={12} style={styles.skeletonGap} />
                        </SoftCard>
                    ))}
                </View>
            ) : (
                <FlatList
                    data={filteredRecords}
                    keyExtractor={(item) => String(item.id || item.regNo)}
                    renderItem={renderItem}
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
        </SafeAreaView>
    );
}

export default LeadsScreen;
