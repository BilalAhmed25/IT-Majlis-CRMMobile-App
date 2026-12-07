import React, { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    GraduationCap,
    Edit3,
    FileSpreadsheet,
    Users,
    ShieldCheck,
    Building2,
    Megaphone,
    MessageSquare,
    MessageSquareText,
    Clock,
    CalendarCheck,
    Radio,
    Server,
    Calendar,
    ChevronRight,
    UserCog
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { SoftCard } from '../../components/SoftCard/SoftCard';
import { COLORS, MOTION } from '../../theme/theme.styles';
import { styles } from './hub.styles';

const MODULE_GROUPS = [
    {
        id: 'academic',
        title: 'Academic & Examination',
        items: [
            {
                id: 'admissions',
                title: 'Student Admissions',
                desc: 'Enrolled students directory & records',
                icon: GraduationCap,
                route: '/(tabs)/leads'
            },
            {
                id: 'monthly-tests',
                title: 'Marks Entry',
                desc: 'Record monthly subject exam marks',
                icon: Edit3,
                route: null
            },
            {
                id: 'monthly-reports',
                title: 'Gazette & Marksheets',
                desc: 'Exam gazette & student result cards',
                icon: FileSpreadsheet,
                route: null
            }
        ]
    },
    {
        id: 'admin',
        title: 'Administration & Staff',
        items: [
            {
                id: 'users',
                title: 'User Profiles',
                desc: 'Staff directory, order & terminal sync',
                icon: Users,
                route: null
            },
            {
                id: 'access-management',
                title: 'Access Management',
                desc: 'Designations & module permissions',
                icon: ShieldCheck,
                route: null
            },
            {
                id: 'institutes',
                title: 'Campuses & Devices',
                desc: 'Branches, sections & terminal IPs',
                icon: Building2,
                route: null
            }
        ]
    },
    {
        id: 'communication',
        title: 'Communication & SMS',
        items: [
            {
                id: 'announcements',
                title: 'Announcements',
                desc: 'Broadcast notices & SMS alerts',
                icon: Megaphone,
                route: null
            },
            {
                id: 'sms-logs',
                title: 'SMS Logs',
                desc: 'Queue & delivery dispatch history',
                icon: MessageSquare,
                route: null
            },
            {
                id: 'templates',
                title: 'SMS Templates',
                desc: 'Urdu SMS wording & placeholders',
                icon: MessageSquareText,
                route: null
            }
        ]
    },
    {
        id: 'attendance',
        title: 'Attendance & Telemetry',
        items: [
            {
                id: 'my-attendance',
                title: 'My Attendance',
                desc: 'Personal monthly punch calendar',
                icon: Calendar,
                route: null
            },
            {
                id: 'monthly',
                title: 'Attendance Reports',
                desc: 'Daily & monthly audit reports',
                icon: CalendarCheck,
                route: null
            },
            {
                id: 'shifts',
                title: 'Shift Management',
                desc: 'Shifts & assignment history',
                icon: Clock,
                route: null
            },
            {
                id: 'live',
                title: 'Transaction Logs',
                desc: 'Biometric punches & raw logs',
                icon: Radio,
                route: null
            },
            {
                id: 'sentinel',
                title: 'Terminals Sentinel',
                desc: 'Live terminal status & sync',
                icon: Server,
                route: null
            }
        ]
    }
];

export function ModulesHubScreen() {
    const router = useRouter();
    const { hasPermission } = useAuth();

    const visibleGroups = useMemo(() => {
        return MODULE_GROUPS.map((group) => ({
            ...group,
            items: group.items.filter((item) => hasPermission(item.id))
        })).filter((group) => group.items.length > 0);
    }, [hasPermission]);

    const handleModulePress = (item) => {
        if (item.route) {
            router.push(item.route);
        } else {
            Alert.alert(item.title, 'This module is queued in tasks.md and will be built next.');
        }
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.pageHeader}>
                    <View>
                        <Text style={styles.pageTitle}>CRM Modules</Text>
                        <Text style={styles.pageSub}>
                            Authorized features for your role
                        </Text>
                    </View>
                    <Pressable
                        onPress={() => {
                            router.push('/profile');
                        }}
                        style={styles.profileShortcut}
                        accessibilityLabel="Open Profile & Security"
                    >
                        <UserCog size={18} color={COLORS.primary} />
                    </Pressable>
                </View>

                <View style={styles.groupBlock}>
                    <Text style={styles.groupTitle}>Account</Text>
                    <View style={styles.groupList}>
                        <SoftCard
                            compact
                            delay={0}
                            onPress={() => router.push('/profile')}
                        >
                            <View style={styles.moduleRow}>
                                <View style={styles.moduleLeft}>
                                    <View style={styles.moduleIconBox}>
                                        <UserCog size={18} color={COLORS.primary} />
                                    </View>
                                    <View style={styles.moduleTextCol}>
                                        <Text style={styles.moduleTitle}>
                                            Profile &amp; Security
                                        </Text>
                                        <Text style={styles.moduleDesc}>
                                            Update personal details &amp; change password
                                        </Text>
                                    </View>
                                </View>
                                <ChevronRight size={17} color={COLORS.textMuted} />
                            </View>
                        </SoftCard>
                    </View>
                </View>

                {visibleGroups.map((group, gIdx) => (
                    <View key={group.id} style={styles.groupBlock}>
                        <Text style={styles.groupTitle}>{group.title}</Text>
                        <View style={styles.groupList}>
                            {group.items.map((item, idx) => {
                                const IconComp = item.icon;
                                const isBuilt = Boolean(item.route);
                                return (
                                    <SoftCard
                                        key={item.id}
                                        compact
                                        delay={Math.min(gIdx * 2 + idx, 8) * MOTION.staggerDelay}
                                        onPress={() => handleModulePress(item)}
                                    >
                                        <View style={styles.moduleRow}>
                                            <View style={styles.moduleLeft}>
                                                <View
                                                    style={[
                                                        styles.moduleIconBox,
                                                        !isBuilt && styles.moduleIconBoxMuted
                                                    ]}
                                                >
                                                    <IconComp
                                                        size={18}
                                                        color={isBuilt ? COLORS.primary : COLORS.textMuted}
                                                    />
                                                </View>
                                                <View style={styles.moduleTextCol}>
                                                    <Text style={styles.moduleTitle}>
                                                        {item.title}
                                                    </Text>
                                                    <Text style={styles.moduleDesc} numberOfLines={1}>
                                                        {item.desc}
                                                    </Text>
                                                </View>
                                            </View>

                                            {isBuilt ? (
                                                <ChevronRight size={17} color={COLORS.textMuted} />
                                            ) : (
                                                <View style={styles.pendingBadge}>
                                                    <Text style={styles.pendingBadgeText}>Queued</Text>
                                                </View>
                                            )}
                                        </View>
                                    </SoftCard>
                                );
                            })}
                        </View>
                    </View>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
}

export default ModulesHubScreen;
