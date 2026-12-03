import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
    useFonts,
    GoogleSans_400Regular,
    GoogleSans_500Medium,
    GoogleSans_600SemiBold,
    GoogleSans_700Bold
} from '@expo-google-fonts/google-sans';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { SkeletonBox } from '../src/components/Skeleton/SkeletonBox';
import { styles } from './rootLayout.styles';

function AuthNavigationGuard({ children }) {
    const { isAuthenticated, isBootstrapping } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (isBootstrapping) return;

        const inLogin = segments[0] === 'login';
        if (!isAuthenticated && !inLogin) {
            router.replace('/login');
        } else if (isAuthenticated && inLogin) {
            router.replace('/(tabs)');
        }
    }, [isAuthenticated, isBootstrapping, segments, router]);

    if (isBootstrapping) {
        return (
            <View style={styles.bootContainer}>
                <SkeletonBox width="50%" height={24} />
                <SkeletonBox width="100%" height={90} borderRadius={16} />
                <SkeletonBox width="100%" height={90} borderRadius={16} />
            </View>
        );
    }

    return children;
}

export default function RootLayout() {
    const [fontsLoaded] = useFonts({
        GoogleSans_400Regular,
        GoogleSans_500Medium,
        GoogleSans_600SemiBold,
        GoogleSans_700Bold
    });

    if (!fontsLoaded) {
        return (
            <View style={styles.bootContainer}>
                <SkeletonBox width="50%" height={24} />
                <SkeletonBox width="100%" height={90} borderRadius={16} />
            </View>
        );
    }

    return (
        <GestureHandlerRootView style={styles.gestureRoot}>
            <SafeAreaProvider>
                <AuthProvider>
                    <StatusBar style="dark" />
                    <AuthNavigationGuard>
                        <Stack screenOptions={{ headerShown: false }}>
                            <Stack.Screen name="index" />
                            <Stack.Screen name="login" />
                            <Stack.Screen name="(tabs)" />
                            <Stack.Screen name="leads/[id]" />
                        </Stack>
                    </AuthNavigationGuard>
                </AuthProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}
