import React, { useState } from 'react';
import {
    View,
    Text,
    Image,
    Pressable,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    ActivityIndicator,
    Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    Easing,
    runOnJS
} from 'react-native-reanimated';
import {
    ArrowLeft,
    User,
    Lock,
    KeyRound,
    Eye,
    EyeOff,
    AlertCircle,
    CheckCircle2,
    Compass,
    Bell
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../api/apiClient';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { COLORS } from '../../theme/theme.styles';
import itMajlisLogo from '../../../assets/it-majlis-logo.png';
import { styles } from './auth.styles';

const SHEET_SLIDE_DISTANCE = Dimensions.get('window').height * 0.72;

export function AuthScreen() {
    const router = useRouter();
    const { login } = useAuth();

    // 'login' | 'forgot-step1' | 'forgot-step2'
    const [mode, setMode] = useState('login');

    // Login state
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Forgot Password state
    const [forgotIdentifier, setForgotIdentifier] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showResetPassword, setShowResetPassword] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [infoMessage, setInfoMessage] = useState('');

    const sheetTranslateY = useSharedValue(0);

    const sheetAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: sheetTranslateY.value }]
    }));

    const switchModeWithSheetAnimation = (nextMode, prefillIdentifier = null) => {
        sheetTranslateY.value = withTiming(
            SHEET_SLIDE_DISTANCE,
            { duration: 210, easing: Easing.in(Easing.cubic) },
            (finished) => {
                if (finished) {
                    runOnJS(applyModeChange)(nextMode, prefillIdentifier);
                }
            }
        );
    };

    const applyModeChange = (nextMode, prefillIdentifier) => {
        setErrorMessage('');
        if (nextMode === 'forgot-step1') {
            setInfoMessage('');
            if (prefillIdentifier !== null) {
                setForgotIdentifier(prefillIdentifier);
            }
        } else if (nextMode === 'login') {
            setOtp('');
            setNewPassword('');
            setConfirmPassword('');
        }
        setMode(nextMode);
        sheetTranslateY.value = withTiming(0, {
            duration: 270,
            easing: Easing.out(Easing.cubic)
        });
    };

    const handleLoginSubmit = async () => {
        if (!username.trim() || !password) {
            setErrorMessage('Please enter your Bio ID / Email and password.');
            return;
        }

        try {
            setIsSubmitting(true);
            setErrorMessage('');
            await login(username, password);
            router.replace('/(tabs)');
        } catch (err) {
            setErrorMessage(err?.message || 'Unable to sign in. Check your credentials.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRequestResetCode = async () => {
        if (!forgotIdentifier.trim()) {
            setErrorMessage('Please enter your Bio ID or registered Email.');
            return;
        }
        try {
            setIsSubmitting(true);
            setErrorMessage('');
            const res = await apiClient.post('/api/auth/forgot-password', {
                identifier: forgotIdentifier.trim()
            });
            setInfoMessage(res?.message || 'A 6-digit reset code has been sent to your email.');
            switchModeWithSheetAnimation('forgot-step2');
        } catch (err) {
            setErrorMessage(err?.message || 'Failed to send reset code.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPasswordSubmit = async () => {
        if (!otp.trim() || !newPassword) {
            setErrorMessage('Please enter the 6-digit code and new password.');
            return;
        }
        if (newPassword.length < 6) {
            setErrorMessage('New password must be at least 6 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setErrorMessage('Passwords do not match.');
            return;
        }
        try {
            setIsSubmitting(true);
            setErrorMessage('');
            const res = await apiClient.post('/api/auth/reset-password', {
                identifier: forgotIdentifier.trim(),
                otp: otp.trim(),
                newPassword,
                confirmPassword
            });
            setUsername(forgotIdentifier.trim());
            setPassword('');
            setInfoMessage(res?.message || 'Password reset successfully! You can now sign in.');
            switchModeWithSheetAnimation('login');
        } catch (err) {
            setErrorMessage(err?.message || 'Failed to reset password.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const headerTitle =
        mode === 'login'
            ? 'Sign In'
            : mode === 'forgot-step1'
                ? 'Forgot Password'
                : 'Reset Password';

    return (
        <View style={styles.root}>
            <StatusBar style="light" />

            <SafeAreaView edges={['top']}>
                <View style={styles.heroArea}>
                    <View style={styles.heroTopNav}>
                        {mode !== 'login' && (
                            <Pressable
                                onPress={() =>
                                    switchModeWithSheetAnimation(
                                        mode === 'forgot-step2' ? 'forgot-step1' : 'login'
                                    )
                                }
                                style={styles.heroBackBtn}
                                hitSlop={10}
                            >
                                <ArrowLeft size={20} color={COLORS.textOnPrimary} />
                            </Pressable>
                        )}
                        <Text style={styles.heroHeaderTitleNoMargin}>{headerTitle}</Text>
                    </View>
                    <Image
                        source={itMajlisLogo}
                        style={styles.brandLogo}
                        resizeMode="contain"
                    />
                    <Text style={styles.brandName}>IT Majlis CRM</Text>
                </View>
            </SafeAreaView>

            <Animated.View style={[styles.sheetContainer, sheetAnimatedStyle]}>
                <KeyboardAvoidingView
                    style={styles.keyboardView}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <ScrollView
                        contentContainerStyle={styles.sheetScrollContent}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {Boolean(errorMessage) && (
                            <View style={styles.errorBanner}>
                                <AlertCircle size={16} color={COLORS.dangerText} />
                                <Text style={styles.errorText}>{errorMessage}</Text>
                            </View>
                        )}

                        {Boolean(infoMessage) && (
                            <View style={styles.successBanner}>
                                <CheckCircle2 size={16} color={COLORS.successText} />
                                <Text style={styles.successText}>{infoMessage}</Text>
                            </View>
                        )}

                        {mode === 'login' && (
                            <>
                                <View style={styles.fieldsStack}>
                                    <FloatingInput
                                        label="Bio ID or Email"
                                        icon={User}
                                        variant="underline"
                                        value={username}
                                        onChangeText={setUsername}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        returnKeyType="next"
                                        noMargin
                                    />

                                    <FloatingInput
                                        label="Password"
                                        icon={Lock}
                                        variant="underline"
                                        value={password}
                                        onChangeText={setPassword}
                                        secureTextEntry={!showPassword}
                                        onSubmitEditing={handleLoginSubmit}
                                        returnKeyType="go"
                                        noMargin
                                        rightElement={
                                            <Pressable
                                                onPress={() => setShowPassword((prev) => !prev)}
                                                style={styles.eyeButton}
                                                hitSlop={8}
                                            >
                                                {showPassword ? (
                                                    <EyeOff size={18} color={COLORS.textMuted} />
                                                ) : (
                                                    <Eye size={18} color={COLORS.textMuted} />
                                                )}
                                            </Pressable>
                                        }
                                    />
                                </View>

                                <View style={styles.forgotLinkRow}>
                                    <Pressable
                                        onPress={() =>
                                            switchModeWithSheetAnimation('forgot-step1', username)
                                        }
                                        hitSlop={8}
                                    >
                                        <Text style={styles.forgotLinkText}>Forgot Password?</Text>
                                    </Pressable>
                                </View>

                                <Pressable
                                    onPress={handleLoginSubmit}
                                    disabled={isSubmitting}
                                    style={[
                                        styles.submitButton,
                                        isSubmitting && styles.submitButtonDisabled
                                    ]}
                                >
                                    {isSubmitting ? (
                                        <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                    ) : (
                                        <Text style={styles.submitButtonText}>Sign In</Text>
                                    )}
                                </Pressable>
                            </>
                        )}

                        {mode === 'forgot-step1' && (
                            <>
                                <View style={styles.fieldsStack}>
                                    <FloatingInput
                                        label="Bio ID or Registered Email"
                                        icon={User}
                                        variant="underline"
                                        value={forgotIdentifier}
                                        onChangeText={setForgotIdentifier}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        returnKeyType="go"
                                        onSubmitEditing={handleRequestResetCode}
                                        noMargin
                                    />
                                </View>

                                <Pressable
                                    onPress={handleRequestResetCode}
                                    disabled={isSubmitting}
                                    style={[
                                        styles.submitButton,
                                        isSubmitting && styles.submitButtonDisabled
                                    ]}
                                >
                                    {isSubmitting ? (
                                        <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                    ) : (
                                        <Text style={styles.submitButtonText}>Send Reset Code</Text>
                                    )}
                                </Pressable>

                                <Pressable
                                    onPress={() => switchModeWithSheetAnimation('login')}
                                    style={styles.secondaryButton}
                                >
                                    <Text style={styles.secondaryButtonText}>Back to Sign In</Text>
                                </Pressable>
                            </>
                        )}

                        {mode === 'forgot-step2' && (
                            <>
                                <View style={styles.fieldsStack}>
                                    <FloatingInput
                                        label="6-Digit Verification Code"
                                        icon={KeyRound}
                                        variant="underline"
                                        value={otp}
                                        onChangeText={setOtp}
                                        keyboardType="number-pad"
                                        maxLength={6}
                                        noMargin
                                    />

                                    <FloatingInput
                                        label="New Password"
                                        icon={Lock}
                                        variant="underline"
                                        value={newPassword}
                                        onChangeText={setNewPassword}
                                        secureTextEntry={!showResetPassword}
                                        noMargin
                                        rightElement={
                                            <Pressable
                                                onPress={() => setShowResetPassword((prev) => !prev)}
                                                style={styles.eyeButton}
                                                hitSlop={8}
                                            >
                                                {showResetPassword ? (
                                                    <EyeOff size={18} color={COLORS.textMuted} />
                                                ) : (
                                                    <Eye size={18} color={COLORS.textMuted} />
                                                )}
                                            </Pressable>
                                        }
                                    />

                                    <FloatingInput
                                        label="Confirm New Password"
                                        icon={Lock}
                                        variant="underline"
                                        value={confirmPassword}
                                        onChangeText={setConfirmPassword}
                                        secureTextEntry={!showResetPassword}
                                        onSubmitEditing={handleResetPasswordSubmit}
                                        returnKeyType="go"
                                        noMargin
                                    />
                                </View>

                                <Pressable
                                    onPress={handleResetPasswordSubmit}
                                    disabled={isSubmitting}
                                    style={[
                                        styles.submitButton,
                                        isSubmitting && styles.submitButtonDisabled
                                    ]}
                                >
                                    {isSubmitting ? (
                                        <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                                    ) : (
                                        <Text style={styles.submitButtonText}>Reset Password</Text>
                                    )}
                                </Pressable>

                                <Pressable
                                    onPress={() => switchModeWithSheetAnimation('forgot-step1')}
                                    style={styles.secondaryButton}
                                >
                                    <Text style={styles.secondaryButtonText}>Change Bio ID / Email</Text>
                                </Pressable>
                            </>
                        )}

                        {mode === 'login' && (
                            <View style={styles.quickToolsSection}>
                                <View style={styles.quickToolsRow}>
                                    <Pressable
                                        onPress={() => router.push('/qibla')}
                                        style={({ pressed }) => [
                                            styles.quickToolItem,
                                            pressed && styles.quickToolItemPressed
                                        ]}
                                    >
                                        <View style={styles.quickToolIconWrap}>
                                            <Compass size={22} color={COLORS.primary} />
                                        </View>
                                        <Text style={styles.quickToolTitle} numberOfLines={1}>
                                            Qibla Finder
                                        </Text>
                                        <Text style={styles.quickToolSubtitle} numberOfLines={1}>
                                            Live compass
                                        </Text>
                                    </Pressable>

                                    <View style={styles.quickToolsVerticalDivider} />

                                    <Pressable
                                        onPress={() => router.push('/prayers')}
                                        style={({ pressed }) => [
                                            styles.quickToolItem,
                                            pressed && styles.quickToolItemPressed
                                        ]}
                                    >
                                        <View style={styles.quickToolIconWrap}>
                                            <Bell size={22} color={COLORS.primary} />
                                        </View>
                                        <Text style={styles.quickToolTitle} numberOfLines={1}>
                                            Prayer Times
                                        </Text>
                                        <Text style={styles.quickToolSubtitle} numberOfLines={1}>
                                            Timings &amp; alerts
                                        </Text>
                                    </Pressable>
                                </View>
                            </View>
                        )}
                    </ScrollView>
                </KeyboardAvoidingView>
            </Animated.View>
        </View>
    );
}

export default AuthScreen;
