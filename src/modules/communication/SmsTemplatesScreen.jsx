import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    Pressable,
    Modal,
    Switch,
    ActivityIndicator,
    RefreshControl,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    MessageSquareText,
    Save,
    RotateCcw,
    X,
    Lock,
    AlertCircle
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './communication.styles';

function getTemplateEnglishName(tpl) {
    if (!tpl) return '';
    if (tpl.code === 'account_creation') return 'Account Registration';
    if (tpl.code === 'attendance_alert') return 'Attendance & Transaction Alert';
    if (tpl.code === 'daily_test_alert') return 'Daily Lesson & Test Feedback';
    if (tpl.code === 'monthly_test_alert') return 'Monthly Exam Results Alert';
    if (tpl.name && /^[A-Za-z0-9\s/_-]+$/.test(tpl.name)) return tpl.name;
    if (tpl.name && tpl.name.includes('/')) {
        const parts = tpl.name.split('/');
        return parts[parts.length - 1].trim();
    }
    return String(tpl.code || 'template')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getVariablesForTemplate(tpl) {
    if (Array.isArray(tpl?.variables) && tpl.variables.length > 0) {
        return tpl.variables;
    }
    if (tpl?.code === 'attendance_alert') {
        return ['{name}', '{type}', '{time}', '{date}', '{campus}', '{user_id}'];
    }
    if (tpl?.code === 'daily_test_alert') {
        return [
            '{student_name}',
            '{father_name}',
            '{date}',
            '{feedback}',
            '{attendance}',
            '{remarks}',
            '{teacher_name}',
            '{campus}'
        ];
    }
    if (tpl?.code === 'monthly_test_alert') {
        return [
            '{student_name}',
            '{father_name}',
            '{test_title}',
            '{obtained_marks}',
            '{total_marks}',
            '{percentage}',
            '{grade}',
            '{status}',
            '{teacher_name}',
            '{examiner_name}',
            '{campus}'
        ];
    }
    return ['{name}', '{user_id}', '{password}', '{campus}', '{portal_url}'];
}

export function SmsTemplatesScreen() {
    const router = useRouter();
    const { hasPermission } = useAuth();

    const [templates, setTemplates] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const [editingTemplate, setEditingTemplate] = useState(null);
    const [editedContent, setEditedContent] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [saveError, setSaveError] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    const fetchTemplates = useCallback(
        async (refresh = false) => {
            if (!hasPermission('templates')) return;
            if (refresh) setIsRefreshing(true);
            else setIsLoading(true);

            try {
                const res = await apiClient.get('/api/sms/templates');
                if (res?.success && Array.isArray(res.templates)) {
                    setTemplates(res.templates);
                } else {
                    setTemplates([]);
                }
            } catch (_) {
                setTemplates([]);
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [hasPermission]
    );

    useEffect(() => {
        fetchTemplates(false);
    }, [fetchTemplates]);

    const openEditor = (tpl) => {
        setEditingTemplate(tpl);
        setEditedContent(tpl.content || '');
        setIsActive(Boolean(tpl.isActive));
        setSaveError(null);
    };

    const insertPlaceholder = (tag) => {
        setEditedContent((prev) => {
            if (!prev) return tag;
            const needsSpace = !prev.endsWith(' ') && !prev.endsWith('\n');
            return `${prev}${needsSpace ? ' ' : ''}${tag}`;
        });
    };

    const handleSave = async () => {
        if (!editingTemplate) return;
        if (!editedContent.trim()) {
            setSaveError('Template content cannot be empty.');
            return;
        }

        setIsSaving(true);
        setSaveError(null);

        try {
            const res = await apiClient.put(`/api/sms/templates/${editingTemplate.id}`, {
                content: editedContent.trim(),
                isActive: isActive ? 1 : 0
            });
            if (res?.success) {
                setEditingTemplate(null);
                fetchTemplates(false);
                Alert.alert('Saved', res.message || 'SMS template updated successfully.');
            } else {
                setSaveError(res?.error || 'Failed to update template.');
            }
        } catch (err) {
            setSaveError(err?.message || 'Could not reach server.');
        } finally {
            setIsSaving(false);
        }
    };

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
                        <Text style={styles.headerTitle}>SMS Templates</Text>
                        <Text style={styles.headerSubtitle}>Urdu Wording &amp; Placeholders</Text>
                    </View>
                </View>
            </View>

            <PermissionGate
                permission="templates"
                fallback={
                    <View style={styles.deniedCard}>
                        <Lock size={28} color={COLORS.textMuted} />
                        <Text style={styles.emptyTitle}>Access Restricted</Text>
                        <Text style={styles.emptySubtitle}>
                            You do not have permission to view or edit SMS templates.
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
                            onRefresh={() => fetchTemplates(true)}
                            tintColor={COLORS.primary}
                        />
                    }
                >
                    {isLoading ? (
                        <View style={styles.card}>
                            {[0, 1, 2, 3].map((idx) => (
                                <View key={idx} style={styles.recipientRow}>
                                    <View style={styles.flexOne}>
                                        <SkeletonBox width="60%" height={15} />
                                        <SkeletonBox
                                            width="92%"
                                            height={12}
                                            style={styles.skeletonGap}
                                        />
                                    </View>
                                </View>
                            ))}
                        </View>
                    ) : templates.length === 0 ? (
                        <View style={styles.card}>
                            <View style={styles.emptyBox}>
                                <MessageSquareText size={26} color={COLORS.textMuted} />
                                <Text style={styles.emptyTitle}>No templates available</Text>
                                <Text style={styles.emptySubtitle}>
                                    Pull down to refresh SMS templates from the server.
                                </Text>
                            </View>
                        </View>
                    ) : (
                        templates.map((tpl) => {
                            const active = Boolean(tpl.isActive);
                            return (
                                <Pressable
                                    key={tpl.id}
                                    onPress={() => openEditor(tpl)}
                                    style={styles.itemCard}
                                >
                                    <View style={styles.itemTopRow}>
                                        <Text style={styles.itemTitle} numberOfLines={1}>
                                            {getTemplateEnglishName(tpl)}
                                        </Text>
                                        <Text
                                            style={
                                                active
                                                    ? styles.statusTextSuccess
                                                    : styles.statusTextNeutral
                                            }
                                        >
                                            {active ? 'ACTIVE' : 'INACTIVE'}
                                        </Text>
                                    </View>

                                    {tpl.description ? (
                                        <Text style={styles.itemMeta} numberOfLines={2}>
                                            {tpl.description}
                                        </Text>
                                    ) : null}

                                    <Text style={styles.itemBodyRtl} numberOfLines={3}>
                                        {tpl.content}
                                    </Text>
                                </Pressable>
                            );
                        })
                    )}
                </ScrollView>
            </PermissionGate>

            <Modal
                visible={Boolean(editingTemplate)}
                transparent
                animationType="slide"
                onRequestClose={() => setEditingTemplate(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle} numberOfLines={1}>
                                {getTemplateEnglishName(editingTemplate)}
                            </Text>
                            <Pressable onPress={() => setEditingTemplate(null)} hitSlop={8}>
                                <X size={20} color={COLORS.textPrimary} />
                            </Pressable>
                        </View>

                        {editingTemplate && (
                            <ScrollView
                                contentContainerStyle={styles.modalScroll}
                                keyboardShouldPersistTaps="handled"
                            >
                                {saveError && (
                                    <View style={styles.bannerError}>
                                        <AlertCircle size={16} color={COLORS.dangerText} />
                                        <Text style={styles.bannerErrorText}>{saveError}</Text>
                                    </View>
                                )}

                                {editingTemplate.description ? (
                                    <Text style={styles.itemMeta}>
                                        {editingTemplate.description}
                                    </Text>
                                ) : null}

                                <View style={styles.switchRow}>
                                    <Text style={styles.switchLabel}>Template Active</Text>
                                    <Switch
                                        value={isActive}
                                        onValueChange={setIsActive}
                                        trackColor={{
                                            false: COLORS.border,
                                            true: COLORS.primaryBorder
                                        }}
                                        thumbColor={isActive ? COLORS.primary : COLORS.surface}
                                    />
                                </View>

                                <View>
                                    <Text style={styles.fieldLabel}>
                                        Tap a placeholder to insert
                                    </Text>
                                    <View style={styles.varChipsWrap}>
                                        {getVariablesForTemplate(editingTemplate).map((tag) => (
                                            <Pressable
                                                key={tag}
                                                onPress={() => insertPlaceholder(tag)}
                                                style={styles.varChip}
                                            >
                                                <Text style={styles.varChipText}>{tag}</Text>
                                            </Pressable>
                                        ))}
                                    </View>
                                </View>

                                <View>
                                    <Text style={styles.fieldLabel}>Urdu Template Content</Text>
                                    <TextInput
                                        value={editedContent}
                                        onChangeText={setEditedContent}
                                        multiline
                                        placeholder="Enter Urdu SMS template..."
                                        placeholderTextColor={COLORS.textPlaceholder}
                                        style={styles.multilineInputRtl}
                                    />
                                </View>

                                <View style={styles.modalActionsRow}>
                                    <Pressable
                                        onPress={() => {
                                            setEditedContent(editingTemplate.content || '');
                                            setIsActive(Boolean(editingTemplate.isActive));
                                        }}
                                        style={styles.secondaryBtn}
                                    >
                                        <RotateCcw size={15} color={COLORS.textPrimary} />
                                        <Text style={styles.secondaryBtnText}>Reset</Text>
                                    </Pressable>

                                    <Pressable
                                        onPress={handleSave}
                                        disabled={isSaving}
                                        style={[
                                            styles.primaryBtn,
                                            styles.flexOne,
                                            isSaving && styles.primaryBtnDisabled
                                        ]}
                                    >
                                        {isSaving ? (
                                            <ActivityIndicator
                                                size="small"
                                                color={COLORS.textOnPrimary}
                                            />
                                        ) : (
                                            <>
                                                <Save size={16} color={COLORS.textOnPrimary} />
                                                <Text style={styles.primaryBtnText}>
                                                    Save Template
                                                </Text>
                                            </>
                                        )}
                                    </Pressable>
                                </View>
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

export default SmsTemplatesScreen;
