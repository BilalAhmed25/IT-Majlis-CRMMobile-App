import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    Pressable,
    Image,
    Switch,
    ActivityIndicator,
    RefreshControl,
    Platform,
    Alert,
    Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {
    ArrowLeft,
    Building2,
    Calendar,
    Search,
    Plus,
    Trash2,
    CheckCircle2,
    AlertCircle,
    BookOpenCheck,
    Hash,
    Save,
    Lock,
    X,
    QrCode
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth, isITManager } from '../../context/AuthContext';
import { API_BASE_URL, apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './marksEntry.styles';

const URDU_QUESTION_NAMES = [
    'پہلا سوال',
    'دوسرا سوال',
    'تیسرا سوال',
    'چوتھا سوال',
    'پانچواں سوال',
    'چھٹا سوال',
    'ساتواں سوال',
    'آٹھواں سوال',
    'نواں سوال',
    'دسواں سوال',
    'گیارہواں سوال',
    'بارہواں سوال',
    'تیرہواں سوال',
    'چودہواں سوال',
    'پندرہواں سوال'
];

function createDefaultQuestions(count = 4, marksPerQ = 10) {
    return Array.from({ length: count }, (_, idx) => ({
        id: `q_${Date.now()}_${idx}`,
        qNo: idx + 1,
        title: URDU_QUESTION_NAMES[idx] || `سوال #${idx + 1}`,
        maxMarks: String(marksPerQ),
        obtained: ''
    }));
}

function getTodayStr() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function getMonthStartStr() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${yyyy}-${mm}-01`;
}

function formatDateDisplay(dateStr) {
    if (!dateStr) return 'Select Date';
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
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

function parseScannedRegNo(rawData) {
    const text = String(rawData || '').trim();
    if (!text) return '';
    if (text.startsWith('{') && text.endsWith('}')) {
        try {
            const parsed = JSON.parse(text);
            const candidate = parsed.regNo || parsed.reg_no || parsed.studentRegNo || parsed.id;
            if (candidate) return String(candidate).trim();
        } catch (_) {
            // Fall back to plain text parsing
        }
    }
    const queryMatch = text.match(/[?&](?:regNo|reg_no|reg)=([^&#]+)/i);
    if (queryMatch?.[1]) {
        return decodeURIComponent(queryMatch[1]).trim();
    }
    if (/^https?:\/\//i.test(text)) {
        const parts = text.split('/').filter(Boolean);
        if (parts.length > 0) return parts[parts.length - 1].trim();
    }
    return text;
}

export function MarksEntryScreen() {
    const router = useRouter();
    const { user, selectedInstituteId, hasPermission } = useAuth();
    const isMasterAdmin = useMemo(() => isITManager(user), [user]);

    const [institutes, setInstitutes] = useState([]);
    const [campusId, setCampusId] = useState(
        selectedInstituteId && selectedInstituteId !== 'all'
            ? selectedInstituteId
            : user?.instituteId || ''
    );
    const [examDate, setExamDate] = useState(getTodayStr);
    const [showDatePicker, setShowDatePicker] = useState(false);

    const [regNoInput, setRegNoInput] = useState('');
    const [isLookingUp, setIsLookingUp] = useState(false);
    const [lookupError, setLookupError] = useState(null);
    const [saveSuccess, setSaveSuccess] = useState(null);
    const [searchedStudent, setSearchedStudent] = useState(null);
    const [isEditingExisting, setIsEditingExisting] = useState(false);
    const [studentPhotoFailed, setStudentPhotoFailed] = useState(false);

    const [questions, setQuestions] = useState(() => createDefaultQuestions(4, 10));
    const [totalParas, setTotalParas] = useState('');
    const [examParas, setExamParas] = useState('');
    const [qawaidMarks, setQawaidMarks] = useState('');
    const [ijraMarks, setIjraMarks] = useState('');
    const [remarks, setRemarks] = useState('');
    const [autoSendSms, setAutoSendSms] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [evaluations, setEvaluations] = useState([]);
    const [isLoadingEvals, setIsLoadingEvals] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [evalSearch, setEvalSearch] = useState('');

    const [cameraPermission, requestCameraPermission] = useCameraPermissions();
    const [scannerOpen, setScannerOpen] = useState(false);
    const [scanLocked, setScanLocked] = useState(false);

    useEffect(() => {
        let mounted = true;
        apiClient
            .get('/api/institutes')
            .then((res) => {
                if (!mounted || !res?.success || !Array.isArray(res.institutes)) return;
                let list = res.institutes;
                if (!isMasterAdmin) {
                    const allowed = Array.isArray(user?.instituteIds) && user.instituteIds.length > 0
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
            .catch(() => { });
        return () => {
            mounted = false;
        };
    }, [isMasterAdmin, user]);

    const fetchEvaluations = useCallback(
        async (refresh = false) => {
            if (!hasPermission('monthly-tests')) return;
            if (refresh) setIsRefreshing(true);
            else setIsLoadingEvals(true);

            try {
                const dateFrom = getMonthStartStr();
                const dateTo = getTodayStr();
                let url = `/api/tests/monthly/evaluations?dateFrom=${dateFrom}&dateTo=${dateTo}`;
                if (campusId && campusId !== 'all') {
                    url += `&instituteId=${encodeURIComponent(campusId)}`;
                }
                if (evalSearch.trim()) {
                    url += `&search=${encodeURIComponent(evalSearch.trim())}`;
                }
                const res = await apiClient.get(url);
                if (res?.success && Array.isArray(res.evaluations)) {
                    setEvaluations(res.evaluations);
                } else {
                    setEvaluations([]);
                }
            } catch (_) {
                setEvaluations([]);
            } finally {
                setIsLoadingEvals(false);
                setIsRefreshing(false);
            }
        },
        [campusId, evalSearch, hasPermission]
    );

    useEffect(() => {
        fetchEvaluations(false);
    }, [fetchEvaluations]);

    const handleLookupStudent = useCallback(
        async (overrideRegNo = null, overrideDate = null) => {
            const query = String(overrideRegNo ?? regNoInput).trim();
            const targetDate = overrideDate || examDate;
            if (!query) {
                setLookupError('Please enter a student registration number.');
                return;
            }

            setIsLookingUp(true);
            setLookupError(null);
            setSaveSuccess(null);
            setStudentPhotoFailed(false);

            try {
                let url = `/api/tests/monthly/lookup-student?regNo=${encodeURIComponent(
                    query
                )}&examDate=${encodeURIComponent(targetDate)}`;
                if (campusId && campusId !== 'all') {
                    url += `&instituteId=${encodeURIComponent(campusId)}`;
                }
                const res = await apiClient.get(url);
                if (res?.success && res.student) {
                    setSearchedStudent(res.student);
                    const ex = res.existingEvaluation;
                    if (ex) {
                        setIsEditingExisting(true);
                        if (Array.isArray(ex.questions) && ex.questions.length > 0) {
                            setQuestions(
                                ex.questions.map((q, idx) => ({
                                    id: `q_exist_${idx}_${Date.now()}`,
                                    qNo: q.qNo || idx + 1,
                                    title: q.title || URDU_QUESTION_NAMES[idx] || `سوال #${idx + 1}`,
                                    maxMarks: String(Number(q.maxMarks) || 10),
                                    obtained:
                                        q.obtained !== undefined && q.obtained !== null
                                            ? String(q.obtained)
                                            : ''
                                }))
                            );
                        } else {
                            setQuestions(createDefaultQuestions(4, 10));
                        }
                        setTotalParas(ex.totalParas ? String(ex.totalParas) : '');
                        setExamParas(ex.examParas ? String(ex.examParas) : '');
                        setRemarks(ex.remarks || '');
                        setQawaidMarks(
                            ex.qawaidMarks !== undefined && ex.qawaidMarks !== ''
                                ? String(ex.qawaidMarks)
                                : ''
                        );
                        setIjraMarks(
                            ex.ijraMarks !== undefined && ex.ijraMarks !== ''
                                ? String(ex.ijraMarks)
                                : ''
                        );
                    } else {
                        setIsEditingExisting(false);
                        setQuestions(createDefaultQuestions(4, 10));
                        setTotalParas('');
                        setExamParas('');
                        setRemarks('');
                        setQawaidMarks('');
                        setIjraMarks('');
                    }
                } else {
                    setSearchedStudent(null);
                    setIsEditingExisting(false);
                    setLookupError(res?.error || `Student "${query}" not found.`);
                }
            } catch (err) {
                setSearchedStudent(null);
                setIsEditingExisting(false);
                setLookupError(err?.message || 'Could not look up student record.');
            } finally {
                setIsLookingUp(false);
            }
        },
        [regNoInput, examDate, campusId]
    );

    const handleAddQuestion = () => {
        setQuestions((prev) => {
            const idx = prev.length;
            return [
                ...prev,
                {
                    id: `q_${Date.now()}_${idx}`,
                    qNo: idx + 1,
                    title: URDU_QUESTION_NAMES[idx] || `سوال #${idx + 1}`,
                    maxMarks: '10',
                    obtained: ''
                }
            ];
        });
    };

    const handleRemoveQuestion = (index) => {
        if (questions.length <= 1) return;
        setQuestions((prev) => prev.filter((_, idx) => idx !== index));
    };

    const handleQuestionField = (index, field, val) => {
        setQuestions((prev) => {
            const next = [...prev];
            next[index] = { ...next[index], [field]: val };
            return next;
        });
    };

    const computedMarks = useMemo(() => {
        let totalMax = 0;
        let totalObt = 0;

        questions.forEach((q) => {
            totalMax += Number(q.maxMarks) || 0;
            totalObt += Number(q.obtained) || 0;
        });

        if (qawaidMarks.trim() !== '') {
            totalMax += 5;
            totalObt += Number(qawaidMarks) || 0;
        }
        if (ijraMarks.trim() !== '') {
            totalMax += 5;
            totalObt += Number(ijraMarks) || 0;
        }

        const pct = totalMax > 0 ? Number(((totalObt / totalMax) * 100).toFixed(1)) : 0;
        let kaifiyat = 'راسب';
        let isPass = false;

        if (pct >= 90) {
            kaifiyat = 'ممتاز';
            isPass = true;
        } else if (pct >= 80) {
            kaifiyat = 'جید جداً';
            isPass = true;
        } else if (pct >= 70) {
            kaifiyat = 'جید';
            isPass = true;
        } else if (pct >= 50) {
            kaifiyat = 'مقبول';
            isPass = true;
        }

        return {
            totalMarks: totalMax,
            obtainedMarks: totalObt,
            percentage: pct,
            kaifiyat,
            isPass
        };
    }, [questions, qawaidMarks, ijraMarks]);

    const handleSaveMarks = async () => {
        if (!searchedStudent) {
            Alert.alert('Select Student', 'Please find and select a student first.');
            return;
        }

        setIsSaving(true);
        setLookupError(null);
        setSaveSuccess(null);

        try {
            const payload = {
                studentId: searchedStudent.id,
                studentRegNo: searchedStudent.regNo,
                examDate,
                questions: questions.map((q, idx) => ({
                    qNo: idx + 1,
                    title: q.title || `سوال #${idx + 1}`,
                    maxMarks: Number(q.maxMarks) || 10,
                    obtained: Number(q.obtained) || 0
                })),
                qawaidMarks: qawaidMarks.trim() !== '' ? Number(qawaidMarks) : '',
                ijraMarks: ijraMarks.trim() !== '' ? Number(ijraMarks) : '',
                totalMarks: computedMarks.totalMarks,
                obtainedMarks: computedMarks.obtainedMarks,
                totalParas: totalParas.trim(),
                examParas: examParas.trim(),
                kaifiyat: computedMarks.kaifiyat,
                remarks: remarks.trim(),
                autoSendSms
            };

            const res = await apiClient.post('/api/tests/monthly/grade-student', payload);
            if (res?.success) {
                const name = searchedStudent.studentName || searchedStudent.regNo;
                setSaveSuccess(
                    `Marks saved for ${name} (${searchedStudent.regNo}) — ${computedMarks.obtainedMarks}/${computedMarks.totalMarks}.`
                );
                setSearchedStudent(null);
                setIsEditingExisting(false);
                setRegNoInput('');
                setQuestions(createDefaultQuestions(4, 10));
                setTotalParas('');
                setExamParas('');
                setQawaidMarks('');
                setIjraMarks('');
                setRemarks('');
                fetchEvaluations(false);
            } else {
                setLookupError(res?.error || 'Failed to save marks.');
            }
        } catch (err) {
            setLookupError(err?.message || 'Could not reach server to save marks.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDateChange = (_, selected) => {
        if (Platform.OS !== 'ios') {
            setShowDatePicker(false);
        }
        if (selected) {
            const yyyy = selected.getFullYear();
            const mm = String(selected.getMonth() + 1).padStart(2, '0');
            const dd = String(selected.getDate()).padStart(2, '0');
            setExamDate(`${yyyy}-${mm}-${dd}`);
        }
    };

    const handleOpenQrScanner = async () => {
        if (!cameraPermission?.granted) {
            const res = await requestCameraPermission();
            if (!res?.granted) {
                Alert.alert(
                    'Camera Permission Required',
                    'Please allow camera access to scan student ID card QR codes.'
                );
                return;
            }
        }
        setScanLocked(false);
        setScannerOpen(true);
    };

    const handleBarcodeScanned = ({ data }) => {
        if (scanLocked) return;
        const scanned = parseScannedRegNo(data);
        if (!scanned) return;
        setScanLocked(true);
        setScannerOpen(false);
        setRegNoInput(scanned);
        handleLookupStudent(scanned);
    };

    const studentPhotoUri = resolvePhotoUri(searchedStudent?.photoUrl);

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
                        <Text style={styles.headerTitle}>Marks Entry</Text>
                        <Text style={styles.headerSubtitle}>Monthly Examination</Text>
                    </View>
                </View>
            </View>

            <PermissionGate
                permission="monthly-tests"
                fallback={
                    <View style={styles.deniedCard}>
                        <Lock size={28} color={COLORS.textMuted} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to enter monthly examination marks.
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
                            onRefresh={() => fetchEvaluations(true)}
                            tintColor={COLORS.primary}
                        />
                    }
                >
                    <View style={styles.card}>
                        <View style={styles.sectionTitleRow}>
                            <BookOpenCheck size={18} color={COLORS.primary} />
                            <Text style={styles.sectionTitle}>Exam Setup &amp; Student Lookup</Text>
                        </View>

                        {institutes.length > 1 && (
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
                        )}

                        <Pressable
                            onPress={() => setShowDatePicker(true)}
                            style={styles.dateBtn}
                        >
                            <View style={styles.dateBtnLeft}>
                                <Calendar size={17} color={COLORS.primary} />
                                <Text style={styles.dateBtnLabel}>Exam Date</Text>
                            </View>
                            <Text style={styles.dateBtnValue}>
                                {formatDateDisplay(examDate)}
                            </Text>
                        </Pressable>

                        {showDatePicker && (
                            <DateTimePicker
                                value={new Date(`${examDate}T00:00:00`)}
                                mode="date"
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                onChange={handleDateChange}
                            />
                        )}

                        <View style={styles.lookupRow}>
                            <View style={styles.lookupInputWrap}>
                                <FloatingInput
                                    label="Registration No (e.g. QT00255)"
                                    icon={Hash}
                                    value={regNoInput}
                                    onChangeText={setRegNoInput}
                                    autoCapitalize="characters"
                                    returnKeyType="search"
                                    onSubmitEditing={() => handleLookupStudent()}
                                    noMargin
                                />
                            </View>
                            <Pressable
                                onPress={handleOpenQrScanner}
                                style={styles.qrBtn}
                                accessibilityLabel="Scan student ID QR code"
                            >
                                <QrCode size={20} color={COLORS.primary} />
                            </Pressable>
                            <Pressable
                                onPress={() => handleLookupStudent()}
                                disabled={isLookingUp}
                                style={[
                                    styles.lookupBtn,
                                    isLookingUp && styles.lookupBtnDisabled
                                ]}
                            >
                                {isLookingUp ? (
                                    <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                ) : (
                                    <>
                                        <Search size={16} color={COLORS.textOnPrimary} />
                                        <Text style={styles.lookupBtnText}>Find</Text>
                                    </>
                                )}
                            </Pressable>
                        </View>

                        {lookupError && (
                            <View style={styles.bannerError}>
                                <AlertCircle size={16} color={COLORS.dangerText} />
                                <Text style={styles.bannerErrorText}>{lookupError}</Text>
                            </View>
                        )}

                        {saveSuccess && (
                            <View style={styles.bannerSuccess}>
                                <CheckCircle2 size={16} color={COLORS.successText} />
                                <Text style={styles.bannerSuccessText}>{saveSuccess}</Text>
                            </View>
                        )}

                        {searchedStudent && (
                            <View style={styles.studentBanner}>
                                <View style={styles.studentAvatar}>
                                    {studentPhotoUri && !studentPhotoFailed ? (
                                        <Image
                                            source={{ uri: studentPhotoUri }}
                                            style={styles.studentAvatarImg}
                                            resizeMode="cover"
                                            onError={() => setStudentPhotoFailed(true)}
                                        />
                                    ) : (
                                        <Text style={styles.studentAvatarInitials}>
                                            {getInitials(searchedStudent.studentName)}
                                        </Text>
                                    )}
                                </View>
                                <View style={styles.studentInfoCol}>
                                    <Text style={styles.studentName} numberOfLines={1}>
                                        {searchedStudent.studentName}
                                    </Text>
                                    {searchedStudent.studentNameUrdu ? (
                                        <Text style={styles.studentUrduName} numberOfLines={1}>
                                            {searchedStudent.studentNameUrdu}
                                        </Text>
                                    ) : null}
                                    <Text style={styles.studentMeta} numberOfLines={1}>
                                        {searchedStudent.regNo} • {searchedStudent.darja || '—'}
                                    </Text>
                                    {isEditingExisting && (
                                        <View style={styles.existingBadge}>
                                            <Text style={styles.existingBadgeText}>
                                                Editing Existing Evaluation
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        )}
                    </View>

                    {searchedStudent && (
                        <View style={styles.card}>
                            <View style={styles.sectionHeaderRowRtl}>
                                <Text style={styles.sectionTitleRtl}>سوالات کے نمبر</Text>
                            </View>

                            {questions.map((q, idx) => (
                                <View key={q.id} style={styles.questionRowRtl}>
                                    <View style={styles.questionIndexPill}>
                                        <Text style={styles.questionIndexText}>{idx + 1}</Text>
                                    </View>
                                    <View style={styles.questionTitleCol}>
                                        <Text style={styles.questionTitleTextRtl} numberOfLines={1}>
                                            {q.title}
                                        </Text>
                                    </View>
                                    <View style={styles.marksInputGroup}>
                                        <TextInput
                                            value={q.obtained}
                                            onChangeText={(v) =>
                                                handleQuestionField(idx, 'obtained', v)
                                            }
                                            keyboardType="numeric"
                                            placeholder="0"
                                            placeholderTextColor={COLORS.textPlaceholder}
                                            style={styles.marksInput}
                                        />
                                        <Text style={styles.marksSlash}>/</Text>
                                        <TextInput
                                            value={q.maxMarks}
                                            onChangeText={(v) =>
                                                handleQuestionField(idx, 'maxMarks', v)
                                            }
                                            keyboardType="numeric"
                                            placeholder="10"
                                            placeholderTextColor={COLORS.textPlaceholder}
                                            style={styles.marksInput}
                                        />
                                    </View>
                                    <Pressable
                                        onPress={() => handleRemoveQuestion(idx)}
                                        disabled={questions.length <= 1}
                                        style={styles.removeQBtn}
                                    >
                                        <Trash2
                                            size={16}
                                            color={
                                                questions.length <= 1
                                                    ? COLORS.textPlaceholder
                                                    : COLORS.dangerText
                                            }
                                        />
                                    </Pressable>
                                </View>
                            ))}

                            <Pressable onPress={handleAddQuestion} style={styles.addQBtn}>
                                <Plus size={16} color={COLORS.primary} />
                                <Text style={styles.addQBtnText}>مزید سوال شامل کریں</Text>
                            </Pressable>

                            <View style={styles.twoColRowRtl}>
                                <View style={[styles.halfCol, styles.rtlFieldWrap]}>
                                    <Text style={styles.rtlFieldLabel}>کل پارے</Text>
                                    <TextInput
                                        value={totalParas}
                                        onChangeText={setTotalParas}
                                        keyboardType="numeric"
                                        placeholder="مثلاً 15"
                                        placeholderTextColor={COLORS.textPlaceholder}
                                        style={styles.rtlFieldInput}
                                    />
                                </View>
                                <View style={[styles.halfCol, styles.rtlFieldWrap]}>
                                    <Text style={styles.rtlFieldLabel}>امتحانی پارے</Text>
                                    <TextInput
                                        value={examParas}
                                        onChangeText={setExamParas}
                                        keyboardType="numeric"
                                        placeholder="مثلاً 3"
                                        placeholderTextColor={COLORS.textPlaceholder}
                                        style={styles.rtlFieldInput}
                                    />
                                </View>
                            </View>

                            <View style={styles.twoColRowRtl}>
                                <View style={[styles.halfCol, styles.rtlFieldWrap]}>
                                    <Text style={styles.rtlFieldLabel}>قواعد (از 5)</Text>
                                    <TextInput
                                        value={qawaidMarks}
                                        onChangeText={setQawaidMarks}
                                        keyboardType="numeric"
                                        placeholder="0 - 5"
                                        placeholderTextColor={COLORS.textPlaceholder}
                                        style={styles.rtlFieldInput}
                                    />
                                </View>
                                <View style={[styles.halfCol, styles.rtlFieldWrap]}>
                                    <Text style={styles.rtlFieldLabel}>اجراء (از 5)</Text>
                                    <TextInput
                                        value={ijraMarks}
                                        onChangeText={setIjraMarks}
                                        keyboardType="numeric"
                                        placeholder="0 - 5"
                                        placeholderTextColor={COLORS.textPlaceholder}
                                        style={styles.rtlFieldInput}
                                    />
                                </View>
                            </View>

                            <View style={styles.rtlFieldWrap}>
                                <Text style={styles.rtlFieldLabel}>ریمارکس (اختیاری)</Text>
                                <TextInput
                                    value={remarks}
                                    onChangeText={setRemarks}
                                    placeholder="استاد یا ممتحن کے تاثرات درج کریں..."
                                    placeholderTextColor={COLORS.textPlaceholder}
                                    style={styles.rtlFieldInput}
                                />
                            </View>

                            <View style={styles.switchRowRtl}>
                                <Text style={styles.switchLabelRtl}>
                                    والدین کو خودکار SMS بھیجیں
                                </Text>
                                <Switch
                                    value={autoSendSms}
                                    onValueChange={setAutoSendSms}
                                    trackColor={{
                                        false: COLORS.border,
                                        true: COLORS.primaryBorder
                                    }}
                                    thumbColor={autoSendSms ? COLORS.primary : COLORS.surface}
                                />
                            </View>

                            <View style={styles.summaryStripRtl}>
                                <View style={styles.summaryItem}>
                                    <Text style={styles.summaryLabel}>کل نمبر</Text>
                                    <Text style={styles.summaryValue}>
                                        {computedMarks.obtainedMarks} / {computedMarks.totalMarks}
                                    </Text>
                                </View>
                                <View style={styles.summaryItem}>
                                    <Text style={styles.summaryLabel}>فیصد</Text>
                                    <Text style={styles.summaryValue}>
                                        {computedMarks.percentage}%
                                    </Text>
                                </View>
                                <View style={styles.summaryItem}>
                                    <Text style={styles.summaryLabel}>کیفیت</Text>
                                    <Text
                                        style={
                                            computedMarks.isPass
                                                ? styles.kaifiyatTextPass
                                                : styles.kaifiyatTextFail
                                        }
                                    >
                                        {computedMarks.kaifiyat}
                                    </Text>
                                </View>
                            </View>

                            <Pressable
                                onPress={handleSaveMarks}
                                disabled={isSaving}
                                style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
                            >
                                {isSaving ? (
                                    <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                ) : (
                                    <>
                                        <Save size={17} color={COLORS.textOnPrimary} />
                                        <Text style={styles.saveBtnText}>نمبر محفوظ کریں</Text>
                                    </>
                                )}
                            </Pressable>
                        </View>
                    )}

                    <View style={styles.card}>
                        <View style={styles.sectionHeaderRow}>
                            <Text style={styles.sectionTitle}>Recent Evaluations</Text>
                            <Text style={styles.dateBtnLabel}>This Month</Text>
                        </View>

                        <View style={styles.searchBox}>
                            <Search size={16} color={COLORS.textMuted} />
                            <TextInput
                                value={evalSearch}
                                onChangeText={setEvalSearch}
                                placeholder="Filter by student name or reg no..."
                                placeholderTextColor={COLORS.textPlaceholder}
                                style={styles.searchInput}
                            />
                            {evalSearch.length > 0 && (
                                <Pressable onPress={() => setEvalSearch('')} hitSlop={8}>
                                    <X size={16} color={COLORS.textMuted} />
                                </Pressable>
                            )}
                        </View>

                        {isLoadingEvals ? (
                            <View>
                                {[0, 1, 2].map((idx) => (
                                    <View key={idx} style={styles.evalRow}>
                                        <View style={styles.evalLeft}>
                                            <SkeletonBox width="60%" height={14} />
                                            <SkeletonBox
                                                width="45%"
                                                height={11}
                                                style={styles.skeletonGap}
                                            />
                                        </View>
                                        <SkeletonBox width={56} height={20} />
                                    </View>
                                ))}
                            </View>
                        ) : evaluations.length === 0 ? (
                            <View style={styles.emptyBox}>
                                <BookOpenCheck size={24} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No evaluations yet</Text>
                                <Text style={styles.emptySubtitle}>
                                    Look up a student above to record monthly exam marks.
                                </Text>
                            </View>
                        ) : (
                            <View>
                                {evaluations.map((item, idx) => {
                                    const pass = Number(item.percentage) >= 50;
                                    return (
                                        <Pressable
                                            key={item.id || `${item.regNo}_${idx}`}
                                            onPress={() => {
                                                setRegNoInput(item.regNo || '');
                                                if (item.examDate) setExamDate(item.examDate);
                                                handleLookupStudent(item.regNo, item.examDate);
                                            }}
                                            style={[
                                                styles.evalRow,
                                                idx === evaluations.length - 1 &&
                                                styles.evalRowLast
                                            ]}
                                        >
                                            <View style={styles.evalLeft}>
                                                <Text style={styles.evalName} numberOfLines={1}>
                                                    {item.studentName}
                                                </Text>
                                                <Text style={styles.evalMeta} numberOfLines={1}>
                                                    {item.regNo} • {item.darja || '—'} •{' '}
                                                    {formatDateDisplay(item.examDate)}
                                                </Text>
                                            </View>
                                            <View style={styles.evalRight}>
                                                <Text style={styles.evalScore}>
                                                    {item.obtainedMarks}/{item.totalMarks}
                                                </Text>
                                                <Text
                                                    style={
                                                        pass
                                                            ? styles.kaifiyatTextPass
                                                            : styles.kaifiyatTextFail
                                                    }
                                                >
                                                    {item.kaifiyat || item.grade || '—'}
                                                </Text>
                                            </View>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}
                    </View>
                </ScrollView>
            </PermissionGate>

            <Modal
                visible={scannerOpen}
                transparent
                animationType="fade"
                onRequestClose={() => setScannerOpen(false)}
            >
                <View style={styles.scannerOverlay}>
                    <View style={styles.scannerCard}>
                        <View style={styles.scannerHeader}>
                            <Text style={styles.scannerTitle}>Scan Student ID QR</Text>
                            <Pressable
                                onPress={() => setScannerOpen(false)}
                                hitSlop={8}
                                accessibilityLabel="Close scanner"
                            >
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>
                        <View style={styles.scannerCameraWrap}>
                            <CameraView
                                style={styles.scannerCamera}
                                facing="back"
                                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                                onBarcodeScanned={scanLocked ? undefined : handleBarcodeScanned}
                            />
                            <View style={styles.scannerFrame} pointerEvents="none" />
                        </View>
                        <View style={styles.scannerFooter}>
                            <Text style={styles.scannerHint}>
                                Align the QR code on the student's ID card inside the frame.
                            </Text>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

export default MarksEntryScreen;
