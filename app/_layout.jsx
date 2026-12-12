import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
    useFonts,
    GoogleSans_400Regular,
    GoogleSans_500Medium,
    GoogleSans_600SemiBold,
    GoogleSans_700Bold
} from '@expo-google-fonts/google-sans';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { AnimatedSplash } from '../src/components/AnimatedSplash/AnimatedSplash';
import { BackdropSnapshotProvider } from '../src/components/BackdropBlur/BackdropBlur';
import { styles } from '../src/theme/rootLayout.styles';

SplashScreen.preventAutoHideAsync().catch(() => {});

function AppShell() {
    const { isAuthenticated, isBootstrapping } = useAuth();
    const segments = useSegments();
    const router = useRouter();
    const [splashDone, setSplashDone] = useState(false);

    useEffect(() => {
        if (!splashDone || isBootstrapping) return;

        const inAuthFlow = segments[0] === 'login' || segments[0] === 'forgot-password';
        const inPublicTool = segments[0] === 'qibla' || segments[0] === 'prayers';
        if (!isAuthenticated && !inAuthFlow && !inPublicTool) {
            router.replace('/login');
        } else if (isAuthenticated && inAuthFlow) {
            router.replace('/(tabs)');
        }
    }, [splashDone, isAuthenticated, isBootstrapping, segments, router]);

    if (!splashDone) {
        return (
            <AnimatedSplash
                isReady={!isBootstrapping}
                onFinish={() => setSplashDone(true)}
            />
        );
    }

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ animation: 'fade' }} />
            <Stack.Screen name="login" options={{ animation: 'fade' }} />
            <Stack.Screen name="forgot-password" options={{ animation: 'fade' }} />
            <Stack.Screen name="qibla" />
            <Stack.Screen name="prayers" />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen name="profile" />
            <Stack.Screen name="leads/[id]" />
            <Stack.Screen name="monthly-tests" />
            <Stack.Screen name="monthly-reports" />
            <Stack.Screen name="users" />
            <Stack.Screen name="access-management" />
            <Stack.Screen name="institutes" />
            <Stack.Screen name="my-attendance" />
            <Stack.Screen name="attendance-reports" />
            <Stack.Screen name="shifts" />
            <Stack.Screen name="transaction-logs" />
            <Stack.Screen name="sentinel" />
        </Stack>
    );
}

export default function RootLayout() {
    const [fontsLoaded] = useFonts({
        GoogleSans_400Regular,
        GoogleSans_500Medium,
        GoogleSans_600SemiBold,
        GoogleSans_700Bold
    });

    useEffect(() => {
        if (fontsLoaded) {
            SplashScreen.hideAsync().catch(() => {});
        }
    }, [fontsLoaded]);

    if (!fontsLoaded) {
        return null;
    }

    return (
        <GestureHandlerRootView style={styles.gestureRoot}>
            <SafeAreaProvider>
                <AuthProvider>
                    <BackdropSnapshotProvider>
                        <StatusBar style="dark" />
                        <AppShell />
                    </BackdropSnapshotProvider>
                </AuthProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}
