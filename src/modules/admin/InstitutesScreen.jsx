import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    ScrollView,
    Pressable,
    RefreshControl,
    ActivityIndicator,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    Building2,
    Layers,
    Server,
    MapPin,
    Plus,
    X,
    Check,
    Edit3,
    Trash2,
    Lock,
    Hash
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

export function InstitutesScreen() {
    const router = useRouter();
    const { user, hasPermission } = useAuth();
    const isMasterAdmin = useMemo(() => isITManager(user), [user]);

    const [activeTab, setActiveTab] = useState('campuses'); // 'campuses' | 'sections'
    const [institutes, setInstitutes] = useState([]);
    const [sections, setSections] = useState([]);
    const [sectionCampusFilter, setSectionCampusFilter] = useState('all');

    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Campus Modal
    const [campusModalOpen, setCampusModalOpen] = useState(false);
    const [editingCampus, setEditingCampus] = useState(null);
    const [instName, setInstName] = useState('');
    const [instNameUrdu, setInstNameUrdu] = useState('');
    const [instCode, setInstCode] = useState('');
    const [instCity, setInstCity] = useState('');
    const [deviceIp, setDeviceIp] = useState('192.168.100.201');
    const [devicePort, setDevicePort] = useState('4370');
    const [campusError, setCampusError] = useState(null);
    const [isSavingCampus, setIsSavingCampus] = useState(false);

    // Section Modal
    const [sectionModalOpen, setSectionModalOpen] = useState(false);
    const [editingSection, setEditingSection] = useState(null);
    const [secName, setSecName] = useState('');
    const [secNameUrdu, setSecNameUrdu] = useState('');
    const [secInstituteId, setSecInstituteId] = useState('inst-default');
    const [sectionError, setSectionError] = useState(null);
    const [isSavingSection, setIsSavingSection] = useState(false);

    const fetchAll = useCallback(
        async (refresh = false) => {
            if (!hasPermission('institutes')) return;
            if (refresh) setIsRefreshing(true);
            else setIsLoading(true);

            try {
                const secParam =
                    sectionCampusFilter && sectionCampusFilter !== 'all'
                        ? `?instituteId=${encodeURIComponent(sectionCampusFilter)}`
                        : '';
                const [instRes, secRes] = await Promise.all([
                    apiClient.get('/api/institutes'),
                    apiClient.get(`/api/sections${secParam}`).catch(() => null)
                ]);

                if (instRes?.success && Array.isArray(instRes.institutes)) {
                    setInstitutes(instRes.institutes);
                }
                if (secRes?.success && Array.isArray(secRes.sections)) {
                    setSections(secRes.sections);
                }
            } catch (_) {
                // Keep previous state on transient network failure
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [hasPermission, sectionCampusFilter]
    );

    useEffect(() => {
        fetchAll(false);
    }, [fetchAll]);

    const openCampusModal = (inst = null) => {
        setCampusError(null);
        setEditingCampus(inst);
        if (inst) {
            setInstName(inst.name || '');
            setInstNameUrdu(inst.nameUrdu || inst.name_urdu || '');
            setInstCode(inst.code || '');
            setInstCity(inst.city || '');
            setDeviceIp(inst.deviceIp || inst.device_ip || '192.168.100.201');
            setDevicePort(String(inst.devicePort || inst.device_port || '4370'));
        } else {
            setInstName('');
            setInstNameUrdu('');
            setInstCode('');
            setInstCity('');
            setDeviceIp('192.168.100.201');
            setDevicePort('4370');
        }
        setCampusModalOpen(true);
    };

    const handleSaveCampus = async () => {
        setCampusError(null);
        if (!instName.trim() || !instCode.trim()) {
            setCampusError('Campus name and code are required.');
            return;
        }
        setIsSavingCampus(true);
        try {
            const payload = {
                name: instName.trim(),
                nameUrdu: instNameUrdu.trim() || null,
                code: instCode.trim().toUpperCase(),
                city: instCity.trim() || null,
                deviceIp: deviceIp.trim() || '192.168.100.201',
                devicePort: Number(devicePort) || 4370
            };

            const res = editingCampus?.id
                ? await apiClient.put(`/api/institutes/${editingCampus.id}`, payload)
                : await apiClient.post('/api/institutes', payload);

            if (res?.success) {
                setCampusModalOpen(false);
                await fetchAll(true);
            } else {
                setCampusError(res?.error || 'Failed to save campus.');
            }
        } catch (e) {
            setCampusError(e?.message || 'Failed to save campus.');
        } finally {
            setIsSavingCampus(false);
        }
    };

    const handleDeleteCampus = (inst) => {
        if (inst.id === 'inst-default') {
            Alert.alert('Protected', 'Default main campus cannot be deleted.');
            return;
        }
        Alert.alert('Delete Campus', `Delete "${inst.name}"?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        const res = await apiClient.delete(`/api/institutes/${inst.id}`);
                        if (res?.success) {
                            await fetchAll(true);
                        } else {
                            Alert.alert('Delete Failed', res?.error || 'Could not delete campus.');
                        }
                    } catch (e) {
                        Alert.alert('Error', e?.message || 'Failed to delete campus.');
                    }
                }
            }
        ]);
    };

    const openSectionModal = (sec = null) => {
        setSectionError(null);
        setEditingSection(sec);
        if (sec) {
            setSecName(sec.name || '');
            setSecNameUrdu(sec.nameUrdu || sec.name_urdu || '');
            setSecInstituteId(sec.instituteId || sec.institute_id || institutes[0]?.id || 'inst-default');
        } else {
            setSecName('');
            setSecNameUrdu('');
            setSecInstituteId(
                sectionCampusFilter !== 'all'
                    ? sectionCampusFilter
                    : institutes[0]?.id || 'inst-default'
            );
        }
        setSectionModalOpen(true);
    };

    const handleSaveSection = async () => {
        setSectionError(null);
        if (!secName.trim()) {
            setSectionError('Section name (English) is required.');
            return;
        }
        setIsSavingSection(true);
        try {
            const payload = {
                name: secName.trim(),
                nameUrdu: secNameUrdu.trim() || null,
                instituteId: secInstituteId || 'inst-default'
            };

            const res = editingSection?.id
                ? await apiClient.put(`/api/sections/${editingSection.id}`, payload)
                : await apiClient.post('/api/sections', payload);

            if (res?.success) {
                setSectionModalOpen(false);
                await fetchAll(true);
            } else {
                setSectionError(res?.error || 'Failed to save section.');
            }
        } catch (e) {
            setSectionError(e?.message || 'Failed to save section.');
        } finally {
            setIsSavingSection(false);
        }
    };

    const handleDeleteSection = (sec) => {
        Alert.alert('Delete Section', `Remove "${sec.name}"?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        const res = await apiClient.delete(`/api/sections/${sec.id}`);
                        if (res?.success) {
                            await fetchAll(true);
                        } else {
                            Alert.alert('Delete Failed', res?.error || 'Could not delete section.');
                        }
                    } catch (e) {
                        Alert.alert('Error', e?.message || 'Failed to delete section.');
                    }
                }
            }
        ]);
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back">
                        <ArrowLeft size={20} color={COLORS.textPrimary} />
                    </Pressable>
                    <View>
                        <Text style={styles.headerTitle}>Campuses &amp; Devices</Text>
                        <Text style={styles.headerSubtitle}>
                            {institutes.length} Campuses • {sections.length} Sections
                        </Text>
                    </View>
                </View>

                <PermissionGate permission="institutes">
                    {(activeTab === 'sections' || isMasterAdmin) && (
                        <Pressable
                            onPress={() =>
                                activeTab === 'campuses' ? openCampusModal(null) : openSectionModal(null)
                            }
                            style={styles.primaryBtn}
                        >
                            <Plus size={16} color={COLORS.textOnPrimary} />
                            <Text style={styles.primaryBtnText}>
                                {activeTab === 'campuses' ? 'Add Campus' : 'Add Section'}
                            </Text>
                        </Pressable>
                    )}
                </PermissionGate>
            </View>

            <PermissionGate
                permission="institutes"
                fallback={
                    <View style={styles.deniedCard}>
                        <Lock size={28} color={COLORS.textMuted} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to manage Campuses, Sections &amp; Biometric Devices.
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
                            onRefresh={() => fetchAll(true)}
                            tintColor={COLORS.primary}
                        />
                    }
                >
                    <View style={styles.chipRow}>
                        {[
                            { key: 'campuses', label: `Campuses & Devices (${institutes.length})` },
                            { key: 'sections', label: `Sections & Wings (${sections.length})` }
                        ].map((tab) => {
                            const active = activeTab === tab.key;
                            return (
                                <Pressable
                                    key={tab.key}
                                    onPress={() => setActiveTab(tab.key)}
                                    style={[styles.chip, active && styles.chipActive]}
                                >
                                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                        {tab.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    {activeTab === 'sections' && institutes.length > 1 && (
                        <View style={styles.card}>
                            <FloatingSelect
                                label="Filter by Campus"
                                icon={Building2}
                                value={sectionCampusFilter}
                                options={[
                                    { value: 'all', label: 'All Campuses' },
                                    ...institutes.map((i) => ({ value: i.id, label: i.name || i.code }))
                                ]}
                                onChange={setSectionCampusFilter}
                                noMargin
                            />
                        </View>
                    )}

                    {isLoading ? (
                        <View style={{ gap: 10 }}>
                            {[0, 1, 2].map((idx) => (
                                <View key={idx} style={styles.listItemCard}>
                                    <SkeletonBox width="60%" height={16} />
                                    <SkeletonBox width="45%" height={12} />
                                </View>
                            ))}
                        </View>
                    ) : activeTab === 'campuses' ? (
                        institutes.length === 0 ? (
                            <View style={styles.card}>
                                <View style={styles.emptyBox}>
                                    <Building2 size={26} color={COLORS.textMuted} />
                                    <Text style={styles.emptyTitle}>No Campuses Found</Text>
                                </View>
                            </View>
                        ) : (
                            institutes.map((inst) => {
                                const ip = inst.deviceIp || inst.device_ip || '—';
                                const port = inst.devicePort || inst.device_port || 4370;
                                const isActive = (inst.status || 'Active').toLowerCase() === 'active';

                                return (
                                    <View key={inst.id} style={styles.listItemCard}>
                                        <View style={styles.itemTopRow}>
                                            <View style={styles.avatarBox}>
                                                <Building2 size={18} color={COLORS.primary} />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.itemTitle}>{inst.name}</Text>
                                                {inst.nameUrdu || inst.name_urdu ? (
                                                    <Text style={styles.itemSubtitle}>
                                                        {inst.nameUrdu || inst.name_urdu}
                                                    </Text>
                                                ) : null}
                                                <Text style={styles.itemMeta}>
                                                    Code: {inst.code || '—'}
                                                    {inst.city ? ` • ${inst.city}` : ''}
                                                </Text>
                                            </View>
                                            <View style={isActive ? styles.badgeSuccess : styles.badgeWarning}>
                                                <Text style={isActive ? styles.badgeSuccessText : styles.badgeWarningText}>
                                                    {inst.status || 'Active'}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.itemActionsRow}>
                                            <View style={styles.actionGroup}>
                                                <Server size={13} color={COLORS.textMuted} />
                                                <Text style={styles.itemMeta}>
                                                    Terminal: {ip}:{port}
                                                </Text>
                                            </View>

                                            {isMasterAdmin && (
                                                <View style={styles.actionGroup}>
                                                    <Pressable
                                                        onPress={() => openCampusModal(inst)}
                                                        style={styles.smallBtn}
                                                    >
                                                        <Edit3 size={13} color={COLORS.textSecondary} />
                                                        <Text style={styles.smallBtnText}>Edit</Text>
                                                    </Pressable>
                                                    {inst.id !== 'inst-default' && (
                                                        <Pressable
                                                            onPress={() => handleDeleteCampus(inst)}
                                                            style={[styles.smallBtn, styles.smallBtnDanger]}
                                                        >
                                                            <Trash2 size={13} color={COLORS.dangerText} />
                                                        </Pressable>
                                                    )}
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                );
                            })
                        )
                    ) : sections.length === 0 ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <Layers size={26} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No Sections Found</Text>
                                <Text style={styles.emptySubtitle}>
                                    Tap Add Section to create a wing or department.
                                </Text>
                            </View>
                        </View>
                    ) : (
                        sections.map((sec) => {
                            const instName =
                                institutes.find((i) => i.id === (sec.instituteId || sec.institute_id))?.name ||
                                sec.instituteName ||
                                'Main Campus';
                            return (
                                <View key={sec.id} style={styles.listItemCard}>
                                    <View style={styles.itemTopRow}>
                                        <View style={styles.avatarBox}>
                                            <Layers size={18} color={COLORS.primary} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.itemTitle}>{sec.name}</Text>
                                            {sec.nameUrdu || sec.name_urdu ? (
                                                <Text style={styles.itemSubtitle}>
                                                    {sec.nameUrdu || sec.name_urdu}
                                                </Text>
                                            ) : null}
                                            <Text style={styles.itemMeta}>{instName}</Text>
                                        </View>
                                        <View style={styles.actionGroup}>
                                            <Pressable
                                                onPress={() => openSectionModal(sec)}
                                                style={styles.smallBtn}
                                            >
                                                <Edit3 size={13} color={COLORS.textSecondary} />
                                            </Pressable>
                                            <Pressable
                                                onPress={() => handleDeleteSection(sec)}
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

            {/* Campus / Device Modal */}
            <BottomSheetModal
                visible={campusModalOpen}
                onClose={() => setCampusModalOpen(false)}
            >
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingCampus ? 'Edit Campus & Device' : 'New Campus'}
                            </Text>
                            <Pressable onPress={() => setCampusModalOpen(false)} hitSlop={8}>
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>

                        {campusError && (
                            <View style={styles.errorBanner}>
                                <Text style={styles.errorBannerText}>{campusError}</Text>
                            </View>
                        )}

                        <BottomSheetScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                            <View style={styles.formGap}>
                                <FloatingInput
                                    label="Campus Name (English) *"
                                    icon={Building2}
                                    value={instName}
                                    onChangeText={setInstName}
                                />
                                <FloatingInput
                                    label="Urdu Name (کیمپس کا نام)"
                                    icon={Building2}
                                    value={instNameUrdu}
                                    onChangeText={setInstNameUrdu}
                                />
                                <FloatingInput
                                    label="Campus Code *"
                                    icon={Hash}
                                    value={instCode}
                                    onChangeText={setInstCode}
                                    autoCapitalize="characters"
                                />
                                <FloatingInput
                                    label="City"
                                    icon={MapPin}
                                    value={instCity}
                                    onChangeText={setInstCity}
                                />
                                <FloatingInput
                                    label="Biometric Terminal IP"
                                    icon={Server}
                                    value={deviceIp}
                                    onChangeText={setDeviceIp}
                                    keyboardType="decimal-pad"
                                />
                                <FloatingInput
                                    label="Biometric Terminal Port"
                                    icon={Hash}
                                    value={devicePort}
                                    onChangeText={setDevicePort}
                                    keyboardType="numeric"
                                />
                            </View>
                        </BottomSheetScrollView>

                        <View style={styles.modalFooter}>
                            <Pressable style={styles.cancelBtn} onPress={() => setCampusModalOpen(false)}>
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </Pressable>
                            <Pressable
                                style={[styles.submitBtn, isSavingCampus && { opacity: 0.65 }]}
                                onPress={handleSaveCampus}
                                disabled={isSavingCampus}
                            >
                                {isSavingCampus ? (
                                    <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                ) : (
                                    <>
                                        <Check size={16} color={COLORS.textOnPrimary} />
                                        <Text style={styles.submitBtnText}>Save Campus</Text>
                                    </>
                                )}
                            </Pressable>
                        </View>
            </BottomSheetModal>

            {/* Section Modal */}
            <BottomSheetModal
                visible={sectionModalOpen}
                onClose={() => setSectionModalOpen(false)}
            >
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingSection ? 'Edit Section' : 'New Section'}
                            </Text>
                            <Pressable onPress={() => setSectionModalOpen(false)} hitSlop={8}>
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>

                        {sectionError && (
                            <View style={styles.errorBanner}>
                                <Text style={styles.errorBannerText}>{sectionError}</Text>
                            </View>
                        )}

                        <View style={styles.formGap}>
                            <FloatingSelect
                                label="Campus"
                                icon={Building2}
                                value={secInstituteId}
                                options={institutes.map((i) => ({ value: i.id, label: i.name || i.code }))}
                                onChange={setSecInstituteId}
                            />
                            <FloatingInput
                                label="Section Name (English) *"
                                icon={Layers}
                                value={secName}
                                onChangeText={setSecName}
                            />
                            <FloatingInput
                                label="Urdu Name (شعبہ)"
                                icon={Layers}
                                value={secNameUrdu}
                                onChangeText={setSecNameUrdu}
                            />
                        </View>

                        <View style={styles.modalFooter}>
                            <Pressable style={styles.cancelBtn} onPress={() => setSectionModalOpen(false)}>
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </Pressable>
                            <Pressable
                                style={[styles.submitBtn, isSavingSection && { opacity: 0.65 }]}
                                onPress={handleSaveSection}
                                disabled={isSavingSection}
                            >
                                {isSavingSection ? (
                                    <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                ) : (
                                    <>
                                        <Check size={16} color={COLORS.textOnPrimary} />
                                        <Text style={styles.submitBtnText}>Save Section</Text>
                                    </>
                                )}
                            </Pressable>
                        </View>
            </BottomSheetModal>
        </SafeAreaView>
    );
}
export default InstitutesScreen;
