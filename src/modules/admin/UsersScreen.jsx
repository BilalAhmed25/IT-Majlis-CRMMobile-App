import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    Pressable,
    Image,
    RefreshControl,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    Users,
    Building2,
    Layers,
    Briefcase,
    Search,
    Plus,
    X,
    ArrowUp,
    ArrowDown,
    UploadCloud,
    Edit3,
    Trash2,
    Lock
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth, isITManager } from '../../context/AuthContext';
import { API_BASE_URL, apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { COLORS } from '../../theme/theme.styles';
import { UserFormModal } from './UserFormModal';
import { styles } from './admin.styles';

function resolvePhotoUri(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    if (/^(https?:\/\/|data:image\/|file:\/\/)/i.test(trimmed)) return trimmed;
    const cleanBase = (API_BASE_URL || '').replace(/\/+$/, '');
    return `${cleanBase}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

function getInitials(name) {
    const parts = String(name || 'U').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'U';
}

export function UsersScreen() {
    const router = useRouter();
    const { user, selectedInstituteId, hasPermission } = useAuth();
    const isMasterAdmin = useMemo(() => isITManager(user), [user]);

    const [institutes, setInstitutes] = useState([]);
    const [campusId, setCampusId] = useState(
        selectedInstituteId && selectedInstituteId !== 'all'
            ? selectedInstituteId
            : user?.instituteId || 'inst-default'
    );
    const [sections, setSections] = useState([]);
    const [designations, setDesignations] = useState([]);

    const [sectionFilter, setSectionFilter] = useState('all');
    const [designationFilter, setDesignationFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const [usersList, setUsersList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [failedAvatars, setFailedAvatars] = useState({});
    const [busyUserId, setBusyUserId] = useState(null);

    const [formModalOpen, setFormModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    useEffect(() => {
        let mounted = true;
        apiClient
            .get('/api/institutes')
            .then((res) => {
                if (!mounted || !res?.success || !Array.isArray(res.institutes)) return;
                let list = res.institutes;
                if (!isMasterAdmin) {
                    const allowed =
                        Array.isArray(user?.instituteIds) && user.instituteIds.length > 0
                            ? user.instituteIds
                            : [user?.instituteId || 'inst-default'];
                    list = list.filter((i) => allowed.includes(i.id));
                }
                setInstitutes(list);
                if (list.length > 0 && !list.some((i) => i.id === campusId)) {
                    setCampusId(list[0].id);
                }
            })
            .catch(() => {});
        return () => {
            mounted = false;
        };
    }, [isMasterAdmin, user, campusId]);

    const fetchMetaAndUsers = useCallback(
        async (refresh = false) => {
            if (!hasPermission('users')) return;
            if (refresh) setIsRefreshing(true);
            else setIsLoading(true);

            try {
                const instParam = campusId && campusId !== 'all' ? `?instituteId=${encodeURIComponent(campusId)}` : '';
                const [usersRes, secRes, desigRes] = await Promise.all([
                    apiClient.get(`/api/users${instParam}`),
                    apiClient.get(`/api/sections${instParam}`).catch(() => null),
                    apiClient.get(`/api/designations${instParam}`).catch(() => null)
                ]);

                if (usersRes?.success && Array.isArray(usersRes.users)) {
                    setUsersList(usersRes.users);
                    setFailedAvatars({});
                }
                if (secRes?.success && Array.isArray(secRes.sections)) {
                    setSections(secRes.sections);
                }
                if (desigRes?.success && Array.isArray(desigRes.designations)) {
                    setDesignations(desigRes.designations);
                }
            } catch (_) {
                setUsersList([]);
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [campusId, hasPermission]
    );

    useEffect(() => {
        fetchMetaAndUsers(false);
    }, [fetchMetaAndUsers]);

    const sortedAndFilteredUsers = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = usersList.filter((u) => {
            if (sectionFilter !== 'all' && String(u.sectionId || u.section_id || '') !== sectionFilter) {
                return false;
            }
            if (
                designationFilter !== 'all' &&
                String(u.designation || '').toLowerCase() !== designationFilter.toLowerCase()
            ) {
                return false;
            }
            if (!q) return true;
            return (
                String(u.name || '').toLowerCase().includes(q) ||
                String(u.nameUrdu || u.name_urdu || '').toLowerCase().includes(q) ||
                String(u.userId || '').toLowerCase().includes(q) ||
                String(u.phone || '').toLowerCase().includes(q) ||
                String(u.designation || '').toLowerCase().includes(q)
            );
        });

        return [...filtered].sort((a, b) => {
            const ordA = Number(a.campusOrders?.[campusId] ?? a.profileOrder ?? 999999);
            const ordB = Number(b.campusOrders?.[campusId] ?? b.profileOrder ?? 999999);
            if (ordA !== ordB) return ordA - ordB;
            return String(a.name || '').localeCompare(String(b.name || ''));
        });
    }, [usersList, sectionFilter, designationFilter, searchQuery, campusId]);

    const handleReorder = async (u, direction) => {
        if (busyUserId) return;
        setBusyUserId(u.userId);
        try {
            const res = await apiClient.post('/api/users/reorder', {
                userId: u.userId,
                instituteId: campusId,
                direction
            });
            if (res?.success) {
                await fetchMetaAndUsers(true);
            } else {
                Alert.alert('Reorder Failed', res?.error || 'Could not reorder staff.');
            }
        } catch (e) {
            Alert.alert('Error', e?.message || 'Could not reorder staff.');
        } finally {
            setBusyUserId(null);
        }
    };

    const handlePushToDevice = async (u) => {
        if (busyUserId) return;
        setBusyUserId(u.userId);
        try {
            const res = await apiClient.post(`/api/users/${u.id || u.userId}/push-device`, {
                instituteId: campusId
            });
            if (res?.success) {
                Alert.alert('Queued', res.message || `Sync queued for ${u.name}.`);
                await fetchMetaAndUsers(true);
            } else {
                Alert.alert('Push Failed', res?.error || 'Could not push to terminal.');
            }
        } catch (e) {
            Alert.alert('Error', e?.message || 'Could not push to terminal.');
        } finally {
            setBusyUserId(null);
        }
    };

    const handleDeleteUser = (u) => {
        Alert.alert(
            'Delete Staff Profile',
            `Are you sure you want to delete ${u.name} (ID: ${u.userId})?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const res = await apiClient.delete(`/api/users/${u.id || u.userId}`);
                            if (res?.success) {
                                await fetchMetaAndUsers(true);
                            } else {
                                Alert.alert('Delete Failed', res?.error || 'Could not delete user.');
                            }
                        } catch (e) {
                            Alert.alert('Error', e?.message || 'Failed to delete user.');
                        }
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back">
                        <ArrowLeft size={20} color={COLORS.textPrimary} />
                    </Pressable>
                    <View>
                        <Text style={styles.headerTitle}>User Profiles</Text>
                        <Text style={styles.headerSubtitle}>
                            {sortedAndFilteredUsers.length} Staff Members
                        </Text>
                    </View>
                </View>

                <PermissionGate permission="users">
                    <Pressable
                        onPress={() => {
                            setEditingUser(null);
                            setFormModalOpen(true);
                        }}
                        style={styles.primaryBtn}
                    >
                        <Plus size={16} color={COLORS.textOnPrimary} />
                        <Text style={styles.primaryBtnText}>Add Staff</Text>
                    </Pressable>
                </PermissionGate>
            </View>

            <PermissionGate
                permission="users"
                fallback={
                    <View style={styles.deniedCard}>
                        <Lock size={28} color={COLORS.textMuted} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to manage User Profiles & Staff Directory.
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
                            onRefresh={() => fetchMetaAndUsers(true)}
                            tintColor={COLORS.primary}
                        />
                    }
                >
                    <View style={styles.card}>
                        <View style={styles.filterGrid}>
                            {institutes.length > 1 && (
                                <FloatingSelect
                                    label="Campus"
                                    icon={Building2}
                                    value={campusId}
                                    options={institutes.map((i) => ({
                                        value: i.id,
                                        label: i.name || i.code
                                    }))}
                                    onChange={(val) => {
                                        setCampusId(val);
                                        setSectionFilter('all');
                                        setDesignationFilter('all');
                                    }}
                                    noMargin
                                />
                            )}

                            <FloatingSelect
                                label="Section / Wing"
                                icon={Layers}
                                value={sectionFilter}
                                options={[
                                    { value: 'all', label: 'All Sections' },
                                    ...sections.map((s) => ({ value: s.id, label: s.name }))
                                ]}
                                onChange={setSectionFilter}
                                noMargin
                            />

                            <FloatingSelect
                                label="Designation"
                                icon={Briefcase}
                                value={designationFilter}
                                options={[
                                    { value: 'all', label: 'All Designations' },
                                    ...designations.map((d) => ({ value: d.title, label: d.title }))
                                ]}
                                onChange={setDesignationFilter}
                                noMargin
                            />

                            <View style={styles.searchBox}>
                                <Search size={16} color={COLORS.textMuted} />
                                <TextInput
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    placeholder="Search name, ID, phone..."
                                    placeholderTextColor={COLORS.textPlaceholder}
                                    style={styles.searchInput}
                                />
                                {searchQuery.length > 0 && (
                                    <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                                        <X size={16} color={COLORS.textMuted} />
                                    </Pressable>
                                )}
                            </View>
                        </View>
                    </View>

                    {isLoading ? (
                        <View style={{ gap: 10 }}>
                            {[0, 1, 2, 3].map((idx) => (
                                <View key={idx} style={styles.listItemCard}>
                                    <View style={styles.itemTopRow}>
                                        <SkeletonBox width={44} height={44} borderRadius={22} />
                                        <View style={{ flex: 1, gap: 6 }}>
                                            <SkeletonBox width="60%" height={15} />
                                            <SkeletonBox width="40%" height={12} />
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </View>
                    ) : sortedAndFilteredUsers.length === 0 ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <Users size={26} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No Staff Profiles Found</Text>
                                <Text style={styles.emptySubtitle}>
                                    Adjust your filters or tap Add Staff to create a new profile.
                                </Text>
                            </View>
                        </View>
                    ) : (
                        sortedAndFilteredUsers.map((item, idx) => {
                            const photoUri = resolvePhotoUri(item.photoUrl || item.photo_url);
                            const showPhoto = Boolean(photoUri) && !failedAvatars[item.id];
                            const isSynced = item.syncStatus === 'synced';
                            const isBusy = busyUserId === item.userId;

                            return (
                                <View key={item.id || item.userId || String(idx)} style={styles.listItemCard}>
                                    <View style={styles.itemTopRow}>
                                        <View style={styles.avatarBox}>
                                            {showPhoto ? (
                                                <Image
                                                    source={{ uri: photoUri }}
                                                    style={styles.avatarImg}
                                                    onError={() =>
                                                        setFailedAvatars((prev) => ({
                                                            ...prev,
                                                            [item.id]: true
                                                        }))
                                                    }
                                                />
                                            ) : (
                                                <Text style={styles.avatarInitials}>
                                                    {getInitials(item.name)}
                                                </Text>
                                            )}
                                        </View>

                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.itemTitle} numberOfLines={1}>
                                                {item.name}
                                            </Text>
                                            <Text style={styles.itemSubtitle} numberOfLines={1}>
                                                {item.designation || item.role || 'Staff'}
                                                {item.phone ? `  ·  ${item.phone}` : ''}
                                            </Text>
                                        </View>

                                        <View style={isSynced ? styles.badgeSuccess : styles.badgeWarning}>
                                            <Text style={isSynced ? styles.badgeSuccessText : styles.badgeWarningText}>
                                                {isSynced ? 'Synced' : 'Pending'}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.itemActionsRow}>
                                        <View style={styles.actionGroup}>
                                            <Pressable
                                                onPress={() => handleReorder(item, 'up')}
                                                disabled={isBusy}
                                                style={styles.smallBtn}
                                                accessibilityLabel="Move up"
                                            >
                                                <ArrowUp size={13} color={COLORS.textSecondary} />
                                            </Pressable>
                                            <Pressable
                                                onPress={() => handleReorder(item, 'down')}
                                                disabled={isBusy}
                                                style={styles.smallBtn}
                                                accessibilityLabel="Move down"
                                            >
                                                <ArrowDown size={13} color={COLORS.textSecondary} />
                                            </Pressable>
                                            <Pressable
                                                onPress={() => handlePushToDevice(item)}
                                                disabled={isBusy}
                                                style={[styles.smallBtn, styles.smallBtnPrimary]}
                                            >
                                                <UploadCloud size={13} color={COLORS.primary} />
                                                <Text style={[styles.smallBtnText, styles.smallBtnTextPrimary]}>
                                                    Push
                                                </Text>
                                            </Pressable>
                                        </View>

                                        <View style={styles.actionGroup}>
                                            <Pressable
                                                onPress={() => {
                                                    setEditingUser(item);
                                                    setFormModalOpen(true);
                                                }}
                                                style={styles.smallBtn}
                                            >
                                                <Edit3 size={13} color={COLORS.textSecondary} />
                                                <Text style={styles.smallBtnText}>Edit</Text>
                                            </Pressable>
                                            <Pressable
                                                onPress={() => handleDeleteUser(item)}
                                                style={[styles.smallBtn, styles.smallBtnDanger]}
                                            >
                                                <Trash2 size={13} color={COLORS.dangerText} />
                                            </Pressable>
                                        </View>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </ScrollView>
            </PermissionGate>

            <UserFormModal
                visible={formModalOpen}
                userToEdit={editingUser}
                defaultCampusId={campusId}
                institutes={institutes}
                sections={sections}
                designations={designations}
                isMasterAdmin={isMasterAdmin}
                onClose={() => setFormModalOpen(false)}
                onSaved={() => fetchMetaAndUsers(true)}
            />
        </SafeAreaView>
    );
}
export default UsersScreen;
