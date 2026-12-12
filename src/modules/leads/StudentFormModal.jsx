import React, { useEffect, useMemo, useState } from 'react';
import {
    View,
    Text,
    Image,
    Modal,
    ScrollView,
    Pressable,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import {
    X,
    Save,
    User,
    Users,
    GraduationCap,
    Calendar,
    Phone,
    MapPin,
    Building2,
    CreditCard,
    Briefcase,
    BookOpen,
    Globe,
    Languages,
    UserCheck,
    AlertCircle,
    FileText,
    Camera,
    Image as ImageIcon,
    Clock,
    School,
    ChevronDown
} from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL, apiClient } from '../../api/apiClient';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { BackdropSnapshotProvider } from '../../components/BackdropBlur/BackdropBlur';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './studentForm.styles';

const FALLBACK_CLASSES = [
    'Hifz',
    'Nazra',
    'Computer Class',
    'Aamma Awwal',
    'Aamma Dom',
    'Khasa Awwal',
    'Khasa Dom',
    'Aalia Awwal',
    'Aalia Dom',
    'Aalmiya Awwal',
    'Aalmiya Dom'
];

const FALLBACK_ADMISSION_TYPES = [
    { value: 'Qul Waqti', label: 'Qul Waqti (Full-Time)' },
    { value: 'Juz Waqti', label: 'Juz Waqti (Part-Time)' }
];

const GENDER_OPTIONS = [
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' }
];

const STATUS_OPTIONS = [
    { value: 'Enrolled', label: 'Enrolled' },
    { value: 'Active', label: 'Active' },
    { value: 'Inactive', label: 'Inactive' },
    { value: 'Graduated', label: 'Graduated' },
    { value: 'Left', label: 'Left' }
];

function formatCnic(raw) {
    const digits = String(raw || '').replace(/\D/g, '').slice(0, 13);
    if (digits.length > 12) {
        return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
    }
    if (digits.length > 5) {
        return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    }
    return digits;
}

function formatPhone(raw) {
    return String(raw || '').replace(/\D/g, '').slice(0, 15);
}

function resolvePhotoUri(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    if (/^(https?:\/\/|data:image\/|file:\/\/)/i.test(trimmed)) return trimmed;
    const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    return `${API_BASE_URL}${cleanPath}`;
}

function toIsoDate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function parseDateSafe(str) {
    if (!str) return new Date(2012, 0, 1);
    const m = String(str).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
        return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    }
    const d = new Date(str);
    return Number.isNaN(d.getTime()) ? new Date(2012, 0, 1) : d;
}

export function StudentFormModal({ visible, student = null, onClose, onSuccess }) {
    const isEdit = Boolean(student?.id);
    const { user, selectedInstituteId } = useAuth();

    const defaultInst =
        student?.instituteId ||
        student?.institute_id ||
        (selectedInstituteId && selectedInstituteId !== 'all'
            ? selectedInstituteId
            : user?.instituteId || 'inst-default');

    const [instituteId, setInstituteId] = useState(defaultInst);
    const [institutes, setInstitutes] = useState([]);
    const [sectionsList, setSectionsList] = useState([]);
    const [classesList, setClassesList] = useState([]);
    const [admissionTypesList, setAdmissionTypesList] = useState([]);
    const [teachersList, setTeachersList] = useState([]);

    const [studentName, setStudentName] = useState('');
    const [studentNameUrdu, setStudentNameUrdu] = useState('');
    const [gender, setGender] = useState('Male');
    const [dob, setDob] = useState('');
    const [showDobPicker, setShowDobPicker] = useState(false);
    const [nationality, setNationality] = useState('Pakistani');
    const [nic, setNic] = useState('');
    const [admissionType, setAdmissionType] = useState('Qul Waqti');
    const [darja, setDarja] = useState('Hifz');
    const [sectionId, setSectionId] = useState('');
    const [assignedTeacherId, setAssignedTeacherId] = useState('');
    const [asriTaleem, setAsriTaleem] = useState('');
    const [prevInstitute, setPrevInstitute] = useState('');
    const [status, setStatus] = useState('Enrolled');
    const [changeReason, setChangeReason] = useState('');

    const [fatherName, setFatherName] = useState('');
    const [fatherNameUrdu, setFatherNameUrdu] = useState('');
    const [fatherCnic, setFatherCnic] = useState('');
    const [fatherEdu, setFatherEdu] = useState('');
    const [fatherProfession, setFatherProfession] = useState('');
    const [parentPhone, setParentPhone] = useState('');
    const [emergencyPhone, setEmergencyPhone] = useState('');
    const [address, setAddress] = useState('');
    const [photoPayload, setPhotoPayload] = useState(null);
    const [photoPreviewUri, setPhotoPreviewUri] = useState(null);

    const [saving, setSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (!visible) return;
        setErrorMsg('');
        setChangeReason('');
        setShowDobPicker(false);
        if (student) {
            setInstituteId(student.instituteId || student.institute_id || defaultInst);
            setStudentName(student.studentName || '');
            setStudentNameUrdu(student.studentNameUrdu || '');
            setGender(student.gender || 'Male');
            setDob(student.dob ? String(student.dob).slice(0, 10) : '');
            setNationality(student.nationality || 'Pakistani');
            setNic(student.nic || '');
            setAdmissionType(student.admissionType || 'Qul Waqti');
            setDarja(student.darja || 'Hifz');
            setSectionId(student.sectionId || student.section_id || '');
            setAssignedTeacherId(
                student.assignedTeacherId ? String(student.assignedTeacherId) : ''
            );
            setAsriTaleem(student.asriTaleem || '');
            setPrevInstitute(student.prevInstitute || '');
            setStatus(student.status || 'Enrolled');
            setFatherName(student.fatherName || '');
            setFatherNameUrdu(student.fatherNameUrdu || '');
            setFatherCnic(student.fatherCnic || '');
            setFatherEdu(student.fatherEdu || '');
            setFatherProfession(student.fatherProfession || '');
            setParentPhone(student.parentPhone || '');
            setEmergencyPhone(student.emergencyPhone || '');
            setAddress(student.address || '');
            const existingRaw = student.photoUrl || student.photo_url || null;
            setPhotoPayload(existingRaw);
            setPhotoPreviewUri(resolvePhotoUri(existingRaw));
        } else {
            setInstituteId(defaultInst);
            setStudentName('');
            setStudentNameUrdu('');
            setGender('Male');
            setDob('');
            setNationality('Pakistani');
            setNic('');
            setAdmissionType('Qul Waqti');
            setDarja('Hifz');
            setSectionId('');
            setAssignedTeacherId('');
            setAsriTaleem('');
            setPrevInstitute('');
            setStatus('Enrolled');
            setFatherName('');
            setFatherNameUrdu('');
            setFatherCnic('');
            setFatherEdu('');
            setFatherProfession('');
            setParentPhone('');
            setEmergencyPhone('');
            setAddress('');
            setPhotoPayload(null);
            setPhotoPreviewUri(null);
        }
    }, [visible, student, defaultInst]);

    useEffect(() => {
        if (!visible) return;
        let active = true;
        Promise.all([
            apiClient.get('/api/institutes').catch(() => null),
            apiClient.get('/api/sections?instituteId=all').catch(() => null),
            apiClient.get('/api/students/classes').catch(() => null),
            apiClient.get('/api/students/admission-types').catch(() => null)
        ]).then(([instRes, secRes, clsRes, admRes]) => {
            if (!active) return;
            if (instRes?.success && Array.isArray(instRes.institutes)) {
                setInstitutes(instRes.institutes);
            }
            if (secRes?.success && Array.isArray(secRes.sections)) {
                setSectionsList(secRes.sections);
            }
            if (clsRes?.success && Array.isArray(clsRes.classes)) {
                setClassesList(clsRes.classes);
            }
            if (admRes?.success && Array.isArray(admRes.admissionTypes)) {
                setAdmissionTypesList(admRes.admissionTypes);
            }
        });
        return () => {
            active = false;
        };
    }, [visible]);

    const availableSections = useMemo(() => {
        return sectionsList.filter(
            (s) =>
                s.instituteId === instituteId ||
                (instituteId === 'inst-default' && !s.instituteId)
        );
    }, [sectionsList, instituteId]);

    // Match Web AdmissionForm: synchronize sectionId and darja when campus sections change
    useEffect(() => {
        if (availableSections.length > 0) {
            const currentSec = availableSections.find(
                (s) => s.id === sectionId || s.name === darja
            );
            if (currentSec) {
                setSectionId(currentSec.id);
                setDarja(currentSec.name);
            } else {
                setSectionId(availableSections[0].id);
                setDarja(availableSections[0].name);
            }
        } else {
            setSectionId('');
        }
    }, [availableSections]);

    useEffect(() => {
        if (!visible) return;
        let active = true;
        const params = [];
        if (instituteId && instituteId !== 'all') {
            params.push(`instituteId=${encodeURIComponent(instituteId)}`);
        }
        if (sectionId) {
            params.push(`sectionId=${encodeURIComponent(sectionId)}`);
        }
        const url = `/api/students/teachers${params.length ? `?${params.join('&')}` : ''}`;
        apiClient
            .get(url)
            .then((res) => {
                if (active && res?.success && Array.isArray(res.teachers)) {
                    setTeachersList(res.teachers);
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [visible, instituteId, sectionId]);

    const campusSectionOptions = useMemo(() => {
        if (availableSections.length > 0) {
            return availableSections.map((s) => ({ value: s.id, label: s.name }));
        }
        if (classesList.length > 0) {
            return classesList.map((c) => {
                const name = typeof c === 'string' ? c : c.name || c.title || c.value;
                return { value: name, label: name };
            });
        }
        return FALLBACK_CLASSES.map((c) => ({ value: c, label: c }));
    }, [availableSections, classesList]);

    const handleCampusSectionChange = (val) => {
        const selectedSec = availableSections.find((s) => s.id === val || s.name === val);
        if (selectedSec) {
            setSectionId(selectedSec.id);
            setDarja(selectedSec.name);
        } else {
            setSectionId('');
            setDarja(val);
        }
    };

    const admissionTypeOptions = useMemo(() => {
        if (admissionTypesList.length > 0) {
            return admissionTypesList.map((t) => {
                const val = typeof t === 'string' ? t : t.name || t.value || t.label;
                return { value: val, label: t.label || val };
            });
        }
        return FALLBACK_ADMISSION_TYPES;
    }, [admissionTypesList]);

    const teacherOptions = useMemo(() => {
        const seen = new Set();
        const opts = [{ value: '', label: '-- Unassigned --' }];
        teachersList.forEach((t) => {
            const desig = String(t.designation || '').toLowerCase();
            const isNonTeacher =
                desig.includes('baba') ||
                desig.includes('guard') ||
                desig.includes('security') ||
                desig.includes('driver') ||
                desig.includes('peon') ||
                desig.includes('clerk') ||
                desig.includes('accountant') ||
                desig.includes('administrator');
            if (isNonTeacher) return;

            const key = String(t.userId || t.id);
            if (!key || seen.has(key)) return;
            seen.add(key);
            opts.push({
                value: key,
                label: t.designation ? `${t.name} (${t.designation})` : t.name
            });
        });
        return opts;
    }, [teachersList]);

    const hasAssignmentChanged =
        isEdit &&
        (darja !== (student?.darja || '') ||
            String(assignedTeacherId || '') !== String(student?.assignedTeacherId || ''));

    const pickPhoto = async (source) => {
        try {
            if (source === 'camera') {
                const perm = await ImagePicker.requestCameraPermissionsAsync();
                if (!perm.granted) {
                    Alert.alert('Permission Required', 'Camera permission is needed to take a photo.');
                    return;
                }
            } else {
                const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
                if (!perm.granted) {
                    Alert.alert('Permission Required', 'Gallery permission is needed to pick a photo.');
                    return;
                }
            }

            const result =
                source === 'camera'
                    ? await ImagePicker.launchCameraAsync({
                          mediaTypes: ['images'],
                          allowsEditing: true,
                          aspect: [1, 1],
                          quality: 0.7,
                          base64: true
                      })
                    : await ImagePicker.launchImageLibraryAsync({
                          mediaTypes: ['images'],
                          allowsEditing: true,
                          aspect: [1, 1],
                          quality: 0.7,
                          base64: true
                      });

            if (result.canceled || !result.assets?.[0]) return;
            const asset = result.assets[0];
            const mime = asset.mimeType || 'image/jpeg';
            if (asset.base64) {
                const dataUri = `data:${mime};base64,${asset.base64}`;
                setPhotoPayload(dataUri);
                setPhotoPreviewUri(asset.uri || dataUri);
            } else if (asset.uri) {
                setPhotoPayload(asset.uri);
                setPhotoPreviewUri(asset.uri);
            }
        } catch (err) {
            Alert.alert('Photo Error', err?.message || 'Could not select image.');
        }
    };

    const handleSubmit = async () => {
        if (!studentName.trim()) {
            setErrorMsg('Student Name is required.');
            return;
        }
        if (!fatherName.trim()) {
            setErrorMsg("Father's Name is required.");
            return;
        }
        if (!parentPhone.trim()) {
            setErrorMsg("Parent's Phone / WhatsApp is required.");
            return;
        }
        if (!address.trim()) {
            setErrorMsg('Residential Address is required.');
            return;
        }

        try {
            setSaving(true);
            setErrorMsg('');

            if (isEdit) {
                const res = await apiClient.put(`/api/students/${student.id}`, {
                    studentName: studentName.trim(),
                    studentNameUrdu: studentNameUrdu.trim() || null,
                    gender,
                    dob: dob.trim() || null,
                    nationality: nationality.trim() || 'Pakistani',
                    nic: nic.trim() || null,
                    admissionType,
                    darja,
                    sectionId: sectionId || null,
                    assignedTeacherId: assignedTeacherId || null,
                    asriTaleem: asriTaleem.trim() || null,
                    prevInstitute: prevInstitute.trim() || null,
                    fatherName: fatherName.trim(),
                    fatherNameUrdu: fatherNameUrdu.trim() || null,
                    fatherCnic: fatherCnic.trim() || null,
                    fatherEdu: fatherEdu.trim() || null,
                    fatherProfession: fatherProfession.trim() || null,
                    parentPhone: parentPhone.trim(),
                    emergencyPhone: emergencyPhone.trim() || null,
                    address: address.trim(),
                    photoUrl: photoPayload || null,
                    status,
                    changeReason: changeReason.trim() || null
                });
                if (res?.success && res?.student) {
                    onSuccess?.(res.student);
                    onClose?.();
                } else {
                    setErrorMsg(res?.error || 'Failed to update student record.');
                }
            } else {
                const res = await apiClient.post('/api/students', {
                    stdName: studentName.trim(),
                    studentName: studentName.trim(),
                    studentNameUrdu: studentNameUrdu.trim() || null,
                    gender,
                    dob: dob.trim() || null,
                    nationality: nationality.trim() || 'Pakistani',
                    nic: nic.trim() || null,
                    admissionType,
                    darja,
                    sectionId: sectionId || null,
                    assignedTeacherId: assignedTeacherId || null,
                    asriTaleem: asriTaleem.trim() || null,
                    prevInstitute: prevInstitute.trim() || null,
                    fatherName: fatherName.trim(),
                    fatherNameUrdu: fatherNameUrdu.trim() || null,
                    fatherCnic: fatherCnic.trim() || null,
                    fatherEdu: fatherEdu.trim() || null,
                    fatherProfession: fatherProfession.trim() || null,
                    parentPhone: parentPhone.trim(),
                    emergencyPhone: emergencyPhone.trim() || null,
                    address: address.trim(),
                    photoUrl: photoPayload || null,
                    instituteId
                });
                if (res?.success && res?.student) {
                    onSuccess?.(res.student);
                    onClose?.();
                } else {
                    setErrorMsg(res?.error || 'Failed to enroll student.');
                }
            }
        } catch (err) {
            setErrorMsg(err?.message || 'Unable to save student record.');
        } finally {
            setSaving(false);
        }
    };

    if (!visible) return null;

    const selectedCampusSectionValue =
        sectionId ||
        availableSections.find((s) => s.name === darja)?.id ||
        darja;

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <BackdropSnapshotProvider>
            <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
                <View style={styles.topBar}>
                    <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
                        <X size={18} color={COLORS.textPrimary} />
                    </Pressable>

                    <View style={styles.titleCol}>
                        <Text style={styles.title} numberOfLines={1}>
                            {isEdit ? 'Edit Student' : 'New Admission'}
                        </Text>
                        <Text style={styles.subtitle} numberOfLines={1}>
                            {isEdit ? student.regNo || 'Update Profile' : 'Student Enrollment'}
                        </Text>
                    </View>

                    <Pressable
                        onPress={handleSubmit}
                        disabled={saving}
                        style={[styles.saveHeaderBtn, saving && styles.saveHeaderBtnDisabled]}
                    >
                        {saving ? (
                            <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                        ) : (
                            <>
                                <Save size={15} color={COLORS.textOnPrimary} />
                                <Text style={styles.saveHeaderText}>
                                    {isEdit ? 'Update' : 'Enroll'}
                                </Text>
                            </>
                        )}
                    </Pressable>
                </View>

                <KeyboardAvoidingView
                    style={styles.flexOne}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {Boolean(errorMsg) && (
                            <View style={styles.errorBanner}>
                                <AlertCircle size={16} color={COLORS.dangerText} />
                                <Text style={styles.errorText}>{errorMsg}</Text>
                            </View>
                        )}

                        <View style={styles.sectionCard}>
                            <View style={styles.sectionHeader}>
                                <User size={18} color={COLORS.primary} />
                                <Text style={styles.sectionTitle}>Student Information</Text>
                            </View>

                            <FloatingInput
                                label="Student Name *"
                                icon={User}
                                value={studentName}
                                onChangeText={setStudentName}
                            />
                            <FloatingInput
                                label="Student Name in Urdu"
                                icon={Languages}
                                value={studentNameUrdu}
                                onChangeText={setStudentNameUrdu}
                            />

                            <Pressable
                                onPress={() => {
                                    setShowDobPicker(true);
                                }}
                                style={styles.dateTrigger}
                            >
                                <Calendar size={18} color={COLORS.textMuted} />
                                <View style={styles.dateTextWrap}>
                                    {dob ? (
                                        <>
                                            <Text style={styles.dateLabel}>Date of Birth</Text>
                                            <Text style={styles.dateValue}>{dob}</Text>
                                        </>
                                    ) : (
                                        <Text style={styles.datePlaceholder}>Date of Birth</Text>
                                    )}
                                </View>
                                <ChevronDown size={18} color={COLORS.textMuted} />
                            </Pressable>

                            {showDobPicker &&
                                (Platform.OS === 'ios' ? (
                                    <View style={styles.iosPickerBox}>
                                        <DateTimePicker
                                            value={parseDateSafe(dob)}
                                            mode="date"
                                            display="spinner"
                                            maximumDate={new Date()}
                                            onChange={(_, selected) => {
                                                if (selected) setDob(toIsoDate(selected));
                                            }}
                                        />
                                        <Pressable
                                            onPress={() => setShowDobPicker(false)}
                                            style={styles.iosPickerDoneBtn}
                                        >
                                            <Text style={styles.iosPickerDoneText}>Done</Text>
                                        </Pressable>
                                    </View>
                                ) : (
                                    <DateTimePicker
                                        value={parseDateSafe(dob)}
                                        mode="date"
                                        display="default"
                                        maximumDate={new Date()}
                                        onChange={(event, selected) => {
                                            setShowDobPicker(false);
                                            if (event.type === 'set' && selected) {
                                                setDob(toIsoDate(selected));
                                            }
                                        }}
                                    />
                                ))}

                            <FloatingSelect
                                label="Gender"
                                icon={Users}
                                value={gender}
                                options={GENDER_OPTIONS}
                                onChange={setGender}
                            />
                            <FloatingInput
                                label="Nationality"
                                icon={Globe}
                                value={nationality}
                                onChangeText={setNationality}
                            />
                            <FloatingInput
                                label="Student CNIC / B-Form"
                                icon={CreditCard}
                                value={nic}
                                onChangeText={(t) => setNic(formatCnic(t))}
                                keyboardType="number-pad"
                            />
                            <FloatingInput
                                label="Asri Taleem"
                                icon={BookOpen}
                                value={asriTaleem}
                                onChangeText={setAsriTaleem}
                            />
                            <FloatingInput
                                label="Previous Madrasa / School"
                                icon={School}
                                value={prevInstitute}
                                onChangeText={setPrevInstitute}
                                noMargin
                            />
                        </View>

                        <View style={styles.sectionCard}>
                            <View style={styles.sectionHeader}>
                                <Users size={18} color={COLORS.primary} />
                                <Text style={styles.sectionTitle}>Father&apos;s Details</Text>
                            </View>

                            <FloatingInput
                                label="Father's Name *"
                                icon={User}
                                value={fatherName}
                                onChangeText={setFatherName}
                            />
                            <FloatingInput
                                label="Father's Name in Urdu"
                                icon={Languages}
                                value={fatherNameUrdu}
                                onChangeText={setFatherNameUrdu}
                            />
                            <FloatingInput
                                label="Father's CNIC"
                                icon={CreditCard}
                                value={fatherCnic}
                                onChangeText={(t) => setFatherCnic(formatCnic(t))}
                                keyboardType="number-pad"
                            />
                            <FloatingInput
                                label="Father's Education"
                                icon={GraduationCap}
                                value={fatherEdu}
                                onChangeText={setFatherEdu}
                            />
                            <FloatingInput
                                label="Father's Profession"
                                icon={Briefcase}
                                value={fatherProfession}
                                onChangeText={setFatherProfession}
                                noMargin
                            />
                        </View>

                        <View style={styles.sectionCard}>
                            <View style={styles.sectionHeader}>
                                <Phone size={18} color={COLORS.primary} />
                                <Text style={styles.sectionTitle}>Contact &amp; Admission</Text>
                            </View>

                            <FloatingInput
                                label="Parent's Phone / WhatsApp *"
                                icon={Phone}
                                value={parentPhone}
                                onChangeText={(t) => setParentPhone(formatPhone(t))}
                                keyboardType="phone-pad"
                            />
                            <FloatingInput
                                label="Emergency Phone"
                                icon={Phone}
                                value={emergencyPhone}
                                onChangeText={(t) => setEmergencyPhone(formatPhone(t))}
                                keyboardType="phone-pad"
                            />

                            {!isEdit && institutes.length > 1 && (
                                <FloatingSelect
                                    label="Target Campus"
                                    icon={Building2}
                                    value={instituteId}
                                    options={institutes.map((i) => ({
                                        value: i.id,
                                        label: i.name || i.code
                                    }))}
                                    onChange={(val) => {
                                        setInstituteId(val);
                                        setSectionId('');
                                        setAssignedTeacherId('');
                                    }}
                                />
                            )}

                            <FloatingSelect
                                label="Campus Section"
                                icon={GraduationCap}
                                value={selectedCampusSectionValue}
                                options={campusSectionOptions}
                                onChange={handleCampusSectionChange}
                            />

                            <FloatingSelect
                                label="Admission Type"
                                icon={Clock}
                                value={admissionType}
                                options={admissionTypeOptions}
                                onChange={setAdmissionType}
                            />

                            <FloatingSelect
                                label="Assigned Teacher (Optional)"
                                icon={UserCheck}
                                value={assignedTeacherId}
                                options={teacherOptions}
                                onChange={setAssignedTeacherId}
                            />

                            {isEdit && (
                                <FloatingSelect
                                    label="Student Status"
                                    icon={FileText}
                                    value={status}
                                    options={STATUS_OPTIONS}
                                    onChange={setStatus}
                                />
                            )}

                            {hasAssignmentChanged && (
                                <FloatingInput
                                    label="Reason for Class / Teacher Change"
                                    icon={FileText}
                                    value={changeReason}
                                    onChangeText={setChangeReason}
                                />
                            )}

                            <FloatingInput
                                label="Residential Address *"
                                icon={MapPin}
                                value={address}
                                onChangeText={setAddress}
                                noMargin
                            />
                        </View>

                        <View style={styles.sectionCard}>
                            <View style={styles.sectionHeader}>
                                <ImageIcon size={18} color={COLORS.primary} />
                                <Text style={styles.sectionTitle}>Student Photograph</Text>
                            </View>

                            {photoPreviewUri ? (
                                <View style={styles.photoPreviewBox}>
                                    <Image
                                        source={{ uri: photoPreviewUri }}
                                        style={styles.photoThumb}
                                        resizeMode="cover"
                                    />
                                    <View style={styles.photoInfo}>
                                        <Text style={styles.photoTitle}>Photo Attached</Text>
                                        <Text style={styles.photoHint}>
                                            Ready to save with student profile
                                        </Text>
                                    </View>
                                    <Pressable
                                        onPress={() => {
                                            setPhotoPayload(null);
                                            setPhotoPreviewUri(null);
                                        }}
                                        style={styles.photoRemoveBtn}
                                        hitSlop={8}
                                    >
                                        <X size={16} color={COLORS.dangerText} />
                                    </Pressable>
                                </View>
                            ) : (
                                <View style={styles.photoPickRow}>
                                    <Pressable
                                        onPress={() => pickPhoto('gallery')}
                                        style={styles.photoPickBtn}
                                    >
                                        <ImageIcon size={17} color={COLORS.primary} />
                                        <Text style={styles.photoPickText}>Gallery</Text>
                                    </Pressable>
                                    <Pressable
                                        onPress={() => pickPhoto('camera')}
                                        style={styles.photoPickBtn}
                                    >
                                        <Camera size={17} color={COLORS.primary} />
                                        <Text style={styles.photoPickText}>Camera</Text>
                                    </Pressable>
                                </View>
                            )}
                        </View>

                        <Pressable
                            onPress={handleSubmit}
                            disabled={saving}
                            style={[styles.submitBtn, saving && styles.submitBtnDisabled]}
                        >
                            {saving ? (
                                <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                            ) : (
                                <>
                                    <Save size={18} color={COLORS.textOnPrimary} />
                                    <Text style={styles.submitBtnText}>
                                        {isEdit ? 'Save Student Changes' : 'Submit Admission'}
                                    </Text>
                                </>
                            )}
                        </Pressable>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
            </BackdropSnapshotProvider>
        </Modal>
    );
}

export default StudentFormModal;
