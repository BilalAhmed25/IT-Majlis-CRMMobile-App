import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    Easing,
    runOnJS
} from 'react-native-reanimated';
import itMajlisLogo from '../../../assets/it-majlis-logo.png';
import { styles } from './animatedSplash.styles';

export function AnimatedSplash({ isReady = false, onFinish }) {
    const overlayOpacity = useSharedValue(1);
    const logoScale = useSharedValue(0.88);
    const logoOpacity = useSharedValue(0);
    const titleOpacity = useSharedValue(0);
    const titleTranslateY = useSharedValue(10);
    const barProgress = useSharedValue(0);

    useEffect(() => {
        logoScale.value = withTiming(1, {
            duration: 420,
            easing: Easing.out(Easing.cubic)
        });
        logoOpacity.value = withTiming(1, {
            duration: 360,
            easing: Easing.out(Easing.cubic)
        });
        titleOpacity.value = withDelay(
            140,
            withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) })
        );
        titleTranslateY.value = withDelay(
            140,
            withTiming(0, { duration: 320, easing: Easing.out(Easing.cubic) })
        );
        barProgress.value = withDelay(
            180,
            withTiming(1, { duration: 850, easing: Easing.inOut(Easing.cubic) })
        );
    }, [logoScale, logoOpacity, titleOpacity, titleTranslateY, barProgress]);

    useEffect(() => {
        if (!isReady) return;
        const timer = setTimeout(() => {
            overlayOpacity.value = withTiming(
                0,
                { duration: 260, easing: Easing.out(Easing.cubic) },
                (finished) => {
                    if (finished && onFinish) {
                        runOnJS(onFinish)();
                    }
                }
            );
        }, 1050);
        return () => clearTimeout(timer);
    }, [isReady, overlayOpacity, onFinish]);

    const overlayStyle = useAnimatedStyle(() => ({
        opacity: overlayOpacity.value
    }));

    const logoStyle = useAnimatedStyle(() => ({
        opacity: logoOpacity.value,
        transform: [{ scale: logoScale.value }]
    }));

    const titleStyle = useAnimatedStyle(() => ({
        opacity: titleOpacity.value,
        transform: [{ translateY: titleTranslateY.value }]
    }));

    const fillStyle = useAnimatedStyle(() => ({
        width: `${barProgress.value * 100}%`
    }));

    return (
        <Animated.View style={[styles.overlay, overlayStyle]}>
            <Animated.Image
                source={itMajlisLogo}
                style={[styles.logoImage, logoStyle]}
                resizeMode="contain"
            />

            <Animated.View style={[styles.titleRow, titleStyle]}>
                <Text style={styles.titleBrand}>IT Majlis</Text>
                <Text style={styles.titleAccent}>CRM</Text>
            </Animated.View>

            <View style={styles.progressTrack}>
                <Animated.View style={[styles.progressFill, fillStyle]} />
            </View>
        </Animated.View>
    );
}

export default AnimatedSplash;
