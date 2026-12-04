import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polygon, Text as SvgText, G } from 'react-native-svg';
import { Compass, MapPin } from 'lucide-react-native';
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

    // Haversine distance in km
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

export function QiblaScreen() {
    const [cityKey, setCityKey] = useState('lahore');

    const city = useMemo(() => CITIES.find((c) => c.value === cityKey) || CITIES[0], [cityKey]);
    const qibla = useMemo(() => computeQibla(city.lat, city.lng), [city]);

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
                    <FloatingSelect
                        label="Location City"
                        icon={MapPin}
                        value={cityKey}
                        options={CITIES.map((c) => ({ value: c.value, label: c.label }))}
                        onChange={setCityKey}
                        noMargin
                    />
                </View>

                <View style={styles.compassCard}>
                    <View style={styles.compassWrap}>
                        <Svg width={240} height={240} viewBox="0 0 240 240">
                            <Circle
                                cx={120}
                                cy={120}
                                r={108}
                                fill={COLORS.canvas}
                                stroke={COLORS.border}
                                strokeWidth={2}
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

                            <G rotation={qibla.bearing} origin="120, 120">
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
                            </G>

                            <Circle cx={120} cy={120} r={8} fill={COLORS.primary} />
                            <Circle cx={120} cy={120} r={3.5} fill="#FFFFFF" />
                        </Svg>
                    </View>

                    <View style={styles.bearingBadge}>
                        <Compass size={16} color={COLORS.primary} />
                        <Text style={styles.bearingBadgeText}>
                            {qibla.bearing}° {getCardinalDirection(qibla.bearing)} from True North
                        </Text>
                    </View>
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
                        <Text style={styles.statHint}>{city.label}</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

export default QiblaScreen;
