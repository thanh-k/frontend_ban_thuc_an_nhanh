// src/components/admin/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiClient } from "../../../api/client";

const AuthContext = createContext(null);

const TOKEN_KEY = "ff_token";
const USER_KEY = "ff_user";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  });

  const isLoggedIn = !!token && !!user;

  // ✅ Sync Authorization + localStorage token
  useEffect(() => {
    if (token) {
      apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      delete apiClient.defaults.headers.common.Authorization;
      localStorage.removeItem(TOKEN_KEY);
    }
  }, [token]);

  // ✅ Sync user storage
  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }, [user]);

  // ✅ BOOTSTRAP: Có token là gọi /auth/me (LUÔN) để lấy user chuẩn nhất (branch_id/branch)
  useEffect(() => {
    const boot = async () => {
      if (!token) return;

      try {
        const res = await apiClient.get("/auth/me");
        const me = res.data?.data || res.data;
        if (me) setUser(me);
      } catch (e) {
        // token chết/hết hạn -> logout local
        setToken("");
        setUser(null);
      }
    };

    boot();
  }, [token]);

  // ✅ login: set thẳng token + user trước, sau đó boot sẽ refresh me lại
  const login = (newToken, newUser) => {
    setToken(newToken || "");
    setUser(newUser || null);
  };

  const logout = async () => {
    try {
      await apiClient.post("/auth/logout");
    } catch {}
    setToken("");
    setUser(null);
  };

  const value = useMemo(
    () => ({ isLoggedIn, token, user, login, logout }),
    [isLoggedIn, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
