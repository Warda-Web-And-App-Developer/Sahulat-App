import { createContext, useContext, useState } from "react";
import api from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved =
        localStorage.getItem("sahulat_user") || localStorage.getItem("sahulat-user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const saveSession = (token, userData) => {
    if (token) {
      localStorage.setItem("sahulat-token", token);
      localStorage.setItem("sahulat_token", token);
    }
    if (userData) {
      const serialized = JSON.stringify(userData);
      localStorage.setItem("sahulat_user", serialized);
      localStorage.setItem("sahulat-user", serialized);
    }
    setUser(userData || null);
  };

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    saveSession(data.token, data.user);
    return data.user;
  };

  const signUp = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    saveSession(data.token, data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("sahulat-token");
    localStorage.removeItem("sahulat_token");
    localStorage.removeItem("sahulat_user");
    localStorage.removeItem("sahulat-user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signUp, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);