"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  ReactNode,
} from "react";

interface User {
  _id: string;
  name: string;
  email: string;
  role?: string;
  avatar?: string;
  thumbnail?: string;
  bio?: string;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<any>;
  register: (payload: any) => Promise<any>;
  logout: () => Promise<void>;
  updateProfile: (formData: FormData) => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

async function apiCall(endpoint: string, options: RequestInit = {}) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Request failed: ${res.status}`);
  }

  return res.json();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isRefreshing = useRef(false);

  const isAuthenticated = !!user;

  const loadUser = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await apiCall("/auth/me");
      setUser(data?.user || data);
      setError(null);
    } catch (err: any) {
      if (err.message?.includes("401") || err.message?.includes("token")) {
        localStorage.removeItem("accessToken");
        setUser(null);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const refreshToken = async () => {
  if (isRefreshing.current) return;
  isRefreshing.current = true;

  try {
    const data = await apiCall("/auth/refresh-token", {
      method: "POST",
    });

    const token = data?.data?.accessToken;
    console.log(token , "from refresh token")

    if (token) {
      localStorage.setItem("accessToken", token);
      await loadUser(true);
    }
  } catch {
    setUser(null);
    localStorage.removeItem("accessToken");
  } finally {
    isRefreshing.current = false;
  }
};

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
  const data = await apiCall("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  const token = data?.data?.accessToken;
  console.log(token, "from login fn")

  if (token) {
    localStorage.setItem("accessToken", token);
    await loadUser(true);
  }

  return data;
};
  const register = async (payload: any) => {
    const data = await apiCall("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (data?.accessToken) {
      localStorage.setItem("accessToken", data.accessToken);
      await loadUser(true);
    }
    return data;
  };

  const logout = async () => {
    try {
      await apiCall("/auth/logout", { method: "POST" });
    } catch {}
    localStorage.removeItem("accessToken");
    setUser(null);
  };

  const updateProfile = async (formData: FormData) => {
    const token = localStorage.getItem("accessToken");
    const res = await fetch(`${BASE_URL}/auth/update-profile`, {
      method: "PUT",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) throw new Error("Profile update failed");
    await loadUser(true);
  };

  const changePassword = async (oldPassword: string, newPassword: string) => {
    await apiCall("/auth/change-password", {
      method: "PUT",
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  };

  const forgotPassword = async (email: string) => {
    await apiCall("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  };

  const resetPassword = async (token: string, newPassword: string) => {
    await apiCall(`/auth/reset-password/${token}`, {
      method: "POST",
      body: JSON.stringify({ newPassword }),
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        error,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        forgotPassword,
        resetPassword,
        refreshToken,
      }}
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
