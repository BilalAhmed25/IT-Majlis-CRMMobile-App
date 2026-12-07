import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutDashboard, Users, Compass, Bell } from 'lucide-react-native';
import { useAuth } from '../../src/context/AuthContext';
import { FONTS } from '../../src/theme/theme.styles';

export default function TabsLayout() {
    const { hasPermission } = useAuth();
    const insets = useSafeAreaInsets();
    const canViewLeads = hasPermission('leads') || hasPermission('admissions');

    const bottomPad = Math.max(insets.bottom, 8);

    return (
        <Tabs
            backBehavior="history"
            screenListeners={{
                tabPress: () => {
                }
            }}
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#EAB308',
                tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.72)',
                tabBarStyle: {
                    backgroundColor: '#0A3323',
                    borderTopWidth: 0,
                    borderTopLeftRadius: 22,
                    borderTopRightRadius: 22,
                    height: 58 + bottomPad,
                    paddingBottom: bottomPad,
                    paddingTop: 8
                },
                tabBarLabelStyle: {
                    fontFamily: FONTS.semiBold,
                    fontSize: 11
                }
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Dashboard',
                    tabBarIcon: ({ color, size }) => (
                        <LayoutDashboard size={size - 2} color={color} />
                    )
                }}
            />
            <Tabs.Screen
                name="leads"
                options={{
                    title: 'Students',
                    href: canViewLeads ? '/(tabs)/leads' : null,
                    tabBarIcon: ({ color, size }) => (
                        <Users size={size - 2} color={color} />
                    )
                }}
            />
            <Tabs.Screen
                name="qibla"
                options={{
                    title: 'Qibla',
                    tabBarIcon: ({ color, size }) => (
                        <Compass size={size - 2} color={color} />
                    )
                }}
            />
            <Tabs.Screen
                name="prayers"
                options={{
                    title: 'Prayers',
                    tabBarIcon: ({ color, size }) => (
                        <Bell size={size - 2} color={color} />
                    )
                }}
            />
            <Tabs.Screen
                name="announcements"
                options={{
                    tabBarButton: () => null,
                    tabBarItemStyle: { display: 'none' },
                    title: 'Announcements'
                }}
            />
            <Tabs.Screen
                name="sms-logs"
                options={{
                    tabBarButton: () => null,
                    tabBarItemStyle: { display: 'none' },
                    title: 'SMS Logs'
                }}
            />
            <Tabs.Screen
                name="sms-templates"
                options={{
                    tabBarButton: () => null,
                    tabBarItemStyle: { display: 'none' },
                    title: 'SMS Templates'
                }}
            />
        </Tabs>
    );
}
