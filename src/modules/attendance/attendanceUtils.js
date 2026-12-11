import { COLORS } from '../../theme/theme.styles';
import { API_BASE_URL } from '../../api/apiClient';

export function resolvePhotoUri(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    if (/^(https?:\/\/|data:image\/|file:\/\/)/i.test(trimmed)) return trimmed;
    const cleanBase = (API_BASE_URL || '').replace(/\/+$/, '');
    return `${cleanBase}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const SHORT_MONTHS = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatTime12Hour(timeStr) {
    if (!timeStr || timeStr === '—' || timeStr === '-') return '--:--';
    const clean = String(timeStr).trim();
    if (/am|pm/i.test(clean)) return clean;
    const parts = clean.split(':');
    if (parts.length < 2) return clean;
    let h = parseInt(parts[0], 10);
    const m = String(parts[1]).slice(0, 2).padStart(2, '0');
    if (Number.isNaN(h)) return clean;
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
}

export function formatTimeShort(timeStr) {
    if (!timeStr) return '';
    const clean = String(timeStr).trim();
    const parts = clean.split(':');
    if (parts.length < 2) return clean;
    let h = parseInt(parts[0], 10);
    const m = String(parts[1]).slice(0, 2).padStart(2, '0');
    if (Number.isNaN(h)) return clean;
    const suffix = h >= 12 ? 'p' : 'a';
    h = h % 12 || 12;
    return `${h}:${m}${suffix}`;
}

export function pad2(num) {
    return String(num).padStart(2, '0');
}

export function getLocalTodayStr() {
    const now = new Date();
    return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

export function getMonthRange(year, monthIndex) {
    const start = `${year}-${pad2(monthIndex + 1)}-01`;
    const lastDay = new Date(year, monthIndex + 1, 0).getDate();
    const end = `${year}-${pad2(monthIndex + 1)}-${pad2(lastDay)}`;
    return { startDate: start, endDate: end };
}

export function getMonthLabel(year, monthIndex) {
    return `${MONTH_NAMES[monthIndex] || ''} ${year}`;
}

export function formatYearMonthLabel(ymStr) {
    if (!ymStr || !/^\d{4}-\d{2}$/.test(ymStr)) return ymStr || '';
    const [y, m] = ymStr.split('-').map(Number);
    return `${MONTH_NAMES[m - 1] || ''} ${y}`;
}

export function getRecentMonthOptions(count = 18) {
    const now = new Date();
    const opts = [];
    for (let i = 0; i < count; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const ym = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
        opts.push({
            value: ym,
            label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`
        });
    }
    return opts;
}

export function formatDateShort(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(d.getTime())) return String(dateStr);
    return `${pad2(d.getDate())} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateFull(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(d.getTime())) return String(dateStr);
    return `${FULL_DAYS[d.getDay()]}, ${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function getDayMeta(dateStr) {
    const d = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(d.getTime())) {
        return { dayNum: '', shortDay: '', dayOfWeek: 0 };
    }
    return {
        dayNum: String(d.getDate()),
        shortDay: SHORT_DAYS[d.getDay()],
        dayOfWeek: d.getDay()
    };
}

export function shiftDateStr(dateStr, deltaDays) {
    const d = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(d.getTime())) return getLocalTodayStr();
    d.setDate(d.getDate() + deltaDays);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function getInitials(name, fallback = 'ID') {
    if (!name || typeof name !== 'string') return String(fallback).slice(-2).toUpperCase();
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return String(fallback).slice(-2).toUpperCase();
    return parts.slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

const STATUS_TONE_MAP = {
    'On-Time': {
        bg: COLORS.successBg,
        border: COLORS.successBorder,
        text: COLORS.successText,
        dot: '#12B76A',
        short: 'On'
    },
    Present: {
        bg: COLORS.successBg,
        border: COLORS.successBorder,
        text: COLORS.successText,
        dot: '#12B76A',
        short: 'Prs'
    },
    Late: {
        bg: COLORS.warningBg,
        border: COLORS.warningBorder,
        text: COLORS.warningText,
        dot: '#F79009',
        short: 'Late'
    },
    Absent: {
        bg: COLORS.dangerBg,
        border: COLORS.dangerBorder,
        text: COLORS.dangerText,
        dot: '#F04438',
        short: 'Abs'
    },
    'Sunday Off': {
        bg: COLORS.neutralBg,
        border: COLORS.neutralBorder,
        text: COLORS.neutralText,
        dot: '#98A2B3',
        short: 'Off'
    },
    'Friday Off': {
        bg: COLORS.neutralBg,
        border: COLORS.neutralBorder,
        text: COLORS.neutralText,
        dot: '#98A2B3',
        short: 'Off'
    },
    Overtime: {
        bg: COLORS.infoBg,
        border: COLORS.infoBorder,
        text: COLORS.infoText,
        dot: '#3B82F6',
        short: 'OT'
    },
    Scheduled: {
        bg: COLORS.canvas,
        border: COLORS.border,
        text: COLORS.textMuted,
        dot: '#CBD5E1',
        short: '—'
    }
};

export function getStatusTone(status) {
    return (
        STATUS_TONE_MAP[status] || {
            bg: COLORS.neutralBg,
            border: COLORS.neutralBorder,
            text: COLORS.textSecondary,
            dot: '#98A2B3',
            short: status || '—'
        }
    );
}

export function getAvailableCampuses(user, institutes = []) {
    if (!Array.isArray(institutes) || institutes.length === 0) return [];
    const role = String(user?.role || '').toLowerCase();
    const desig = String(user?.designation || '').toLowerCase();
    const isMaster = role === 'master_admin' || desig.includes('it manager');
    if (isMaster) return institutes;

    const assigned = Array.isArray(user?.instituteIds) && user.instituteIds.length > 0
        ? user.instituteIds
        : (user?.instituteId ? [user.instituteId] : []);
    if (assigned.length === 0) return institutes;
    const filtered = institutes.filter((inst) => assigned.includes(inst.id));
    return filtered.length > 0 ? filtered : institutes;
}
