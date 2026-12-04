import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    ScrollView,
    Pressable,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
    ChevronLeft,
    ChevronRight,
    Pencil,
    LogOut,
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    KeyRound,
    AlertCircle,
    CheckCircle2,
    Languages,
    ShieldCheck,
    UserCog,
    IdCard,
    Briefcase,
    Save
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL, apiClient } from '../../api/apiClient';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './profile.styles';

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

export function ProfileScreen() {
    const router = useRouter();
    const { user, updateSession, logout } = useAuth();

    // 'overview' | 'edit' | 'password'
    const [mode, setMode] = useState('overview');
    const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);

    // Profile form state
    const [name, setName] = useState(user?.name || '');
    const [nameUrdu, setNameUrdu] = useState(user?.nameUrdu || user?.name_urdu || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileMsg, setProfileMsg] = useState(null);

    // Change password state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordMsg, setPasswordMsg] = useState(null);

    const photoUri = resolvePhotoUri(user?.photoUrl || user?.photo_url);

    useEffect(() => {
        setAvatarLoadFailed(false);
    }, [photoUri]);

    useEffect(() => {
        let active = true;
        apiClient
            .get('/api/auth/me')
            .then((res) => {
                if (active && res?.success && res?.user) {
                    updateSession(res.user, null);
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, []);

    const openEditMode = () => {
        Haptics.selectionAsync().catch(() => {});
        setProfileMsg(null);
        setName(user?.name || '');
        setNameUrdu(user?.nameUrdu || user?.name_urdu || '');
        setEmail(user?.email || '');
        setPhone(user?.phone || '');
        setMode('edit');
    };

    const openPasswordMode = () => {
        Haptics.selectionAsync().catch(() => {});
        setPasswordMsg(null);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setMode('password');
    };

    const handleHeaderBack = () => {
        if (mode !== 'overview') {
            setMode('overview');
            return;
        }
        router.back();
    };

    const handleSaveProfile = async () => {
        if (!name.trim()) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            setProfileMsg({ type: 'error', text: 'Full Name is required.' });
            return;
        }
        try {
            setSavingProfile(true);
            setProfileMsg(null);
            const res = await apiClient.put('/api/auth/profile', {
                name: name.trim(),
                nameUrdu: nameUrdu.trim() || null,
                email: email.trim() || null,
                phone: phone.trim() || null
            });
            if (res?.success && res?.user) {
                await updateSession(res.user, res.token || null);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
                setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
            } else {
                setProfileMsg({ type: 'error', text: res?.error || 'Failed to update profile.' });
            }
        } catch (err) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
            setProfileMsg({ type: 'error', text: err?.message || 'Failed to update profile.' });
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            setPasswordMsg({ type: 'error', text: 'Current and new password are required.' });
            return;
        }
        if (newPassword.length < 6) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
            return;
        }
        if (newPassword !== confirmPassword) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            setPasswordMsg({ type: 'error', text: 'New password and confirmation do not match.' });
            return;
        }
        try {
            setSavingPassword(true);
            setPasswordMsg(null);
            const res = await apiClient.put('/api/auth/change-password', {
                currentPassword,
                newPassword,
                confirmPassword
            });
            if (res?.success) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
            } else {
                setPasswordMsg({ type: 'error', text: res?.error || 'Failed to change password.' });
            }
        } catch (err) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
            setPasswordMsg({ type: 'error', text: err?.message || 'Failed to change password.' });
        } finally {
            setSavingPassword(false);
        }
    };

    const handleLogout = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        await logout();
        router.replace('/login');
    };

    const headerTitle =
        mode === 'edit' ? 'Edit Profile' : mode === 'password' ? 'Change Password' : 'Profile';

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.header}>
                <Pressable onPress={handleHeaderBack} style={styles.headerCircleBtn} hitSlop={8}>
                    <ChevronLeft size={20} color={COLORS.textOnPrimary} />
                </Pressable>

                <Text style={styles.headerTitle}>{headerTitle}</Text>

                {mode === 'overview' && (
                    <Pressable onPress={openEditMode} style={styles.headerEditBtn} hitSlop={8}>
                        <Pencil size={17} color={COLORS.primary} />
                    </Pressable>
                )}

                {mode === 'edit' && (
                    <Pressable
                        onPress={handleSaveProfile}
                        disabled={savingProfile}
                        style={styles.headerEditBtn}
                        hitSlop={8}
                    >
                        {savingProfile ? (
                            <ActivityIndicator size="small" color={COLORS.primary} />
                        ) : (
                            <Save size={18} color={COLORS.primary} />
                        )}
                    </Pressable>
                )}

                {mode === 'password' && <View style={styles.headerSpacer} />}
            </View>

            <View style={styles.sheet}>
                <KeyboardAvoidingView
                    style={styles.flexOne}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.avatarSection}>
                            <View style={styles.avatarWrapper}>
                                <View style={styles.avatarCircle}>
                                    {photoUri && !avatarLoadFailed ? (
                                        <Image
                                            source={{ uri: photoUri }}
                                            style={styles.avatarImage}
                                            resizeMode="cover"
                                            onError={() => setAvatarLoadFailed(true)}
                                        />
                                    ) : (
                                        <Text style={styles.avatarText}>
                                            {getInitials(user?.name)}
                                        </Text>
                                    )}
                                </View>

                                {mode === 'overview' && <View style={styles.avatarOnlineDot} />}

                                {mode === 'edit' && (
                                    <View style={styles.avatarBadgeBtn}>
                                        <Pencil size={13} color={COLORS.primary} />
                                    </View>
                                )}
                            </View>

                            {mode === 'overview' && (
                                <>
                                    <Text style={styles.profileName}>
                                        {user?.name || 'CRM User'}
                                    </Text>
                                    <Text style={styles.profileSubtitle}>
                                        {user?.email || user?.phone || 'No contact info'}
                                    </Text>
                                </>
                            )}
                        </View>

                        {mode === 'overview' && (
                            <View style={styles.menuCard}>
                                <Text style={styles.sectionLabel}>Account Info</Text>

                                <View style={styles.menuRow}>
                                    <View style={styles.menuRowLeft}>
                                        <View style={styles.menuIconWrap}>
                                            <IdCard size={20} color={COLORS.primary} />
                                        </View>
                                        <View style={styles.menuTextWrap}>
                                            <Text style={styles.infoRowLabel}>Bio ID</Text>
                                            <Text style={styles.infoRowValue}>
                                                {user?.userId || 'Not assigned'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                <View style={styles.menuRow}>
                                    <View style={styles.menuRowLeft}>
                                        <View style={styles.menuIconWrap}>
                                            <Briefcase size={20} color={COLORS.primary} />
                                        </View>
                                        <View style={styles.menuTextWrap}>
                                            <Text style={styles.infoRowLabel}>Designation</Text>
                                            <Text style={styles.infoRowValue}>
                                                {user?.designation || user?.role || 'Staff'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                <View style={styles.menuRow}>
                                    <View style={styles.menuRowLeft}>
                                        <View style={styles.menuIconWrap}>
                                            <Mail size={20} color={COLORS.primary} />
                                        </View>
                                        <View style={styles.menuTextWrap}>
                                            <Text style={styles.infoRowLabel}>Email Address</Text>
                                            <Text style={styles.infoRowValue}>
                                                {user?.email || 'Not set'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                <View
                                    style={[
                                        styles.menuRow,
                                        !user?.nameUrdu && !user?.name_urdu && styles.menuRowLast
                                    ]}
                                >
                                    <View style={styles.menuRowLeft}>
                                        <View style={styles.menuIconWrap}>
                                            <Phone size={20} color={COLORS.primary} />
                                        </View>
                                        <View style={styles.menuTextWrap}>
                                            <Text style={styles.infoRowLabel}>Phone Number</Text>
                                            <Text style={styles.infoRowValue}>
                                                {user?.phone || 'Not set'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                {Boolean(user?.nameUrdu || user?.name_urdu) && (
                                    <View style={[styles.menuRow, styles.menuRowLast]}>
                                        <View style={styles.menuRowLeft}>
                                            <View style={styles.menuIconWrap}>
                                                <Languages size={20} color={COLORS.primary} />
                                            </View>
                                            <View style={styles.menuTextWrap}>
                                                <Text style={styles.infoRowLabel}>Urdu Name</Text>
                                                <Text style={styles.infoRowValue}>
                                                    {user?.nameUrdu || user?.name_urdu}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                )}

                                <Text style={[styles.sectionLabel, styles.sectionLabelSpaced]}>
                                    Settings &amp; Security
                                </Text>

                                <Pressable
                                    onPress={openEditMode}
                                    style={[styles.menuRow, styles.menuRowAction]}
                                >
                                    <View style={styles.menuRowLeft}>
                                        <View style={styles.menuIconWrap}>
                                            <UserCog size={20} color={COLORS.textSecondary} />
                                        </View>
                                        <Text style={styles.menuLabel}>Edit Profile Details</Text>
                                    </View>
                                    <ChevronRight size={18} color={COLORS.textMuted} />
                                </Pressable>

                                <Pressable
                                    onPress={openPasswordMode}
                                    style={[styles.menuRow, styles.menuRowAction]}
                                >
                                    <View style={styles.menuRowLeft}>
                                        <View style={styles.menuIconWrap}>
                                            <ShieldCheck size={20} color={COLORS.textSecondary} />
                                        </View>
                                        <Text style={styles.menuLabel}>Change Password</Text>
                                    </View>
                                    <ChevronRight size={18} color={COLORS.textMuted} />
                                </Pressable>

                                <Pressable
                                    onPress={handleLogout}
                                    style={[
                                        styles.menuRow,
                                        styles.menuRowAction,
                                        styles.menuRowLast
                                    ]}
                                >
                                    <View style={styles.menuRowLeft}>
                                        <View style={styles.menuIconWrap}>
                                            <LogOut size={20} color={COLORS.dangerText} />
                                        </View>
                                        <Text style={styles.menuLabelDanger}>Log out</Text>
                                    </View>
                                    <ChevronRight size={18} color={COLORS.dangerText} />
                                </Pressable>
                            </View>
                        )}

                        {mode === 'edit' && (
                            <View style={styles.formCard}>
                                {profileMsg && (
                                    <View
                                        style={
                                            profileMsg.type === 'error'
                                                ? styles.bannerError
                                                : styles.bannerSuccess
                                        }
                                    >
                                        {profileMsg.type === 'error' ? (
                                            <AlertCircle size={15} color={COLORS.dangerText} />
                                        ) : (
                                            <CheckCircle2 size={15} color={COLORS.successText} />
                                        )}
                                        <Text
                                            style={
                                                profileMsg.type === 'error'
                                                    ? styles.bannerErrorText
                                                    : styles.bannerSuccessText
                                            }
                                        >
                                            {profileMsg.text}
                                        </Text>
                                    </View>
                                )}

                                <FloatingInput
                                    label="Display Name"
                                    icon={User}
                                    value={name}
                                    onChangeText={setName}
                                    variant="underline"
                                />
                                <FloatingInput
                                    label="Urdu Name"
                                    icon={Languages}
                                    value={nameUrdu}
                                    onChangeText={setNameUrdu}
                                    variant="underline"
                                />
                                <FloatingInput
                                    label="E-mail"
                                    icon={Mail}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    variant="underline"
                                />
                                <FloatingInput
                                    label="Phone Number"
                                    icon={Phone}
                                    value={phone}
                                    onChangeText={setPhone}
                                    keyboardType="phone-pad"
                                    variant="underline"
                                />

                                <View style={styles.formActionsRow}>
                                    <Pressable
                                        onPress={() => setMode('overview')}
                                        style={styles.cancelPillBtn}
                                    >
                                        <Text style={styles.cancelPillText}>Cancel</Text>
                                    </Pressable>
                                    <Pressable
                                        onPress={handleSaveProfile}
                                        disabled={savingProfile}
                                        style={[
                                            styles.savePillBtn,
                                            savingProfile && styles.savePillBtnDisabled
                                        ]}
                                    >
                                        {savingProfile ? (
                                            <ActivityIndicator
                                                size="small"
                                                color={COLORS.textOnPrimary}
                                            />
                                        ) : (
                                            <Text style={styles.savePillText}>Update</Text>
                                        )}
                                    </Pressable>
                                </View>
                            </View>
                        )}

                        {mode === 'password' && (
                            <View style={styles.formCard}>
                                {passwordMsg && (
                                    <View
                                        style={
                                            passwordMsg.type === 'error'
                                                ? styles.bannerError
                                                : styles.bannerSuccess
                                        }
                                    >
                                        {passwordMsg.type === 'error' ? (
                                            <AlertCircle size={15} color={COLORS.dangerText} />
                                        ) : (
                                            <CheckCircle2 size={15} color={COLORS.successText} />
                                        )}
                                        <Text
                                            style={
                                                passwordMsg.type === 'error'
                                                    ? styles.bannerErrorText
                                                    : styles.bannerSuccessText
                                            }
                                        >
                                            {passwordMsg.text}
                                        </Text>
                                    </View>
                                )}

                                <FloatingInput
                                    label="Current Password"
                                    icon={Lock}
                                    value={currentPassword}
                                    onChangeText={setCurrentPassword}
                                    secureTextEntry={!showPasswords}
                                    variant="underline"
                                    rightElement={
                                        <Pressable
                                            onPress={() => setShowPasswords((p) => !p)}
                                            style={styles.eyeBtn}
                                            hitSlop={8}
                                        >
                                            {showPasswords ? (
                                                <EyeOff size={17} color={COLORS.textMuted} />
                                            ) : (
                                                <Eye size={17} color={COLORS.textMuted} />
                                            )}
                                        </Pressable>
                                    }
                                />
                                <FloatingInput
                                    label="New Password (min 6 chars)"
                                    icon={Lock}
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    secureTextEntry={!showPasswords}
                                    variant="underline"
                                />
                                <FloatingInput
                                    label="Confirm New Password"
                                    icon={Lock}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showPasswords}
                                    variant="underline"
                                />

                                <View style={styles.formActionsRow}>
                                    <Pressable
                                        onPress={() => setMode('overview')}
                                        style={styles.cancelPillBtn}
                                    >
                                        <Text style={styles.cancelPillText}>Cancel</Text>
                                    </Pressable>
                                    <Pressable
                                        onPress={handleChangePassword}
                                        disabled={savingPassword}
                                        style={[
                                            styles.savePillBtn,
                                            savingPassword && styles.savePillBtnDisabled
                                        ]}
                                    >
                                        {savingPassword ? (
                                            <ActivityIndicator
                                                size="small"
                                                color={COLORS.textOnPrimary}
                                            />
                                        ) : (
                                            <>
                                                <KeyRound size={15} color={COLORS.textOnPrimary} />
                                                <Text style={styles.savePillText}>Update</Text>
                                            </>
                                        )}
                                    </Pressable>
                                </View>
                            </View>
                        )}
                    </ScrollView>
                </KeyboardAvoidingView>
            </View>
        </SafeAreaView>
    );
}

export default ProfileScreen;
