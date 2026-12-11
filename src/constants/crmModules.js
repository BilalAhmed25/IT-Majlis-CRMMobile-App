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
    Calendar
} from 'lucide-react-native';

export const MODULE_GROUPS = [
    {
        id: 'academic',
        title: 'Academic & Examination',
        items: [
            {
                id: 'admissions',
                title: 'Student Admissions',
                shortTitle: 'Admissions',
                desc: 'Enrolled students directory & records',
                icon: GraduationCap,
                route: '/(tabs)/leads',
                palette: {
                    top: '#10B981',
                    bottom: '#047857',
                    rim: '#065F46',
                    bg: '#ECFDF5'
                }
            },
            {
                id: 'monthly-tests',
                title: 'Marks Entry',
                shortTitle: 'Marks Entry',
                desc: 'Record monthly subject exam marks',
                icon: Edit3,
                route: '/monthly-tests',
                palette: {
                    top: '#3B82F6',
                    bottom: '#1D4ED8',
                    rim: '#1E40AF',
                    bg: '#EFF6FF'
                }
            },
            {
                id: 'monthly-reports',
                title: 'Gazette & Marksheets',
                shortTitle: 'Gazette',
                desc: 'Exam gazette & student result cards',
                icon: FileSpreadsheet,
                route: '/monthly-reports',
                palette: {
                    top: '#6366F1',
                    bottom: '#4338CA',
                    rim: '#3730A3',
                    bg: '#EEF2FF'
                }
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
                shortTitle: 'Users',
                desc: 'Staff directory, order & terminal sync',
                icon: Users,
                route: '/users',
                palette: {
                    top: '#0EA5E9',
                    bottom: '#0369A1',
                    rim: '#075985',
                    bg: '#F0F9FF'
                }
            },
            {
                id: 'access-management',
                title: 'Access Management',
                shortTitle: 'Access',
                desc: 'Designations & module permissions',
                icon: ShieldCheck,
                route: '/access-management',
                palette: {
                    top: '#8B5CF6',
                    bottom: '#6D28D9',
                    rim: '#5B21B6',
                    bg: '#F5F3FF'
                }
            },
            {
                id: 'institutes',
                title: 'Campuses & Devices',
                shortTitle: 'Campuses',
                desc: 'Branches, sections & terminal IPs',
                icon: Building2,
                route: '/institutes',
                palette: {
                    top: '#14B8A6',
                    bottom: '#0F766E',
                    rim: '#115E59',
                    bg: '#F0FDFA'
                }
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
                shortTitle: 'Announce',
                desc: 'Broadcast notices & SMS alerts',
                icon: Megaphone,
                route: '/(tabs)/announcements',
                palette: {
                    top: '#F59E0B',
                    bottom: '#D97706',
                    rim: '#B45309',
                    bg: '#FFFBEB'
                }
            },
            {
                id: 'sms-logs',
                title: 'SMS Logs',
                shortTitle: 'SMS Logs',
                desc: 'Queue & delivery dispatch history',
                icon: MessageSquare,
                route: '/(tabs)/sms-logs',
                palette: {
                    top: '#22C55E',
                    bottom: '#15803D',
                    rim: '#166534',
                    bg: '#F0FDF4'
                }
            },
            {
                id: 'templates',
                title: 'SMS Templates',
                shortTitle: 'Templates',
                desc: 'Urdu SMS wording & placeholders',
                icon: MessageSquareText,
                route: '/(tabs)/sms-templates',
                palette: {
                    top: '#EC4899',
                    bottom: '#BE185D',
                    rim: '#9D174D',
                    bg: '#FDF2F8'
                }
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
                shortTitle: 'My Attend.',
                desc: 'Personal monthly punch calendar',
                icon: Calendar,
                route: '/my-attendance',
                palette: {
                    top: '#008748',
                    bottom: '#006837',
                    rim: '#004D28',
                    bg: '#EBF7F0'
                }
            },
            {
                id: 'monthly',
                title: 'Attendance Reports',
                shortTitle: 'Reports',
                desc: 'Daily & monthly audit reports',
                icon: CalendarCheck,
                route: '/attendance-reports',
                palette: {
                    top: '#06B6D4',
                    bottom: '#0E7490',
                    rim: '#155E75',
                    bg: '#ECFEFF'
                }
            },
            {
                id: 'shifts',
                title: 'Shift Management',
                shortTitle: 'Shifts',
                desc: 'Shifts & assignment history',
                icon: Clock,
                route: '/shifts',
                palette: {
                    top: '#F97316',
                    bottom: '#C2410C',
                    rim: '#9A3412',
                    bg: '#FFF7ED'
                }
            },
            {
                id: 'live',
                title: 'Transaction Logs',
                shortTitle: 'Logs',
                desc: 'Biometric punches & raw logs',
                icon: Radio,
                route: '/transaction-logs',
                palette: {
                    top: '#EF4444',
                    bottom: '#B91C1C',
                    rim: '#991B1B',
                    bg: '#FEF2F2'
                }
            },
            {
                id: 'sentinel',
                title: 'Terminals Sentinel',
                shortTitle: 'Sentinel',
                desc: 'Live terminal status & sync',
                icon: Server,
                route: '/sentinel',
                palette: {
                    top: '#64748B',
                    bottom: '#334155',
                    rim: '#1E293B',
                    bg: '#F8FAFC'
                }
            }
        ]
    }
];

export function getVisibleModuleGroups(hasPermission) {
    return MODULE_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => hasPermission(item.id))
    })).filter((group) => group.items.length > 0);
}

export function getVisibleModules(hasPermission) {
    return getVisibleModuleGroups(hasPermission).flatMap((group) => group.items);
}
