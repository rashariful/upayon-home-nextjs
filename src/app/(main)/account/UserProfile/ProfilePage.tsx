import React from 'react'

function ProfilePage() {
  return (
    <div>ProfilePage</div>
  )
}

export default ProfilePage

// "use client";

// import React, { useState, useEffect } from "react";
// import Image from "next/image";
// import {
//   User,
//   Mail,
//   Smartphone,
//   Camera,
//   Save,
//   X,
//   Lock,
//   Eye,
//   EyeOff,
//   CheckCircle,
//   AlertCircle,
//   Edit2,
//   Shield,
//   Loader2,
// } from "lucide-react";
// import { useAuth } from "@/context/AuthContext";

// interface EditForm {
//   name: string;
//   address: string;
//   phone: string;
// }

// interface PasswordForm {
//   currentPassword: string;
//   newPassword: string;
//   confirmPassword: string;
// }

// interface PasswordStrength {
//   score: number;
//   message: string;
//   color: string;
// }

// // Skeleton Loader Component
// const ProfileSkeleton: React.FC = () => {
//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-5xl mx-auto">
//         <div className="bg-white rounded-3xl overflow-hidden animate-pulse">
//           {/* Cover Banner Skeleton */}
//           <div className="h-56 bg-gradient-to-r from-gray-300 to-gray-400 relative" />

//           {/* Profile Header Skeleton */}
//           <div className="relative px-6 pb-8">
//             <div className="flex flex-col md:flex-row items-center md:items-end -mt-20 gap-6">
//               {/* Avatar Skeleton */}
//               <div className="w-40 h-40 rounded-2xl bg-gray-300 border-4 border-white" />

//               {/* User Info Skeleton */}
//               <div className="flex-1 text-center md:text-left mt-4 md:mt-0 space-y-3">
//                 <div className="h-10 bg-gray-300 rounded-lg w-64 mx-auto md:mx-0" />
//                 <div className="h-6 bg-gray-300 rounded-lg w-48 mx-auto md:mx-0" />
//               </div>

//               {/* Button Skeleton */}
//               <div className="flex gap-3 mt-6 md:mt-0">
//                 <div className="w-32 h-12 bg-gray-300 rounded-2xl" />
//                 <div className="w-40 h-12 bg-gray-300 rounded-2xl" />
//               </div>
//             </div>
//           </div>

//           {/* Content Skeleton */}
//           <div className="px-6 pb-10 space-y-6">
//             <div className="h-8 bg-gray-300 rounded-lg w-48" />
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div className="h-24 bg-gray-300 rounded-2xl" />
//               <div className="h-24 bg-gray-300 rounded-2xl" />
//               <div className="h-32 bg-gray-300 rounded-2xl md:col-span-2" />
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// // Loading Spinner Component
// const LoadingSpinner: React.FC<{ size?: "sm" | "md" | "lg" }> = ({
//   size = "md",
// }) => {
//   const sizeClasses = {
//     sm: "w-4 h-4",
//     md: "w-8 h-8",
//     lg: "w-12 h-12",
//   };

//   return (
//     <div className="flex justify-center items-center">
//       <Loader2 className={`${sizeClasses[size]} animate-spin text-blue-600`} />
//     </div>
//   );
// };

// export default function ProfilePage() {
//   const {
//     user: profile,
//     updateProfile,
//     changePassword: contextChangePassword,
//     refreshToken,
//     isLoading: authLoading,
//   } = useAuth();

//   // States
//   const [editing, setEditing] = useState(false);
//   const [uploadingAvatar, setUploadingAvatar] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [changingPassword, setChangingPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);

//   const [error, setError] = useState<string>("");
//   const [successMessage, setSuccessMessage] = useState<string>("");

//   const [editForm, setEditForm] = useState<EditForm>({
//     name: "",
//     address: "",
//     phone: "",
//   });

//   const [editErrors, setEditErrors] = useState({
//     name: "",
//     phone: "",
//   });

//   const [showChangePassword, setShowChangePassword] = useState(false);
//   const [passwordForm, setPasswordForm] = useState<PasswordForm>({
//     currentPassword: "",
//     newPassword: "",
//     confirmPassword: "",
//   });
//   const [passwordErrors, setPasswordErrors] = useState({
//     currentPassword: "",
//     newPassword: "",
//     confirmPassword: "",
//   });

//   const [showCurrentPassword, setShowCurrentPassword] = useState(false);
//   const [showNewPassword, setShowNewPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>({
//     score: 0,
//     message: "",
//     color: "bg-gray-200",
//   });

//   // Local state to handle image fallbacks cleanly
//   const [avatarSrc, setAvatarSrc] = useState<string>("https://via.placeholder.com/160");

//   // Sync avatarSrc state with incoming profile data updates
//   useEffect(() => {
//     if (profile) {
//       setAvatarSrc(profile.thumbnail || profile.avatar || "https://via.placeholder.com/160");
//     }
//   }, [profile]);

//   // Simulate initial loading and sync edit form with profile data
//   useEffect(() => {
//     if (!authLoading) {
//       const timer = setTimeout(() => {
//         setPageLoading(false);
//       }, 500);
//       return () => clearTimeout(timer);
//     }
//   }, [authLoading]);

//   useEffect(() => {
//     if (profile && !pageLoading) {
//       setEditForm({
//         name: profile.name || "",
//         address: profile.address || "",
//         phone: profile.phone || "",
//       });
//     }
//   }, [profile, pageLoading]);

//   // Auto hide success/error messages
//   useEffect(() => {
//     if (successMessage || error) {
//       const timer = setTimeout(() => {
//         setSuccessMessage("");
//         setError("");
//       }, 4000);
//       return () => clearTimeout(timer);
//     }
//   }, [successMessage, error]);

//   // Validate Edit Form
//   const validateEditForm = (): boolean => {
//     const errors = { name: "", phone: "" };
//     let isValid = true;

//     if (!editForm.name.trim()) {
//       errors.name = "Name is required";
//       isValid = false;
//     } else if (editForm.name.length < 2) {
//       errors.name = "Name must be at least 2 characters";
//       isValid = false;
//     } else if (editForm.name.length > 50) {
//       errors.name = "Name must be less than 50 characters";
//       isValid = false;
//     }

//     if (editForm.phone) {
//       const phoneRegex = /^01[3-9]\d{8}$/;

//       if (!phoneRegex.test(editForm.phone.trim())) {
//         errors.phone =
//           "Please enter a valid phone number (e.g., 018-000-000-00)";
//         isValid = false;
//       }
//     }

//     if (editForm.address && editForm.address.length > 500) {
//       setError("Address must be less than 500 characters");
//       isValid = false;
//     }

//     setEditErrors(errors);
//     return isValid;
//   };

//   // Calculate Password Strength
//   const calculatePasswordStrength = (password: string): PasswordStrength => {
//     if (!password) {
//       return { score: 0, message: "", color: "bg-gray-200" };
//     }

//     let score = 0;
//     if (password.length >= 8) score++;
//     if (password.length >= 12) score++;
//     if (/[A-Z]/.test(password)) score++;
//     if (/[0-9]/.test(password)) score++;
//     if (/[^A-Za-z0-9]/.test(password)) score++;

//     const strengths: Record<number, PasswordStrength> = {
//       0: { score: 0, message: "Very Weak", color: "bg-red-500" },
//       1: { score: 1, message: "Weak", color: "bg-orange-500" },
//       2: { score: 2, message: "Fair", color: "bg-yellow-500" },
//       3: { score: 3, message: "Good", color: "bg-blue-500" },
//       4: { score: 4, message: "Strong", color: "bg-green-500" },
//       5: { score: 5, message: "Very Strong", color: "bg-emerald-500" },
//     };

//     return strengths[Math.min(score, 5)];
//   };

//   // Validate Password Form
//   const validatePasswordForm = (): boolean => {
//     const errors = {
//       currentPassword: "",
//       newPassword: "",
//       confirmPassword: "",
//     };
//     let isValid = true;

//     if (!passwordForm.currentPassword) {
//       errors.currentPassword = "Current password is required";
//       isValid = false;
//     }

//     if (!passwordForm.newPassword) {
//       errors.newPassword = "New password is required";
//       isValid = false;
//     } else if (passwordForm.newPassword.length < 8) {
//       errors.newPassword = "Password must be at least 8 characters";
//       isValid = false;
//     } else if (passwordForm.newPassword.length > 100) {
//       errors.newPassword = "Password must be less than 100 characters";
//       isValid = false;
//     }

//     if (passwordForm.newPassword !== passwordForm.confirmPassword) {
//       errors.confirmPassword = "Passwords do not match";
//       isValid = false;
//     }

//     setPasswordErrors(errors);
//     return isValid;
//   };

//   // Handle Avatar Upload
//   const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     const validTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
//     if (!validTypes.includes(file.type)) {
//       setError("Please upload a valid image file (JPEG, PNG, or WebP)");
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       setError("Image size must be less than 5MB");
//       return;
//     }

//     const formData = new FormData();
//     formData.append("thumbnail", file);

//     setUploadingAvatar(true);
//     setError("");

//     try {
//       await updateProfile(formData);
//       await refreshToken();
//       setSuccessMessage("Profile picture updated successfully!");
//     } catch (err: any) {
//       setError(err.message || "Failed to upload avatar");
//     } finally {
//       setUploadingAvatar(false);
//       e.target.value = "";
//     }
//   };

//   // Handle Profile Update
//   const handleUpdateProfile = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!validateEditForm()) {
//       setError("Please fix the errors before saving");
//       return;
//     }

//     setSaving(true);
//     setError("");

//     try {
//       const formData = new FormData();
//       formData.append("name", editForm.name.trim());
//       formData.append("address", editForm.address.trim());
//       formData.append("phone", editForm.phone.trim());

//       await updateProfile(formData);
//       await refreshToken();

//       setEditing(false);
//       setSuccessMessage("Profile updated successfully!");
//     } catch (err: any) {
//       setError(err.message || "Failed to update profile");
//     } finally {
//       setSaving(false);
//     }
//   };

//   // Handle Change Password
//   const handleChangePassword = async () => {
//     if (!validatePasswordForm()) {
//       return;
//     }

//     setChangingPassword(true);
//     setError("");

//     try {
//       await contextChangePassword(
//         passwordForm.currentPassword,
//         passwordForm.newPassword
//       );

//       setSuccessMessage("Password changed successfully!");
//       setShowChangePassword(false);

//       setPasswordForm({
//         currentPassword: "",
//         newPassword: "",
//         confirmPassword: "",
//       });
//       setPasswordErrors({
//         currentPassword: "",
//         newPassword: "",
//         confirmPassword: "",
//       });
//       setPasswordStrength({ score: 0, message: "", color: "bg-gray-200" });

//       await refreshToken();
//     } catch (err: any) {
//       setError(err.message || "Failed to change password");
//     } finally {
//       setChangingPassword(false);
//     }
//   };

//   const handleNewPasswordChange = (value: string) => {
//     setPasswordForm((prev) => ({ ...prev, newPassword: value }));
//     setPasswordStrength(calculatePasswordStrength(value));

//     if (passwordErrors.newPassword) {
//       setPasswordErrors((prev) => ({ ...prev, newPassword: "" }));
//     }
//   };

//   if (pageLoading || authLoading) {
//     return <ProfileSkeleton />;
//   }

//   if (!profile) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center px-4">
//         <div className="bg-white rounded-3xl p-12 text-center max-w-md">
//           <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
//           <h2 className="text-2xl font-bold text-gray-900 mb-2">
//             Profile Not Found
//           </h2>
//           <p className="text-gray-600 mb-6">
//             Unable to load profile information. Please try again later.
//           </p>
//           <button
//             onClick={() => window.location.reload()}
//             className="px-6 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all"
//           >
//             Retry
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
//       {successMessage && (
//         <div className="fixed top-6 right-6 z-50 bg-green-50 border border-green-500 text-green-700 px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 animate-in slide-in-from-top-2">
//           <CheckCircle className="w-5 h-5 flex-shrink-0" />
//           <span>{successMessage}</span>
//         </div>
//       )}

//       {error && (
//         <div className="fixed top-6 right-6 z-50 bg-red-50 border border-red-500 text-red-700 px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 animate-in slide-in-from-top-2">
//           <AlertCircle className="w-5 h-5 flex-shrink-0" />
//           <span>{error}</span>
//         </div>
//       )}

//       <div className="max-w-5xl mx-auto">
//         <div className="bg-white rounded-3xl shadow overflow-hidden">
//           <div className="h-56 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 relative">
//             <div className="absolute inset-0 bg-black/20" />
//           </div>

//           <div className="relative px-6 pb-8">
//             <div className="flex flex-col md:flex-row items-center md:items-end -mt-20 gap-6">
//               {/* Optimized Next.js Avatar Component */}
//               <div className="relative group w-40 h-40">
//                 <Image
//                   src={avatarSrc}
//                   alt={profile?.name || "User Avatar"}
//                   fill
//                   sizes="160px"
//                   priority
//                   className="rounded-2xl border-4 border-white object-cover shadow-2xl"
//                   onError={() => setAvatarSrc("https://via.placeholder.com/160")}
//                 />
//                 <label
//                   htmlFor="avatar-upload"
//                   className={`absolute bottom-3 right-3 z-10 bg-blue-600 hover:bg-blue-700 p-3 rounded-xl cursor-pointer transition-all shadow-lg hover:scale-110 ${
//                     uploadingAvatar ? "opacity-50 cursor-not-allowed" : ""
//                   }`}
//                 >
//                   <Camera className="w-5 h-5 text-white" />
//                   <input
//                     id="avatar-upload"
//                     type="file"
//                     accept="image/jpeg,image/png,image/jpg,image/webp"
//                     className="hidden"
//                     onChange={handleAvatarUpload}
//                     disabled={uploadingAvatar}
//                   />
//                 </label>
//                 {uploadingAvatar && (
//                   <div className="absolute inset-0 z-20 bg-black/60 rounded-2xl flex items-center justify-center">
//                     <LoadingSpinner size="md" />
//                   </div>
//                 )}
//               </div>

//               <div className="flex-1 text-center md:text-left md:mt-0">
//                 <h1 className="text-4xl capitalize font-bold text-gray-900 break-words">
//                   {profile.name}
//                 </h1>
//                 <p className="text-gray-500 mt-2 flex items-center justify-center md:justify-start gap-2">
//                   <Mail className="w-5 h-5 flex-shrink-0" />
//                   <span className="break-all">{profile.email}</span>
//                 </p>
//                 {profile.phone && (
//                   <p className="text-gray-500 mt-1 flex items-center justify-center md:justify-start gap-2">
//                     <Smartphone className="w-5 h-5 flex-shrink-0" />
//                     <span>{profile.phone}</span>
//                   </p>
//                 )}
//               </div>

//               <div className="flex gap-3 mt-6 md:mt-0">
//                 {!editing ? (
//                   <>
//                     <button
//                       onClick={() => setEditing(true)}
//                       className="px-6 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
//                     >
//                       <Edit2 className="w-5 h-5" /> Edit Profile
//                     </button>
//                     <button
//                       onClick={() => setShowChangePassword(true)}
//                       className="px-6 py-3 bg-purple-600 text-white rounded-2xl hover:bg-purple-700 transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
//                     >
//                       <Lock className="w-5 h-5" /> Change Password
//                     </button>
//                   </>
//                 ) : (
//                   <button
//                     onClick={() => {
//                       setEditing(false);
//                       setEditErrors({ name: "", phone: "" });
//                     }}
//                     className="px-6 py-3 bg-gray-500 text-white rounded-2xl hover:bg-gray-600 transition-all flex items-center gap-2"
//                   >
//                     <X className="w-5 h-5" /> Cancel
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>

//           <div className="px-6 pb-10">
//             {!editing ? (
//               <div className="space-y-10 pt-8">
//                 <div>
//                   <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center gap-3">
//                     <User className="w-6 h-6 text-blue-600" />
//                     Profile Information
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                     <div className="bg-gray-50 p-6 rounded-2xl hover:shadow-md transition-shadow">
//                       <p className="text-sm text-gray-500">Full Name</p>
//                       <p className="text-xl font-medium text-gray-900 mt-1 break-words">
//                         {profile.name}
//                       </p>
//                     </div>
//                     <div className="bg-gray-50 p-6 rounded-2xl hover:shadow-md transition-shadow">
//                       <p className="text-sm text-gray-500">Phone Number</p>
//                       <p className="text-xl font-medium text-gray-900 mt-1">
//                         {profile.phone || (
//                           <span className="text-gray-400 text-base">
//                             Not provided
//                           </span>
//                         )}
//                       </p>
//                     </div>
//                     <div className="bg-gray-50 p-6 rounded-2xl md:col-span-2 hover:shadow-md transition-shadow">
//                       <p className="text-sm text-gray-500">Address</p>
//                       <p className="text-gray-700 mt-2 leading-relaxed whitespace-pre-wrap break-words">
//                         {profile.address || (
//                           <span className="text-gray-400">
//                             No address provided
//                           </span>
//                         )}
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ) : (
//               <form onSubmit={handleUpdateProfile} className="space-y-8 pt-8">
//                 <div>
//                   <h3 className="text-2xl font-semibold mb-6">Edit Profile</h3>

//                   <div className="space-y-6">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">
//                         Full Name <span className="text-red-500">*</span>
//                       </label>
//                       <input
//                         type="text"
//                         value={editForm.name}
//                         onChange={(e) => {
//                           setEditForm({ ...editForm, name: e.target.value });
//                           if (editErrors.name) {
//                             setEditErrors({ ...editErrors, name: "" });
//                           }
//                         }}
//                         className={`w-full px-5 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${
//                           editErrors.name ? "border-red-500" : "border-gray-300"
//                         }`}
//                         placeholder="Enter your full name"
//                         maxLength={50}
//                       />
//                       {editErrors.name && (
//                         <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
//                           <AlertCircle className="w-4 h-4" /> {editErrors.name}
//                         </p>
//                       )}
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">
//                         Phone Number
//                       </label>
//                       <input
//                         type="tel"
//                         value={editForm.phone}
//                         onChange={(e) => {
//                           setEditForm({ ...editForm, phone: e.target.value });
//                           if (editErrors.phone) {
//                             setEditErrors({ ...editErrors, phone: "" });
//                           }
//                         }}
//                         className={`w-full px-5 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${
//                           editErrors.phone ? "border-red-500" : "border-gray-300"
//                         }`}
//                         placeholder="+8801XXXXXXXXX"
//                       />
//                       {editErrors.phone && (
//                         <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
//                           <AlertCircle className="w-4 h-4" /> {editErrors.phone}
//                         </p>
//                       )}
//                       <p className="text-gray-400 text-xs mt-1">
//                         Format: E.164 (e.g., +8801234567890)
//                       </p>
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">
//                         Address
//                       </label>

//                       <textarea
//                         value={editForm.address || ""}
//                         onChange={(e) =>
//                           setEditForm({
//                             ...editForm,
//                             address: e.target.value,
//                           })
//                         }
//                         rows={5}
//                         maxLength={500}
//                         className="w-full px-5 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-y"
//                         placeholder="Enter your address"
//                       />

//                       <p className="text-gray-400 text-xs mt-1 text-right">
//                         {(editForm.address || "").length}/500 characters
//                       </p>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="flex justify-end gap-4 pt-6">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setEditing(false);
//                       setEditErrors({ name: "", phone: "" });
//                       if (profile) {
//                         setEditForm({
//                           name: profile.name || "",
//                           address: profile.address || "",
//                           phone: profile.phone || "",
//                         });
//                       }
//                     }}
//                     className="px-8 py-3 border border-gray-300 rounded-2xl hover:bg-gray-50 transition-all font-medium"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="submit"
//                     disabled={saving}
//                     className="px-8 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
//                   >
//                     {saving ? (
//                       <Loader2 className="w-5 h-5 animate-spin" />
//                     ) : (
//                       <Save className="w-5 h-5" />
//                     )}
//                     {saving ? "Saving..." : "Save Changes"}
//                   </button>
//                 </div>
//               </form>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Change Password Modal */}
//       {showChangePassword && (
//         <div
//           className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200"
//           onClick={(e) => {
//             if (e.target === e.currentTarget) setShowChangePassword(false);
//           }}
//         >
//           <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200">
//             <div className="p-6 border-b flex items-center justify-between">
//               <h2 className="text-2xl font-semibold flex items-center gap-3">
//                 <Shield className="text-purple-600" /> Change Password
//               </h2>
//               <button
//                 onClick={() => setShowChangePassword(false)}
//                 className="text-gray-400 hover:text-gray-600 transition-colors"
//               >
//                 <X size={28} />
//               </button>
//             </div>

//             <div className="p-6 space-y-6">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Current Password <span className="text-red-500">*</span>
//                 </label>
//                 <div className="relative">
//                   <input
//                     type={showCurrentPassword ? "text" : "password"}
//                     value={passwordForm.currentPassword}
//                     onChange={(e) => {
//                       setPasswordForm({
//                         ...passwordForm,
//                         currentPassword: e.target.value,
//                       });
//                       if (passwordErrors.currentPassword) {
//                         setPasswordErrors({
//                           ...passwordErrors,
//                           currentPassword: "",
//                         });
//                       }
//                     }}
//                     className={`w-full px-5 py-3 border rounded-2xl pr-12 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all ${
//                       passwordErrors.currentPassword ? "border-red-500" : "border-gray-300"
//                     }`}
//                     placeholder="Enter current password"
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setShowCurrentPassword(!showCurrentPassword)}
//                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
//                   >
//                     {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
//                   </button>
//                 </div>
//                 {passwordErrors.currentPassword && (
//                   <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
//                     <AlertCircle className="w-4 h-4" /> {passwordErrors.currentPassword}
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   New Password <span className="text-red-500">*</span>
//                 </label>
//                 <div className="relative">
//                   <input
//                     type={showNewPassword ? "text" : "password"}
//                     value={passwordForm.newPassword}
//                     onChange={(e) => handleNewPasswordChange(e.target.value)}
//                     className={`w-full px-5 py-3 border rounded-2xl pr-12 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all ${
//                       passwordErrors.newPassword ? "border-red-500" : "border-gray-300"
//                     }`}
//                     placeholder="Enter new password"
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setShowNewPassword(!showNewPassword)}
//                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
//                   >
//                     {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
//                   </button>
//                 </div>
//                 {passwordForm.newPassword && (
//                   <div className="mt-2">
//                     <div className="flex gap-1 h-1.5">
//                       {[1, 2, 3, 4, 5].map((i) => (
//                         <div
//                           key={i}
//                           className={`flex-1 rounded-full transition-all ${
//                             i <= passwordStrength.score ? passwordStrength.color : "bg-gray-200"
//                           }`}
//                         />
//                       ))}
//                     </div>
//                     <p className={`text-xs mt-1 ${passwordStrength.color.replace("bg-", "text-")}`}>
//                       {passwordStrength.message}
//                     </p>
//                     <p className="text-gray-400 text-xs mt-1">
//                       Minimum 8 characters, include uppercase, number & special character
//                     </p>
//                   </div>
//                 )}
//                 {passwordErrors.newPassword && (
//                   <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
//                     <AlertCircle className="w-4 h-4" /> {passwordErrors.newPassword}
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Confirm New Password <span className="text-red-500">*</span>
//                 </label>
//                 <div className="relative">
//                   <input
//                     type={showConfirmPassword ? "text" : "password"}
//                     value={passwordForm.confirmPassword}
//                     onChange={(e) => {
//                       setPasswordForm({
//                         ...passwordForm,
//                         confirmPassword: e.target.value,
//                       });
//                       if (passwordErrors.confirmPassword) {
//                         setPasswordErrors({
//                           ...passwordErrors,
//                           confirmPassword: "",
//                         });
//                       }
//                     }}
//                     className={`w-full px-5 py-3 border rounded-2xl pr-12 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all ${
//                       passwordErrors.confirmPassword ? "border-red-500" : "border-gray-300"
//                     }`}
//                     placeholder="Confirm new password"
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
//                   >
//                     {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
//                   </button>
//                 </div>
//                 {passwordErrors.confirmPassword && (
//                   <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
//                     <AlertCircle className="w-4 h-4" /> {passwordErrors.confirmPassword}
//                   </p>
//                 )}
//               </div>

//               <div className="flex justify-end gap-4 pt-4 border-t">
//                 <button
//                   type="button"
//                   onClick={() => setShowChangePassword(false)}
//                   className="px-6 py-2.5 border border-gray-300 rounded-2xl hover:bg-gray-50 transition-all font-medium"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleChangePassword}
//                   disabled={changingPassword}
//                   className="px-6 py-2.5 bg-purple-600 text-white rounded-2xl hover:bg-purple-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
//                 >
//                   {changingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
//                   {changingPassword ? "Changing..." : "Update Password"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }




// // // src/pages/ProfilePage.tsx
// // import React, { useState, useEffect } from "react";
// // import {
// //   User,
// //   Mail,
// //   Smartphone,
// //   Info,
// //   Camera,
// //   Save,
// //   X,
// //   Lock,
// //   Eye,
// //   EyeOff,
// //   CheckCircle,
// //   AlertCircle,
// //   Edit2,
// //   Shield,
// //   Loader2,
// // } from "lucide-react";
// // import { useAuth } from "@/context/AuthContext";

// // interface EditForm {
// //   name: string;
// //   address: string;
// //   phone: string;
// // }

// // interface PasswordForm {
// //   currentPassword: string;
// //   newPassword: string;
// //   confirmPassword: string;
// // }

// // interface PasswordStrength {
// //   score: number;
// //   message: string;
// //   color: string;
// // }

// // // Skeleton Loader Component
// // const ProfileSkeleton: React.FC = () => {
// //   return (
// //     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4 sm:px-6 lg:px-8">
// //       <div className="max-w-5xl mx-auto">
// //         <div className="bg-white rounded-3xl overflow-hidden animate-pulse">
// //           {/* Cover Banner Skeleton */}
// //           <div className="h-56 bg-gradient-to-r from-gray-300 to-gray-400 relative" />

// //           {/* Profile Header Skeleton */}
// //           <div className="relative px-6 pb-8">
// //             <div className="flex flex-col md:flex-row items-center md:items-end -mt-20 gap-6">
// //               {/* Avatar Skeleton */}
// //               <div className="w-40 h-40 rounded-2xl bg-gray-300 border-4 border-white" />

// //               {/* User Info Skeleton */}
// //               <div className="flex-1 text-center md:text-left mt-4 md:mt-0 space-y-3">
// //                 <div className="h-10 bg-gray-300 rounded-lg w-64 mx-auto md:mx-0" />
// //                 <div className="h-6 bg-gray-300 rounded-lg w-48 mx-auto md:mx-0" />
// //               </div>

// //               {/* Button Skeleton */}
// //               <div className="flex gap-3 mt-6 md:mt-0">
// //                 <div className="w-32 h-12 bg-gray-300 rounded-2xl" />
// //                 <div className="w-40 h-12 bg-gray-300 rounded-2xl" />
// //               </div>
// //             </div>
// //           </div>

// //           {/* Content Skeleton */}
// //           <div className="px-6 pb-10 space-y-6">
// //             <div className="h-8 bg-gray-300 rounded-lg w-48" />
// //             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
// //               <div className="h-24 bg-gray-300 rounded-2xl" />
// //               <div className="h-24 bg-gray-300 rounded-2xl" />
// //               <div className="h-32 bg-gray-300 rounded-2xl md:col-span-2" />
// //             </div>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // // Loading Spinner Component
// // const LoadingSpinner: React.FC<{ size?: "sm" | "md" | "lg" }> = ({
// //   size = "md",
// // }) => {
// //   const sizeClasses = {
// //     sm: "w-4 h-4",
// //     md: "w-8 h-8",
// //     lg: "w-12 h-12",
// //   };

// //   return (
// //     <div className="flex justify-center items-center">
// //       <Loader2 className={`${sizeClasses[size]} animate-spin text-blue-600`} />
// //     </div>
// //   );
// // };

// // const ProfilePage: React.FC = () => {
// //   const {
// //     user: profile,
// //     updateProfile,
// //     changePassword: contextChangePassword,
// //     refreshToken,
// //     isLoading: authLoading,
// //   } = useAuth();

// //   // States
// //   const [editing, setEditing] = useState(false);
// //   const [uploadingAvatar, setUploadingAvatar] = useState(false);
// //   const [saving, setSaving] = useState(false);
// //   const [changingPassword, setChangingPassword] = useState(false);
// //   const [pageLoading, setPageLoading] = useState(true);

// //   const [error, setError] = useState<string>("");
// //   const [successMessage, setSuccessMessage] = useState<string>("");

// //   const [editForm, setEditForm] = useState<EditForm>({
// //     name: "",
// //     address: "",
// //     phone: "",
// //   });

// //   const [editErrors, setEditErrors] = useState({
// //     name: "",
// //     phone: "",
// //   });

// //   const [showChangePassword, setShowChangePassword] = useState(false);
// //   const [passwordForm, setPasswordForm] = useState<PasswordForm>({
// //     currentPassword: "",
// //     newPassword: "",
// //     confirmPassword: "",
// //   });
// //   const [passwordErrors, setPasswordErrors] = useState({
// //     currentPassword: "",
// //     newPassword: "",
// //     confirmPassword: "",
// //   });

// //   const [showCurrentPassword, setShowCurrentPassword] = useState(false);
// //   const [showNewPassword, setShowNewPassword] = useState(false);
// //   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

// //   const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>({
// //     score: 0,
// //     message: "",
// //     color: "bg-gray-200",
// //   });

// //   // Simulate initial loading and sync edit form with profile data
// //   useEffect(() => {
// //     if (!authLoading) {
// //       const timer = setTimeout(() => {
// //         setPageLoading(false);
// //       }, 500);
// //       return () => clearTimeout(timer);
// //     }
// //   }, [authLoading]);

// //   useEffect(() => {
// //     if (profile && !pageLoading) {
// //       setEditForm({
// //         name: profile.name || "",
// //         address: profile.address || "",
// //         phone: profile.phone || "",
// //       });
// //     }
// //   }, [profile, pageLoading]);

// //   // Auto hide success/error messages
// //   useEffect(() => {
// //     if (successMessage || error) {
// //       const timer = setTimeout(() => {
// //         setSuccessMessage("");
// //         setError("");
// //       }, 4000);
// //       return () => clearTimeout(timer);
// //     }
// //   }, [successMessage, error]);

// //   // Validate Edit Form
// //   const validateEditForm = (): boolean => {
// //     const errors = { name: "", phone: "" };
// //     let isValid = true;

// //     if (!editForm.name.trim()) {
// //       errors.name = "Name is required";
// //       isValid = false;
// //     } else if (editForm.name.length < 2) {
// //       errors.name = "Name must be at least 2 characters";
// //       isValid = false;
// //     } else if (editForm.name.length > 50) {
// //       errors.name = "Name must be less than 50 characters";
// //       isValid = false;
// //     }

// //     if (editForm.phone) {
// //       const phoneRegex = /^01[3-9]\d{8}$/;

// //       if (!phoneRegex.test(editForm.phone.trim())) {
// //         errors.phone =
// //           "Please enter a valid phone number (e.g., 018-000-000-00)";
// //         isValid = false;
// //       }
// //     }

// //     if (editForm.address && editForm.address.length > 500) {
// //       setError("address must be less than 500 characters");
// //       isValid = false;
// //     }

// //     setEditErrors(errors);
// //     return isValid;
// //   };

// //   // Calculate Password Strength
// //   const calculatePasswordStrength = (password: string): PasswordStrength => {
// //     if (!password) {
// //       return { score: 0, message: "", color: "bg-gray-200" };
// //     }

// //     let score = 0;
// //     if (password.length >= 8) score++;
// //     if (password.length >= 12) score++;
// //     if (/[A-Z]/.test(password)) score++;
// //     if (/[0-9]/.test(password)) score++;
// //     if (/[^A-Za-z0-9]/.test(password)) score++;

// //     const strengths: Record<number, PasswordStrength> = {
// //       0: { score: 0, message: "Very Weak", color: "bg-red-500" },
// //       1: { score: 1, message: "Weak", color: "bg-orange-500" },
// //       2: { score: 2, message: "Fair", color: "bg-yellow-500" },
// //       3: { score: 3, message: "Good", color: "bg-blue-500" },
// //       4: { score: 4, message: "Strong", color: "bg-green-500" },
// //       5: { score: 5, message: "Very Strong", color: "bg-emerald-500" },
// //     };

// //     return strengths[Math.min(score, 5)];
// //   };

// //   // Validate Password Form
// //   const validatePasswordForm = (): boolean => {
// //     const errors = {
// //       currentPassword: "",
// //       newPassword: "",
// //       confirmPassword: "",
// //     };
// //     let isValid = true;

// //     if (!passwordForm.currentPassword) {
// //       errors.currentPassword = "Current password is required";
// //       isValid = false;
// //     }

// //     if (!passwordForm.newPassword) {
// //       errors.newPassword = "New password is required";
// //       isValid = false;
// //     } else if (passwordForm.newPassword.length < 8) {
// //       errors.newPassword = "Password must be at least 8 characters";
// //       isValid = false;
// //     } else if (passwordForm.newPassword.length > 100) {
// //       errors.newPassword = "Password must be less than 100 characters";
// //       isValid = false;
// //     }

// //     if (passwordForm.newPassword !== passwordForm.confirmPassword) {
// //       errors.confirmPassword = "Passwords do not match";
// //       isValid = false;
// //     }

// //     setPasswordErrors(errors);
// //     return isValid;
// //   };

// //   // Handle Avatar Upload
// //   const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
// //     const file = e.target.files?.[0];
// //     if (!file) return;

// //     // Validation
// //     const validTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
// //     if (!validTypes.includes(file.type)) {
// //       setError("Please upload a valid image file (JPEG, PNG, or WebP)");
// //       return;
// //     }

// //     if (file.size > 5 * 1024 * 1024) {
// //       setError("Image size must be less than 5MB");
// //       return;
// //     }

// //     const formData = new FormData();
// //     formData.append("thumbnail", file);

// //     setUploadingAvatar(true);
// //     setError("");

// //     try {
// //       await updateProfile(formData);
// //       await refreshToken();
// //       setSuccessMessage("Profile picture updated successfully!");
// //     } catch (err: any) {
// //       setError(err.message || "Failed to upload avatar");
// //     } finally {
// //       setUploadingAvatar(false);
// //       // Reset file input
// //       e.target.value = "";
// //     }
// //   };

// //   // Handle Profile Update
// //   const handleUpdateProfile = async (e: React.FormEvent) => {
// //     e.preventDefault();

// //     if (!validateEditForm()) {
// //       setError("Please fix the errors before saving");
// //       return;
// //     }

// //     setSaving(true);
// //     setError("");

// //     try {
// //       const formData = new FormData();
// //       formData.append("name", editForm.name.trim());
// //       formData.append("address", editForm.address.trim());
// //       formData.append("phone", editForm.phone.trim());

// //       await updateProfile(formData);
// //       await refreshToken();

// //       setEditing(false);
// //       setSuccessMessage("Profile updated successfully!");
// //     } catch (err: any) {
// //       setError(err.message || "Failed to update profile");
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   // Handle Change Password
// //   const handleChangePassword = async () => {
// //     if (!validatePasswordForm()) {
// //       return;
// //     }

// //     setChangingPassword(true);
// //     setError("");

// //     try {
// //       await contextChangePassword(
// //         passwordForm.currentPassword,
// //         passwordForm.newPassword,
// //       );

// //       setSuccessMessage("Password changed successfully!");
// //       setShowChangePassword(false);

// //       // Reset password form
// //       setPasswordForm({
// //         currentPassword: "",
// //         newPassword: "",
// //         confirmPassword: "",
// //       });
// //       setPasswordErrors({
// //         currentPassword: "",
// //         newPassword: "",
// //         confirmPassword: "",
// //       });
// //       setPasswordStrength({ score: 0, message: "", color: "bg-gray-200" });

// //       await refreshToken();
// //     } catch (err: any) {
// //       setError(err.message || "Failed to change password");
// //     } finally {
// //       setChangingPassword(false);
// //     }
// //   };

// //   const handleNewPasswordChange = (value: string) => {
// //     setPasswordForm((prev) => ({ ...prev, newPassword: value }));
// //     setPasswordStrength(calculatePasswordStrength(value));

// //     if (passwordErrors.newPassword) {
// //       setPasswordErrors((prev) => ({ ...prev, newPassword: "" }));
// //     }
// //   };

// //   // Show skeleton loader while loading
// //   if (pageLoading || authLoading) {
// //     return <ProfileSkeleton />;
// //   }

// //   // Show error state if profile is not available
// //   if (!profile) {
// //     return (
// //       <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center px-4">
// //         <div className="bg-white rounded-3xl p-12 text-center max-w-md">
// //           <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
// //           <h2 className="text-2xl font-bold text-gray-900 mb-2">
// //             Profile Not Found
// //           </h2>
// //           <p className="text-gray-600 mb-6">
// //             Unable to load profile information. Please try again later.
// //           </p>
// //           <button
// //             onClick={() => window.location.reload()}
// //             className="px-6 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all"
// //           >
// //             Retry
// //           </button>
// //         </div>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
// //       {/* Success & Error Messages */}
// //       {successMessage && (
// //         <div className="fixed top-6 right-6 z-50 bg-green-50 border border-green-500 text-green-700 px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 animate-in slide-in-from-top-2">
// //           <CheckCircle className="w-5 h-5 flex-shrink-0" />
// //           <span>{successMessage}</span>
// //         </div>
// //       )}

// //       {error && (
// //         <div className="fixed top-6 right-6 z-50 bg-red-50 border border-red-500 text-red-700 px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 animate-in slide-in-from-top-2">
// //           <AlertCircle className="w-5 h-5 flex-shrink-0" />
// //           <span>{error}</span>
// //         </div>
// //       )}

// //       <div className="max-w-5xl mx-auto">
// //         <div className="bg-white rounded-3xl shadow overflow-hidden">
// //           {/* Cover Banner */}
// //           <div className="h-56 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 relative">
// //             <div className="absolute inset-0 bg-black/20" />
// //           </div>

// //           {/* Profile Header */}
// //           <div className="relative px-6 pb-8">
// //             <div className="flex flex-col md:flex-row items-center md:items-end -mt-20 gap-6">
// //               {/* Avatar Section */}
// //               <div className="relative group">
// //                 <img
// //                   src={
// //                     profile?.thumbnail ||
// //                     profile?.avatar ||
// //                     "https://via.placeholder.com/160"
// //                   }
// //                   alt={profile?.name}
// //                   className="w-40 h-40 rounded-2xl border-4 border-white object-cover shadow-2xl"
// //                   onError={(e) => {
// //                     (e.target as HTMLImageElement).src =
// //                       "https://via.placeholder.com/160";
// //                   }}
// //                 />
// //                 <label
// //                   htmlFor="avatar-upload"
// //                   className={`absolute bottom-3 right-3 bg-blue-600 hover:bg-blue-700 p-3 rounded-xl cursor-pointer transition-all shadow-lg hover:scale-110 ${uploadingAvatar ? "opacity-50 cursor-not-allowed" : ""}`}
// //                 >
// //                   <Camera className="w-5 h-5 text-white" />
// //                   <input
// //                     id="avatar-upload"
// //                     type="file"
// //                     accept="image/jpeg,image/png,image/jpg,image/webp"
// //                     className="hidden"
// //                     onChange={handleAvatarUpload}
// //                     disabled={uploadingAvatar}
// //                   />
// //                 </label>
// //                 {uploadingAvatar && (
// //                   <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center">
// //                     <LoadingSpinner size="md" />
// //                   </div>
// //                 )}
// //               </div>

// //               {/* User Info */}
// //               <div className="flex-1 text-center md:text-left md:mt-0">
// //                 <h1 className="text-4xl capitalize font-bold  text-gray-900 break-words">
// //                   {profile.name}
// //                 </h1>
// //                 <p className="text-gray-500 mt-2 flex items-center justify-center md:justify-start gap-2">
// //                   <Mail className="w-5 h-5 flex-shrink-0" />
// //                   <span className="break-all">{profile.email}</span>
// //                 </p>
// //                 {profile.phone && (
// //                   <p className="text-gray-500 mt-1 flex items-center justify-center md:justify-start gap-2">
// //                     <Smartphone className="w-5 h-5 flex-shrink-0" />
// //                     <span>{profile.phone}</span>
// //                   </p>
// //                 )}
// //               </div>

// //               {/* Action Buttons */}
// //               <div className="flex gap-3 mt-6 md:mt-0">
// //                 {!editing ? (
// //                   <>
// //                     <button
// //                       onClick={() => setEditing(true)}
// //                       className="px-6 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
// //                     >
// //                       <Edit2 className="w-5 h-5" /> Edit Profile
// //                     </button>
// //                     <button
// //                       onClick={() => setShowChangePassword(true)}
// //                       className="px-6 py-3 bg-purple-600 text-white rounded-2xl hover:bg-purple-700 transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
// //                     >
// //                       <Lock className="w-5 h-5" /> Change Password
// //                     </button>
// //                   </>
// //                 ) : (
// //                   <button
// //                     onClick={() => {
// //                       setEditing(false);
// //                       setEditErrors({ name: "", phone: "" });
// //                     }}
// //                     className="px-6 py-3 bg-gray-500 text-white rounded-2xl hover:bg-gray-600 transition-all flex items-center gap-2"
// //                   >
// //                     <X className="w-5 h-5" /> Cancel
// //                   </button>
// //                 )}
// //               </div>
// //             </div>
// //           </div>

// //           {/* Main Content Area */}
// //           <div className="px-6 pb-10">
// //             {!editing ? (
// //               // View Mode
// //               <div className="space-y-10 pt-8">
// //                 <div>
// //                   <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center gap-3">
// //                     <User className="w-6 h-6 text-blue-600" />
// //                     Profile Information
// //                   </h3>
// //                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
// //                     <div className="bg-gray-50 p-6 rounded-2xl hover:shadow-md transition-shadow">
// //                       <p className="text-sm text-gray-500">Full Name</p>
// //                       <p className="text-xl font-medium text-gray-900 mt-1 break-words">
// //                         {profile.name}
// //                       </p>
// //                     </div>
// //                     <div className="bg-gray-50 p-6 rounded-2xl hover:shadow-md transition-shadow">
// //                       <p className="text-sm text-gray-500">Phone Number</p>
// //                       <p className="text-xl font-medium text-gray-900 mt-1">
// //                         {profile.phone || (
// //                           <span className="text-gray-400 text-base">
// //                             Not provided
// //                           </span>
// //                         )}
// //                       </p>
// //                     </div>
// //                     <div className="bg-gray-50 p-6 rounded-2xl md:col-span-2 hover:shadow-md transition-shadow">
// //                       <p className="text-sm text-gray-500">address</p>
// //                       <p className="text-gray-700 mt-2 leading-relaxed whitespace-pre-wrap break-words">
// //                         {profile.address || (
// //                           <span className="text-gray-400">
// //                             No address provided
// //                           </span>
// //                         )}
// //                       </p>
// //                     </div>
// //                   </div>
// //                 </div>
// //               </div>
// //             ) : (
// //               // Edit Mode
// //               <form onSubmit={handleUpdateProfile} className="space-y-8 pt-8">
// //                 <div>
// //                   <h3 className="text-2xl font-semibold mb-6">Edit Profile</h3>

// //                   <div className="space-y-6">
// //                     <div>
// //                       <label className="block text-sm font-medium text-gray-700 mb-2">
// //                         Full Name <span className="text-red-500">*</span>
// //                       </label>
// //                       <input
// //                         type="text"
// //                         value={editForm.name}
// //                         onChange={(e) => {
// //                           setEditForm({ ...editForm, name: e.target.value });
// //                           if (editErrors.name) {
// //                             setEditErrors({ ...editErrors, name: "" });
// //                           }
// //                         }}
// //                         className={`w-full px-5 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${editErrors.name ? "border-red-500" : "border-gray-300"}`}
// //                         placeholder="Enter your full name"
// //                         maxLength={50}
// //                       />
// //                       {editErrors.name && (
// //                         <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
// //                           <AlertCircle className="w-4 h-4" /> {editErrors.name}
// //                         </p>
// //                       )}
// //                     </div>

// //                     <div>
// //                       <label className="block text-sm font-medium text-gray-700 mb-2">
// //                         Phone Number
// //                       </label>
// //                       <input
// //                         type="tel"
// //                         value={editForm.phone}
// //                         onChange={(e) => {
// //                           setEditForm({ ...editForm, phone: e.target.value });
// //                           if (editErrors.phone) {
// //                             setEditErrors({ ...editErrors, phone: "" });
// //                           }
// //                         }}
// //                         className={`w-full px-5 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${editErrors.phone ? "border-red-500" : "border-gray-300"}`}
// //                         placeholder="+8801XXXXXXXXX"
// //                       />
// //                       {editErrors.phone && (
// //                         <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
// //                           <AlertCircle className="w-4 h-4" /> {editErrors.phone}
// //                         </p>
// //                       )}
// //                       <p className="text-gray-400 text-xs mt-1">
// //                         Format: E.164 (e.g., +8801234567890)
// //                       </p>
// //                     </div>

// //                     <div>
// //                       <label className="block text-sm font-medium text-gray-700 mb-2">
// //                         Address
// //                       </label>

// //                       <textarea
// //                         value={editForm.address || ""}
// //                         onChange={(e) =>
// //                           setEditForm({
// //                             ...editForm,
// //                             address: e.target.value,
// //                           })
// //                         }
// //                         rows={5}
// //                         maxLength={500}
// //                         className="w-full px-5 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-y"
// //                         placeholder="Enter your address"
// //                       />

// //                       <p className="text-gray-400 text-xs mt-1 text-right">
// //                         {(editForm.address || "").length}/500 characters
// //                       </p>
// //                     </div>
// //                   </div>
// //                 </div>

// //                 <div className="flex justify-end gap-4 pt-6">
// //                   <button
// //                     type="button"
// //                     onClick={() => {
// //                       setEditing(false);
// //                       setEditErrors({ name: "", phone: "" });
// //                       if (profile) {
// //                         setEditForm({
// //                           name: profile.name || "",
// //                           address: profile.address || "",
// //                           phone: profile.phone || "",
// //                         });
// //                       }
// //                     }}
// //                     className="px-8 py-3 border border-gray-300 rounded-2xl hover:bg-gray-50 transition-all font-medium"
// //                   >
// //                     Cancel
// //                   </button>
// //                   <button
// //                     type="submit"
// //                     disabled={saving}
// //                     className="px-8 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
// //                   >
// //                     {saving ? (
// //                       <Loader2 className="w-5 h-5 animate-spin" />
// //                     ) : (
// //                       <Save className="w-5 h-5" />
// //                     )}
// //                     {saving ? "Saving..." : "Save Changes"}
// //                   </button>
// //                 </div>
// //               </form>
// //             )}
// //           </div>
// //         </div>
// //       </div>

// //       {/* Change Password Modal */}
// //       {showChangePassword && (
// //         <div
// //           className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200"
// //           onClick={(e) => {
// //             if (e.target === e.currentTarget) setShowChangePassword(false);
// //           }}
// //         >
// //           <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200">
// //             <div className="p-6 border-b flex items-center justify-between">
// //               <h2 className="text-2xl font-semibold flex items-center gap-3">
// //                 <Shield className="text-purple-600" /> Change Password
// //               </h2>
// //               <button
// //                 onClick={() => setShowChangePassword(false)}
// //                 className="text-gray-400 hover:text-gray-600 transition-colors"
// //               >
// //                 <X size={28} />
// //               </button>
// //             </div>

// //             <div className="p-6 space-y-6">
// //               {/* Current Password */}
// //               <div>
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Current Password <span className="text-red-500">*</span>
// //                 </label>
// //                 <div className="relative">
// //                   <input
// //                     type={showCurrentPassword ? "text" : "password"}
// //                     value={passwordForm.currentPassword}
// //                     onChange={(e) => {
// //                       setPasswordForm({
// //                         ...passwordForm,
// //                         currentPassword: e.target.value,
// //                       });
// //                       if (passwordErrors.currentPassword) {
// //                         setPasswordErrors({
// //                           ...passwordErrors,
// //                           currentPassword: "",
// //                         });
// //                       }
// //                     }}
// //                     className={`w-full px-5 py-3 border rounded-2xl pr-12 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all ${passwordErrors.currentPassword ? "border-red-500" : "border-gray-300"}`}
// //                     placeholder="Enter current password"
// //                   />
// //                   <button
// //                     type="button"
// //                     onClick={() => setShowCurrentPassword(!showCurrentPassword)}
// //                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
// //                   >
// //                     {showCurrentPassword ? (
// //                       <EyeOff size={20} />
// //                     ) : (
// //                       <Eye size={20} />
// //                     )}
// //                   </button>
// //                 </div>
// //                 {passwordErrors.currentPassword && (
// //                   <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
// //                     <AlertCircle className="w-4 h-4" />{" "}
// //                     {passwordErrors.currentPassword}
// //                   </p>
// //                 )}
// //               </div>

// //               {/* New Password */}
// //               <div>
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   New Password <span className="text-red-500">*</span>
// //                 </label>
// //                 <div className="relative">
// //                   <input
// //                     type={showNewPassword ? "text" : "password"}
// //                     value={passwordForm.newPassword}
// //                     onChange={(e) => handleNewPasswordChange(e.target.value)}
// //                     className={`w-full px-5 py-3 border rounded-2xl pr-12 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all ${passwordErrors.newPassword ? "border-red-500" : "border-gray-300"}`}
// //                     placeholder="Enter new password"
// //                   />
// //                   <button
// //                     type="button"
// //                     onClick={() => setShowNewPassword(!showNewPassword)}
// //                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
// //                   >
// //                     {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
// //                   </button>
// //                 </div>
// //                 {passwordForm.newPassword && (
// //                   <div className="mt-2">
// //                     <div className="flex gap-1 h-1.5">
// //                       {[1, 2, 3, 4, 5].map((i) => (
// //                         <div
// //                           key={i}
// //                           className={`flex-1 rounded-full transition-all ${i <= passwordStrength.score ? passwordStrength.color : "bg-gray-200"}`}
// //                         />
// //                       ))}
// //                     </div>
// //                     <p
// //                       className={`text-xs mt-1 ${passwordStrength.color.replace("bg-", "text-")}`}
// //                     >
// //                       {passwordStrength.message}
// //                     </p>
// //                     <p className="text-gray-400 text-xs mt-1">
// //                       Minimum 8 characters, include uppercase, number & special
// //                       character
// //                     </p>
// //                   </div>
// //                 )}
// //                 {passwordErrors.newPassword && (
// //                   <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
// //                     <AlertCircle className="w-4 h-4" />{" "}
// //                     {passwordErrors.newPassword}
// //                   </p>
// //                 )}
// //               </div>

// //               {/* Confirm Password */}
// //               <div>
// //                 <label className="block text-sm font-medium text-gray-700 mb-2">
// //                   Confirm New Password <span className="text-red-500">*</span>
// //                 </label>
// //                 <div className="relative">
// //                   <input
// //                     type={showConfirmPassword ? "text" : "password"}
// //                     value={passwordForm.confirmPassword}
// //                     onChange={(e) => {
// //                       setPasswordForm({
// //                         ...passwordForm,
// //                         confirmPassword: e.target.value,
// //                       });
// //                       if (passwordErrors.confirmPassword) {
// //                         setPasswordErrors({
// //                           ...passwordErrors,
// //                           confirmPassword: "",
// //                         });
// //                       }
// //                     }}
// //                     className={`w-full px-5 py-3 border rounded-2xl pr-12 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all ${passwordErrors.confirmPassword ? "border-red-500" : "border-gray-300"}`}
// //                     placeholder="Confirm new password"
// //                   />
// //                   <button
// //                     type="button"
// //                     onClick={() => setShowConfirmPassword(!showConfirmPassword)}
// //                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
// //                   >
// //                     {showConfirmPassword ? (
// //                       <EyeOff size={20} />
// //                     ) : (
// //                       <Eye size={20} />
// //                     )}
// //                   </button>
// //                 </div>
// //                 {passwordErrors.confirmPassword && (
// //                   <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
// //                     <AlertCircle className="w-4 h-4" />{" "}
// //                     {passwordErrors.confirmPassword}
// //                   </p>
// //                 )}
// //               </div>
// //             </div>

// //             <div className="p-6 border-t bg-gray-50 rounded-b-3xl flex gap-4">
// //               <button
// //                 onClick={() => {
// //                   setShowChangePassword(false);
// //                   setPasswordForm({
// //                     currentPassword: "",
// //                     newPassword: "",
// //                     confirmPassword: "",
// //                   });
// //                   setPasswordErrors({
// //                     currentPassword: "",
// //                     newPassword: "",
// //                     confirmPassword: "",
// //                   });
// //                   setPasswordStrength({
// //                     score: 0,
// //                     message: "",
// //                     color: "bg-gray-200",
// //                   });
// //                 }}
// //                 className="flex-1 py-3 border border-gray-300 rounded-2xl hover:bg-gray-100 transition-all font-medium"
// //               >
// //                 Cancel
// //               </button>
// //               <button
// //                 onClick={handleChangePassword}
// //                 disabled={changingPassword}
// //                 className="flex-1 py-3 bg-purple-600 text-white rounded-2xl hover:bg-purple-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
// //               >
// //                 {changingPassword ? (
// //                   <Loader2 className="w-5 h-5 animate-spin" />
// //                 ) : (
// //                   <Lock className="w-5 h-5" />
// //                 )}
// //                 {changingPassword ? "Changing..." : "Change Password"}
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // };

// // export default ProfilePage;
