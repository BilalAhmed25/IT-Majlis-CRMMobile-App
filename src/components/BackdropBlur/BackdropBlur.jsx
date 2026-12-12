import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState
} from 'react';
import {
    Animated,
    Dimensions,
    Image,
    Platform,
    StyleSheet,
    View
} from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';

const BackdropSnapshotContext = createContext(null);

const TINT_COLOR = 'rgba(224, 212, 180, 0.22)';
const FALLBACK_TINT_COLOR = 'rgba(224, 212, 180, 0.6)';

function releaseSafe(uri) {
    if (!uri) return;
    try {
        releaseCapture(uri);
    } catch (_) {
    }
}

/**
 * Wraps a view hierarchy so modals opened inside it can capture a downscaled
 * snapshot of the background and render a blurred backdrop inside RN <Modal>.
 */
export function BackdropSnapshotProvider({ children }) {
    const rootRef = useRef(null);

    const capture = useCallback(async () => {
        if (!rootRef.current) return null;
        try {
            const { width, height } = Dimensions.get('window');
            const targetWidth = Math.max(1, Math.round(width / 3));
            const targetHeight = Math.max(1, Math.round(height / 3));
            const uri = await captureRef(rootRef, {
                format: 'jpg',
                quality: 0.6,
                result: 'tmpfile',
                width: targetWidth,
                height: targetHeight
            });
            return uri || null;
        } catch (_) {
            return null;
        }
    }, []);

    const value = useMemo(() => ({ capture }), [capture]);

    return (
        <BackdropSnapshotContext.Provider value={value}>
            <View ref={rootRef} collapsable={false} style={styles.providerRoot}>
                {children}
            </View>
        </BackdropSnapshotContext.Provider>
    );
}

/**
 * Captures the underlying provider snapshot when visible becomes true, blurs it
 * with Image blurRadius, and layers the cream tint on top.
 */
export function BlurredSnapshotBackdrop({ visible, opacity }) {
    const ctx = useContext(BackdropSnapshotContext);
    const [snapshotUri, setSnapshotUri] = useState(null);
    const activeUriRef = useRef(null);

    useEffect(() => {
        if (!visible || !ctx?.capture) {
            if (activeUriRef.current) {
                releaseSafe(activeUriRef.current);
                activeUriRef.current = null;
            }
            setSnapshotUri(null);
            return undefined;
        }

        let cancelled = false;
        ctx.capture().then((uri) => {
            if (cancelled) {
                releaseSafe(uri);
                return;
            }
            if (activeUriRef.current && activeUriRef.current !== uri) {
                releaseSafe(activeUriRef.current);
            }
            activeUriRef.current = uri;
            setSnapshotUri(uri);
        });

        return () => {
            cancelled = true;
            if (activeUriRef.current) {
                releaseSafe(activeUriRef.current);
                activeUriRef.current = null;
            }
            setSnapshotUri(null);
        };
    }, [visible, ctx]);

    return (
        <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, opacity != null && { opacity }]}
        >
            {snapshotUri ? (
                <Image
                    source={{ uri: snapshotUri }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                    blurRadius={Platform.OS === 'android' ? 6 : 12}
                    fadeDuration={0}
                />
            ) : null}
            <View
                style={[
                    StyleSheet.absoluteFill,
                    { backgroundColor: snapshotUri ? TINT_COLOR : FALLBACK_TINT_COLOR }
                ]}
            />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    providerRoot: {
        flex: 1
    }
});
