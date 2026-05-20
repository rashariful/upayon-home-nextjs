import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { User, Package, MapPin, LogOut } from "lucide-react";

import ProfilePage from "./UserProfile/ProfilePage";
import UserOrder from "./UserOrder/UserOrder";

const Account = () => {
  const { user, logout } = useAuth(); // loading বা Navigate সরিয়ে ফেলা হয়েছে
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "profile";

  // ইউজার না থাকলে এরর এড়াতে একটি সেফটি চেক (রিডাইরেক্ট নয়)
  if (!user) return null; 

  const tabs = [
    { id: "profile", label: "My Profile", icon: User },
    { id: "orders", label: "My Orders", icon: Package },
    { id: "addresses", label: "Addresses", icon: MapPin },
  ];

  return (
    <div className="container py-10">
      <h1 className="text-3xl font-extrabold mb-2">My Account</h1>
      <p className="text-muted-foreground mb-8">
        Hello, <span className="font-semibold text-foreground">{user.name}</span>
      </p>

      <div className="grid lg:grid-cols-[260px_1fr] gap-8">
        <aside className="bg-card rounded-2xl border border-border p-2 h-fit">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setParams({ tab: id })}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                tab === id ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors mt-2 border-t border-border"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </aside>

        <div className="bg-card rounded-2xl border border-border p-6 md:p-8">
          {tab === "profile" && <ProfilePage />}
          {tab === "orders" && <UserOrder />}
        </div>
      </div>
    </div>
  );
};

export default Account;

// import { useState } from "react";
// import { Navigate, Link, useSearchParams } from "react-router-dom";

// import { useAuth } from "@/context/AuthContext";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { User, Package, MapPin, LogOut, ShoppingBag } from "lucide-react";
// import UserProfile from "./UserProfile/UserProfile";
// import ProfilePage from "./UserProfile/ProfilePage";
// import UserOrder from "./UserOrder/UserOrder";



// const Account = () => {
//   const { user, orders, logout, updateProfile } = useAuth();
//   const [params, setParams] = useSearchParams();
//   const tab = params.get("tab") ?? "profile";

//   const [form, setForm] = useState({
//     name: user?.name ?? "",
//     email: user?.email ?? "",
//     phone: user?.phone ?? "",
//     address: user?.address ?? "",
//   });

//   if (!user) return <Navigate to="/login" replace />;

//   const tabs = [
//     { id: "profile", label: "My Profile", icon: User },
//     { id: "orders", label: "My Orders", icon: Package },
//     { id: "addresses", label: "Addresses", icon: MapPin },
//   ];

//   return (
//     <div>
//       <div className="container py-10">
//         <h1 className="text-3xl font-extrabold mb-2">My Account</h1>

//         <p className="text-muted-foreground mb-8">
//           Hello,{" "}
//           <span className="font-semibold text-foreground">
//             {user.name}
//           </span>
//         </p>

//         <div className="grid lg:grid-cols-[260px_1fr] gap-8">
//           <aside className="bg-card rounded-2xl border border-border p-2 h-fit">
//             {tabs.map(({ id, label, icon: Icon }) => (
//               <button
//                 key={id}
//                 onClick={() => setParams({ tab: id })}
//                 className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
//                   tab === id
//                     ? "bg-primary text-primary-foreground"
//                     : "hover:bg-muted"
//                 }`}
//               >
//                 <Icon className="h-4 w-4" />
//                 {label}
//               </button>
//             ))}

//             <button
//               onClick={logout}
//               className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors mt-2 border-t border-border"
//             >
//               <LogOut className="h-4 w-4" />
//               Sign Out
//             </button>
//           </aside>

//           <div className="bg-card rounded-2xl border border-border p-6 md:p-8">
            
//             {/* Profile Component */}
//           {/* Profile */}
// {tab === "profile" && <ProfilePage />}

//             {/* Orders */}
//            {tab === "orders" && <UserOrder />}

           
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Account;