import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, {
    Circle,
    Defs,
    Polygon,
    RadialGradient,
    Stop,
    Text as SvgText
} from 'react-native-svg';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withRepeat,
    withSequence,
    Easing
} from 'react-native-reanimated';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { ArrowLeft, MapPin, Navigation, RefreshCw } from 'lucide-react-native';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { COLORS } from '../../theme/theme.styles';
import kaabaIcon from '../../../assets/kaaba-icon.png';
import { styles } from './qibla.styles';

const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

const CITIES = [
    { value: 'lahore', label: 'Lahore, PK', lat: 31.5204, lng: 74.3587 },
    { value: 'karachi', label: 'Karachi, PK', lat: 24.8607, lng: 67.0011 },
    { value: 'islamabad', label: 'Islamabad, PK', lat: 33.6844, lng: 73.0479 },
    { value: 'rawalpindi', label: 'Rawalpindi, PK', lat: 33.5651, lng: 73.0169 },
    { value: 'faisalabad', label: 'Faisalabad, PK', lat: 31.4504, lng: 73.135 },
    { value: 'multan', label: 'Multan, PK', lat: 30.1575, lng: 71.5249 },
    { value: 'peshawar', label: 'Peshawar, PK', lat: 34.0151, lng: 71.5249 },
    { value: 'quetta', label: 'Quetta, PK', lat: 30.1798, lng: 66.975 }
];

const INTERCARDINAL_DOTS = [45, 135, 225, 315].map((angle) => {
    const rad = (angle * Math.PI) / 180;
    const r = 88;
    return {
        angle,
        cx: 136 + r * Math.sin(rad),
        cy: 136 - r * Math.cos(rad)
    };
});

function toRad(deg) {
    return (deg * Math.PI) / 180;
}

function toDeg(rad) {
    return (rad * 180) / Math.PI;
}

function computeQibla(lat, lng) {
    const phiK = toRad(KAABA_LAT);
    const lambdaK = toRad(KAABA_LNG);
    const phi = toRad(lat);
    const lambda = toRad(lng);
    const dLambda = lambdaK - lambda;

    const y = Math.sin(dLambda);
    const x = Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(dLambda);
    const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;

    const R = 6371;
    const dLat = phiK - phi;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(phi) * Math.cos(phiK) * Math.sin(dLambda / 2) ** 2;
    const distanceKm = Math.round(2 * R * Math.asin(Math.sqrt(a)));

    return {
        bearing: Math.round(bearing * 10) / 10,
        distanceKm
    };
}

function getCardinalDirection(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
}

function shortestAngleTarget(current, nextTarget) {
    const delta = ((nextTarget - current + 540) % 360) - 180;
    return current + delta;
}

export function QiblaScreen({ showBackButton = false } = {}) {
    const router = useRouter();
    const [cityKey, setCityKey] = useState('lahore');
    const [gpsCoords, setGpsCoords] = useState(null);
    const [gpsLabel, setGpsLabel] = useState('');
    const [gpsStatus, setGpsStatus] = useState('checking');
    const [isLocating, setIsLocating] = useState(false);

    const [heading, setHeading] = useState(null);
    const [isAligned, setIsAligned] = useState(false);
    const alignedRef = useRef(false);

    const dialAngle = useSharedValue(0);
    const needleAngle = useSharedValue(0);
    const pulseScale = useSharedValue(1);
    const pulseOpacity = useSharedValue(0);

    const city = useMemo(() => CITIES.find((c) => c.value === cityKey) || CITIES[0], [cityKey]);
    const activeCoords = gpsCoords || { lat: city.lat, lng: city.lng };
    const qibla = useMemo(
        () => computeQibla(activeCoords.lat, activeCoords.lng),
        [activeCoords.lat, activeCoords.lng]
    );

    const fetchGpsLocation = useCallback(async () => {
        setIsLocating(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setGpsStatus('denied');
                setGpsCoords(null);
                return;
            }
            setGpsStatus('granted');

            const pos = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced
            });
            const { latitude, longitude } = pos.coords;
            setGpsCoords({ lat: latitude, lng: longitude });

            try {
                const places = await Location.reverseGeocodeAsync({ latitude, longitude });
                if (places?.[0]) {
                    const p = places[0];
                    const name = [p.city || p.subregion, p.country]
                        .filter(Boolean)
                        .join(', ');
                    setGpsLabel(name || `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`);
                }
            } catch (_) {
                setGpsLabel(`${latitude.toFixed(3)}, ${longitude.toFixed(3)}`);
            }
        } catch (_) {
            setGpsStatus('error');
        } finally {
            setIsLocating(false);
        }
    }, []);

    useEffect(() => {
        fetchGpsLocation();
    }, [fetchGpsLocation]);

    useEffect(() => {
        let subscription = null;
        let active = true;

        const startCompass = async () => {
            try {
                const { status } = await Location.getForegroundPermissionsAsync();
                if (status !== 'granted') return;
                subscription = await Location.watchHeadingAsync((data) => {
                    if (!active) return;
                    const h =
                        typeof data.trueHeading === 'number' && data.trueHeading >= 0
                            ? data.trueHeading
                            : data.magHeading;
                    if (typeof h === 'number' && !Number.isNaN(h)) {
                        setHeading(Math.round(h));
                    }
                });
            } catch (_) {
                // Compass sensor unavailable
            }
        };

        startCompass();
        return () => {
            active = false;
            if (subscription) {
                subscription.remove();
            }
        };
    }, [gpsStatus]);

    useEffect(() => {
        const currentHeading = heading ?? 0;
        const targetDial = shortestAngleTarget(dialAngle.value, -currentHeading);
        const targetNeedle = shortestAngleTarget(
            needleAngle.value,
            qibla.bearing - currentHeading
        );

        dialAngle.value = withTiming(targetDial, {
            duration: 140,
            easing: Easing.out(Easing.quad)
        });
        needleAngle.value = withTiming(targetNeedle, {
            duration: 140,
            easing: Easing.out(Easing.quad)
        });

        if (heading !== null) {
            const diff = Math.abs(((qibla.bearing - currentHeading + 540) % 360) - 180);
            const nowAligned = diff <= 5;
            if (nowAligned !== alignedRef.current) {
                alignedRef.current = nowAligned;
                setIsAligned(nowAligned);
                if (nowAligned) {
                }
            }
        }
    }, [heading, qibla.bearing, dialAngle, needleAngle]);

    useEffect(() => {
        if (isAligned) {
            pulseScale.value = withRepeat(
                withSequence(
                    withTiming(1.06, { duration: 750, easing: Easing.inOut(Easing.ease) }),
                    withTiming(1, { duration: 750, easing: Easing.inOut(Easing.ease) })
                ),
                -1,
                false
            );
            pulseOpacity.value = withRepeat(
                withSequence(
                    withTiming(0.75, { duration: 750 }),
                    withTiming(0.2, { duration: 750 })
                ),
                -1,
                false
            );
        } else {
            pulseScale.value = withTiming(1, { duration: 200 });
            pulseOpacity.value = withTiming(0, { duration: 200 });
        }
    }, [isAligned, pulseScale, pulseOpacity]);

    const dialAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${dialAngle.value}deg` }]
    }));

    const needleAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${needleAngle.value}deg` }]
    }));

    const counterDialAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${-dialAngle.value}deg` }]
    }));

    const haloAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale.value }],
        opacity: pulseOpacity.value
    }));

    const rotateInstruction = useMemo(() => {
        if (heading === null) return 'Hold phone flat to calibrate compass';
        const signed = ((qibla.bearing - heading + 540) % 360) - 180;
        const absDiff = Math.round(Math.abs(signed));
        if (absDiff <= 5) return 'You are facing the Qibla';
        return signed > 0
            ? `Rotate the phone ${absDiff}° to the right`
            : `Rotate the phone ${absDiff}° to the left`;
    }, [heading, qibla.bearing]);

    const kaabaBadgePos = useMemo(() => {
        const rad = (qibla.bearing * Math.PI) / 180;
        const r = 114;
        return {
            cx: 136 + r * Math.sin(rad),
            cy: 136 - r * Math.cos(rad)
        };
    }, [qibla.bearing]);

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.topSection}>
                    <View style={styles.headerRow}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            {showBackButton && (
                                <Pressable
                                    onPress={() => router.back()}
                                    style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 12,
                                        backgroundColor: COLORS.surface,
                                        borderWidth: 1,
                                        borderColor: COLORS.border,
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                    accessibilityLabel="Go back"
                                >
                                    <ArrowLeft size={18} color={COLORS.textPrimary} />
                                </Pressable>
                            )}
                            <Text style={styles.title}>Qibla Finder</Text>
                        </View>
                        <Pressable
                            onPress={() => {
                                fetchGpsLocation();
                            }}
                            disabled={isLocating}
                            style={styles.gpsPillBtn}
                        >
                            {isLocating ? (
                                <ActivityIndicator size="small" color="#9A5B1A" />
                            ) : gpsCoords ? (
                                <RefreshCw size={13} color="#9A5B1A" />
                            ) : (
                                <Navigation size={13} color="#9A5B1A" />
                            )}
                            <Text style={styles.gpsPillText}>
                                {gpsCoords ? 'Refresh' : 'Use GPS'}
                            </Text>
                        </Pressable>
                    </View>

                    {!gpsCoords && (
                        <View style={styles.fallbackWrap}>
                            <FloatingSelect
                                label="Fallback City"
                                icon={MapPin}
                                value={cityKey}
                                options={CITIES.map((c) => ({ value: c.value, label: c.label }))}
                                onChange={setCityKey}
                                noMargin
                            />
                        </View>
                    )}
                </View>

                <View style={styles.centerStage}>
                    <View style={styles.compassWrap}>
                        <View style={styles.topNotchWrap} pointerEvents="none">
                            <Svg width={18} height={14} viewBox="0 0 18 14">
                                <Polygon points="9,12 2,2 16,2" fill="#E68A3E" />
                            </Svg>
                        </View>

                        <Animated.View
                            style={[styles.pulseHalo, haloAnimatedStyle]}
                            pointerEvents="none"
                        />

                        <Animated.View style={[styles.compassLayer, dialAnimatedStyle]}>
                            <Svg width={272} height={272} viewBox="0 0 272 272">
                                <Defs>
                                    <RadialGradient id="compassGlow" cx="50%" cy="45%" r="55%">
                                        <Stop offset="0%" stopColor="#FFE8C2" stopOpacity="0.85" />
                                        <Stop offset="65%" stopColor="#FFF5E4" stopOpacity="0.45" />
                                        <Stop offset="100%" stopColor="#FAF7F1" stopOpacity="0.1" />
                                    </RadialGradient>
                                </Defs>

                                <Circle
                                    cx={136}
                                    cy={136}
                                    r={114}
                                    fill="url(#compassGlow)"
                                    stroke={isAligned ? '#E68A3E' : '#DFC39D'}
                                    strokeWidth={isAligned ? 2.5 : 2}
                                />

                                {INTERCARDINAL_DOTS.map((d) => (
                                    <Circle
                                        key={d.angle}
                                        cx={d.cx}
                                        cy={d.cy}
                                        r={2.5}
                                        fill="#B89B74"
                                    />
                                ))}

                                <SvgText
                                    x={136}
                                    y={45}
                                    textAnchor="middle"
                                    fontSize={16}
                                    fontWeight="700"
                                    fill="#1F2937"
                                >
                                    N
                                </SvgText>
                                <SvgText
                                    x={231}
                                    y={142}
                                    textAnchor="middle"
                                    fontSize={16}
                                    fontWeight="700"
                                    fill="#1F2937"
                                >
                                    E
                                </SvgText>
                                <SvgText
                                    x={136}
                                    y={238}
                                    textAnchor="middle"
                                    fontSize={16}
                                    fontWeight="700"
                                    fill="#1F2937"
                                >
                                    S
                                </SvgText>
                                <SvgText
                                    x={41}
                                    y={142}
                                    textAnchor="middle"
                                    fontSize={16}
                                    fontWeight="700"
                                    fill="#1F2937"
                                >
                                    W
                                </SvgText>
                            </Svg>

                            <Animated.View
                                style={[
                                    styles.kaabaBadge,
                                    {
                                        left: kaabaBadgePos.cx - 18,
                                        top: kaabaBadgePos.cy - 18
                                    },
                                    counterDialAnimatedStyle
                                ]}
                            >
                                <Image
                                    source={kaabaIcon}
                                    style={styles.kaabaBadgeImg}
                                    resizeMode="contain"
                                />
                            </Animated.View>
                        </Animated.View>

                        <Animated.View
                            style={[styles.compassLayer, needleAnimatedStyle]}
                            pointerEvents="none"
                        >
                            <Svg width={272} height={272} viewBox="0 0 272 272">
                                <Polygon points="136,84 128,132 144,132" fill="#E68A3E" />
                                <Circle
                                    cx={136}
                                    cy={136}
                                    r={12}
                                    fill="#EA6A3B"
                                    stroke="#FFFFFF"
                                    strokeWidth={2}
                                />
                            </Svg>
                        </Animated.View>
                    </View>

                    <Text style={styles.angleReadout}>{Math.round(qibla.bearing)}°</Text>
                    <Text style={styles.angleSubtitle}>Device&apos;s angle to qibla</Text>

                    <View
                        style={[
                            styles.instructionPill,
                            isAligned && styles.instructionPillAligned
                        ]}
                    >
                        <Text
                            style={[
                                styles.instructionText,
                                isAligned && styles.instructionTextAligned
                            ]}
                        >
                            {rotateInstruction}
                        </Text>
                    </View>

                    <Text style={styles.fadedLocationText} numberOfLines={1}>
                        {gpsCoords ? gpsLabel || 'GPS Active' : city.label} •{' '}
                        {activeCoords.lat.toFixed(3)}°, {activeCoords.lng.toFixed(3)}°
                    </Text>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Compass Heading</Text>
                        <Text style={styles.statValue}>
                            {heading !== null
                                ? `${heading}° ${getCardinalDirection(heading)}`
                                : '—'}
                        </Text>
                        <Text style={styles.statHint}>Live magnetometer</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Distance to Kaaba</Text>
                        <Text style={styles.statValue}>{qibla.distanceKm.toLocaleString()} km</Text>
                        <Text style={styles.statHint}>{gpsCoords ? gpsLabel || 'GPS' : city.label}</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView >
    );
}

export default QiblaScreen;
