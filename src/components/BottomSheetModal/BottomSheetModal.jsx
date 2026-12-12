import React, {
    createContext,
    useContext,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef
} from 'react';
import {
    Animated,
    Easing,
    Modal,
    PanResponder,
    Pressable,
    ScrollView,
    StyleSheet,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurredSnapshotBackdrop } from '../BackdropBlur/BackdropBlur';
import { COLORS, RADII, SPACING } from '../../theme/theme.styles';

const SLIDE_START_Y = 340;
const DISMISS_DISTANCE = 95;
const DISMISS_VELOCITY = 0.55;
const HEADER_DRAG_ZONE_HEIGHT = 76;

const BottomSheetContext = createContext({
    scrollYRef: { current: 0 }
});

export function BottomSheetScrollView({ onScroll, ...props }) {
    const { scrollYRef } = useContext(BottomSheetContext);

    const handleScroll = (event) => {
        scrollYRef.current = event?.nativeEvent?.contentOffset?.y ?? 0;
        onScroll?.(event);
    };

    return (
        <ScrollView
            bounces={false}
            overScrollMode="never"
            scrollEventThrottle={16}
            onScroll={handleScroll}
            {...props}
        />
    );
}

export function BottomSheetModal({ visible, onClose, children, maxHeight = '90%' }) {
    const insets = useSafeAreaInsets();

    const translateY = useRef(new Animated.Value(SLIDE_START_Y)).current;
    const backdropOpacity = useRef(new Animated.Value(0)).current;
    const sheetLayoutYRef = useRef(null);
    const scrollYRef = useRef(0);
    const hasAnimatedOpenRef = useRef(false);
    const isClosingRef = useRef(false);
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    const runOpenAnimation = () => {
        if (hasAnimatedOpenRef.current || isClosingRef.current) return;
        hasAnimatedOpenRef.current = true;
        Animated.parallel([
            Animated.timing(translateY, {
                toValue: 0,
                duration: 240,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: false
            }),
            Animated.timing(backdropOpacity, {
                toValue: 1,
                duration: 200,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: false
            })
        ]).start();
    };

    const animateClose = () => {
        if (isClosingRef.current) return;
        isClosingRef.current = true;
        Animated.parallel([
            Animated.timing(translateY, {
                toValue: 620,
                duration: 180,
                easing: Easing.in(Easing.cubic),
                useNativeDriver: false
            }),
            Animated.timing(backdropOpacity, {
                toValue: 0,
                duration: 160,
                easing: Easing.in(Easing.cubic),
                useNativeDriver: false
            })
        ]).start(() => {
            onCloseRef.current?.();
        });
    };

    useLayoutEffect(() => {
        scrollYRef.current = 0;
        if (visible) {
            isClosingRef.current = false;
            hasAnimatedOpenRef.current = false;
            translateY.setValue(SLIDE_START_Y);
            backdropOpacity.setValue(0);
        } else {
            hasAnimatedOpenRef.current = false;
            isClosingRef.current = false;
            backdropOpacity.setValue(0);
        }
    }, [visible, translateY, backdropOpacity]);

    useEffect(() => {
        if (!visible) return undefined;
        const rafId = requestAnimationFrame(() => {
            runOpenAnimation();
        });
        return () => cancelAnimationFrame(rafId);
    }, [visible]);

    const springBack = () => {
        Animated.spring(translateY, {
            toValue: 0,
            speed: 20,
            bounciness: 3,
            useNativeDriver: false
        }).start();
    };

    const handleSheetLayout = (event) => {
        const layoutY = event?.nativeEvent?.layout?.y;
        if (typeof layoutY === 'number') {
            sheetLayoutYRef.current = layoutY;
        }
        if (visible) {
            runOpenAnimation();
        }
    };

    const isDownwardDrag = (gestureState) =>
        gestureState.dy > 5 && Math.abs(gestureState.dy) > Math.abs(gestureState.dx) * 1.1;

    const handleDragMove = (_evt, gestureState) => {
        translateY.setValue(gestureState.dy > 0 ? gestureState.dy : 0);
    };

    const handleDragRelease = (_evt, gestureState) => {
        if (gestureState.dy > DISMISS_DISTANCE || gestureState.vy > DISMISS_VELOCITY) {
            animateClose();
        } else {
            springBack();
        }
    };

    const handlePanResponder = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => true,
                onMoveShouldSetPanResponder: (_evt, gestureState) =>
                    Math.abs(gestureState.dy) > 2,
                onPanResponderMove: handleDragMove,
                onPanResponderRelease: handleDragRelease,
                onPanResponderTerminate: springBack
            }),
        [translateY]
    );

    const sheetPanResponder = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => false,
                onStartShouldSetPanResponderCapture: () => false,
                onMoveShouldSetPanResponderCapture: (evt, gestureState) => {
                    if (!isDownwardDrag(gestureState)) return false;
                    if (scrollYRef.current <= 2) return true;
                    const sheetTop = sheetLayoutYRef.current;
                    if (typeof sheetTop !== 'number') return false;
                    const touchStartPageY = evt.nativeEvent.pageY - gestureState.dy;
                    return touchStartPageY - sheetTop <= HEADER_DRAG_ZONE_HEIGHT;
                },
                onMoveShouldSetPanResponder: (_evt, gestureState) => isDownwardDrag(gestureState),
                onPanResponderMove: handleDragMove,
                onPanResponderRelease: handleDragRelease,
                onPanResponderTerminate: springBack
            }),
        [translateY]
    );

    const contextValue = useMemo(() => ({ scrollYRef }), []);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            navigationBarTranslucent
            onRequestClose={animateClose}
        >
            <View style={sheetStyles.overlayRoot}>
                <BlurredSnapshotBackdrop visible={visible} opacity={backdropOpacity} />
                <Pressable style={sheetStyles.backdropFill} onPress={animateClose} />

                <Animated.View
                    onLayout={handleSheetLayout}
                    {...sheetPanResponder.panHandlers}
                    style={[
                        sheetStyles.sheet,
                        {
                            maxHeight,
                            paddingBottom: Math.max(insets.bottom, SPACING.lg),
                            transform: [{ translateY }]
                        }
                    ]}
                >
                    <View {...handlePanResponder.panHandlers} style={sheetStyles.handleArea}>
                        <View style={sheetStyles.handle} />
                    </View>
                    <BottomSheetContext.Provider value={contextValue}>
                        {children}
                    </BottomSheetContext.Provider>
                </Animated.View>
            </View>
        </Modal>
    );
}

const sheetStyles = StyleSheet.create({
    overlayRoot: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'transparent'
    },
    backdropFill: {
        flex: 1
    },
    sheet: {
        backgroundColor: COLORS.canvas,
        borderTopLeftRadius: RADII.cardLg,
        borderTopRightRadius: RADII.cardLg,
        borderTopWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.lg,
        paddingTop: 2
    },
    handleArea: {
        paddingTop: 10,
        paddingBottom: 12,
        alignItems: 'center'
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: RADII.pill,
        backgroundColor: '#CFC8B8'
    }
});
