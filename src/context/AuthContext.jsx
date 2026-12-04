import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    apiClient,
    STORAGE_KEYS,
    setSessionMemory,
    clearStoredSession,
    setOnAuthExpired
} from '../api/apiClient';

const AuthContext = createContext(null);

export function isITManager(user) {
    if (!user) return false;
    const role = (user.role || '').toLowerCase().trim();
    const desig = (user.designation || '').toLowerCase().trim();
    return (
        role === 'master_admin' ||
        desig.includes('it manager') ||
        desig.includes('it_manager') ||
        desig.includes('آئی ٹی مینیجر')
    );
}

export function checkUserPermission(user, permission) {
    if (!user) return false;
    if (!permission) return true;
    if (isITManager(user)) return true;

    const perms = user.permissions;
    const [baseModule] = String(permission).split('.');

    if (Array.isArray(perms)) {
        if (perms.includes(permission) || perms.includes(baseModule)) {
            return true;
        }
        if (baseModule === 'leads' && perms.includes('admissions')) {
            return true;
        }
        if (
            baseModule === 'shifts' &&
            (perms.includes('users') || perms.includes('monthly'))
        ) {
            return true;
        }
        if (baseModule === 'my-attendance') {
            return true;
        }
        return false;
    }

    if (perms && typeof perms === 'object') {
        return Boolean(perms[permission] || perms[baseModule]);
    }

    if (baseModule === 'my-attendance') return true;
    return false;
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [selectedInstituteId, setSelectedInstituteId] = useState(null);
    const [isBootstrapping, setIsBootstrapping] = useState(true);

    const logout = useCallback(async () => {
        await clearStoredSession();
        setToken(null);
        setUser(null);
        setSelectedInstituteId(null);
    }, []);

    useEffect(() => {
        setOnAuthExpired(() => {
            setToken(null);
            setUser(null);
            setSelectedInstituteId(null);
        });
    }, []);

    useEffect(() => {
        let mounted = true;
        const bootstrap = async () => {
            try {
                const [storedToken, storedUserRaw, storedInst] = await Promise.all([
                    AsyncStorage.getItem(STORAGE_KEYS.TOKEN),
                    AsyncStorage.getItem(STORAGE_KEYS.USER),
                    AsyncStorage.getItem(STORAGE_KEYS.INSTITUTE)
                ]);

                if (!mounted) return;

                if (storedToken && storedUserRaw) {
                    const parsedUser = JSON.parse(storedUserRaw);
                    const defaultInst =
                        storedInst ||
                        parsedUser?.instituteId ||
                        parsedUser?.instituteIds?.[0] ||
                        'inst-default';

                    setSessionMemory({ token: storedToken, instituteId: defaultInst });
                    setToken(storedToken);
                    setUser(parsedUser);
                    setSelectedInstituteId(defaultInst);

                    try {
                        const meRes = await apiClient.get('/api/auth/me');
                        if (mounted && meRes?.success && meRes?.user) {
                            setUser(meRes.user);
                            await AsyncStorage.setItem(
                                STORAGE_KEYS.USER,
                                JSON.stringify(meRes.user)
                            );
                        }
                    } catch (_) {
                        // Keep cached session if offline; 401 handler clears if token expired
                    }
                }
            } catch (_) {
                await clearStoredSession();
            } finally {
                if (mounted) setIsBootstrapping(false);
            }
        };

        bootstrap();
        return () => {
            mounted = false;
        };
    }, []);

    const login = useCallback(async (username, password) => {
        const res = await apiClient.post('/api/auth/login', {
            username: String(username || '').trim(),
            password: String(password || '')
        });

        if (!res?.success || !res?.token || !res?.user) {
            throw new Error(res?.error || 'Authentication failed');
        }

        const nextInst =
            res.user.instituteId ||
            (Array.isArray(res.user.instituteIds) && res.user.instituteIds[0]) ||
            'inst-default';

        setSessionMemory({ token: res.token, instituteId: nextInst });
        await AsyncStorage.multiSet([
            [STORAGE_KEYS.TOKEN, res.token],
            [STORAGE_KEYS.USER, JSON.stringify(res.user)],
            [STORAGE_KEYS.INSTITUTE, nextInst]
        ]);

        setToken(res.token);
        setUser(res.user);
        setSelectedInstituteId(nextInst);
        return res.user;
    }, []);

    const selectInstitute = useCallback(async (instituteId) => {
        const nextId = instituteId || 'inst-default';
        setSessionMemory({ instituteId: nextId });
        setSelectedInstituteId(nextId);
        await AsyncStorage.setItem(STORAGE_KEYS.INSTITUTE, nextId);
    }, []);

    const updateSession = useCallback(async (nextUser, nextToken = null) => {
        if (nextToken) {
            setSessionMemory({ token: nextToken });
            setToken(nextToken);
            await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, nextToken);
        }
        if (nextUser) {
            setUser((prev) => {
                const merged = { ...(prev || {}), ...nextUser, permissions: nextUser.permissions || prev?.permissions || [] };
                AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(merged)).catch(() => {});
                return merged;
            });
        }
    }, []);

    const hasPermission = useCallback(
        (permission) => checkUserPermission(user, permission),
        [user]
    );

    const value = useMemo(
        () => ({
            user,
            token,
            role: user?.role || null,
            permissions: user?.permissions || [],
            selectedInstituteId,
            isBootstrapping,
            isAuthenticated: Boolean(token && user),
            isMasterAdmin: isITManager(user),
            login,
            logout,
            selectInstitute,
            updateSession,
            hasPermission
        }),
        [
            user,
            token,
            selectedInstituteId,
            isBootstrapping,
            login,
            logout,
            selectInstitute,
            updateSession,
            hasPermission
        ]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return ctx;
}
