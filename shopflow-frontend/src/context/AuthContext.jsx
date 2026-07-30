import { createContext, useContext, useEffect, useState, useCallback } from "react";
import client, { setUnauthorizedHandler, apiErrorMessage } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("shopflow_token"));
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("shopflow_token");
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setUser(null);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadProfile() {
      if (!token) {
        setInitializing(false);
        return;
      }
      try {
        const res = await client.get("/auth/me");
        if (!cancelled) setUser(res.data);
      } catch {
        // interceptor already clears token on 401
      } finally {
        if (!cancelled) setInitializing(false);
      }
    }
    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async (email, password) => {
    const res = await client.post("/auth/login", { email, password });
    const { access_token } = res.data;
    localStorage.setItem("shopflow_token", access_token);
    setToken(access_token);
    const me = await client.get("/auth/me");
    setUser(me.data);
    return me.data;
  }, []);

  const register = useCallback(async (name, email, password) => {
    await client.post("/auth/register", { name, email, password });
  }, []);

  const refreshUser = useCallback(async () => {
    const res = await client.get("/auth/me");
    setUser(res.data);
    return res.data;
  }, []);

  return (
    <AuthContext.Provider
      value={{ token, user, initializing, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export { apiErrorMessage };
