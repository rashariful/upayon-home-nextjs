import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AnimatedSection from "@/components/AnimatedSection";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Smartphone,
  ShoppingCart,
  BarChart3,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import loginbg from "@/assets/loginbg.png";

const Login = () => {
  const location = useLocation();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotPassword, setForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Login handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setResetMessage(null);
      await login(form.email, form.password);
      const redirectTo = location.state?.from || "/";
      navigate(redirectTo, { replace: true });
    } catch (error: any) {
      setResetMessage({ type: "error", text: error.message || "Login failed" });
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password handler
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      setResetMessage({
        type: "error",
        text: "Please enter your email address",
      });
      return;
    }

    try {
      setResetLoading(true);
      setResetMessage(null);

      const res = await fetch(
        `${import.meta.env.VITE_REACT_APP_ROOT}/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: resetEmail }),
        },
      );

      const data = await res.json();

      if (data.success) {
        setResetMessage({
          type: "success",
          text: "Password reset link has been sent to your email!",
        });
        setTimeout(() => {
          setForgotPassword(false);
          setResetEmail("");
          setResetMessage(null);
        }, 3000);
      } else {
        setResetMessage({
          type: "error",
          text: data.message || "Failed to send reset link",
        });
      }
    } catch (error) {
      console.error(error);
      setResetMessage({
        type: "error",
        text: "Something went wrong. Please try again.",
      });
    } finally {
      setResetLoading(false);
    }
  };

  // Features list for left banner
  const features = [
    { icon: BarChart3, text: "Real-time Analytics" },
    { icon: ShoppingCart, text: "Order Management" },
    { icon: Smartphone, text: "Mobile Optimized" },
  ];

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#F3F4F6] via-white to-[#F3F4F6] p-4 sm:p-6 font-sans">
      <AnimatedSection className="w-full max-w-4xl bg-white rounded-[28px] shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 transition-all duration-300 hover:shadow-2xl">
        {/* LEFT SIDE: Promotional Image Banner - Hidden on Mobile */}
        <div className="hidden md:block m-2 rounded-[20px] relative overflow-hidden shadow-md">
          <img
            src={loginbg}
            alt="E Spurt Welcome"
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        </div>

        {/* RIGHT SIDE: Authentication Forms - Compact Design */}
        <div className="p-5 sm:p-6 flex flex-col justify-center bg-white">
          {/* Brand Logo & Name - Compact */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF7A30] to-[#FF5722] flex items-center justify-center text-white font-bold text-sm shadow-md">
                U
              </div>
              <div>
                <span className="font-bold text-base text-gray-800">
                  Upayon
                </span>
                <p className=" text-gray-400 leading-tight">User Dashboard</p>
              </div>
            </div>
            {/* Decorative element */}
            <div className="hidden sm:block w-8 h-8 rounded-full bg-gradient-to-br from-orange-50 to-orange-100/50"></div>
          </div>

          {/* Enhanced Error/Success Alert - Compact */}
          {resetMessage && (
            <div
              className={`mb-4 p-2.5 rounded-xl flex items-start gap-2.5 animate-in slide-in-from-top-2 duration-300 ${
                resetMessage.type === "success"
                  ? "bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 text-green-800"
                  : "bg-gradient-to-r from-red-50 to-rose-50 border-l-4 border-red-500 text-red-800"
              }`}
            >
              {resetMessage.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              )}
              <p className="text-md font-medium">{resetMessage.text}</p>
            </div>
          )}

          {!forgotPassword ? (
            /* --- COMPACT LOGIN FORM --- */
            <>
              <div className="mb-4">
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-0.5">
                  Welcome Back
                </h1>
                <p className="text-gray-500 text-sm">
                  Please login to your account to continue
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email Input */}
                <div className="group">
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#FF7A30] transition-colors">
                      <Mail size={14} />
                    </div>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      placeholder="Email address"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF7A30]/20 focus:border-[#FF7A30] transition-all text-sm text-gray-700 placeholder-gray-400 hover:border-gray-300"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="group">
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#FF7A30] transition-colors">
                      <Lock size={14} />
                    </div>
                    <input
                      type={showPw ? "text" : "password"}
                      required
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      placeholder="Password"
                      className="w-full pl-9 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF7A30]/20 focus:border-[#FF7A30] transition-all text-sm text-gray-700 placeholder-gray-400 hover:border-gray-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                {/* Forgot Password & Remember Me Row */}
                <div className="flex justify-between items-center pt-0">
                  <label className="flex items-center gap-1.5 cursor-pointer group">
                    <input
                      type="checkbox"
                      className="w-3.5 h-3.5 rounded border-gray-300 text-[#FF7A30] focus:ring-[#FF7A30]/20"
                    />
                    <span className=" text-gray-500 group-hover:text-gray-700 transition-colors">
                      Remember me
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotPassword(true)}
                    className=" text-[#FF7A30] hover:text-[#e6631b] transition-colors font-medium"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#FF7A30] to-[#FF5722] hover:from-[#e6631b] hover:to-[#e64a19] text-white font-semibold py-2.5 rounded-xl transition-all duration-300 disabled:opacity-60 flex items-center justify-center gap-2 shadow-md shadow-orange-200 hover:shadow-lg hover:shadow-orange-200/50 mt-1 group text-sm"
                >
                  {loading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    <>
                      Login
                      <ArrowRight
                        size={14}
                        className="group-hover:translate-x-0.5 transition-transform"
                      />
                    </>
                  )}
                </button>
              </form>

              {/* Modern Social Login Section - Compact */}
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-100"></div>
                </div>
                <div className="relative flex justify-center text-md">
                  <span className="px-2.5 bg-white text-gray-400 uppercase tracking-wider font-medium text-sm">
                    Or continue with
                  </span>
                </div>
              </div>

              {/* Social Buttons - Compact */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-2  font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 group"
                >
                  <svg
                    className="w-3.5 h-3.5 group-hover:scale-105 transition-transform"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="#EA4335"
                      d="M12 5.04c1.64 0 3.12.56 4.28 1.67l3.2-3.2C17.52 1.58 14.97 1 12 1 7.35 1 3.4 3.65 1.49 7.51l3.77 2.92C6.18 7.08 8.87 5.04 12 5.04z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.89c2.18-2.01 3.7-4.99 3.7-8.62z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.26 14.43c-.24-.72-.38-1.5-.38-2.31s.14-1.59.38-2.31L1.49 6.89C.54 8.79 0 10.94 0 13.11s.54 4.32 1.49 6.22l3.77-2.9z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.89c-1.04.7-2.38 1.11-4.23 1.11-3.13 0-5.82-2.04-6.77-5.39L1.49 15.84C3.4 19.69 7.35 22 12 23z"
                    />
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-2  font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 group"
                >
                  <svg
                    className="w-3.5 h-3.5 group-hover:scale-105 transition-transform"
                    fill="#1877F2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  Facebook
                </button>
              </div>

              {/* Signup Link - Compact */}
              <p className=" text-center mt-4 text-gray-500">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="text-[#FF7A30] hover:text-[#e6631b] font-semibold hover:underline transition-all ml-0.5 inline-flex items-center gap-0.5 group"
                >
                  Signup
                  <ArrowRight
                    size={11}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </Link>
              </p>
            </>
          ) : (
            /* --- COMPACT FORGOT PASSWORD FORM --- */
            <>
              <div className="mb-4">
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-0.5">
                  Reset Password
                </h1>
                <p className="text-gray-500 ">
                  Enter your email to receive a password reset link
                </p>
              </div>

              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div className="group">
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#FF7A30] transition-colors">
                      <Mail size={14} />
                    </div>
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="Email address"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF7A30]/20 focus:border-[#FF7A30] transition-all text-sm text-gray-700 placeholder-gray-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full bg-gradient-to-r from-[#FF7A30] to-[#FF5722] hover:from-[#e6631b] hover:to-[#e64a19] text-white font-semibold py-2.5 rounded-xl transition-all duration-300 disabled:opacity-60 flex items-center justify-center gap-2 shadow-md shadow-orange-200 text-sm"
                >
                  {resetLoading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Reset Link"
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setForgotPassword(false);
                    setResetMessage(null);
                    setResetEmail("");
                  }}
                  className="w-full text-center  text-gray-500 hover:text-gray-700 transition-colors py-1.5 group inline-flex items-center justify-center gap-1"
                >
                  <ArrowRight
                    size={11}
                    className="rotate-180 group-hover:-translate-x-0.5 transition-transform"
                  />
                  Back to Login
                </button>
              </form>
            </>
          )}
        </div>
      </AnimatedSection>
    </div>
  );
};

export default Login;
// import { useState } from "react";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import AnimatedSection from "@/components/AnimatedSection";
// import {
//   Eye,
//   EyeOff,
//   GraduationCap,
//   Mail,
//   Lock,
//   ArrowRight,
//   Loader2,
//   KeyRound,
//   AlertCircle,
//   CheckCircle2,
// } from "lucide-react";
// import { useAuth } from "@/context/AuthContext";
// const API = import.meta.env.VITE_REACT_APP_ROOT;

// const Login = () => {
//   const location = useLocation();
//   const { login } = useAuth();

//   const navigate = useNavigate();
//   // const params = new URLSearchParams(location.search);
//   // const redirectTo = params.get("redirect") || "/dashboard"; // fallback

//   const [form, setForm] = useState({ email: "", password: "" });
//   const [showPw, setShowPw] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [forgotPassword, setForgotPassword] = useState(false);
//   const [resetEmail, setResetEmail] = useState("");
//   const [resetLoading, setResetLoading] = useState(false);
//   const [resetMessage, setResetMessage] = useState<{
//     type: "success" | "error";
//     text: string;
//   } | null>(null);

//   // Login.tsx এর handleSubmit
// const handleSubmit = async (e: React.FormEvent) => {
//   e.preventDefault();

//   try {
//     setLoading(true);

//     await login(form.email, form.password);

//     const redirectTo = location.state?.from || "/";

//     navigate(redirectTo, { replace: true });

//   } catch (error: any) {
//     setResetMessage({ type: "error", text: error.message });
//   } finally {
//     setLoading(false);
//   }
// };

//   // const handleSubmit = async (e: React.FormEvent) => {
//   //   e.preventDefault();

//   //   try {
//   //     setLoading(true);
//   //     setResetMessage(null);

//   //     const res = await fetch(`${API}/auth/login`, {
//   //       method: "POST",
//   //       headers: {
//   //         "Content-Type": "application/json",
//   //       },
//   //       body: JSON.stringify(form),
//   //     });

//   //     const data = await res.json();

//   //     if (data.success) {
//   //       const token = data.data.accessToken;
//   //       localStorage.setItem("accessToken", token);

//   //       navigate(redirectTo, { replace: true });
//   //       // Show success message before redirect
//   //       setResetMessage({
//   //         type: "success",
//   //         text: "Login successful! Redirecting...",
//   //       });
//   //     } else {
//   //       setResetMessage({
//   //         type: "error",
//   //         text: data.message || "Login failed",
//   //       });
//   //     }
//   //   } catch (error) {
//   //     console.error(error);
//   //     setResetMessage({
//   //       type: "error",
//   //       text: "Something went wrong. Please try again.",
//   //     });
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };

//   const handleForgotPassword = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!resetEmail) {
//       setResetMessage({
//         type: "error",
//         text: "Please enter your email address",
//       });
//       return;
//     }

//     try {
//       setResetLoading(true);
//       setResetMessage(null);

//       const res = await fetch(`${API}/auth/forgot-password`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ email: resetEmail }),
//       });

//       const data = await res.json();

//       if (data.success) {
//         setResetMessage({
//           type: "success",
//           text: "Password reset link has been sent to your email!",
//         });
//         setTimeout(() => {
//           setForgotPassword(false);
//           setResetEmail("");
//           setResetMessage(null);
//         }, 3000);
//       } else {
//         setResetMessage({
//           type: "error",
//           text: data.message || "Failed to send reset link",
//         });
//       }
//     } catch (error) {
//       console.error(error);
//       setResetMessage({
//         type: "error",
//         text: "Something went wrong. Please try again.",
//       });
//     } finally {
//       setResetLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
//       <div className="flex-1 flex items-center justify-center section-padding relative">
//         {/* Background decoration */}
//         <div className="absolute inset-0 overflow-hidden">
//           <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-orange-200/30 to-orange-300/30 rounded-full blur-3xl"></div>
//           <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-orange-100/30 to-orange-200/30 rounded-full blur-3xl"></div>
//         </div>

//         <AnimatedSection className="w-full max-w-md relative z-10">
//           <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden backdrop-blur-sm bg-white/95 dark:bg-gray-800/95">
//             {/* Header with gradient */}
//             {/* Header with gradient - REDUCED HEIGHT */}
//             <div className="relative bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 px-8 py-6 text-center">
//               {/* Decorative circles */}
//               <div className="absolute top-0 left-0 w-24 h-24 bg-white/10 rounded-full -translate-x-12 -translate-y-12"></div>
//               <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-16 translate-y-16"></div>

//               <div className="relative z-10">
//                 <div className="flex justify-center mb-3">
//                   <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/30">
//                     <GraduationCap size={32} className="text-white" />
//                   </div>
//                 </div>
//                 <h1 className="text-3xl font-bold text-center text-white mb-1">
//                   {forgotPassword ? "Reset Password" : "Welcome Back"}
//                 </h1>
//                 <p className="text-center text-white/90 text-sm">
//                   {forgotPassword
//                     ? "Enter your email to receive a reset link"
//                     : "Sign in to continue your learning journey"}
//                 </p>
//               </div>
//             </div>

//             <div className="p-8">
//               {resetMessage && (
//                 <div
//                   className={`mb-6 p-4 rounded-xl flex items-start gap-3 ${
//                     resetMessage.type === "success"
//                       ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
//                       : "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
//                   }`}
//                 >
//                   {resetMessage.type === "success" ? (
//                     <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
//                   ) : (
//                     <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
//                   )}
//                   <p
//                     className={`text-sm ${
//                       resetMessage.type === "success"
//                         ? "text-green-800 dark:text-green-300"
//                         : "text-red-800 dark:text-red-300"
//                     }`}
//                   >
//                     {resetMessage.text}
//                   </p>
//                 </div>
//               )}

//               {!forgotPassword ? (
//                 // Login Form
//                 <form onSubmit={handleSubmit} className="space-y-5">
//                   {/* EMAIL */}
//                   <div className="space-y-2">
//                     <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
//                       <Mail size={16} />
//                       Email Address
//                     </label>
//                     <input
//                       type="email"
//                       required
//                       value={form.email}
//                       onChange={(e) =>
//                         setForm({ ...form, email: e.target.value })
//                       }
//                       className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
//                       placeholder="you@example.com"
//                     />
//                   </div>

//                   {/* PASSWORD */}
//                   <div className="space-y-2">
//                     <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
//                       <Lock size={16} />
//                       Password
//                     </label>
//                     <div className="relative">
//                       <input
//                         type={showPw ? "text" : "password"}
//                         required
//                         value={form.password}
//                         onChange={(e) =>
//                           setForm({ ...form, password: e.target.value })
//                         }
//                         className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 pr-12"
//                         placeholder="••••••••"
//                       />
//                       <button
//                         type="button"
//                         onClick={() => setShowPw(!showPw)}
//                         className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
//                       >
//                         {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
//                       </button>
//                     </div>
//                   </div>

//                   {/* Forgot Password Link */}
//                   <div className="flex justify-end">
//                     <button
//                       type="button"
//                       onClick={() => setForgotPassword(true)}
//                       className="text-sm text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 hover:underline transition-colors flex items-center gap-1"
//                     >
//                       <KeyRound size={14} />
//                       Forgot password?
//                     </button>
//                   </div>

//                   {/* Submit Button */}
//                   <button
//                     type="submit"
//                     disabled={loading}
//                     className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
//                   >
//                     {loading ? (
//                       <>
//                         <Loader2 size={20} className="animate-spin" />
//                         Signing in...
//                       </>
//                     ) : (
//                       <>
//                         Sign In
//                         <ArrowRight size={20} />
//                       </>
//                     )}
//                   </button>
//                 </form>
//               ) : (
//                 // Forgot Password Form
//                 <form onSubmit={handleForgotPassword} className="space-y-5">
//                   <div className="space-y-2">
//                     <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
//                       <Mail size={16} />
//                       Email Address
//                     </label>
//                     <input
//                       type="email"
//                       required
//                       value={resetEmail}
//                       onChange={(e) => setResetEmail(e.target.value)}
//                       className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
//                       placeholder="you@example.com"
//                     />
//                     <p className="text-md text-gray-500 dark:text-gray-400 mt-1">
//                       We'll send you a link to reset your password
//                     </p>
//                   </div>

//                   <button
//                     type="submit"
//                     disabled={resetLoading}
//                     className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//                   >
//                     {resetLoading ? (
//                       <>
//                         <Loader2 size={20} className="animate-spin" />
//                         Sending...
//                       </>
//                     ) : (
//                       <>
//                         Send Reset Link
//                         <ArrowRight size={20} />
//                       </>
//                     )}
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => {
//                       setForgotPassword(false);
//                       setResetMessage(null);
//                       setResetEmail("");
//                     }}
//                     className="w-full text-center text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-sm"
//                   >
//                     Back to Sign In
//                   </button>
//                 </form>
//               )}

//               {/* Divider */}
//               {!forgotPassword && (
//                 <div className="relative my-6">
//                   <div className="absolute inset-0 flex items-center">
//                     <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
//                   </div>
//                   <div className="relative flex justify-center text-sm">
//                     <span className="px-4 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
//                       Or continue with
//                     </span>
//                   </div>
//                 </div>
//               )}

//               {/* Sign Up Link */}
//               {!forgotPassword && (
//                 <p className="text-sm text-center mt-6 text-gray-600 dark:text-gray-400">
//                   Don't have an account?{" "}
//                   <Link
//                     to="/register"
//                     className="text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 font-semibold hover:underline transition-colors"
//                   >
//                     Create account
//                   </Link>
//                 </p>
//               )}
//             </div>
//           </div>
//         </AnimatedSection>
//       </div>
//     </div>
//   );
// };

// export default Login;
