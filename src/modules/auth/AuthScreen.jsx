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
import Animated, {
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withTiming
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { User, Lock, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react-native';
import itMajlisLogo from '../../../assets/it-majlis-logo.png';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { FloatingInput } from '../../components/FloatingInput/FloatingInput';
import { COLORS, MOTION } from '../../theme/theme.styles';
import { styles } from './auth.styles';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AuthScreen() {
    const router = useRouter();
    const { login } = useAuth();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const btnScale = useSharedValue(1);
    const btnAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: btnScale.value }]
    }));

    const handleSubmit = async () => {
        if (!username.trim() || !password) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => { });
            setErrorMessage('Please enter your Bio ID / Email and password.');
            return;
        }

        try {
            setIsSubmitting(true);
            setErrorMessage('');
            await login(username, password);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => { });
            router.replace('/(tabs)');
        } catch (err) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => { });
            setErrorMessage(err?.message || 'Unable to sign in. Check your credentials.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <Animated.View
                        entering={FadeInDown.duration(MOTION.enterDuration)}
                        style={styles.brandHeader}
                    >
                        <Image
                            source={itMajlisLogo}
                            style={styles.brandLogo}
                            resizeMode="contain"
                        />
                        <Text style={styles.brandTitle}>IT Majlis CRM</Text>
                        <Text style={styles.brandSubtitle}>
                            Sign in with your Web CRM credentials
                        </Text>
                    </Animated.View>

                    <Animated.View
                        entering={FadeInDown.duration(MOTION.enterDuration).delay(60)}
                        style={styles.formCard}
                    >
                        {Boolean(errorMessage) && (
                            <View style={styles.errorBanner}>
                                <AlertCircle size={16} color={COLORS.dangerText} />
                                <Text style={styles.errorText}>{errorMessage}</Text>
                            </View>
                        )}

                        <FloatingInput
                            label="Bio ID or Email"
                            icon={User}
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                            returnKeyType="next"
                        />

                        <FloatingInput
                            label="Password"
                            icon={Lock}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                            onSubmitEditing={handleSubmit}
                            returnKeyType="go"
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

                        <AnimatedPressable
                            onPressIn={() => {
                                btnScale.value = withTiming(MOTION.pressScale, { duration: 110 });
                            }}
                            onPressOut={() => {
                                btnScale.value = withTiming(1, { duration: 140 });
                            }}
                            onPress={handleSubmit}
                            disabled={isSubmitting}
                            style={[
                                styles.submitButton,
                                isSubmitting && styles.submitButtonDisabled,
                                btnAnimatedStyle
                            ]}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                            ) : (
                                <>
                                    <Text style={styles.submitButtonText}>Sign In</Text>
                                    <ArrowRight size={18} color={COLORS.textOnPrimary} />
                                </>
                            )}
                        </AnimatedPressable>
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

export default AuthScreen;
