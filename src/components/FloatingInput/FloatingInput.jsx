import React, { useState, useEffect } from 'react';
import { View, TextInput } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    interpolate,
    interpolateColor
} from 'react-native-reanimated';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './floatingInput.styles';

export function FloatingInput({
    label,
    value = '',
    onChangeText,
    icon: IconComponent,
    rightElement = null,
    variant = 'outlined',
    noMargin = false,
    editable = true,
    ...inputProps
}) {
    const [isFocused, setIsFocused] = useState(false);
    const hasValue = Boolean(value && String(value).length > 0);
    const isFloating = isFocused || hasValue;

    const progress = useSharedValue(isFloating ? 1 : 0);
    const focusProgress = useSharedValue(isFocused ? 1 : 0);

    useEffect(() => {
        progress.value = withTiming(isFloating ? 1 : 0, { duration: 160 });
    }, [isFloating, progress]);

    useEffect(() => {
        focusProgress.value = withTiming(isFocused ? 1 : 0, { duration: 160 });
    }, [isFocused, focusProgress]);

    const labelAnimatedStyle = useAnimatedStyle(() => {
        const translateY = interpolate(progress.value, [0, 1], [0, -13]);
        const fontSize = interpolate(progress.value, [0, 1], [14, 11]);
        const color = interpolateColor(
            focusProgress.value,
            [0, 1],
            [COLORS.textMuted, COLORS.primary]
        );
        return {
            transform: [{ translateY }],
            fontSize,
            color
        };
    });

    return (
        <View style={[styles.wrapper, noMargin && styles.wrapperNoMargin]}>
            <View
                style={[
                    styles.container,
                    variant === 'underline' && styles.containerUnderline,
                    isFocused && (variant === 'underline' ? styles.containerUnderlineFocused : styles.containerFocused),
                    !editable && styles.containerDisabled
                ]}
            >
                {IconComponent && (
                    <View style={styles.iconWrap}>
                        <IconComponent
                            size={18}
                            color={isFocused ? COLORS.primary : COLORS.textMuted}
                        />
                    </View>
                )}

                <View style={styles.inputArea}>
                    <Animated.Text
                        numberOfLines={1}
                        pointerEvents="none"
                        style={[styles.floatingLabel, labelAnimatedStyle]}
                    >
                        {label}
                    </Animated.Text>
                    <TextInput
                        value={value}
                        onChangeText={onChangeText}
                        editable={editable}
                        onFocus={(e) => {
                            setIsFocused(true);
                            inputProps.onFocus?.(e);
                        }}
                        onBlur={(e) => {
                            setIsFocused(false);
                            inputProps.onBlur?.(e);
                        }}
                        placeholder=""
                        style={styles.input}
                        {...inputProps}
                    />
                </View>

                {rightElement && <View style={styles.rightWrap}>{rightElement}</View>}
            </View>
        </View>
    );
}

export default FloatingInput;
