import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
    ArrowLeft,
    Edit3,
    Trash2,
    Phone,
    MessageSquare
} from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { apiClient } from '../../api/apiClient';
import { PermissionGate } from '../../components/PermissionGate';
import { SoftCard } from '../../components/SoftCard/SoftCard';
import { SkeletonBox } from '../../components/Skeleton/SkeletonBox';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './leads.styles';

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

export function LeadDetailScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();

    const [record, setRecord] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        const loadDetail = async () => {
            try {
                setIsLoading(true);
                const res = await apiClient.get(`/api/students/${id}`);
                if (mounted && res?.success && res?.student) {
                    setRecord(res.student);
                }
            } catch (_) {
                if (mounted) setRecord(null);
            } finally {
                if (mounted) setIsLoading(false);
            }
        };
        if (id) loadDetail();
        return () => {
            mounted = false;
        };
    }, [id]);

    const handleCall = () => {
        if (!record?.parentPhone) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        Linking.openURL(`tel:${record.parentPhone}`).catch(() => {});
    };

    const handleMessage = () => {
        if (!record?.parentPhone) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        const clean = String(record.parentPhone).replace(/\D/g, '').slice(-10);
        Linking.openURL(`https://wa.me/92${clean}`).catch(() => {});
    };

    const handleEdit = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        Alert.alert('Edit Profile', 'Edit modal can be wired to PUT /api/students/:id.');
    };

    const handleDelete = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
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

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.detailTopBar}>
                <Pressable onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={18} color={COLORS.textPrimary} />
                    <Text style={styles.backBtnText}>Back</Text>
                </Pressable>
                <View style={styles.detailActions}>
                    <PermissionGate permission="admissions.edit">
                        <Pressable onPress={handleEdit} style={styles.iconActionBtn}>
                            <Edit3 size={17} color={COLORS.textSecondary} />
                        </Pressable>
                    </PermissionGate>
                    <PermissionGate permission="admissions.delete">
                        <Pressable onPress={handleDelete} style={styles.dangerIconBtn}>
                            <Trash2 size={17} color={COLORS.dangerText} />
                        </Pressable>
                    </PermissionGate>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.detailScroll} showsVerticalScrollIndicator={false}>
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
                        <SoftCard style={styles.detailHeaderCard}>
                            <View style={styles.detailHeaderTop}>
                                <View style={styles.regBadge}>
                                    <Text style={styles.regBadgeText}>{record.regNo || '—'}</Text>
                                </View>
                                <View style={styles.statusPill}>
                                    <Text style={styles.statusPillText}>{record.status || 'Active'}</Text>
                                </View>
                            </View>
                            <Text style={styles.detailName}>{record.studentName}</Text>
                            {Boolean(record.studentNameUrdu) && (
                                <Text style={styles.detailUrduName}>{record.studentNameUrdu}</Text>
                            )}
                        </SoftCard>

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

                        <SoftCard delay={60}>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Father Name</Text>
                                <Text style={styles.detailValue}>{record.fatherName || '—'}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Campus</Text>
                                <Text style={styles.detailValue}>{record.instituteName || '—'}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Section</Text>
                                <Text style={styles.detailValue}>{record.sectionName || 'Direct Campus'}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Class / Darja</Text>
                                <Text style={styles.detailValue}>{record.darja || '—'}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Assigned Teacher</Text>
                                <Text style={styles.detailValue}>{record.assignedTeacherName || 'Unassigned'}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Parent Phone</Text>
                                <Text style={styles.detailValue}>{record.parentPhone || '—'}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>B-Form / CNIC</Text>
                                <Text style={styles.detailValue}>{record.nic || '—'}</Text>
                            </View>
                            <View style={[styles.detailRow, styles.detailRowLast]}>
                                <Text style={styles.detailLabel}>Admission Date</Text>
                                <Text style={styles.detailValue}>
                                    {formatDdMmmYyyy(record.admissionDate)}
                                </Text>
                            </View>
                        </SoftCard>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

export default LeadDetailScreen;
