/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getCurrentAccount } from "../features/accounts/accounts.api";

const AuthContext = createContext(null);

const STORAGE_KEYS = {
  user: "marketplace_user",
  token: "marketplace_token",
};

const demoUsers = {
  freelancer: {
    userId: "demo-freelancer",
    email: "freelancer.test@example.com",
    role: "freelancer",
    displayName: "Kasun Perera",
  },
  client: {
    userId: "demo-client",
    email: "client.test@example.com",
    role: "client",
    displayName: "Alex Client",
  },
  admin: {
    userId: "demo-admin",
    email: "admin.test@example.com",
    role: "admin",
    displayName: "Platform Admin",
  },
  manager: {
    userId: "demo-manager",
    email: "manager.test@example.com",
    role: "manager",
    displayName: "Platform Manager",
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

function normalizeUserId(value) {
  if (value === null || value === undefined || value === "") return "";
  const text = String(value).trim();
  return /^\d+$/.test(text) ? Number(text) : text;
}

function readStoredUser() {
  try {
    const raw = readStoredValue(STORAGE_KEYS.user);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed ? { ...parsed, userId: normalizeUserId(parsed.userId ?? parsed.id) } : null;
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

  useEffect(() => {
    if (!token || token.startsWith("demo-")) return undefined;

    let active = true;
    getCurrentAccount()
      .then((data) => {
        if (!active || !data?.user) return;
        const account = data.user;
        setUser((current) => ({
          ...(current || {}),
          userId: normalizeUserId(account.userId ?? current?.userId),
          email: account.email ?? current?.email ?? "",
          role: String(account.role ?? current?.role ?? "freelancer").toLowerCase(),
          displayName:
            account.displayName ??
            account.contactName ??
            current?.displayName ??
            account.email ??
            "Marketplace member",
        }));
      })
      .catch((error) => {
        if (active && error?.status === 401) {
          setUser(null);
          setToken(null);
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback((nextUser, nextToken) => {
    if (!nextUser) {
      throw new Error("A user is required to sign in.");
    }

    const normalizedUser = {
      userId: normalizeUserId(nextUser.userId ?? nextUser.id ?? nextUser.UserId),
      email: nextUser.email ?? nextUser.Email ?? "",
      role: String(nextUser.role ?? nextUser.Role ?? "freelancer").toLowerCase(),
      displayName:
        nextUser.displayName ??
        nextUser.contactName ??
        nextUser.name ??
        nextUser.fullName ??
        nextUser.DisplayName ??
        nextUser.email ??
        "Marketplace member",
    };

    persistValue(STORAGE_KEYS.user, JSON.stringify(normalizedUser));
    persistValue(STORAGE_KEYS.token, nextToken ?? null);
    setUser(normalizedUser);
    setToken(nextToken ?? null);
    return normalizedUser;
  }, []);

  const updateUser = useCallback((partial) => {
    setUser((current) => {
      const updated = current ? { ...current, ...partial } : current;
      persistValue(STORAGE_KEYS.user, updated ? JSON.stringify(updated) : null);
      return updated;
    });
  }, []);

  const logout = useCallback(() => {
    persistValue(STORAGE_KEYS.user, null);
    persistValue(STORAGE_KEYS.token, null);
    setUser(null);
    setToken(null);
  }, []);

  const switchDemoRole = useCallback((role) => {
    const nextUser = demoUsers[role];
    if (!nextUser) return null;

    const demoToken = `demo-${role}-token`;
    persistValue(STORAGE_KEYS.user, JSON.stringify(nextUser));
    persistValue(STORAGE_KEYS.token, demoToken);
    setUser(nextUser);
    setToken(demoToken);
    return nextUser;
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user),
      login,
      updateUser,
      logout,
      switchDemoRole,
    }),
    [user, token, login, updateUser, logout, switchDemoRole]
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