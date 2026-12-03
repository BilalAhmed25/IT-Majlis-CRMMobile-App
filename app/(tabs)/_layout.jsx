import React from 'react';
import { Tabs } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { LayoutDashboard, Users } from 'lucide-react-native';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS, FONTS } from '../../src/theme/theme.styles';

export default function TabsLayout() {
    const { hasPermission } = useAuth();
    const canViewLeads = hasPermission('leads') || hasPermission('admissions');

    return (
        <Tabs
            screenListeners={{
                tabPress: () => {
                    Haptics.selectionAsync().catch(() => {});
                }
            }}
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textMuted,
                tabBarStyle: {
                    backgroundColor: COLORS.surface,
                    borderTopColor: COLORS.border,
                    borderTopWidth: 1,
                    height: 62,
                    paddingBottom: 8,
                    paddingTop: 6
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
        </Tabs>
    );
}
