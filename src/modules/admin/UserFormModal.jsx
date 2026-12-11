import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    Pressable,
    ActivityIndicator
} from 'react-native';
import {
    X,
    User,
    Hash,
    Phone,
    Mail,
    Lock,
    Building2,
    Briefcase,
    Layers,
    ListOrdered,
    Check
} from 'lucide-react-native';
import { apiClient } from '../../api/apiClient';
import { BottomSheetModal, BottomSheetScrollView } from '../../components/BottomSheetModal/BottomSheetModal';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './admin.styles';

const ROLE_OPTIONS = [
    { value: 'employee', label: 'Staff / Employee' },
    { value: 'teacher', label: 'Teacher (استاد)' },
    { value: 'institute_admin', label: 'Campus Admin' },
    { value: 'master_admin', label: 'Master Admin (IT Manager)' }
];

export function UserFormModal({
    visible,
    userToEdit,
    defaultCampusId,
    institutes = [],
    sections = [],
    designations = [],
    isMasterAdmin = false,
    onClose,
    onSaved
}) {
    const isEdit = Boolean(userToEdit?.id || userToEdit?.userId);

    const [userId, setUserId] = useState('');
    const [name, setName] = useState('');
    const [nameUrdu, setNameUrdu] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('employee');
    const [designation, setDesignation] = useState('');
    const [instituteId, setInstituteId] = useState(defaultCampusId || 'inst-default');
    const [instituteIds, setInstituteIds] = useState([]);
    const [sectionId, setSectionId] = useState('');

    // Per-campus profileOrder mode: 'next' | 'skipped' | 'auto-shift'
    const [orderMode, setOrderMode] = useState('next');
    const [selectedOrderNumber, setSelectedOrderNumber] = useState('');
    const [orderOptionsData, setOrderOptionsData] = useState({
        nextAvailable: 1,
        skipped: [],
        occupied: []
    });

    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!visible) return;
        setError(null);

        if (userToEdit) {
            const primInst = userToEdit.instituteId || defaultCampusId || 'inst-default';
            const assignedArr = Array.isArray(userToEdit.instituteIds) && userToEdit.instituteIds.length > 0
                ? userToEdit.instituteIds
                : [primInst];

            setUserId(String(userToEdit.userId || ''));
            setName(userToEdit.name || '');
            setNameUrdu(userToEdit.nameUrdu || userToEdit.name_urdu || '');
            setPhone(userToEdit.phone || '');
            setEmail(userToEdit.email || '');
            setPassword('');
            setRole(userToEdit.role || 'employee');
            setDesignation(userToEdit.designation || '');
            setInstituteId(primInst);
            setInstituteIds(assignedArr);
            setSectionId(userToEdit.sectionId || userToEdit.section_id || '');

            const existingOrder =
                userToEdit.campusOrders?.[primInst] ?? userToEdit.profileOrder ?? '';
            if (existingOrder) {
                setOrderMode('auto-shift');
                setSelectedOrderNumber(String(existingOrder));
            } else {
                setOrderMode('next');
                setSelectedOrderNumber('');
            }
        } else {
            const primInst = defaultCampusId && defaultCampusId !== 'all' ? defaultCampusId : 'inst-default';
            setUserId('');
            setName('');
            setNameUrdu('');
            setPhone('');
            setEmail('');
            setPassword('');
            setRole('employee');
            setDesignation('');
            setInstituteId(primInst);
            setInstituteIds([primInst]);
            setSectionId('');
            setOrderMode('next');
            setSelectedOrderNumber('');

            apiClient
                .get('/api/users/next-id')
                .then((res) => {
                    if (res?.success && res.nextId) {
                        setUserId(String(res.nextId));
                    }
                })
                .catch(() => {});
        }
    }, [visible, userToEdit, defaultCampusId]);

    useEffect(() => {
        if (!visible || !instituteId) return;
        const excludeParam = userToEdit?.userId
            ? `&excludeUserId=${encodeURIComponent(userToEdit.userId)}`
            : '';
        apiClient
            .get(`/api/users/order-options?instituteId=${encodeURIComponent(instituteId)}${excludeParam}`)
            .then((res) => {
                if (res?.success) {
                    setOrderOptionsData({
                        nextAvailable: res.nextAvailable || 1,
                        skipped: Array.isArray(res.skipped) ? res.skipped : [],
                        occupied: Array.isArray(res.occupied) ? res.occupied : []
                    });
                }
            })
            .catch(() => {});
    }, [visible, instituteId, userToEdit?.userId]);

    const filteredSections = useMemo(() => {
        if (!instituteId || instituteId === 'all') return sections;
        return sections.filter((s) => !s.instituteId || s.instituteId === instituteId);
    }, [sections, instituteId]);

    const filteredDesignations = useMemo(() => {
        if (!instituteId || instituteId === 'all') return designations;
        return designations.filter((d) => !d.instituteId || d.instituteId === instituteId);
    }, [designations, instituteId]);

    const skippedOptions = useMemo(
        () =>
            (orderOptionsData.skipped || []).map((n) => ({
                value: String(n),
                label: `Serial #${n} (Skipped Slot)`
            })),
        [orderOptionsData.skipped]
    );

    const occupiedOptions = useMemo(
        () =>
            (orderOptionsData.occupied || []).map((o) => ({
                value: String(o.order),
                label: `#${o.order} — ${o.name || o.userId} (Auto-Shift)`
            })),
        [orderOptionsData.occupied]
    );

    const toggleCampusAssignment = (cId) => {
        setInstituteIds((prev) => {
            if (prev.includes(cId)) {
                if (prev.length <= 1) return prev;
                const next = prev.filter((id) => id !== cId);
                if (instituteId === cId) {
                    setInstituteId(next[0]);
                }
                return next;
            }
            return [...prev, cId];
        });
    };

    const handleSubmit = async () => {
        setError(null);
        if (!name.trim()) {
            setError('Full name (English) is required.');
            return;
        }
        if (!userId.trim()) {
            setError('Terminal / User ID is required.');
            return;
        }

        setIsSaving(true);
        try {
            const finalInstIds = instituteIds.includes(instituteId)
                ? instituteIds
                : [instituteId, ...instituteIds];

            let targetProfileOrder = orderOptionsData.nextAvailable || 1;
            if (orderMode === 'skipped' && selectedOrderNumber) {
                targetProfileOrder = Number(selectedOrderNumber);
            } else if (orderMode === 'auto-shift' && selectedOrderNumber) {
                targetProfileOrder = Number(selectedOrderNumber);
            }

            const payload = {
                ...(userToEdit?.id ? { id: userToEdit.id } : {}),
                userId: userId.trim(),
                name: name.trim(),
                nameUrdu: nameUrdu.trim() || null,
                phone: phone.trim() || null,
                email: email.trim() || null,
                ...(password.trim() ? { password: password.trim() } : {}),
                role,
                designation: designation || null,
                instituteId,
                instituteIds: finalInstIds,
                sectionId: sectionId || null,
                profileOrder: targetProfileOrder
            };

            const res = isEdit && userToEdit?.id
                ? await apiClient.put(`/api/users/${userToEdit.id}`, payload)
                : await apiClient.post('/api/users', payload);

            if (!res?.success) {
                setError(res?.error || 'Could not save staff profile.');
                return;
            }

            if (orderMode === 'auto-shift' && selectedOrderNumber) {
                await apiClient
                    .post('/api/users/move-order', {
                        userId: res.user?.userId || userId.trim(),
                        instituteId,
                        targetOrder: Number(selectedOrderNumber)
                    })
                    .catch(() => {});
            }

            onSaved && onSaved(res.user);
            onClose();
        } catch (e) {
            setError(e?.message || 'Failed to save staff profile.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <BottomSheetModal visible={visible} onClose={onClose}>
            <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>
                            {isEdit ? 'Edit Staff Profile' : 'New Staff Profile'}
                        </Text>
                        <Pressable onPress={onClose} hitSlop={8}>
                            <X size={20} color={COLORS.textPrimary} />
                        </Pressable>
                    </View>

                    {error && (
                        <View style={styles.errorBanner}>
                            <Text style={styles.errorBannerText}>{error}</Text>
                        </View>
                    )}

                    <BottomSheetScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                        <View style={styles.formGap}>
                            <FloatingInput
                                label="Terminal / User ID *"
                                icon={Hash}
                                value={userId}
                                onChangeText={setUserId}
                                keyboardType="numeric"
                                editable={!isEdit}
                            />

                            <FloatingInput
                                label="Full Name (English) *"
                                icon={User}
                                value={name}
                                onChangeText={setName}
                            />

                            <FloatingInput
                                label="Urdu Name (نام)"
                                icon={User}
                                value={nameUrdu}
                                onChangeText={setNameUrdu}
                            />

                            <FloatingInput
                                label="Mobile Number"
                                icon={Phone}
                                value={phone}
                                onChangeText={setPhone}
                                keyboardType="phone-pad"
                            />

                            <FloatingInput
                                label="Email Address"
                                icon={Mail}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />

                            <FloatingInput
                                label={isEdit ? 'New Password (optional)' : 'Password (optional)'}
                                icon={Lock}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                            />

                            <FloatingSelect
                                label="Primary Campus"
                                icon={Building2}
                                value={instituteId}
                                options={institutes.map((i) => ({
                                    value: i.id,
                                    label: i.name || i.code
                                }))}
                                onChange={(val) => {
                                    setInstituteId(val);
                                    if (!instituteIds.includes(val)) {
                                        setInstituteIds((prev) => [...prev, val]);
                                    }
                                }}
                            />

                            {institutes.length > 1 && (
                                <View>
                                    <Text style={styles.fieldLabel}>Assigned Campuses</Text>
                                    <View style={styles.chipRow}>
                                        {institutes.map((inst) => {
                                            const active = instituteIds.includes(inst.id);
                                            return (
                                                <Pressable
                                                    key={inst.id}
                                                    onPress={() => toggleCampusAssignment(inst.id)}
                                                    style={[styles.chip, active && styles.chipActive]}
                                                >
                                                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                                        {inst.name || inst.code}
                                                    </Text>
                                                </Pressable>
                                            );
                                        })}
                                    </View>
                                </View>
                            )}

                            <FloatingSelect
                                label="Designation"
                                icon={Briefcase}
                                value={designation}
                                options={[
                                    { value: '', label: 'Select Designation' },
                                    ...filteredDesignations.map((d) => ({
                                        value: d.title,
                                        label: d.title
                                    }))
                                ]}
                                onChange={setDesignation}
                            />

                            <FloatingSelect
                                label="Section / Wing"
                                icon={Layers}
                                value={sectionId}
                                options={[
                                    { value: '', label: 'No Specific Section' },
                                    ...filteredSections.map((s) => ({
                                        value: s.id,
                                        label: s.name
                                    }))
                                ]}
                                onChange={setSectionId}
                            />

                            <FloatingSelect
                                label="System Role"
                                icon={Briefcase}
                                value={role}
                                options={
                                    isMasterAdmin
                                        ? ROLE_OPTIONS
                                        : ROLE_OPTIONS.filter((r) => r.value !== 'master_admin')
                                }
                                onChange={setRole}
                            />

                            <View>
                                <Text style={styles.fieldLabel}>
                                    Directory Order ({institutes.find((i) => i.id === instituteId)?.name || 'Campus'})
                                </Text>
                                <View style={styles.chipRow}>
                                    {[
                                        {
                                            key: 'next',
                                            label: `Next Available (#${orderOptionsData.nextAvailable})`
                                        },
                                        {
                                            key: 'skipped',
                                            label: `Skipped (${skippedOptions.length})`
                                        },
                                        {
                                            key: 'auto-shift',
                                            label: 'Auto-Shift'
                                        }
                                    ].map((m) => {
                                        const active = orderMode === m.key;
                                        return (
                                            <Pressable
                                                key={m.key}
                                                onPress={() => {
                                                    setOrderMode(m.key);
                                                    if (m.key === 'skipped' && skippedOptions.length > 0) {
                                                        setSelectedOrderNumber(skippedOptions[0].value);
                                                    } else if (m.key === 'auto-shift' && occupiedOptions.length > 0) {
                                                        setSelectedOrderNumber(
                                                            selectedOrderNumber || occupiedOptions[0].value
                                                        );
                                                    }
                                                }}
                                                style={[styles.chip, active && styles.chipActive]}
                                            >
                                                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                                    {m.label}
                                                </Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>

                                {orderMode === 'skipped' && (
                                    <View style={{ marginTop: 8 }}>
                                        <FloatingSelect
                                            label="Select Skipped Serial"
                                            icon={ListOrdered}
                                            value={selectedOrderNumber}
                                            options={
                                                skippedOptions.length > 0
                                                    ? skippedOptions
                                                    : [{ value: '', label: 'No skipped serials' }]
                                            }
                                            onChange={setSelectedOrderNumber}
                                            noMargin
                                        />
                                    </View>
                                )}

                                {orderMode === 'auto-shift' && (
                                    <View style={{ marginTop: 8 }}>
                                        <FloatingSelect
                                            label="Insert At Position (Shifts Others Down)"
                                            icon={ListOrdered}
                                            value={selectedOrderNumber}
                                            options={
                                                occupiedOptions.length > 0
                                                    ? occupiedOptions
                                                    : [{ value: String(orderOptionsData.nextAvailable), label: `#${orderOptionsData.nextAvailable}` }]
                                            }
                                            onChange={setSelectedOrderNumber}
                                            noMargin
                                        />
                                    </View>
                                )}
                            </View>
                        </View>
                    </BottomSheetScrollView>

                    <View style={styles.modalFooter}>
                        <Pressable style={styles.cancelBtn} onPress={onClose}>
                            <Text style={styles.cancelBtnText}>Cancel</Text>
                        </Pressable>
                        <Pressable
                            style={[styles.submitBtn, isSaving && { opacity: 0.65 }]}
                            onPress={handleSubmit}
                            disabled={isSaving}
                        >
                            {isSaving ? (
                                <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                            ) : (
                                <>
                                    <Check size={16} color={COLORS.textOnPrimary} />
                                    <Text style={styles.submitBtnText}>
                                        {isEdit ? 'Save Changes' : 'Create Profile'}
                                    </Text>
                                </>
                            )}
                        </Pressable>
                    </View>
        </BottomSheetModal>
    );
}
