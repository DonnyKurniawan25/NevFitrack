import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadUser = async () => {
        if (!localStorage.getItem("access")) {
            setLoading(false);
            return;
        }
        try {
            const { data } = await api.get("/auth/me/");
            setUser(data);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUser();
    }, []);

    const login = async (username, password) => {
        const { data } = await api.post("/auth/login/", { username, password });
        localStorage.setItem("access", data.access);
        localStorage.setItem("refresh", data.refresh);
        await loadUser();
    };

    const register = async (username, email, password) => {
        const { data } = await api.post("/auth/register/", {
            username,
            email,
            password,
        });
        localStorage.setItem("access", data.access);
        localStorage.setItem("refresh", data.refresh);
        setUser(data.user);
    };

    const logout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        setUser(null);
    };

    const refreshUser = loadUser;

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout, refreshUser }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
