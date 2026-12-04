import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Bell, BellOff, MapPin, Sun, Moon, Sunrise, Sunset, Clock } from 'lucide-react-native';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './prayers.styles';

const ALERTS_STORAGE_KEY = 'crm_prayer_alerts_enabled';

const CITIES = [
    { value: 'lahore', label: 'Lahore, PK', lat: 31.5204, lng: 74.3587, tz: 5 },
    { value: 'karachi', label: 'Karachi, PK', lat: 24.8607, lng: 67.0011, tz: 5 },
    { value: 'islamabad', label: 'Islamabad, PK', lat: 33.6844, lng: 73.0479, tz: 5 },
    { value: 'rawalpindi', label: 'Rawalpindi, PK', lat: 33.5651, lng: 73.0169, tz: 5 },
    { value: 'faisalabad', label: 'Faisalabad, PK', lat: 31.4504, lng: 73.135, tz: 5 },
    { value: 'multan', label: 'Multan, PK', lat: 30.1575, lng: 71.5249, tz: 5 }
];

function dtr(d) {
    return (d * Math.PI) / 180;
}

function rtd(r) {
    return (r * 180) / Math.PI;
}

function computeSolarPrayers(date, lat, lng, tz) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    const y = month <= 2 ? year - 1 : year;
    const m = month <= 2 ? month + 12 : month;
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;

    const d = jd - 2451545.0;
    const g = (357.529 + 0.98560028 * d) % 360;
    const q = (280.459 + 0.98564736 * d) % 360;
    const L = (q + 1.915 * Math.sin(dtr(g)) + 0.02 * Math.sin(dtr(2 * g))) % 360;
    const e = 23.439 - 0.00000036 * d;

    const RA = rtd(Math.atan2(Math.cos(dtr(e)) * Math.sin(dtr(L)), Math.cos(dtr(L)))) / 15;
    const decl = rtd(Math.asin(Math.sin(dtr(e)) * Math.sin(dtr(L))));
    const eqt = q / 15 - ((RA + 24) % 24);

    const dhuhr = 12 + tz - lng / 15 - eqt;

    const hourAngle = (angle) => {
        const cosH =
            (-Math.sin(dtr(angle)) - Math.sin(dtr(lat)) * Math.sin(dtr(decl))) /
            (Math.cos(dtr(lat)) * Math.cos(dtr(decl)));
        if (cosH < -1 || cosH > 1) return 0;
        return rtd(Math.acos(cosH)) / 15;
    };

    const asrAngle = -rtd(Math.atan(1 / (2 + Math.tan(dtr(Math.abs(lat - decl))))));

    return [
        { id: 'fajr', name: 'Fajr', sub: 'Dawn prayer', hours: dhuhr - hourAngle(18), icon: Moon },
        { id: 'sunrise', name: 'Sunrise', sub: 'Tulu-e-Aftab', hours: dhuhr - hourAngle(0.833), icon: Sunrise },
        { id: 'dhuhr', name: 'Dhuhr', sub: 'Midday prayer', hours: dhuhr + 0.03, icon: Sun },
        { id: 'asr', name: 'Asr', sub: 'Hanafi afternoon', hours: dhuhr + hourAngle(asrAngle), icon: Clock },
        { id: 'maghrib', name: 'Maghrib', sub: 'Sunset prayer', hours: dhuhr + hourAngle(0.833), icon: Sunset },
        { id: 'isha', name: 'Isha', sub: 'Night prayer', hours: dhuhr + hourAngle(18), icon: Moon }
    ];
}

function formatHour(h) {
    const totalMins = Math.round(((h + 24) % 24) * 60);
    const hrs24 = Math.floor(totalMins / 60) % 24;
    const mins = totalMins % 60;
    const suffix = hrs24 >= 12 ? 'PM' : 'AM';
    const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
    return `${String(hrs12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function PrayersScreen() {
    const [cityKey, setCityKey] = useState('lahore');
    const [alerts, setAlerts] = useState({
        fajr: true,
        dhuhr: true,
        asr: true,
        maghrib: true,
        isha: true
    });

    useEffect(() => {
        AsyncStorage.getItem(ALERTS_STORAGE_KEY)
            .then((raw) => {
                if (raw) setAlerts(JSON.parse(raw));
            })
            .catch(() => {});
    }, []);

    const toggleAlert = (id) => {
        Haptics.selectionAsync().catch(() => {});
        setAlerts((prev) => {
            const next = { ...prev, [id]: !prev[id] };
            AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
            return next;
        });
    };

    const city = useMemo(() => CITIES.find((c) => c.value === cityKey) || CITIES[0], [cityKey]);
    const now = new Date();
    const nowHours = now.getHours() + now.getMinutes() / 60;

    const prayers = useMemo(
        () => computeSolarPrayers(now, city.lat, city.lng, city.tz),
        [city, now.getDate(), now.getMonth(), now.getFullYear()]
    );

    const nextPrayer = useMemo(() => {
        const upcoming = prayers.find((p) => p.hours > nowHours);
        return upcoming || prayers[0];
    }, [prayers, nowHours]);

    const diffMins = Math.max(
        1,
        Math.round(((nextPrayer.hours - nowHours + 24) % 24) * 60)
    );
    const diffH = Math.floor(diffMins / 60);
    const diffM = diffMins % 60;

    const todayLabel = now.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>
                    <Text style={styles.title}>Prayers &amp; Alerts</Text>
                    <Text style={styles.subtitle}>{todayLabel}</Text>
                </View>

                <View style={styles.cityWrap}>
                    <FloatingSelect
                        label="City Timings"
                        icon={MapPin}
                        value={cityKey}
                        options={CITIES.map((c) => ({ value: c.value, label: c.label }))}
                        onChange={setCityKey}
                        noMargin
                    />
                </View>

                <View style={styles.nextCard}>
                    <View>
                        <Text style={styles.nextLabel}>Upcoming Prayer</Text>
                        <Text style={styles.nextName}>{nextPrayer.name}</Text>
                        <Text style={styles.nextCountdown}>
                            In {diffH > 0 ? `${diffH}h ` : ''}
                            {diffM}m
                        </Text>
                    </View>
                    <View style={styles.nextTimeBox}>
                        <Text style={styles.nextTimeText}>{formatHour(nextPrayer.hours)}</Text>
                    </View>
                </View>

                <View style={styles.listCard}>
                    {prayers.map((p, idx) => {
                        const IconComponent = p.icon;
                        const isNext = p.id === nextPrayer.id;
                        const isAlertOn = Boolean(alerts[p.id]);
                        return (
                            <View
                                key={p.id}
                                style={[
                                    styles.prayerRow,
                                    idx === prayers.length - 1 && styles.prayerRowLast
                                ]}
                            >
                                <View style={styles.prayerLeft}>
                                    <View
                                        style={[
                                            styles.prayerIconCircle,
                                            isNext && styles.prayerIconCircleActive
                                        ]}
                                    >
                                        <IconComponent
                                            size={18}
                                            color={isNext ? COLORS.primary : COLORS.textSecondary}
                                        />
                                    </View>
                                    <View>
                                        <Text
                                            style={[
                                                styles.prayerName,
                                                isNext && styles.prayerNameActive
                                            ]}
                                        >
                                            {p.name}
                                        </Text>
                                        <Text style={styles.prayerSub}>{p.sub}</Text>
                                    </View>
                                </View>

                                <View style={styles.prayerRight}>
                                    <Text
                                        style={[
                                            styles.prayerTime,
                                            isNext && styles.prayerTimeActive
                                        ]}
                                    >
                                        {formatHour(p.hours)}
                                    </Text>
                                    {p.id !== 'sunrise' && (
                                        <Pressable
                                            onPress={() => toggleAlert(p.id)}
                                            style={[styles.alertBtn, isAlertOn && styles.alertBtnOn]}
                                            hitSlop={6}
                                        >
                                            {isAlertOn ? (
                                                <Bell size={16} color={COLORS.primary} />
                                            ) : (
                                                <BellOff size={16} color={COLORS.textMuted} />
                                            )}
                                        </Pressable>
                                    )}
                                </View>
                            </View>
                        );
                    })}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

export default PrayersScreen;
