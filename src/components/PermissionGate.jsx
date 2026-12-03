import React from 'react';
import { useAuth } from '../context/AuthContext';

export function PermissionGate({ permission, fallback = null, children }) {
    const { hasPermission } = useAuth();

    if (!permission) {
        return <>{children}</>;
    }

    const allowed = Array.isArray(permission)
        ? permission.some((perm) => hasPermission(perm))
        : hasPermission(permission);

    if (!allowed) {
        return fallback;
    }

    return <>{children}</>;
}

export default PermissionGate;
