import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AnimatedSection from "@/components/AnimatedSection";
import { Eye, EyeOff, GraduationCap, Check, X, Mail, Lock, User, ArrowRight } from "lucide-react";
import { message } from "antd";

const API = import.meta.env.VITE_REACT_APP_ROOT;

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      message.error("Passwords do not match!");
      return;
    }

    if (!agreeTerms) {
      message.error("Please agree to the Terms and Conditions");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          role: "user",
        }),
      });

      const data = await res.json();

      if (data.accessToken) {
        localStorage.setItem("accessToken", data.accessToken);
        message.success("Registration Successful");
        navigate("/dashboard");
      } else {
        message.error(data.message || "Registration failed");
      }
    } catch (error) {
      console.error(error);
      message.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const pwStrength = form.password.length >= 8
    ? form.password.match(/[A-Z]/) && form.password.match(/[0-9]/)
      ? "strong"
      : "medium"
    : form.password.length > 0 ? "weak" : "";

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#F3F4F6] via-white to-[#F3F4F6] p-4 sm:p-6 font-sans">
      <AnimatedSection className="w-full max-w-md bg-white rounded-[28px] shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
        {/* Header - COMPACT */}
        <div className="relative bg-gradient-to-r from-[#FF7A30] to-[#FF5722] px-6 py-5 text-center">
          <div className="absolute top-0 left-0 w-20 h-20 bg-white/10 rounded-full -translate-x-10 -translate-y-10"></div>
          <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/5 rounded-full translate-x-12 translate-y-12"></div>
          
          <div className="relative z-10">
            <div className="flex justify-center mb-2">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/30">
                <GraduationCap size={24} className="text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white mb-0.5">
              Create Account
            </h1>
            <p className="text-white/90 text-[11px]">
              Start your learning journey today
            </p>
          </div>
        </div>

        {/* Form Section - COMPACT */}
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* NAME */}
            <div className="group">
              <label className="block text-xs font-semibold mb-1.5 text-gray-700">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#FF7A30] transition-colors">
                  <User size={14} />
                </div>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF7A30]/20 focus:border-[#FF7A30] transition-all text-sm text-gray-700 placeholder-gray-400"
                  placeholder="John Doe"
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="group">
              <label className="block text-xs font-semibold mb-1.5 text-gray-700">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#FF7A30] transition-colors">
                  <Mail size={14} />
                </div>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF7A30]/20 focus:border-[#FF7A30] transition-all text-sm text-gray-700 placeholder-gray-400"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="group">
              <label className="block text-xs font-semibold mb-1.5 text-gray-700">
                Password
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#FF7A30] transition-colors">
                  <Lock size={14} />
                </div>
                <input
                  type={showPw ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-9 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF7A30]/20 focus:border-[#FF7A30] transition-all text-sm text-gray-700 placeholder-gray-400"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>

              {pwStrength && (
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          pwStrength === "weak"
                            ? "w-1/3 bg-red-500"
                            : pwStrength === "medium"
                            ? "w-2/3 bg-yellow-500"
                            : "w-full bg-green-500"
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[10px] font-medium capitalize ${
                        pwStrength === "weak"
                          ? "text-red-500"
                          : pwStrength === "medium"
                          ? "text-yellow-500"
                          : "text-green-500"
                      }`}
                    >
                      {pwStrength}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500">
                    Use 8+ characters with letters, numbers & symbols
                  </p>
                </div>
              )}
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="group">
              <label className="block text-xs font-semibold mb-1.5 text-gray-700">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#FF7A30] transition-colors">
                  <Lock size={14} />
                </div>
                <input
                  type={showConfirmPw ? "text" : "password"}
                  required
                  value={form.confirmPassword}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      confirmPassword: e.target.value,
                    })
                  }
                  className="w-full pl-9 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF7A30]/20 focus:border-[#FF7A30] transition-all text-sm text-gray-700 placeholder-gray-400"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw(!showConfirmPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showConfirmPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>

              {form.confirmPassword && (
                <div className="mt-1.5">
                  {form.password === form.confirmPassword ? (
                    <p className="text-[10px] text-green-600 flex items-center gap-1">
                      <Check size={12} />
                      Passwords match
                    </p>
                  ) : (
                    <p className="text-[10px] text-red-500 flex items-center gap-1">
                      <X size={12} />
                      Passwords do not match
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Terms & Conditions - COMPACT */}
            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="terms"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                required
                className="mt-0.5 w-3.5 h-3.5 text-[#FF7A30] border-gray-300 rounded focus:ring-[#FF7A30]/20"
              />
              <label
                htmlFor="terms"
                className="text-[10px] text-gray-600 leading-tight"
              >
                I agree to the{" "}
                <a href="#" className="text-[#FF7A30] hover:underline font-medium">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#" className="text-[#FF7A30] hover:underline font-medium">
                  Privacy Policy
                </a>
              </label>
            </div>

            {/* BUTTON - COMPACT */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#FF7A30] to-[#FF5722] hover:from-[#e6631b] hover:to-[#e64a19] text-white font-semibold py-2.5 rounded-xl transition-all duration-300 disabled:opacity-60 flex items-center justify-center gap-2 shadow-md shadow-orange-200 hover:shadow-lg hover:shadow-orange-200/50 mt-2 text-sm"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Divider - COMPACT */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2.5 bg-white text-gray-400 uppercase tracking-wider font-medium text-[9px]">
                Or continue with
              </span>
            </div>
          </div>

          {/* Social Login - COMPACT */}
          <div className="grid grid-cols-2 gap-2.5 mb-5">
            <button className="flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 group">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="text-[11px] font-medium">Google</span>
            </button>
            <button className="flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 group">
              <svg className="w-3.5 h-3.5" fill="#1877F2" viewBox="0 0 24 24">
                <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.23 2.68.23v2.96h-1.51c-1.49 0-1.95.92-1.95 1.87v2.25h3.32l-.53 3.49h-2.79V24C19.61 23.1 24 18.1 24 12.07z"/>
              </svg>
              <span className="text-[11px] font-medium">Facebook</span>
            </button>
          </div>

          {/* Sign In Link - COMPACT */}
          <p className="text-[11px] text-center text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-[#FF7A30] hover:text-[#e6631b] font-semibold hover:underline transition-all inline-flex items-center gap-0.5 group"
            >
              Sign in
              <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </p>
        </div>
      </AnimatedSection>
    </div>
  );
};

export default Register;



// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import AnimatedSection from "@/components/AnimatedSection";
// import { Eye, EyeOff, GraduationCap, Check, X } from "lucide-react";
// import { message } from "antd";

// const API = import.meta.env.VITE_REACT_APP_ROOT;

// const Register = () => {
//   const navigate = useNavigate();

//   const [form, setForm] = useState({
//     name: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//   });

//   const [showPw, setShowPw] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (form.password !== form.confirmPassword) {
//       alert("Passwords do not match!");
//       return;
//     }

//     try {
//       setLoading(true);

//       const res = await fetch(`${API}/auth/register`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           name: form.name,
//           email: form.email,
//           password: form.password,
//           role: "user",
//         }),
//       });

//       const data = await res.json();

//       // ✅ check token
//       if (data.accessToken) {
//         // save token
//         localStorage.setItem("accessToken", data.accessToken);

//         message.success("Register Successful");

//         // redirect login বা dashboard
//         navigate("/dashboard");
//       } else {
//         message.error(data.message || "Registration failed");
//       }
//     } catch (error) {
//       console.error(error);
//       alert("Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };
//   const pwStrength =
//     form.password.length >= 8
//       ? form.password.match(/[A-Z]/) && form.password.match(/[0-9]/)
//         ? "strong"
//         : "medium"
//       : form.password.length > 0
//         ? "weak"
//         : "";

//   return (
//     <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
//       <div className="flex-1 flex items-center justify-center section-padding relative">
//         <AnimatedSection className="w-full max-w-lg relative z-10">
//           <div className="bg-card rounded-2xl border border-border shadow-2xl overflow-hidden">
//             {/* Header with gradient - IMPROVED */}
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
//                 <h1 className="text-3xl font-bold text-white mb-1">
//                   Create Account
//                 </h1>
//                 <p className="text-white/90 text-sm">
//                   Start your learning journey today
//                 </p>
//               </div>
//             </div>

//             {/* Form Section - IMPROVED */}
//             <div className="p-8">
//               <form onSubmit={handleSubmit} className="space-y-5">
//                 {/* NAME */}
//                 <div className="group">
//                   <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
//                     Full Name
//                   </label>
//                   <div className="relative">
//                     <input
//                       type="text"
//                       required
//                       value={form.name}
//                       onChange={(e) =>
//                         setForm({ ...form, name: e.target.value })
//                       }
//                       className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all duration-200 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
//                       placeholder="John Doe"
//                     />
//                   </div>
//                 </div>

//                 {/* EMAIL */}
//                 <div className="group">
//                   <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
//                     Email Address
//                   </label>
//                   <div className="relative">
//                     <input
//                       type="email"
//                       required
//                       value={form.email}
//                       onChange={(e) =>
//                         setForm({ ...form, email: e.target.value })
//                       }
//                       className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all duration-200 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
//                       placeholder="you@example.com"
//                     />
//                   </div>
//                 </div>

//                 {/* PASSWORD */}
//                 <div className="group">
//                   <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
//                     Password
//                   </label>
//                   <div className="relative">
//                     <input
//                       type={showPw ? "text" : "password"}
//                       required
//                       value={form.password}
//                       onChange={(e) =>
//                         setForm({ ...form, password: e.target.value })
//                       }
//                       className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all duration-200 pr-12 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
//                       placeholder="••••••••"
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setShowPw(!showPw)}
//                       className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
//                     >
//                       {showPw ? <EyeOff size={20} /> : <Eye size={20} />}
//                     </button>
//                   </div>

//                   {pwStrength && (
//                     <div className="mt-3 space-y-2">
//                       <div className="flex items-center gap-2">
//                         <div className="flex-1 h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
//                           <div
//                             className={`h-full rounded-full transition-all duration-500 ${
//                               pwStrength === "weak"
//                                 ? "w-1/3 bg-red-500"
//                                 : pwStrength === "medium"
//                                   ? "w-2/3 bg-yellow-500"
//                                   : "w-full bg-green-500"
//                             }`}
//                           />
//                         </div>
//                         <span
//                           className={`text-xs font-medium capitalize ${
//                             pwStrength === "weak"
//                               ? "text-red-500"
//                               : pwStrength === "medium"
//                                 ? "text-yellow-500"
//                                 : "text-green-500"
//                           }`}
//                         >
//                           {pwStrength}
//                         </span>
//                       </div>
//                       <p className="text-xs text-gray-500 dark:text-gray-400">
//                         Use 8+ characters with letters, numbers & symbols
//                       </p>
//                     </div>
//                   )}
//                 </div>

//                 {/* CONFIRM PASSWORD */}
//                 <div className="group">
//                   <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
//                     Confirm Password
//                   </label>
//                   <div className="relative">
//                     <input
//                       type="password"
//                       required
//                       value={form.confirmPassword}
//                       onChange={(e) =>
//                         setForm({
//                           ...form,
//                           confirmPassword: e.target.value,
//                         })
//                       }
//                       className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all duration-200 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
//                       placeholder="••••••••"
//                     />
//                   </div>

//                   {form.confirmPassword && (
//                     <div className="mt-2">
//                       {form.password === form.confirmPassword ? (
//                         <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
//                           <Check size={14} />
//                           Passwords match
//                         </p>
//                       ) : (
//                         <p className="text-xs text-red-500 flex items-center gap-1">
//                           <X size={14} />
//                           Passwords do not match
//                         </p>
//                       )}
//                     </div>
//                   )}
//                 </div>

//                 {/* Terms & Conditions - NEW */}
//                 <div className="flex items-start gap-3 pt-2">
//                   <input
//                     type="checkbox"
//                     id="terms"
//                     required
//                     className="mt-1 w-4 h-4 text-rose-500 border-gray-300 rounded focus:ring-rose-500"
//                   />
//                   <label
//                     htmlFor="terms"
//                     className="text-xs text-gray-600 dark:text-gray-400"
//                   >
//                     I agree to the{" "}
//                     <a
//                       href="#"
//                       className="text-rose-500 hover:underline font-medium"
//                     >
//                       Terms of Service
//                     </a>{" "}
//                     and{" "}
//                     <a
//                       href="#"
//                       className="text-rose-500 hover:underline font-medium"
//                     >
//                       Privacy Policy
//                     </a>
//                   </label>
//                 </div>

//                 {/* BUTTON - IMPROVED */}
//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-bold py-2.5 px-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
//                 >
//                   {loading ? (
//                     <div className="flex items-center justify-center gap-2">
//                       <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//                       Creating Account...
//                     </div>
//                   ) : (
//                     "Create Account"
//                   )}
//                 </button>
//               </form>

//               {/* Divider - NEW */}
//               <div className="relative my-8">
//                 <div className="absolute inset-0 flex items-center">
//                   <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
//                 </div>
//                 <div className="relative flex justify-center text-sm">
//                   <span className="px-4 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
//                     {/* Or continue with */}
//                   </span>
//                 </div>
//               </div>

//               {/* Social Login - NEW */}
//               <div className="grid grid-cols-2 gap-3 mb-8">
//             <button className="flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
//               <svg className="w-5 h-5" viewBox="0 0 24 24">
//                 <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
//                 <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
//                 <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
//                 <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
//               </svg>
//               <span className="text-sm font-medium">Google</span>
//             </button>
//             <button className="flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
//               <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
//                 <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.23 2.68.23v2.96h-1.51c-1.49 0-1.95.92-1.95 1.87v2.25h3.32l-.53 3.49h-2.79V24C19.61 23.1 24 18.1 24 12.07z"/>
//               </svg>
//               <span className="text-sm font-medium">Facebook</span>
//             </button>
//           </div>

//               {/* Sign In Link - IMPROVED */}
//               <p className="text-sm text-center text-gray-600 dark:text-gray-400">
//                 Already have an account?{" "}
//                 <Link
//                   to="/login"
//                   className="text-rose-500 hover:text-rose-600 font-semibold hover:underline transition-colors"
//                 >
//                   Sign in
//                 </Link>
//               </p>
//             </div>
//           </div>
//         </AnimatedSection>
//       </div>
//     </div>
//   );
// };

// export default Register;
