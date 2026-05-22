"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Search,
  Heart,
  ShoppingCart,
  User,
  LogIn,
  Package,
  LogOut,
  Settings,
  Home,
  Compass,
  Menu,
} from "lucide-react";
import Image from "next/image";
import { useShop } from "@/context/ShopContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function MainNav() {
  const { cartCount, wishlist, setMiniCartOpen } = useShop();
  const { isAuthenticated, user, logout } = useAuth();
  const router = useRouter();
  const [q, setQ] = useState("");

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/products${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <>
      {/* ── DESKTOP NAV ── */}
      <div className="hidden lg:block bg-white sticky top-0 z-40 shadow-md">
        <div className="container">
          <div className="flex items-center justify-between gap-4 h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center shrink-0">
              <Image
                src="/logo.png"
                alt="UPAYON"
                width={120}
                height={64}
                className="h-16 w-auto object-contain"
                priority
              />
            </Link>

            {/* Nav Links */}
            <div className="flex items-center gap-6 ml-8">
              {[
                { name: "Home", path: "/" },
                { name: "Products", path: "/products" },
                { name: "Campaigns", path: "/campaigns" },
                { name: "Hot Deals", path: "/products?=hot" },
                { name: "New Arrivals", path: "/products?tag=new" },
                { name: "Trending", path: "/products?=trending" },
                { name: "Featured", path: "/products?=featured" },
              ].map((item) => (
                <Link
                  key={item.name}
                  href={item.path}
                  className="text-gray-700 hover:text-primary font-medium transition-colors text-sm whitespace-nowrap"
                >
                  {item.name}
                </Link>
              ))}
            </div>

            {/* Search */}
            <form onSubmit={onSearch} className="flex flex-1 max-w-md ml-4">
              <div className="relative w-full">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="I am shopping for..."
                  className="w-full h-10 px-4 pr-12 rounded-lg border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:border-primary focus:bg-white transition-colors"
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 rounded-md bg-primary text-white grid place-items-center hover:bg-primary/90 transition-colors"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="flex items-center gap-1.5 p-2 rounded-md hover:bg-gray-100 transition-colors relative"
              >
                <Heart className="h-5 w-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
                <span className="text-sm text-gray-700">Wishlist</span>
              </Link>

              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex gap-1.5 h-9 px-2 rounded-lg hover:bg-gray-100"
                  >
                    {isAuthenticated ? (
                      <div className="w-7 h-7 rounded-full bg-gradient-to-r from-primary to-primary/70 flex items-center justify-center text-white font-semibold text-sm">
                        {user?.name?.charAt(0) || "U"}
                      </div>
                    ) : (
                      <User className="h-5 w-5" />
                    )}
                    <span className="text-sm text-gray-700">
                      {isAuthenticated ? "Account" : "Sign In"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {isAuthenticated ? (
                    <>
                      <DropdownMenuLabel>
                        <div className="flex flex-col">
                          <span>{user?.name}</span>
                          <span className="text-xs font-normal text-muted-foreground">
                            {user?.email}
                          </span>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/account?tab=orders">
                          <Package className="h-4 w-4 mr-2" />
                          My Orders
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/account?tab=profile">
                          <Settings className="h-4 w-4 mr-2" />
                          My Profile
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuLabel>My Account</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/login">
                          <LogIn className="h-4 w-4 mr-2" />
                          Login
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/register">
                          <User className="h-4 w-4 mr-2" />
                          Register
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Cart */}
              <button
                onClick={() => setMiniCartOpen(true)}
                className="relative p-2 rounded-md hover:bg-gray-100 transition-colors"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── MOBILE TOP BAR ── */}
      <div className="lg:hidden bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-4">
          <div className="flex items-center gap-3 h-14">
            <Link href="/" className="shrink-0">
              <Image
                src="/logo.png"
                alt="UPAYON"
                width={80}
                height={40}
                className="h-10 w-auto object-contain"
                priority
              />
            </Link>
            <form onSubmit={onSearch} className="flex-1">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="I am shopping for..."
                  className="w-full h-9 pl-9 pr-4 rounded-full border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:border-primary focus:bg-white transition-colors"
                />
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* ── MOBILE BOTTOM NAV ── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-[0_-2px_12px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around h-16 px-2">
          <Link href="/" className="flex flex-col items-center gap-0.5 min-w-[56px] py-1 group">
            <Home className="h-5 w-5 text-gray-500 group-hover:text-primary transition-colors" />
            <span className="text-[10px] text-gray-500 group-hover:text-primary font-medium">Home</span>
          </Link>

          <Link href="/products" className="flex flex-col items-center gap-0.5 min-w-[56px] py-1 group">
            <Compass className="h-5 w-5 text-gray-500 group-hover:text-primary transition-colors" />
            <span className="text-[10px] text-gray-500 group-hover:text-primary font-medium">Explore</span>
          </Link>

          <button
            onClick={() => setMiniCartOpen(true)}
            className="flex flex-col items-center gap-0.5 min-w-[56px] py-1 group relative -mt-4"
          >
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/40 group-hover:bg-primary/90 transition-colors">
              <ShoppingCart className="h-5 w-5 text-white" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-2 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[10px] text-gray-500 group-hover:text-primary font-medium mt-0.5">Cart</span>
          </button>

          <Link href="/wishlist" className="flex flex-col items-center gap-0.5 min-w-[56px] py-1 group relative">
            <Heart className="h-5 w-5 text-gray-500 group-hover:text-primary transition-colors" />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-2 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
            <span className="text-[10px] text-gray-500 group-hover:text-primary font-medium">Wishlist</span>
          </Link>

          <Link
            href={isAuthenticated ? "/account?tab=profile" : "/login"}
            className="flex flex-col items-center gap-0.5 min-w-[56px] py-1 group"
          >
            {isAuthenticated ? (
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white font-bold text-[10px]">
                {user?.name?.charAt(0) || "U"}
              </div>
            ) : (
              <User className="h-5 w-5 text-gray-500 group-hover:text-primary transition-colors" />
            )}
            <span className="text-[10px] text-gray-500 group-hover:text-primary font-medium">
              {isAuthenticated ? "Account" : "Sign In"}
            </span>
          </Link>
        </div>
        <div className="h-safe-area-inset-bottom" />
      </nav>

      {/* Bottom padding for mobile */}
      <div className="lg:hidden h-16" />
    </>
  );
}
