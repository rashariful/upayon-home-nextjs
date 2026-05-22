"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { User, Package, MapPin, LogOut, Loader2 } from "lucide-react";

import ProfilePage from "./UserProfile/ProfilePage";
import UserOrder from "./UserOrder/UserOrderClient";

const Account = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Tab handling state
  const tab = searchParams.get("tab") || "profile";

  // 🔥 Fix 1: Hydration এবং Auth check এর জন্য ক্লায়েন্ট-সাইড মাউন্ট ট্র্যাকিং
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // 🔥 Fix 2: টোকেন না থাকলে বা ইউজার না থাকলে সরাসরি লগইন পেইজে পুশ করা
  useEffect(() => {
    if (isClient && !user) {
      // লোকালস্টোরেজে টোকেন না থাকলে ইউজারকে আটকে না রেখে লগইনে পাঠানো ভাল
      router.push("/login");
    }
  }, [user, isClient, router]);

  // ক্লায়েন্ট আর্কিটেকচার রেডি না হওয়া পর্যন্ত সেফ লোডার শো করানো (হোয়াইট স্ক্রিন বন্ধ করবে)
  if (!isClient || !user) {
    return (
      <div className="h-[60vh] w-full grid place-items-center">
        <div className="text-center space-y-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
          <p className="text-sm text-muted-foreground animate-pulse">Loading profile settings...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "profile", label: "My Profile", icon: User },
    { id: "orders", label: "My Orders", icon: Package },
    { id: "addresses", label: "Addresses", icon: MapPin },
  ];

  const handleTabChange = (tabId: string) => {
    router.push(`/account?tab=${tabId}`, { scroll: false });
  };

  return (
    <div>
      <div className="container mx-auto py-10 px-4">
        <h1 className="text-3xl font-extrabold mb-2">My Account</h1>
        <p className="text-muted-foreground mb-8">
          Hello, <span className="font-semibold text-foreground">{user?.name}</span>
        </p>

        <div className="grid lg:grid-cols-[260px_1fr] gap-8">
          <aside className="bg-card rounded-2xl border border-border p-2 h-fit">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => handleTabChange(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  tab === id
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}

            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors mt-2 border-t border-border cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </aside>

          <div className="bg-card rounded-2xl border border-border p-6 md:p-8">
            {tab === "profile" && <ProfilePage />}
            {tab === "orders" && <UserOrder />}
            {tab === "addresses" && (
              <div className="text-muted-foreground text-sm">Addresses content coming soon...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Account;