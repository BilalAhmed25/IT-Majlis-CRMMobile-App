import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    Easing,
    View,
    Text,
    Image,
    ScrollView,
    Pressable,
    Modal,
    Alert,
    PanResponder
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutDashboard, LogOut, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../api/apiClient';
import { getVisibleModuleGroups } from '../../constants/crmModules';
import { BlurredSnapshotBackdrop } from '../BackdropBlur/BackdropBlur';
import { COLORS } from '../../theme/theme.styles';
import { styles, DRAWER_WIDTH } from './sidebarDrawer.styles';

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
    const [modalVisible, setModalVisible] = useState(visible);

    const translateX = useRef(new Animated.Value(visible ? 0 : -DRAWER_WIDTH)).current;
    const backdropOpacity = useMemo(
        () =>
            translateX.interpolate({
                inputRange: [-DRAWER_WIDTH, 0],
                outputRange: [0, 1],
                extrapolate: 'clamp'
            }),
        [translateX]
    );
    const hasAnimatedOpenRef = useRef(visible);
    const prevVisibleRef = useRef(visible);
    const visibleRef = useRef(visible);
    visibleRef.current = visible;
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    const snapDrawerOpen = () => {
        Animated.timing(translateX, {
            toValue: 0,
            duration: 200,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false
        }).start();
    };

    const runOpenAnimation = () => {
        if (hasAnimatedOpenRef.current || !visibleRef.current) return;
        hasAnimatedOpenRef.current = true;
        Animated.timing(translateX, {
            toValue: 0,
            duration: 240,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false
        }).start();
    };

    const panResponder = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => false,
                onStartShouldSetPanResponderCapture: () => false,
                onMoveShouldSetPanResponderCapture: (_evt, g) =>
                    g.dx < -8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
                onMoveShouldSetPanResponder: (_evt, g) =>
                    g.dx < -8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
                onPanResponderMove: (_evt, g) => {
                    const clamped = Math.max(-DRAWER_WIDTH, Math.min(0, g.dx));
                    translateX.setValue(clamped);
                },
                onPanResponderRelease: (_evt, g) => {
                    if (g.dx < -(DRAWER_WIDTH * 0.28) || g.vx < -0.5) {
                        onCloseRef.current?.();
                    } else {
                        snapDrawerOpen();
                    }
                },
                onPanResponderTerminate: () => {
                    snapDrawerOpen();
                }
            }),
        [translateX]
    );

    const visibleGroups = useMemo(() => getVisibleModuleGroups(hasPermission), [hasPermission]);
    const photoUri = resolvePhotoUri(user?.photoUrl || user?.photo_url);

    useEffect(() => {
        setAvatarFailed(false);
    }, [photoUri]);

    useLayoutEffect(() => {
        const wasVisible = prevVisibleRef.current;
        prevVisibleRef.current = visible;

        if (visible && !wasVisible) {
            hasAnimatedOpenRef.current = false;
            if (modalVisible) {
                runOpenAnimation();
            } else {
                translateX.setValue(-DRAWER_WIDTH);
                setModalVisible(true);
            }
        } else if (!visible && modalVisible) {
            hasAnimatedOpenRef.current = false;
            Animated.timing(translateX, {
                toValue: -DRAWER_WIDTH,
                duration: 200,
                easing: Easing.in(Easing.cubic),
                useNativeDriver: false
            }).start(() => {
                if (!visibleRef.current) {
                    setModalVisible(false);
                }
            });
        }
    }, [visible, modalVisible, translateX]);

    useEffect(() => {
        if (!visible || !modalVisible) return undefined;
        const rafId = requestAnimationFrame(() => {
            runOpenAnimation();
        });
        return () => cancelAnimationFrame(rafId);
    }, [visible, modalVisible]);

    const handleDrawerLayout = () => {
        if (visibleRef.current) {
            runOpenAnimation();
        }
    };

    if (!modalVisible) return null;

    const handleNavigate = (route, title) => {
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
        onClose?.();
        await logout();
        router.replace('/login');
    };

    return (
        <Modal
            visible={modalVisible}
            transparent
            animationType="fade"
            statusBarTranslucent
            navigationBarTranslucent
            onRequestClose={onClose}
        >
            <View style={styles.overlayRoot} {...panResponder.panHandlers}>
                <BlurredSnapshotBackdrop visible={modalVisible} opacity={backdropOpacity} />
                <Animated.View
                    onLayout={handleDrawerLayout}
                    style={[styles.drawer, { transform: [{ translateX }] }]}
                >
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
