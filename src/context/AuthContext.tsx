// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { authService } from "@/services/authService";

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

interface Device {
  _id: string;
  deviceName?: string;
  ip?: string;
}

interface AuthContextType {
  user: User | null;
  devices: Device[];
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
  getDevices: () => Promise<void>;
  removeDevice: (deviceId: string) => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isRefreshing = useRef(false);

  const isAuthenticated = !!user;

  // Silent loadUser (loading spinner দেখাবে না)
  const loadUser = async (silent: boolean = false) => {
    if (!silent) setLoading(true);

    try {
      const userData = await authService.getMe();
      setUser(userData);
      setError(null);
    } catch (err: any) {
      console.error("Load user failed:", err);
      if (err.response?.status === 401 || err.message?.includes("token")) {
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
      const data = await authService.refreshToken();
      if (data?.accessToken) {
        localStorage.setItem("accessToken", data.accessToken);
      }
      // Silent load করুন যাতে loading spinner না ঘোরে
      await loadUser(true);
    } catch (err) {
      console.error("Refresh token failed:", err);
      await logout(); // Refresh fail হলে logout
    } finally {
      isRefreshing.current = false;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const data = await authService.login(email, password);
      if (data?.accessToken) {
        localStorage.setItem("accessToken", data.accessToken);
      }
      await loadUser();
      return data;
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed");
      throw err;
    }
  };

  const register = async (payload: any) => {
    try {
      const data = await authService.register(payload);
      return data;
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed");
      throw err;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      console.error(e);
    } finally {
      localStorage.removeItem("accessToken");
      setUser(null);
      setDevices([]);
      setError(null);
    }
  };

  // Forgot Password - Send reset link to email
  const forgotPassword = async (email: string) => {
    try {
      setError(null);
      await authService.forgotPassword(email);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to send reset email";
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  };

  // Reset Password - Set new password using token
  const resetPassword = async (token: string, newPassword: string) => {
    try {
      setError(null);
      await authService.resetPassword(token, newPassword);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to reset password";
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  };

  // Updated updateProfile
  const updateProfile = async (formData: FormData) => {
    try {
      const updatedUser = await authService.updateProfile(formData);
      setUser(updatedUser);           // Immediate UI update
      await refreshToken();           // Token + latest user data refresh
    } catch (err: any) {
      setError(err.message || "Failed to update profile");
      throw err;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    try {
      await authService.changePassword(currentPassword, newPassword);
      await refreshToken(); // Optional: password change এর পরও refresh করা ভালো
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to change password");
      throw err;
    }
  };

  const getDevices = async () => {
    const data = await authService.getDevices();
    setDevices(Array.isArray(data) ? data : []);
  };

  const removeDevice = async (deviceId: string) => {
    await authService.removeDevice(deviceId);
    setDevices((prev) => prev.filter((d) => d._id !== deviceId));
  };

  
// Initial Load সংশোধন
useEffect(() => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    loadUser();
  } else {
    setLoading(false); // টোকেন না থাকলে সরাসরি লোডিং বন্ধ করে দিন
  }
}, []);
  const value: AuthContextType = {
    user,
    devices,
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
    getDevices,
    removeDevice,
    refreshToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

// // src/context/AuthContext.tsx
// import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
// import { authService } from "@/services/authService";

// interface User {
//   _id: string;
//   name: string;
//   email: string;
//   role?: string;
//   avatar?: string;
//   thumbnail?: string;
//   bio?: string;
//   phone?: string;
// }

// interface Device {
//   _id: string;
//   deviceName?: string;
//   ip?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   devices: Device[];
//   loading: boolean;
//   isAuthenticated: boolean;
//   error: string | null;
//   login: (email: string, password: string) => Promise<any>;
//   register: (payload: any) => Promise<any>;
//   logout: () => Promise<void>;
//   updateProfile: (formData: FormData) => Promise<void>;
//   changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
//   getDevices: () => Promise<void>;
//   removeDevice: (deviceId: string) => Promise<void>;
//   refreshToken: () => Promise<void>;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const AuthProvider = ({ children }: { children: ReactNode }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [devices, setDevices] = useState<Device[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const isRefreshing = useRef(false);

//   const isAuthenticated = !!user;

//   // Silent loadUser (loading spinner দেখাবে না)
//   const loadUser = async (silent: boolean = false) => {
//     if (!silent) setLoading(true);

//     try {
//       const userData = await authService.getMe();
//       setUser(userData);
//       setError(null);
//     } catch (err: any) {
//       console.error("Load user failed:", err);
//       if (err.response?.status === 401 || err.message?.includes("token")) {
//         localStorage.removeItem("accessToken");
//         setUser(null);
//       }
//     } finally {
//       if (!silent) setLoading(false);
//     }
//   };

//   const refreshToken = async () => {
//     if (isRefreshing.current) return;

//     isRefreshing.current = true;

//     try {
//       const data = await authService.refreshToken();
//       if (data?.accessToken) {
//         localStorage.setItem("accessToken", data.accessToken);
//       }
//       // Silent load করুন যাতে loading spinner না ঘোরে
//       await loadUser(true);
//     } catch (err) {
//       console.error("Refresh token failed:", err);
//       await logout(); // Refresh fail হলে logout
//     } finally {
//       isRefreshing.current = false;
//     }
//   };

//   const login = async (email: string, password: string) => {
//     const data = await authService.login(email, password);
//     if (data?.accessToken) {
//       localStorage.setItem("accessToken", data.accessToken);
//     }
//     await loadUser();
//     return data;
//   };

//   const register = async (payload: any) => await authService.register(payload);

//   const logout = async () => {
//     try {
//       await authService.logout();
//     } catch (e) {
//       console.error(e);
//     } finally {
//       localStorage.removeItem("accessToken");
//       setUser(null);
//       setDevices([]);
//       setError(null);
//     }
//   };

//   // 🔥 Updated updateProfile - সবচেয়ে গুরুত্বপূর্ণ পরিবর্তন
//   const updateProfile = async (formData: FormData) => {
//     try {
//       const updatedUser = await authService.updateProfile(formData);
//       setUser(updatedUser);           // Immediate UI update
//       await refreshToken();           // Token + latest user data refresh
//     } catch (err: any) {
//       setError(err.message || "Failed to update profile");
//       throw err;
//     }
//   };

//   const changePassword = async (currentPassword: string, newPassword: string) => {
//     await authService.changePassword(currentPassword, newPassword);
//     await refreshToken(); // Optional: password change এর পরও refresh করা ভালো
//   };

//   const getDevices = async () => {
//     const data = await authService.getDevices();
//     setDevices(Array.isArray(data) ? data : []);
//   };

//   const removeDevice = async (deviceId: string) => {
//     await authService.removeDevice(deviceId);
//     setDevices((prev) => prev.filter((d) => d._id !== deviceId));
//   };

//   // Initial Load
//   useEffect(() => {
//     loadUser();
//   }, []);

//   const value: AuthContextType = {
//     user,
//     devices,
//     loading,
//     isAuthenticated,
//     error,
//     login,
//     register,
//     logout,
//     updateProfile,
//     changePassword,
//     getDevices,
//     removeDevice,
//     refreshToken,
//   };

//   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) throw new Error("useAuth must be used within AuthProvider");
//   return context;
// };