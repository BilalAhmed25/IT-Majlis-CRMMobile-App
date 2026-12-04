import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Image, ScrollView, Pressable, Modal, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { SlideInLeft } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { LayoutDashboard, LogOut, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../api/apiClient';
import { getVisibleModuleGroups } from '../../constants/crmModules';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './sidebarDrawer.styles';

function getInitials(name) {
    if (!name) return 'CR';
    return String(name)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
}

function resolvePhotoUri(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    if (/^(https?:\/\/|data:image\/|file:\/\/)/i.test(trimmed)) return trimmed;
    const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    return `${API_BASE_URL}${cleanPath}`;
}

export function SidebarDrawer({ visible, onClose, activeId = 'dashboard' }) {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { user, hasPermission, logout } = useAuth();
    const [avatarFailed, setAvatarFailed] = useState(false);

    const visibleGroups = useMemo(() => getVisibleModuleGroups(hasPermission), [hasPermission]);
    const photoUri = resolvePhotoUri(user?.photoUrl || user?.photo_url);

    useEffect(() => {
        setAvatarFailed(false);
    }, [photoUri]);

    if (!visible) return null;

    const handleNavigate = (route, title) => {
        Haptics.selectionAsync().catch(() => {});
        onClose?.();
        if (route) {
            router.push(route);
            return;
        }
        Alert.alert(
            title,
            `${title} is queued in the mobile build plan and will be added next.`
        );
    };

    const handleLogout = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onClose?.();
        await logout();
        router.replace('/login');
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            presentationStyle="overFullScreen"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <View style={styles.overlayRoot}>
                <Animated.View entering={SlideInLeft.duration(200)} style={styles.drawer}>
                    <View style={[styles.drawerHeader, { paddingTop: insets.top > 0 ? insets.top : 12 }]}>
                        <Pressable
                            onPress={() => handleNavigate('/profile', 'Profile')}
                            style={styles.userCard}
                        >
                            <View style={styles.userAvatar}>
                                {photoUri && !avatarFailed ? (
                                    <Image
                                        source={{ uri: photoUri }}
                                        style={styles.userAvatarImg}
                                        resizeMode="cover"
                                        onError={() => setAvatarFailed(true)}
                                    />
                                ) : (
                                    <Text style={styles.userAvatarText}>
                                        {getInitials(user?.name)}
                                    </Text>
                                )}
                            </View>
                            <View style={styles.userInfo}>
                                <Text style={styles.userName} numberOfLines={1}>
                                    {user?.name || 'CRM User'}
                                </Text>
                                <Text style={styles.userRole} numberOfLines={1}>
                                    {user?.designation || user?.role || 'Staff'}
                                </Text>
                            </View>
                            <ChevronRight size={16} color={COLORS.textMuted} />
                        </Pressable>
                    </View>

                    <ScrollView
                        style={styles.menuScroll}
                        contentContainerStyle={styles.menuScrollContent}
                        showsVerticalScrollIndicator={false}
                    >
                        <Pressable
                            onPress={() => handleNavigate('/(tabs)', 'Dashboard')}
                            style={styles.menuItem}
                        >
                            {activeId === 'dashboard' && <View style={styles.activeBar} />}
                            <View style={styles.menuItemLeft}>
                                <LayoutDashboard
                                    size={19}
                                    color={
                                        activeId === 'dashboard'
                                            ? COLORS.primary
                                            : COLORS.textSecondary
                                    }
                                />
                                <Text
                                    style={[
                                        styles.menuItemLabel,
                                        activeId === 'dashboard' && styles.menuItemLabelActive
                                    ]}
                                >
                                    Dashboard
                                </Text>
                            </View>
                        </Pressable>

                        {visibleGroups.map((group) => (
                            <View key={group.id}>
                                <View style={styles.groupHeaderStrip}>
                                    <Text style={styles.groupLabel}>{group.title}</Text>
                                </View>
                                {group.items.map((item) => {
                                    const IconComponent = item.icon;
                                    const isActive = activeId === item.id;
                                    return (
                                        <Pressable
                                            key={item.id}
                                            onPress={() => handleNavigate(item.route, item.title)}
                                            style={styles.menuItem}
                                        >
                                            {isActive && <View style={styles.activeBar} />}
                                            <View style={styles.menuItemLeft}>
                                                <IconComponent
                                                    size={18}
                                                    color={
                                                        isActive
                                                            ? COLORS.primary
                                                            : COLORS.textSecondary
                                                    }
                                                />
                                                <Text
                                                    numberOfLines={1}
                                                    style={[
                                                        styles.menuItemLabel,
                                                        isActive && styles.menuItemLabelActive
                                                    ]}
                                                >
                                                    {item.title}
                                                </Text>
                                            </View>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        ))}
                        <View style={styles.logoutDivider} />

                        <Pressable onPress={handleLogout} style={styles.menuItem}>
                            <View style={styles.menuItemLeft}>
                                <LogOut size={19} color={COLORS.dangerText} />
                                <Text style={styles.menuItemLabelDanger}>Log out</Text>
                            </View>
                        </Pressable>
                    </ScrollView>
                </Animated.View>

                <Pressable
                    style={styles.outsideArea}
                    onPress={() => onClose?.()}
                    accessibilityLabel="Close menu"
                />
            </View>
        </Modal>
    );
}

export default SidebarDrawer;
