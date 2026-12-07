import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, Modal, ScrollView } from 'react-native';
import Animated, {
    FadeInDown,
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    interpolate,
    interpolateColor
} from 'react-native-reanimated';
import { ChevronDown, Check, X } from 'lucide-react-native';
import { COLORS, MOTION } from '../../theme/theme.styles';
import { styles } from './floatingSelect.styles';

export function FloatingSelect({
    label,
    value,
    options = [],
    onChange,
    icon: IconComponent,
    noMargin = false
}) {
    const [isOpen, setIsOpen] = useState(false);

    const selectedOption = options.find((opt) => opt.value === value) || null;
    const hasValue = Boolean(selectedOption);
    const isFloating = isOpen || hasValue;

    const progress = useSharedValue(isFloating ? 1 : 0);
    const focusProgress = useSharedValue(isOpen ? 1 : 0);

    useEffect(() => {
        progress.value = withTiming(isFloating ? 1 : 0, { duration: 160 });
    }, [isFloating, progress]);

    useEffect(() => {
        focusProgress.value = withTiming(isOpen ? 1 : 0, { duration: 160 });
    }, [isOpen, focusProgress]);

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

    const handleOpen = () => {
        setIsOpen(true);
    };

    const handleSelect = (optValue) => {
        onChange?.(optValue);
        setIsOpen(false);
    };

    return (
        <View style={[styles.wrapper, noMargin && styles.wrapperNoMargin]}>
            <Pressable
                onPress={handleOpen}
                style={[styles.trigger, isOpen && styles.triggerOpen]}
            >
                {IconComponent && (
                    <View style={styles.iconWrap}>
                        <IconComponent
                            size={18}
                            color={isOpen ? COLORS.primary : COLORS.textMuted}
                        />
                    </View>
                )}

                <View style={styles.valueArea}>
                    <Animated.Text
                        numberOfLines={1}
                        style={[styles.floatingLabel, labelAnimatedStyle]}
                    >
                        {label}
                    </Animated.Text>
                    {selectedOption && (
                        <Text numberOfLines={1} style={styles.valueText}>
                            {selectedOption.label}
                        </Text>
                    )}
                </View>

                <View style={styles.chevronWrap}>
                    <ChevronDown
                        size={17}
                        color={isOpen ? COLORS.primary : COLORS.textMuted}
                    />
                </View>
            </Pressable>

            <Modal
                visible={isOpen}
                transparent
                animationType="fade"
                onRequestClose={() => setIsOpen(false)}
            >
                <Pressable style={styles.modalOverlay} onPress={() => setIsOpen(false)}>
                    <Animated.View
                        entering={FadeInDown.duration(MOTION.enterDuration)}
                        style={styles.sheetCard}
                    >
                        <Pressable onPress={(e) => e.stopPropagation()}>
                            <View style={styles.sheetHandle} />
                            <View style={styles.sheetHeader}>
                                <Text style={styles.sheetTitle}>{label}</Text>
                                <Pressable
                                    onPress={() => setIsOpen(false)}
                                    style={styles.closeBtn}
                                    hitSlop={8}
                                >
                                    <X size={18} color={COLORS.textMuted} />
                                </Pressable>
                            </View>

                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={styles.optionsList}
                            >
                                {options.map((opt) => {
                                    const active = opt.value === value;
                                    return (
                                        <Pressable
                                            key={String(opt.value)}
                                            onPress={() => handleSelect(opt.value)}
                                            style={[
                                                styles.optionRow,
                                                active && styles.optionRowActive
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.optionLabel,
                                                    active && styles.optionLabelActive
                                                ]}
                                            >
                                                {opt.label}
                                            </Text>
                                            {active && (
                                                <Check size={16} color={COLORS.primary} />
                                            )}
                                        </Pressable>
                                    );
                                })}
                            </ScrollView>
                        </Pressable>
                    </Animated.View>
                </Pressable>
            </Modal>
        </View>
    );
}

export default FloatingSelect;
