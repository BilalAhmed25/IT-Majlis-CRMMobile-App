import React from 'react';
import { Pressable } from 'react-native';
import Animated, {
    FadeInDown,
    Layout,
    useAnimatedStyle,
    useSharedValue,
    withTiming
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { MOTION } from '../../theme/theme.styles';
import { styles } from './softCard.styles';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function SoftCard({
    children,
    onPress,
    delay = 0,
    compact = false,
    haptic = true,
    style
}) {
    const scale = useSharedValue(1);

    const animatedScaleStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }]
    }));

    const entering = FadeInDown.duration(MOTION.enterDuration).delay(delay);

    const handlePressIn = () => {
        if (!onPress) return;
        scale.value = withTiming(MOTION.pressScale, { duration: 110 });
    };

    const handlePressOut = () => {
        if (!onPress) return;
        scale.value = withTiming(1, { duration: 140 });
    };

    const handlePress = () => {
        if (!onPress) return;
        if (haptic) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
        onPress();
    };

    if (!onPress) {
        return (
            <Animated.View
                entering={entering}
                layout={Layout.duration(200)}
                style={[styles.card, compact && styles.cardCompact, style]}
            >
                {children}
            </Animated.View>
        );
    }

    return (
        <Animated.View entering={entering} layout={Layout.duration(200)}>
            <AnimatedPressable
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={handlePress}
                style={[
                    styles.card,
                    compact && styles.cardCompact,
                    animatedScaleStyle,
                    style
                ]}
            >
                {children}
            </AnimatedPressable>
        </Animated.View>
    );
}

export default SoftCard;
