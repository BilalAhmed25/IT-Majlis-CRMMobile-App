import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polygon, Text as SvgText } from 'react-native-svg';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming
} from 'react-native-reanimated';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { Compass, MapPin, Navigation, RefreshCw } from 'lucide-react-native';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { COLORS } from '../../theme/theme.styles';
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

export function QiblaScreen() {
    const [cityKey, setCityKey] = useState('lahore');
    const [gpsCoords, setGpsCoords] = useState(null);
    const [gpsLabel, setGpsLabel] = useState('');
    const [gpsStatus, setGpsStatus] = useState('checking'); // 'checking' | 'granted' | 'denied' | 'error'
    const [isLocating, setIsLocating] = useState(false);

    const [heading, setHeading] = useState(null);
    const [isAligned, setIsAligned] = useState(false);
    const alignedRef = useRef(false);

    const dialAngle = useSharedValue(0);
    const needleAngle = useSharedValue(0);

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

        dialAngle.value = withTiming(targetDial, { duration: 150 });
        needleAngle.value = withTiming(targetNeedle, { duration: 150 });

        if (heading !== null) {
            const diff = Math.abs(((qibla.bearing - currentHeading + 540) % 360) - 180);
            const nowAligned = diff <= 5;
            if (nowAligned !== alignedRef.current) {
                alignedRef.current = nowAligned;
                setIsAligned(nowAligned);
                if (nowAligned) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                }
            }
        }
    }, [heading, qibla.bearing, dialAngle, needleAngle]);

    const dialAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${dialAngle.value}deg` }]
    }));

    const needleAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${needleAngle.value}deg` }]
    }));

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>
                    <Text style={styles.title}>Qibla Finder</Text>
                    <Text style={styles.subtitle}>Direction toward Al-Masjid al-Haram, Makkah</Text>
                </View>

                <View style={styles.cityCard}>
                    <View style={styles.gpsBar}>
                        <View style={styles.gpsInfoCol}>
                            <Text style={styles.gpsLabel}>
                                {gpsCoords
                                    ? gpsLabel || 'GPS Location Active'
                                    : gpsStatus === 'denied'
                                    ? 'GPS Permission Denied'
                                    : 'Using City Fallback'}
                            </Text>
                            <Text style={styles.gpsSubLabel}>
                                {gpsCoords
                                    ? `${gpsCoords.lat.toFixed(4)}°, ${gpsCoords.lng.toFixed(4)}°`
                                    : 'Enable GPS for exact local bearing'}
                            </Text>
                        </View>
                        <Pressable
                            onPress={() => {
                                Haptics.selectionAsync().catch(() => {});
                                fetchGpsLocation();
                            }}
                            disabled={isLocating}
                            style={styles.gpsBtn}
                        >
                            {isLocating ? (
                                <ActivityIndicator size="small" color={COLORS.primary} />
                            ) : gpsCoords ? (
                                <RefreshCw size={14} color={COLORS.primary} />
                            ) : (
                                <Navigation size={14} color={COLORS.primary} />
                            )}
                            <Text style={styles.gpsBtnText}>
                                {gpsCoords ? 'Refresh' : 'Use GPS'}
                            </Text>
                        </Pressable>
                    </View>

                    {!gpsCoords && (
                        <FloatingSelect
                            label="Fallback City"
                            icon={MapPin}
                            value={cityKey}
                            options={CITIES.map((c) => ({ value: c.value, label: c.label }))}
                            onChange={setCityKey}
                            noMargin
                        />
                    )}
                </View>

                <View style={styles.compassCard}>
                    <View style={styles.compassWrap}>
                        <Animated.View style={[styles.compassLayer, dialAnimatedStyle]}>
                            <Svg width={240} height={240} viewBox="0 0 240 240">
                                <Circle
                                    cx={120}
                                    cy={120}
                                    r={108}
                                    fill={COLORS.canvas}
                                    stroke={isAligned ? COLORS.primary : COLORS.border}
                                    strokeWidth={isAligned ? 3 : 2}
                                />
                                <Circle
                                    cx={120}
                                    cy={120}
                                    r={86}
                                    fill={COLORS.surface}
                                    stroke={COLORS.borderSubtle}
                                    strokeWidth={1.5}
                                />

                                <SvgText
                                    x={120}
                                    y={28}
                                    textAnchor="middle"
                                    fontSize={13}
                                    fontWeight="700"
                                    fill={COLORS.primary}
                                >
                                    N
                                </SvgText>
                                <SvgText
                                    x={214}
                                    y={125}
                                    textAnchor="middle"
                                    fontSize={12}
                                    fontWeight="600"
                                    fill={COLORS.textMuted}
                                >
                                    E
                                </SvgText>
                                <SvgText
                                    x={120}
                                    y={220}
                                    textAnchor="middle"
                                    fontSize={12}
                                    fontWeight="600"
                                    fill={COLORS.textMuted}
                                >
                                    S
                                </SvgText>
                                <SvgText
                                    x={26}
                                    y={125}
                                    textAnchor="middle"
                                    fontSize={12}
                                    fontWeight="600"
                                    fill={COLORS.textMuted}
                                >
                                    W
                                </SvgText>
                            </Svg>
                        </Animated.View>

                        <Animated.View
                            style={[styles.compassLayer, needleAnimatedStyle]}
                            pointerEvents="none"
                        >
                            <Svg width={240} height={240} viewBox="0 0 240 240">
                                <Line
                                    x1={120}
                                    y1={120}
                                    x2={120}
                                    y2={44}
                                    stroke={COLORS.primary}
                                    strokeWidth={4}
                                    strokeLinecap="round"
                                />
                                <Polygon points="120,32 111,52 129,52" fill={COLORS.primary} />
                                <Line
                                    x1={120}
                                    y1={120}
                                    x2={120}
                                    y2={176}
                                    stroke={COLORS.border}
                                    strokeWidth={3}
                                    strokeLinecap="round"
                                />
                                <Circle cx={120} cy={120} r={8} fill={COLORS.primary} />
                                <Circle cx={120} cy={120} r={3.5} fill="#FFFFFF" />
                            </Svg>
                        </Animated.View>
                    </View>

                    <View style={[styles.bearingBadge, isAligned && styles.alignedBadge]}>
                        <Compass
                            size={16}
                            color={isAligned ? COLORS.successText : COLORS.primary}
                        />
                        <Text
                            style={[
                                styles.bearingBadgeText,
                                isAligned && styles.alignedBadgeText
                            ]}
                        >
                            {isAligned
                                ? `Facing Qibla (${qibla.bearing}°)`
                                : `${qibla.bearing}° ${getCardinalDirection(qibla.bearing)} from True North`}
                        </Text>
                    </View>

                    <Text style={styles.sensorNote}>
                        {heading !== null
                            ? `Live Compass: ${heading}° ${getCardinalDirection(heading)} • Hold phone flat`
                            : 'Uses GPS + Magnetometer (Compass) sensor; move phone in a figure-8 to calibrate'}
                    </Text>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Qibla Angle</Text>
                        <Text style={styles.statValue}>{qibla.bearing}°</Text>
                        <Text style={styles.statHint}>{getCardinalDirection(qibla.bearing)} direction</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Distance to Kaaba</Text>
                        <Text style={styles.statValue}>{qibla.distanceKm.toLocaleString()} km</Text>
                        <Text style={styles.statHint}>{gpsCoords ? gpsLabel || 'GPS' : city.label}</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

export default QiblaScreen;
