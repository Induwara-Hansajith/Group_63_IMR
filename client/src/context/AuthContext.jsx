import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

const STORAGE_KEYS = {
    user: "marketplace_user",
    token: "marketplace_token",
};

const demoUsers = {
    freelancer: {
        userId: "demo-freelancer",
        email: "alex@example.com",
        role: "freelancer",
        displayName: "Alex Morgan",
    },
    client: {
        userId: "demo-client",
        email: "jordan@example.com",
        role: "client",
        displayName: "Jordan Lee",
    },
    admin: {
        userId: "demo-admin",
        email: "admin@example.com",
        role: "admin",
        displayName: "Taylor Admin",
    },
};

function readStoredValue(key) {
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

function persistValue(key, value) {
    try {
        if (value == null) {
            window.localStorage.removeItem(key);
        } else {
            window.localStorage.setItem(key, value);
        }
    } catch {
        // The app remains usable when storage is unavailable.
    }
}

function readStoredUser() {
    try {
        const raw = readStoredValue(STORAGE_KEYS.user);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(readStoredUser);
    const [token, setToken] = useState(() => readStoredValue(STORAGE_KEYS.token));

    useEffect(() => {
        persistValue(STORAGE_KEYS.user, user ? JSON.stringify(user) : null);
    }, [user]);

    useEffect(() => {
        persistValue(STORAGE_KEYS.token, token);
    }, [token]);

    const login = useCallback((nextUser, nextToken) => {
        if (!nextUser) {
            throw new Error("A user is required to sign in.");
        }

        const normalizedUser = {
            userId: nextUser.userId ?? nextUser.id ?? nextUser.UserId ?? "",
            email: nextUser.email ?? nextUser.Email ?? "",
            role: String(nextUser.role ?? nextUser.Role ?? "freelancer").toLowerCase(),
            displayName:
                nextUser.displayName ??
                nextUser.name ??
                nextUser.fullName ??
                nextUser.DisplayName ??
                "Marketplace member",
        };

        setUser(normalizedUser);
        setToken(nextToken ?? null);
        return normalizedUser;
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        setToken(null);
    }, []);

    const switchDemoRole = useCallback((role) => {
        const nextUser = demoUsers[role];
        if (!nextUser) return null;

        setUser(nextUser);
        setToken(`demo-${role}-token`);
        return nextUser;
    }, []);

    const value = useMemo(
        () => ({
            user,
            token,
            isAuthenticated: Boolean(user),
            login,
            logout,
            switchDemoRole,
        }),
        [user, token, login, logout, switchDemoRole],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider.");
    }
    return context;
}