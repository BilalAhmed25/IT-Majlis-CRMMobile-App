import React, { useState } from 'react';
import {
    View,
    Text,
    Image,
    Pressable,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import {
    ArrowLeft,
    User,
    KeyRound,
    Lock,
    Eye,
    EyeOff,
    AlertCircle,
    CheckCircle2
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../../api/apiClient';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { COLORS } from '../../theme/theme.styles';
import itMajlisLogo from '../../../assets/it-majlis-logo.png';
import { styles } from './auth.styles';

export function ForgotPasswordScreen() {
    const router = useRouter();

    const [step, setStep] = useState(1);
    const [identifier, setIdentifier] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [infoMessage, setInfoMessage] = useState('');

    const handleRequestCode = async () => {
        if (!identifier.trim()) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            setErrorMessage('Please enter your Bio ID or registered Email.');
            return;
        }
        try {
            setIsSubmitting(true);
            setErrorMessage('');
            const res = await apiClient.post('/api/auth/forgot-password', {
                identifier: identifier.trim()
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            setInfoMessage(res?.message || 'A 6-digit reset code has been sent to your email.');
            setStep(2);
        } catch (err) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
            setErrorMessage(err?.message || 'Failed to send reset code.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPassword = async () => {
        if (!otp.trim() || !newPassword) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            setErrorMessage('Please enter the 6-digit code and new password.');
            return;
        }
        if (newPassword.length < 6) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            setErrorMessage('New password must be at least 6 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            setErrorMessage('Passwords do not match.');
            return;
        }
        try {
            setIsSubmitting(true);
            setErrorMessage('');
            await apiClient.post('/api/auth/reset-password', {
                identifier: identifier.trim(),
                otp: otp.trim(),
                newPassword,
                confirmPassword
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            router.replace('/login');
        } catch (err) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
            setErrorMessage(err?.message || 'Failed to reset password.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <View style={styles.root}>
            <StatusBar style="light" />

            <SafeAreaView edges={['top']}>
                <View style={styles.heroArea}>
                    <View style={styles.heroTopNav}>
                        <Pressable
                            onPress={() => router.back()}
                            style={styles.heroBackBtn}
                            hitSlop={10}
                        >
                            <ArrowLeft size={20} color={COLORS.textOnPrimary} />
                        </Pressable>
                        <Text style={styles.heroHeaderTitleNoMargin}>
                            {step === 1 ? 'Forgot Password' : 'Reset Password'}
                        </Text>
                    </View>
                    <Image
                        source={itMajlisLogo}
                        style={styles.brandLogo}
                        resizeMode="contain"
                    />
                    <Text style={styles.brandName}>IT Majlis CRM</Text>
                </View>
            </SafeAreaView>

            <View style={styles.sheetContainer}>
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

                        {Boolean(infoMessage) && step === 2 && (
                            <View style={styles.successBanner}>
                                <CheckCircle2 size={16} color={COLORS.successText} />
                                <Text style={styles.successText}>{infoMessage}</Text>
                            </View>
                        )}

                        {step === 1 ? (
                            <>
                                <View style={styles.fieldsStack}>
                                    <FloatingInput
                                        label="Bio ID or Registered Email"
                                        icon={User}
                                        variant="underline"
                                        value={identifier}
                                        onChangeText={setIdentifier}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        returnKeyType="go"
                                        onSubmitEditing={handleRequestCode}
                                        noMargin
                                    />
                                </View>

                                <Pressable
                                    onPress={handleRequestCode}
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
                            </>
                        ) : (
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
                                        secureTextEntry={!showPassword}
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

                                    <FloatingInput
                                        label="Confirm New Password"
                                        icon={Lock}
                                        variant="underline"
                                        value={confirmPassword}
                                        onChangeText={setConfirmPassword}
                                        secureTextEntry={!showPassword}
                                        onSubmitEditing={handleResetPassword}
                                        returnKeyType="go"
                                        noMargin
                                    />
                                </View>

                                <Pressable
                                    onPress={handleResetPassword}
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
                                    onPress={() => {
                                        setStep(1);
                                        setErrorMessage('');
                                    }}
                                    style={styles.secondaryButton}
                                >
                                    <Text style={styles.secondaryButtonText}>Change Bio ID / Email</Text>
                                </Pressable>
                            </>
                        )}

                        <View style={styles.footerContainer}>
                            <Text style={styles.footerText}>
                                Jamia Qadria Tayyabia • IT Majlis
                            </Text>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </View>
        </View>
    );
}

export default ForgotPasswordScreen;
