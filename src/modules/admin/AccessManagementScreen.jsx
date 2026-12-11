import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    ScrollView,
    Pressable,
    Switch,
    RefreshControl,
    ActivityIndicator,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    ShieldCheck,
    Building2,
    Plus,
    X,
    Check,
    Trash2,
    Lock,
    Briefcase
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth, isITManager } from '../../context/AuthContext';
import { apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { BottomSheetModal, BottomSheetScrollView } from '../../components/BottomSheetModal/BottomSheetModal';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './admin.styles';

export function AccessManagementScreen() {
    const router = useRouter();
    const { user, selectedInstituteId, hasPermission } = useAuth();
    const isMasterAdmin = useMemo(() => isITManager(user), [user]);

    const [institutes, setInstitutes] = useState([]);
    const [campusId, setCampusId] = useState(
        selectedInstituteId && selectedInstituteId !== 'all'
            ? selectedInstituteId
            : user?.instituteId || 'inst-default'
    );

    const [modules, setModules] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Permissions Editor Modal
    const [selectedDesig, setSelectedDesig] = useState(null);
    const [draftPermissions, setDraftPermissions] = useState([]);
    const [isSavingPerms, setIsSavingPerms] = useState(false);

    // Create Designation Modal
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newTitleUrdu, setNewTitleUrdu] = useState('');
    const [createError, setCreateError] = useState(null);
    const [isCreating, setIsCreating] = useState(false);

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

    const fetchAccessData = useCallback(
        async (refresh = false) => {
            if (!hasPermission('access-management')) return;
            if (refresh) setIsRefreshing(true);
            else setIsLoading(true);

            try {
                const instParam = campusId ? `?instituteId=${encodeURIComponent(campusId)}` : '';
                const [modRes, desigRes] = await Promise.all([
                    apiClient.get('/api/designations/modules').catch(() => null),
                    apiClient.get(`/api/designations${instParam}`)
                ]);

                if (modRes?.success && Array.isArray(modRes.modules)) {
                    setModules(modRes.modules);
                }
                if (desigRes?.success && Array.isArray(desigRes.designations)) {
                    setDesignations(desigRes.designations);
                } else {
                    setDesignations([]);
                }
            } catch (_) {
                setDesignations([]);
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [campusId, hasPermission]
    );

    useEffect(() => {
        fetchAccessData(false);
    }, [fetchAccessData]);

    const openPermissionsModal = (desig) => {
        setSelectedDesig(desig);
        setDraftPermissions(Array.isArray(desig.permissions) ? [...desig.permissions] : []);
    };

    const toggleModulePerm = (modId) => {
        setDraftPermissions((prev) =>
            prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
        );
    };

    const isSelectedITManager = useMemo(() => {
        if (!selectedDesig) return false;
        const t = String(selectedDesig.title || '').toLowerCase();
        const tu = String(selectedDesig.titleUrdu || '');
        return t.includes('it manager') || tu.includes('آئی ٹی مینیجر');
    }, [selectedDesig]);

    const handleSavePermissions = async () => {
        if (!selectedDesig) return;
        setIsSavingPerms(true);
        try {
            const res = await apiClient.put(`/api/designations/${selectedDesig.id}/permissions`, {
                permissions: draftPermissions
            });
            if (res?.success) {
                setSelectedDesig(null);
                await fetchAccessData(true);
            } else {
                Alert.alert('Save Failed', res?.error || 'Could not update permissions.');
            }
        } catch (e) {
            Alert.alert('Error', e?.message || 'Could not save permissions.');
        } finally {
            setIsSavingPerms(false);
        }
    };

    const handleCreateDesignation = async () => {
        setCreateError(null);
        if (!newTitle.trim()) {
            setCreateError('Designation title (English) is required.');
            return;
        }
        setIsCreating(true);
        try {
            const res = await apiClient.post('/api/designations', {
                title: newTitle.trim(),
                titleUrdu: newTitleUrdu.trim() || null,
                instituteId: campusId
            });
            if (res?.success) {
                setNewTitle('');
                setNewTitleUrdu('');
                setCreateModalOpen(false);
                await fetchAccessData(true);
            } else {
                setCreateError(res?.error || 'Could not create designation.');
            }
        } catch (e) {
            setCreateError(e?.message || 'Failed to create designation.');
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeleteDesignation = (desig) => {
        Alert.alert(
            'Delete Designation',
            `Delete "${desig.title}" from this campus?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const res = await apiClient.delete(`/api/designations/${desig.id}`);
                            if (res?.success) {
                                await fetchAccessData(true);
                            } else {
                                Alert.alert('Delete Failed', res?.error || 'Could not delete designation.');
                            }
                        } catch (e) {
                            Alert.alert('Error', e?.message || 'Failed to delete designation.');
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
                        <Text style={styles.headerTitle}>Access Management</Text>
                        <Text style={styles.headerSubtitle}>
                            {designations.length} Designations
                        </Text>
                    </View>
                </View>

                <PermissionGate permission="access-management">
                    <Pressable
                        onPress={() => {
                            setCreateError(null);
                            setCreateModalOpen(true);
                        }}
                        style={styles.primaryBtn}
                    >
                        <Plus size={16} color={COLORS.textOnPrimary} />
                        <Text style={styles.primaryBtnText}>Add Role</Text>
                    </Pressable>
                </PermissionGate>
            </View>

            <PermissionGate
                permission="access-management"
                fallback={
                    <View style={styles.deniedCard}>
                        <Lock size={28} color={COLORS.textMuted} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to manage designations and module permissions.
                        </Text>
                    </View>
                }
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefreshing}
                            onRefresh={() => fetchAccessData(true)}
                            tintColor={COLORS.primary}
                        />
                    }
                >
                    {institutes.length > 1 && (
                        <View style={styles.card}>
                            <FloatingSelect
                                label="Campus"
                                icon={Building2}
                                value={campusId}
                                options={institutes.map((i) => ({
                                    value: i.id,
                                    label: i.name || i.code
                                }))}
                                onChange={setCampusId}
                                noMargin
                            />
                        </View>
                    )}

                    {isLoading ? (
                        <View style={{ gap: 10 }}>
                            {[0, 1, 2, 3].map((idx) => (
                                <View key={idx} style={styles.listItemCard}>
                                    <SkeletonBox width="55%" height={16} />
                                    <SkeletonBox width="35%" height={12} />
                                </View>
                            ))}
                        </View>
                    ) : designations.length === 0 ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <ShieldCheck size={26} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No Designations Found</Text>
                                <Text style={styles.emptySubtitle}>
                                    Tap Add Role to create a designation for this campus.
                                </Text>
                            </View>
                        </View>
                    ) : (
                        designations.map((desig) => {
                            const permCount = Array.isArray(desig.permissions) ? desig.permissions.length : 0;
                            const isProtected =
                                String(desig.title || '').toLowerCase().includes('it manager') ||
                                String(desig.titleUrdu || '').includes('آئی ٹی مینیجر');

                            return (
                                <Pressable
                                    key={desig.id}
                                    onPress={() => openPermissionsModal(desig)}
                                    style={styles.listItemCard}
                                >
                                    <View style={styles.itemTopRow}>
                                        <View style={styles.avatarBox}>
                                            <Briefcase size={18} color={COLORS.primary} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.itemTitle}>{desig.title}</Text>
                                            {desig.titleUrdu ? (
                                                <Text style={styles.itemSubtitle}>{desig.titleUrdu}</Text>
                                            ) : null}
                                            <Text style={styles.itemMeta}>
                                                {isProtected
                                                    ? 'Full System Access (Protected)'
                                                    : `${permCount} / ${modules.length} Modules Enabled`}
                                            </Text>
                                        </View>

                                        {!isProtected && (
                                            <Pressable
                                                onPress={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteDesignation(desig);
                                                }}
                                                style={[styles.smallBtn, styles.smallBtnDanger]}
                                            >
                                                <Trash2 size={14} color={COLORS.dangerText} />
                                            </Pressable>
                                        )}
                                    </View>
                                </Pressable>
                            );
                        })
                    )}
                </ScrollView>
            </PermissionGate>

            {/* Module Permissions Toggle Modal */}
            <BottomSheetModal
                visible={Boolean(selectedDesig)}
                onClose={() => setSelectedDesig(null)}
            >
                        <View style={styles.modalHeader}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.modalTitle} numberOfLines={1}>
                                    {selectedDesig?.title || 'Permissions'}
                                </Text>
                                <Text style={styles.itemMeta}>
                                    {isSelectedITManager
                                        ? 'IT Manager always retains full system access.'
                                        : 'Toggle CRM modules accessible to this designation.'}
                                </Text>
                            </View>
                            <Pressable onPress={() => setSelectedDesig(null)} hitSlop={8}>
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>

                        <BottomSheetScrollView showsVerticalScrollIndicator={false}>
                            {modules.map((mod) => {
                                const enabled = isSelectedITManager || draftPermissions.includes(mod.id);
                                return (
                                    <View key={mod.id} style={styles.switchRow}>
                                        <View style={{ flex: 1, marginRight: 10 }}>
                                            <Text style={styles.switchLabel}>{mod.label || mod.name || mod.id}</Text>
                                            {mod.description ? (
                                                <Text style={styles.switchDesc}>{mod.description}</Text>
                                            ) : null}
                                        </View>
                                        <Switch
                                            value={enabled}
                                            disabled={isSelectedITManager}
                                            onValueChange={() => toggleModulePerm(mod.id)}
                                            trackColor={{
                                                false: COLORS.border,
                                                true: COLORS.primaryBorder
                                            }}
                                            thumbColor={enabled ? COLORS.primary : COLORS.surface}
                                        />
                                    </View>
                                );
                            })}
                        </BottomSheetScrollView>

                        <View style={styles.modalFooter}>
                            <Pressable style={styles.cancelBtn} onPress={() => setSelectedDesig(null)}>
                                <Text style={styles.cancelBtnText}>Close</Text>
                            </Pressable>
                            {!isSelectedITManager && (
                                <Pressable
                                    style={[styles.submitBtn, isSavingPerms && { opacity: 0.65 }]}
                                    onPress={handleSavePermissions}
                                    disabled={isSavingPerms}
                                >
                                    {isSavingPerms ? (
                                        <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                    ) : (
                                        <>
                                            <Check size={16} color={COLORS.textOnPrimary} />
                                            <Text style={styles.submitBtnText}>Save Permissions</Text>
                                        </>
                                    )}
                                </Pressable>
                            )}
                        </View>
            </BottomSheetModal>

            {/* Create Designation Modal */}
            <BottomSheetModal
                visible={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
            >
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>New Designation</Text>
                            <Pressable onPress={() => setCreateModalOpen(false)} hitSlop={8}>
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>

                        {createError && (
                            <View style={styles.errorBanner}>
                                <Text style={styles.errorBannerText}>{createError}</Text>
                            </View>
                        )}

                        <View style={styles.formGap}>
                            <FloatingInput
                                label="Designation Title (English) *"
                                icon={Briefcase}
                                value={newTitle}
                                onChangeText={setNewTitle}
                            />
                            <FloatingInput
                                label="Urdu Title (عہدہ)"
                                icon={Briefcase}
                                value={newTitleUrdu}
                                onChangeText={setNewTitleUrdu}
                            />
                        </View>

                        <View style={styles.modalFooter}>
                            <Pressable style={styles.cancelBtn} onPress={() => setCreateModalOpen(false)}>
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </Pressable>
                            <Pressable
                                style={[styles.submitBtn, isCreating && { opacity: 0.65 }]}
                                onPress={handleCreateDesignation}
                                disabled={isCreating}
                            >
                                {isCreating ? (
                                    <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                ) : (
                                    <>
                                        <Check size={16} color={COLORS.textOnPrimary} />
                                        <Text style={styles.submitBtnText}>Create</Text>
                                    </>
                                )}
                            </Pressable>
                        </View>
            </BottomSheetModal>
        </SafeAreaView>
    );
}
export default AccessManagementScreen;
