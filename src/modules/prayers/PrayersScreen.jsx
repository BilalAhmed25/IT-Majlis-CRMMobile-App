import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
    Platform,
    Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    Bell,
    BellOff,
    MapPin,
    Sun,
    Moon,
    Sunrise,
    Sunset,
    Clock,
    Navigation,
    RefreshCw
} from 'lucide-react-native';
import { FloatingSelect } from '../../components/FloatingSelect/FloatingSelect';
import prayerFajrBg from '../../../assets/prayer-fajr.jpg';
import prayerDhuhrBg from '../../../assets/prayer-dhuhr.jpg';
import prayerAsrBg from '../../../assets/prayer-asr.jpg';
import prayerMaghribBg from '../../../assets/prayer-maghrib.jpg';
import prayerIshaBg from '../../../assets/prayer-isha.jpg';
import { COLORS } from '../../theme/theme.styles';
import { styles } from './prayers.styles';

const ALERTS_STORAGE_KEY = 'crm_prayer_alerts_enabled';
const TIMINGS_CACHE_KEY = 'crm_prayer_timings_cache_v1';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false
    })
});

const CITIES = [
    { value: 'lahore', label: 'Lahore, PK', lat: 31.5204, lng: 74.3587, tz: 5 },
    { value: 'karachi', label: 'Karachi, PK', lat: 24.8607, lng: 67.0011, tz: 5 },
    { value: 'islamabad', label: 'Islamabad, PK', lat: 33.6844, lng: 73.0479, tz: 5 },
    { value: 'rawalpindi', label: 'Rawalpindi, PK', lat: 33.5651, lng: 73.0169, tz: 5 },
    { value: 'faisalabad', label: 'Faisalabad, PK', lat: 31.4504, lng: 73.135, tz: 5 },
    { value: 'multan', label: 'Multan, PK', lat: 30.1575, lng: 71.5249, tz: 5 }
];

const PRAYER_THEMES = {
    fajr: {
        bg: '#0B1838',
        accent: '#93C5FD',
        bgImage: prayerFajrBg,
        iconColor: '#2563EB',
        iconBg: '#EFF6FF',
        activeBg: '#EFF6FF',
        activeBorder: '#BFDBFE'
    },
    sunrise: {
        bg: '#6B4208',
        accent: '#FEF08A',
        bgImage: prayerDhuhrBg,
        iconColor: '#D97706',
        iconBg: '#FFFBEB',
        activeBg: '#FFFBEB',
        activeBorder: '#FDE68A'
    },
    dhuhr: {
        bg: '#6B4208',
        accent: '#FEF08A',
        bgImage: prayerDhuhrBg,
        iconColor: '#CA8A04',
        iconBg: '#FEFCE8',
        activeBg: '#FEFCE8',
        activeBorder: '#FDE047'
    },
    asr: {
        bg: '#5E270B',
        accent: '#FED7AA',
        bgImage: prayerAsrBg,
        iconColor: '#EA580C',
        iconBg: '#FFF7ED',
        activeBg: '#FFF7ED',
        activeBorder: '#FDBA74'
    },
    maghrib: {
        bg: '#36112C',
        accent: '#FDBA74',
        bgImage: prayerMaghribBg,
        iconColor: '#9333EA',
        iconBg: '#FAF5FF',
        activeBg: '#FAF5FF',
        activeBorder: '#D8B4FE'
    },
    isha: {
        bg: '#090D1F',
        accent: '#C4B5FD',
        bgImage: prayerIshaBg,
        iconColor: '#4338CA',
        iconBg: '#EEF2FF',
        activeBg: '#EEF2FF',
        activeBorder: '#A5B4FC'
    }
};

function formatCountdown(mins) {
    const clamped = Math.max(1, Math.round(mins));
    const h = Math.floor(clamped / 60);
    const m = clamped % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function dtr(d) {
    return (d * Math.PI) / 180;
}

function rtd(r) {
    return (r * 180) / Math.PI;
}

function computeSolarFallback(date, lat, lng, tz) {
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

    return {
        Fajr: dhuhr - hourAngle(18),
        Sunrise: dhuhr - hourAngle(0.833),
        Dhuhr: dhuhr + 0.03,
        Asr: dhuhr + hourAngle(asrAngle),
        Maghrib: dhuhr + hourAngle(0.833),
        Isha: dhuhr + hourAngle(18)
    };
}

function parseAladhanTimeToHours(timeStr) {
    if (!timeStr) return null;
    const match = String(timeStr).match(/(\d{1,2}):(\d{2})/);
    if (!match) return null;
    return Number(match[1]) + Number(match[2]) / 60;
}

function formatHour(h) {
    const totalMins = Math.round(((h + 24) % 24) * 60);
    const hrs24 = Math.floor(totalMins / 60) % 24;
    const mins = totalMins % 60;
    const suffix = hrs24 >= 12 ? 'PM' : 'AM';
    const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
    return `${String(hrs12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function PrayersScreen({ showBackButton = false } = {}) {
    const router = useRouter();
    const [cityKey, setCityKey] = useState('lahore');
    const [nowTick, setNowTick] = useState(() => Date.now());
    const [gpsCoords, setGpsCoords] = useState(null);
    const [gpsLabel, setGpsLabel] = useState('');
    const [isLocating, setIsLocating] = useState(false);

    const [timingsMap, setTimingsMap] = useState(null);
    const [hijriLabel, setHijriLabel] = useState('');
    const [sourceLabel, setSourceLabel] = useState('AlAdhan (Karachi • Hanafi)');
    const [notifGranted, setNotifGranted] = useState(false);

    const [alerts, setAlerts] = useState({
        fajr: true,
        dhuhr: true,
        asr: true,
        maghrib: true,
        isha: true
    });

    const city = useMemo(() => CITIES.find((c) => c.value === cityKey) || CITIES[0], [cityKey]);
    const activeCoords = gpsCoords || { lat: city.lat, lng: city.lng };

    useEffect(() => {
        const timer = setInterval(() => setNowTick(Date.now()), 15000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        AsyncStorage.getItem(ALERTS_STORAGE_KEY)
            .then((raw) => {
                if (raw) setAlerts(JSON.parse(raw));
            })
            .catch(() => { });
    }, []);

    const ensureNotificationPermission = useCallback(async () => {
        try {
            if (Platform.OS === 'android') {
                await Notifications.setNotificationChannelAsync('prayer-alerts', {
                    name: 'Prayer Alerts',
                    importance: Notifications.AndroidImportance.HIGH,
                    sound: 'default'
                });
            }
            const existing = await Notifications.getPermissionsAsync();
            if (existing.status === 'granted') {
                setNotifGranted(true);
                return true;
            }
            const asked = await Notifications.requestPermissionsAsync();
            const ok = asked.status === 'granted';
            setNotifGranted(ok);
            return ok;
        } catch (_) {
            setNotifGranted(false);
            return false;
        }
    }, []);

    useEffect(() => {
        ensureNotificationPermission();
    }, [ensureNotificationPermission]);

    const fetchGps = useCallback(async () => {
        setIsLocating(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setGpsCoords(null);
                return;
            }
            const pos = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced
            });
            const { latitude, longitude } = pos.coords;
            setGpsCoords({ lat: latitude, lng: longitude });
            try {
                const places = await Location.reverseGeocodeAsync({ latitude, longitude });
                if (places?.[0]) {
                    const p = places[0];
                    setGpsLabel([p.city || p.subregion, p.country].filter(Boolean).join(', '));
                }
            } catch (_) { }
        } catch (_) {
            // Keep fallback
        } finally {
            setIsLocating(false);
        }
    }, []);

    useEffect(() => {
        fetchGps();
    }, [fetchGps]);

    useEffect(() => {
        let mounted = true;
        const now = new Date();
        const dd = String(now.getDate()).padStart(2, '0');
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const yyyy = now.getFullYear();
        const dateKey = `${yyyy}-${mm}-${dd}`;
        const cacheKey = `${dateKey}_${activeCoords.lat.toFixed(2)}_${activeCoords.lng.toFixed(2)}`;

        const loadTimings = async () => {
            try {
                const cachedRaw = await AsyncStorage.getItem(TIMINGS_CACHE_KEY);
                if (cachedRaw) {
                    const cached = JSON.parse(cachedRaw);
                    if (cached.cacheKey === cacheKey && cached.timings && mounted) {
                        setTimingsMap(cached.timings);
                        if (cached.hijri) setHijriLabel(cached.hijri);
                        setSourceLabel('AlAdhan (Karachi • Hanafi)');
                        return;
                    }
                }
            } catch (_) { }

            try {
                const url = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${activeCoords.lat}&longitude=${activeCoords.lng}&method=1&school=1`;
                const resp = await fetch(url);
                const json = await resp.json();
                if (json?.code === 200 && json?.data?.timings && mounted) {
                    const t = json.data.timings;
                    const parsed = {
                        Fajr: parseAladhanTimeToHours(t.Fajr),
                        Sunrise: parseAladhanTimeToHours(t.Sunrise),
                        Dhuhr: parseAladhanTimeToHours(t.Dhuhr),
                        Asr: parseAladhanTimeToHours(t.Asr),
                        Maghrib: parseAladhanTimeToHours(t.Maghrib),
                        Isha: parseAladhanTimeToHours(t.Isha)
                    };
                    const h = json.data.date?.hijri;
                    const hijriStr = h
                        ? `${h.day} ${h.month?.en || ''} ${h.year}`
                        : '';
                    setTimingsMap(parsed);
                    setHijriLabel(hijriStr);
                    setSourceLabel('AlAdhan (Karachi • Hanafi)');
                    await AsyncStorage.setItem(
                        TIMINGS_CACHE_KEY,
                        JSON.stringify({ cacheKey, timings: parsed, hijri: hijriStr })
                    );
                    return;
                }
            } catch (_) { }

            if (mounted) {
                const tz = -now.getTimezoneOffset() / 60;
                setTimingsMap(computeSolarFallback(now, activeCoords.lat, activeCoords.lng, tz));
                setSourceLabel('Offline Solar Fallback');
            }
        };

        loadTimings();
        return () => {
            mounted = false;
        };
    }, [activeCoords.lat, activeCoords.lng]);

    const now = useMemo(() => new Date(nowTick), [nowTick]);
    const nowHours = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;

    const prayers = useMemo(() => {
        const tz = -now.getTimezoneOffset() / 60;
        const t = timingsMap || computeSolarFallback(now, activeCoords.lat, activeCoords.lng, tz);
        return [
            {
                id: 'fajr',
                name: 'Fajr',
                sub: `Qaza after Sunrise (${formatHour(t.Sunrise)})`,
                hours: t.Fajr,
                icon: Moon
            },
            {
                id: 'sunrise',
                name: 'Sunrise',
                sub: 'Makruh window (~20m)',
                hours: t.Sunrise,
                icon: Sunrise
            },
            {
                id: 'dhuhr',
                name: 'Dhuhr',
                sub: `Qaza after Asr (${formatHour(t.Asr)})`,
                hours: t.Dhuhr,
                icon: Sun
            },
            {
                id: 'asr',
                name: 'Asr',
                sub: `Qaza at Maghrib (${formatHour(t.Maghrib)})`,
                hours: t.Asr,
                icon: Clock
            },
            {
                id: 'maghrib',
                name: 'Maghrib',
                sub: `Qaza after Isha (${formatHour(t.Isha)})`,
                hours: t.Maghrib,
                icon: Sunset
            },
            {
                id: 'isha',
                name: 'Isha',
                sub: `Qaza at Fajr (${formatHour(t.Fajr)})`,
                hours: t.Isha,
                icon: Moon
            }
        ];
    }, [timingsMap, activeCoords.lat, activeCoords.lng]);

    useEffect(() => {
        if (!notifGranted || prayers.length === 0) return;

        const syncNotifications = async () => {
            try {
                await Notifications.cancelAllScheduledNotificationsAsync();
                for (const p of prayers) {
                    if (p.id === 'sunrise' || !alerts[p.id]) continue;
                    const totalMins = Math.round(((p.hours + 24) % 24) * 60);
                    const hour = Math.floor(totalMins / 60) % 24;
                    const minute = totalMins % 60;
                    await Notifications.scheduleNotificationAsync({
                        content: {
                            title: `${p.name} Prayer Time`,
                            body: `It is time for ${p.name} (${formatHour(p.hours)}).`,
                            sound: 'default'
                        },
                        trigger: {
                            type: Notifications.SchedulableTriggerInputTypes.DAILY,
                            hour,
                            minute,
                            channelId: Platform.OS === 'android' ? 'prayer-alerts' : undefined
                        }
                    });
                }
            } catch (_) {
                // Scheduling unavailable on web/emulator without notification service
            }
        };

        syncNotifications();
    }, [notifGranted, prayers, alerts]);

    const toggleAlert = (id) => {
        setAlerts((prev) => {
            const next = { ...prev, [id]: !prev[id] };
            AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(next)).catch(() => { });
            return next;
        });
    };

    const heroState = useMemo(() => {
        const fard = prayers.filter((p) => p.id !== 'sunrise');
        const sunrise = prayers.find((p) => p.id === 'sunrise');
        const fajr = fard[0];
        const dhuhr = fard[1];
        const asr = fard[2];
        const maghrib = fard[3];
        const isha = fard[4];

        // Determine current active window and next obligatory prayer
        if (sunrise && nowHours >= sunrise.hours && nowHours < dhuhr.hours) {
            // Between Sunrise and Dhuhr: Fajr has ended, show Upcoming Dhuhr
            const minsToDhuhr = (dhuhr.hours - nowHours) * 60;
            return {
                prayer: dhuhr,
                label: 'Upcoming Prayer',
                countdownText: `In ${formatCountdown(minsToDhuhr)}`
            };
        }

        if (nowHours >= fajr.hours && sunrise && nowHours < sunrise.hours) {
            const minsToSunrise = (sunrise.hours - nowHours) * 60;
            return {
                prayer: fajr,
                label: 'Current Prayer',
                countdownText: `Ends in ${formatCountdown(minsToSunrise)}`
            };
        }

        // Find current & next among Dhuhr -> Asr -> Maghrib -> Isha -> Fajr
        let current = isha;
        let next = fajr;
        if (nowHours >= dhuhr.hours && nowHours < asr.hours) {
            current = dhuhr;
            next = asr;
        } else if (nowHours >= asr.hours && nowHours < maghrib.hours) {
            current = asr;
            next = maghrib;
        } else if (nowHours >= maghrib.hours && nowHours < isha.hours) {
            current = maghrib;
            next = isha;
        } else {
            current = isha;
            next = fajr;
        }

        const minsToNext = ((next.hours - nowHours + 24) % 24) * 60;
        if (minsToNext <= 20) {
            return {
                prayer: next,
                label: 'Upcoming Prayer',
                countdownText: `In ${formatCountdown(minsToNext)}`
            };
        }

        return {
            prayer: current,
            label: 'Current Prayer',
            countdownText: `${next.name} in ${formatCountdown(minsToNext)}`
        };
    }, [prayers, nowHours]);

    const todayLabel = now.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    const activeTheme = PRAYER_THEMES[heroState.prayer.id] || PRAYER_THEMES.dhuhr;
    const enabledCount = Object.values(alerts).filter(Boolean).length;

    const sunriseObj = prayers.find((p) => p.id === 'sunrise');
    const dhuhrObj = prayers.find((p) => p.id === 'dhuhr');
    const maghribObj = prayers.find((p) => p.id === 'maghrib');

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.headerRow}>
                    <View style={[styles.headerTextCol, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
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
                        <Text style={styles.title}>Prayers &amp; Alerts</Text>
                    </View>
                    <Pressable
                        onPress={() => {
                            fetchGps();
                        }}
                        disabled={isLocating}
                        style={styles.gpsPillBtn}
                    >
                        {isLocating ? (
                            <ActivityIndicator size="small" color={COLORS.primary} />
                        ) : gpsCoords ? (
                            <RefreshCw size={13} color={COLORS.primary} />
                        ) : (
                            <Navigation size={13} color={COLORS.primary} />
                        )}
                        <Text style={styles.gpsPillText}>
                            {gpsCoords ? gpsLabel || 'GPS Active' : 'Use GPS'}
                        </Text>
                    </Pressable>
                </View>

                {!gpsCoords && (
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
                )}

                <View style={[styles.nextCard, { backgroundColor: activeTheme.bg }]}>
                    <Image
                        source={activeTheme.bgImage}
                        style={styles.nextBgImage}
                        resizeMode="cover"
                    />
                    <View style={styles.nextCardContent}>
                        <View style={styles.nextTopRow}>
                            <Text style={styles.nextDateText} numberOfLines={1}>
                                {hijriLabel ? `${todayLabel} • ${hijriLabel}` : todayLabel}
                            </Text>
                        </View>

                        <View style={styles.nextInfoCol}>
                            <Text style={styles.nextName}>{heroState.prayer.name}</Text>
                            <Text style={styles.nextTimeText}>
                                {formatHour(heroState.prayer.hours)}
                            </Text>
                            <View style={styles.nextCountdownRow}>
                                <Clock size={13} color={activeTheme.accent} />
                                <Text style={[styles.nextCountdown, { color: activeTheme.accent }]}>
                                    {heroState.countdownText}
                                </Text>
                            </View>
                        </View>

                        <Text style={styles.nextLabel}>{heroState.label}</Text>
                    </View>
                </View>

                <Pressable
                    onPress={ensureNotificationPermission}
                    style={styles.alertStatusBar}
                >
                    <View style={styles.alertStatusLeft}>
                        <Bell size={15} color={notifGranted ? COLORS.primary : COLORS.warningText} />
                        <Text style={styles.alertStatusText}>
                            {notifGranted
                                ? `Auto alerts active for ${enabledCount} prayers`
                                : 'Tap to enable automatic prayer alerts'}
                        </Text>
                    </View>
                    <Text style={styles.sourceBadgeText}>Hanafi</Text>
                </Pressable>

                <View style={styles.listCard}>
                    {prayers.map((p, idx) => {
                        const IconComponent = p.icon;
                        const theme = PRAYER_THEMES[p.id] || PRAYER_THEMES.dhuhr;
                        const isNext = p.id === heroState.prayer.id;
                        const isAlertOn = Boolean(alerts[p.id]);
                        return (
                            <View
                                key={p.id}
                                style={[
                                    styles.prayerRow,
                                    idx === prayers.length - 1 && styles.prayerRowLast,
                                    isNext && [
                                        styles.prayerRowActive,
                                        { backgroundColor: theme.activeBg }
                                    ]
                                ]}
                            >
                                <View style={styles.prayerLeft}>
                                    <View
                                        style={[
                                            styles.prayerIconCircle,
                                            { backgroundColor: theme.iconBg }
                                        ]}
                                    >
                                        <IconComponent
                                            size={18}
                                            color={theme.iconColor}
                                        />
                                    </View>
                                    <View style={styles.prayerTextCol}>
                                        <Text
                                            style={[
                                                styles.prayerName,
                                                isNext && { color: theme.iconColor }
                                            ]}
                                        >
                                            {p.name}
                                        </Text>
                                        <Text style={styles.prayerSub} numberOfLines={1}>
                                            {p.sub}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.prayerRight}>
                                    <Text
                                        style={[
                                            styles.prayerTime,
                                            isNext && { color: theme.iconColor }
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

                <View style={styles.qazaCard}>
                    <Text style={styles.qazaTitle}>Forbidden / Makruh Times</Text>
                    <View style={styles.qazaGrid}>
                        <View style={styles.qazaBox}>
                            <Text style={styles.qazaBoxLabel}>Tulu (Sunrise)</Text>
                            <Text style={styles.qazaBoxValue}>
                                {sunriseObj ? formatHour(sunriseObj.hours) : '—'}
                            </Text>
                        </View>
                        <View style={styles.qazaDivider} />
                        <View style={styles.qazaBox}>
                            <Text style={styles.qazaBoxLabel}>Zawal (Midday)</Text>
                            <Text style={styles.qazaBoxValue}>
                                {dhuhrObj ? formatHour(dhuhrObj.hours - 10 / 60) : '—'}
                            </Text>
                        </View>
                        <View style={styles.qazaDivider} />
                        <View style={styles.qazaBox}>
                            <Text style={styles.qazaBoxLabel}>Ghurub (Sunset)</Text>
                            <Text style={styles.qazaBoxValue}>
                                {maghribObj ? formatHour(maghribObj.hours - 15 / 60) : '—'}
                            </Text>
                        </View>
                    </View>
                </View>

                <Text style={styles.sourceFooter}>Source: {sourceLabel}</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

export default PrayersScreen;
