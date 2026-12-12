import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState
} from 'react';
import { StyleSheet, View } from 'react-native';
import { BlurTargetView } from 'expo-blur';

const OverlayPortalContext = createContext(null);

export function useOverlayBlurTarget() {
    const ctx = useContext(OverlayPortalContext);
    return ctx?.blurTargetRef || null;
}

function PortalOutlet({ entriesRef, subscribe }) {
    const [, setTick] = useState(0);

    useEffect(() => {
        return subscribe(() => setTick((t) => t + 1));
    }, [subscribe]);

    const entries = Array.from(entriesRef.current.entries());
    if (entries.length === 0) return null;

    return (
        <View pointerEvents="box-none" style={styles.portalHost}>
            {entries.map(([id, node]) => (
                <View key={id} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
                    {node}
                </View>
            ))}
        </View>
    );
}

export function OverlayPortalProvider({ children }) {
    const blurTargetRef = useRef(null);
    const entriesRef = useRef(new Map());
    const listenersRef = useRef(new Set());

    const notify = useCallback(() => {
        listenersRef.current.forEach((fn) => {
            try {
                fn();
            } catch (_) {
            }
        });
    }, []);

    const subscribe = useCallback((listener) => {
        listenersRef.current.add(listener);
        return () => {
            listenersRef.current.delete(listener);
        };
    }, []);

    const mount = useCallback((id, node) => {
        entriesRef.current.set(id, node);
        notify();
    }, [notify]);

    const unmount = useCallback((id) => {
        if (entriesRef.current.has(id)) {
            entriesRef.current.delete(id);
            notify();
        }
    }, [notify]);

    const value = useMemo(
        () => ({ mount, unmount, blurTargetRef }),
        [mount, unmount]
    );

    return (
        <OverlayPortalContext.Provider value={value}>
            <BlurTargetView ref={blurTargetRef} style={styles.blurTarget}>
                {children}
            </BlurTargetView>
            <PortalOutlet entriesRef={entriesRef} subscribe={subscribe} />
        </OverlayPortalContext.Provider>
    );
}

export function OverlayPortal({ visible, children }) {
    const portalId = useId();
    const ctx = useContext(OverlayPortalContext);

    useEffect(() => {
        if (!ctx) return undefined;
        if (visible) {
            ctx.mount(portalId, children);
        } else {
            ctx.unmount(portalId);
        }
        return undefined;
    }, [ctx, portalId, visible, children]);

    useEffect(() => {
        if (!ctx) return undefined;
        return () => {
            ctx.unmount(portalId);
        };
    }, [ctx, portalId]);

    return null;
}

const styles = StyleSheet.create({
    blurTarget: {
        flex: 1
    },
    portalHost: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 9999,
        elevation: 9999
    }
});
