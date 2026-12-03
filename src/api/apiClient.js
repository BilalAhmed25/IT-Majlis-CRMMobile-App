import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE_URL =
    process.env.EXPO_PUBLIC_API_URL || 'https://it-majlis-backend.creavics.com';

export const STORAGE_KEYS = {
    TOKEN: 'crm_auth_token',
    USER: 'crm_auth_user',
    INSTITUTE: 'crm_selected_institute_id'
};

let memoryToken = null;
let memoryInstituteId = null;
let onAuthExpiredCallback = null;

export function setOnAuthExpired(callback) {
    onAuthExpiredCallback = callback;
}

export function setSessionMemory({ token, instituteId }) {
    if (token !== undefined) memoryToken = token;
    if (instituteId !== undefined) memoryInstituteId = instituteId;
}

export async function clearStoredSession() {
    memoryToken = null;
    memoryInstituteId = null;
    await AsyncStorage.multiRemove([
        STORAGE_KEYS.TOKEN,
        STORAGE_KEYS.USER,
        STORAGE_KEYS.INSTITUTE
    ]);
}

async function resolveAuthHeaders() {
    const headers = {};
    const token = memoryToken || (await AsyncStorage.getItem(STORAGE_KEYS.TOKEN));
    if (token) {
        memoryToken = token;
        headers.Authorization = `Bearer ${token}`;
    }

    const instituteId =
        memoryInstituteId || (await AsyncStorage.getItem(STORAGE_KEYS.INSTITUTE));
    if (instituteId) {
        memoryInstituteId = instituteId;
        headers['x-institute-id'] = instituteId;
    }

    return headers;
}

function buildUrl(endpoint) {
    if (/^https?:\/\//i.test(endpoint)) return endpoint;
    const clean = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${API_BASE_URL}${clean}`;
}

async function request(method, endpoint, body = null, options = {}) {
    const url = buildUrl(endpoint);
    const authHeaders = await resolveAuthHeaders();
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

    const headers = {
        ...(isFormData || body === null ? {} : { 'Content-Type': 'application/json' }),
        ...authHeaders,
        ...(options.headers || {})
    };

    const config = {
        method,
        headers,
        ...(options.signal ? { signal: options.signal } : {})
    };

    if (body !== null && method !== 'GET' && method !== 'HEAD') {
        config.body = isFormData ? body : JSON.stringify(body);
    }

    const response = await fetch(url, config);

    if (response.status === 401 && !endpoint.includes('/auth/login')) {
        await clearStoredSession();
        if (typeof onAuthExpiredCallback === 'function') {
            try {
                onAuthExpiredCallback();
            } catch (_) { }
        }
    }

    let data = null;
    try {
        data = await response.json();
    } catch (_) {
        data = null;
    }

    if (!response.ok) {
        const message =
            data?.error ||
            data?.message ||
            `${method} ${endpoint} failed (${response.status})`;
        const err = new Error(message);
        err.status = response.status;
        err.data = data;
        throw err;
    }

    return data;
}

export const apiClient = {
    get: (endpoint, options) => request('GET', endpoint, null, options),
    post: (endpoint, body, options) => request('POST', endpoint, body, options),
    put: (endpoint, body, options) => request('PUT', endpoint, body, options),
    patch: (endpoint, body, options) => request('PATCH', endpoint, body, options),
    del: (endpoint, options) => request('DELETE', endpoint, null, options)
};

export default apiClient;
