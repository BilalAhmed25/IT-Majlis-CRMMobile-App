import React, { useEffect } from 'react';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming
} from 'react-native-reanimated';
import { styles } from './skeletonBox.styles';

export function SkeletonBox({ width = '100%', height = 16, borderRadius = 8, style }) {
    const opacity = useSharedValue(0.45);

    useEffect(() => {
        opacity.value = withRepeat(withTiming(0.85, { duration: 750 }), -1, true);
    }, [opacity]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value
    }));

    return (
        <Animated.View
            style={[
                styles.box,
                { width, height, borderRadius },
                animatedStyle,
                style
            ]}
        />
    );
}

export default SkeletonBox;
