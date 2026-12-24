"use client";
import { createContext, useContext, useEffect, useState } from "react";
import api, { dataOf } from "../services/api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    api
      .get("/auth/me")
      .then((r) => setUser(dataOf(r).user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);
  async function login(credentials) {
    const user = dataOf(await api.post("/auth/login", credentials)).user;
    setUser(user);
    return user;
  }
  async function register(form) {
    const user = dataOf(await api.post("/auth/register", form)).user;
    setUser(user);
    return user;
  }
  async function logout() {
    await api.post("/auth/logout");
    setUser(null);
  }
  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
