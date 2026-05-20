// src/pages/ResetPassword.tsx
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Eye,
  EyeOff,
  Lock,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  KeyRound,
} from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";

const API = import.meta.env.VITE_REACT_APP_ROOT;

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isTokenValid, setIsTokenValid] = useState(true);

  // Validate token on mount
  useEffect(() => {
    if (!token) {
      setMessage({
        type: "error",
        text: "Invalid reset link. Please request a new password reset.",
      });
      setIsTokenValid(false);
    }
  }, [token]);

  // Real-time password match check
  const doPasswordsMatch = form.newPassword === form.confirmPassword;
  const isPasswordValid = form.newPassword.length >= 6;
  const isFormValid = doPasswordsMatch && isPasswordValid && form.newPassword !== "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!doPasswordsMatch) {
      setMessage({
        type: "error",
        text: "Passwords do not match",
      });
      return;
    }

    if (!isPasswordValid) {
      setMessage({
        type: "error",
        text: "Password must be at least 6 characters long",
      });
      return;
    }

    try {
      setLoading(true);
      setMessage(null);

      // 🔥 FIX: Send 'password' field (not 'newPassword')
      const res = await fetch(`${API}/auth/reset-password/${token}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          password: form.newPassword,  // ← Changed to 'password'
        }),
      });

      const data = await res.json();

      if (data.success) {
        setMessage({
          type: "success",
          text: "Password reset successful! Redirecting to login...",
        });
        
        setTimeout(() => {
          navigate("/login");
        }, 3000);
      } else {
        setMessage({
          type: "error",
          text: data.message || "Failed to reset password",
        });
      }
    } catch (error) {
      console.error(error);
      setMessage({
        type: "error",
        text: "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="flex-1 flex items-center justify-center section-padding relative">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-orange-200/30 to-orange-300/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-orange-100/30 to-orange-200/30 rounded-full blur-3xl"></div>
        </div>

        <AnimatedSection className="w-full max-w-md relative z-10">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden backdrop-blur-sm bg-white/95 dark:bg-gray-800/95">
            <div className="relative bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 px-8 py-6 text-center">
              <div className="absolute top-0 left-0 w-24 h-24 bg-white/10 rounded-full -translate-x-12 -translate-y-12"></div>
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-16 translate-y-16"></div>

              <div className="relative z-10">
                <div className="flex justify-center mb-3">
                  <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/30">
                    <KeyRound size={32} className="text-white" />
                  </div>
                </div>
                <h1 className="text-3xl font-bold text-center text-white mb-1">
                  Reset Password
                </h1>
                <p className="text-center text-white/90 text-sm">
                  Create a new password for your account
                </p>
              </div>
            </div>

            <div className="p-8">
              {message && (
                <div
                  className={`mb-6 p-4 rounded-xl flex items-start gap-3 ${
                    message.type === "success"
                      ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
                      : "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                  }`}
                >
                  {message.type === "success" ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                  )}
                  <p
                    className={`text-sm ${
                      message.type === "success"
                        ? "text-green-800 dark:text-green-300"
                        : "text-red-800 dark:text-red-300"
                    }`}
                  >
                    {message.text}
                  </p>
                </div>
              )}

              {isTokenValid ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                      <Lock size={16} />
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={form.newPassword}
                        onChange={(e) =>
                          setForm({ ...form, newPassword: e.target.value })
                        }
                        className={`w-full px-4 py-3 rounded-xl border ${
                          form.newPassword && !isPasswordValid
                            ? "border-red-500 focus:ring-red-500"
                            : form.newPassword && isPasswordValid
                            ? "border-green-500 focus:ring-green-500"
                            : "border-gray-300 dark:border-gray-600 focus:ring-orange-500"
                        } bg-white dark:bg-gray-900 focus:border-transparent transition-all duration-200 pr-12`}
                        placeholder="Enter new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {form.newPassword && !isPasswordValid && (
                      <p className="text-xs text-red-500 mt-1">
                        Password must be at least 6 characters
                      </p>
                    )}
                    {form.newPassword && isPasswordValid && (
                      <p className="text-xs text-green-500 mt-1">
                        ✓ Password strength: Good
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                      <Lock size={16} />
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={form.confirmPassword}
                        onChange={(e) =>
                          setForm({ ...form, confirmPassword: e.target.value })
                        }
                        className={`w-full px-4 py-3 rounded-xl border ${
                          form.confirmPassword && !doPasswordsMatch
                            ? "border-red-500 focus:ring-red-500"
                            : form.confirmPassword && doPasswordsMatch
                            ? "border-green-500 focus:ring-green-500"
                            : "border-gray-300 dark:border-gray-600 focus:ring-orange-500"
                        } bg-white dark:bg-gray-900 focus:border-transparent transition-all duration-200 pr-12`}
                        placeholder="Confirm new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {form.confirmPassword && !doPasswordsMatch && (
                      <p className="text-xs text-red-500 mt-1">
                        ✗ Passwords do not match
                      </p>
                    )}
                    {form.confirmPassword && doPasswordsMatch && form.newPassword && (
                      <p className="text-xs text-green-500 mt-1">
                        ✓ Passwords match
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !isFormValid}
                    className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        Resetting Password...
                      </>
                    ) : (
                      <>
                        Reset Password
                        <ArrowRight size={20} />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="w-full text-center text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-sm mt-4"
                  >
                    Back to Login
                  </button>
                </form>
              ) : (
                <div className="text-center">
                  <button
                    onClick={() => navigate("/login")}
                    className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 rounded-xl transition-all duration-200"
                  >
                    Go to Login
                  </button>
                </div>
              )}
            </div>
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
};

export default ResetPassword;