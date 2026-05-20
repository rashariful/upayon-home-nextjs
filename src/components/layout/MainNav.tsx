import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  Search,
  Heart,
  ShoppingCart,
  Menu,
  User,
  LogIn,
  Package,
  LogOut,
  Settings,
  Home,
  Compass,
  X,
} from "lucide-react";
import logo from "@/assets/logo.png";
import { useShop } from "@/context/ShopContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "../ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const MainNav = ({ onMenuToggle }: { onMenuToggle: () => void }) => {
  const { cartCount, wishlist, setMiniCartOpen } = useShop();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/shop${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    setMobileSearchOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      {/* ───────────────────────────────────────────
          DESKTOP NAVBAR  (hidden on mobile/tablet)
      ─────────────────────────────────────────── */}
      <div className="hidden lg:block bg-white sticky top-0 z-40 shadow-md">
        <div className="container">
          <div className="flex items-center justify-between gap-4 h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center shrink-0">
              <img
                src={logo}
                alt="UPAYON"
                className="h-16 w-auto object-contain"
              />
            </Link>

            {/* Desktop Navigation Links */}
            <div className="flex items-center gap-6 ml-8">
              {[
                { name: "Home", path: "/" },
                { name: "Shop", path: "/shop" },
                { name: "Campaign", path: "/campaign" },
                { name: "Hot Deals", path: "/hot-deals" },
                { name: "New Arrivals", path: "/new-arrivals" },
                { name: "Trending", path: "/trending" },
                { name: "Featured", path: "/featured" },
              ].map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className="text-gray-700 hover:text-primary font-medium transition-colors text-sm whitespace-nowrap"
                >
                  {item.name}
                </Link>
              ))}
            </div>

            {/* Search Bar */}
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
                to="/wishlist"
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
                        <Link to="/account?tab=orders">
                          <Package className="h-4 w-4 mr-2" />
                          My Orders
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/account?tab=profile">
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
                        <Link to="/login">
                          <LogIn className="h-4 w-4 mr-2" />
                          Login
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/register">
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

      {/* ───────────────────────────────────────────
          MOBILE TOP BAR  (hidden on desktop)
          Shows: Logo  |  Search Bar
      ─────────────────────────────────────────── */}
      <div className="lg:hidden bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-4">
          <div className="flex items-center gap-3 h-14">
            {/* Logo */}
            <Link to="/" className="shrink-0">
              <img
                src={logo}
                alt="UPAYON"
                className="h-10 w-auto object-contain"
              />
            </Link>

            {/* Search Bar — takes remaining space */}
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

      {/* ───────────────────────────────────────────
          MOBILE BOTTOM NAVBAR  (hidden on desktop)
          Icons: Home | Explore | Cart | Wishlist | Account
      ─────────────────────────────────────────── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-[0_-2px_12px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around h-16 px-2">

          {/* Home */}
          <Link
            to="/"
            className="flex flex-col items-center gap-0.5 min-w-[56px] py-1 group"
          >
            <Home className="h-5 w-5 text-gray-500 group-hover:text-primary transition-colors" />
            <span className="text-[10px] text-gray-500 group-hover:text-primary transition-colors font-medium">
              Home
            </span>
          </Link>

          {/* Explore / Shop */}
          <Link
            to="/shop"
            className="flex flex-col items-center gap-0.5 min-w-[56px] py-1 group"
          >
            <Compass className="h-5 w-5 text-gray-500 group-hover:text-primary transition-colors" />
            <span className="text-[10px] text-gray-500 group-hover:text-primary transition-colors font-medium">
              Explore
            </span>
          </Link>

          {/* Cart — center pill button */}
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
            <span className="text-[10px] text-gray-500 group-hover:text-primary transition-colors font-medium mt-0.5">
              Cart
            </span>
          </button>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="flex flex-col items-center gap-0.5 min-w-[56px] py-1 group relative"
          >
            <Heart className="h-5 w-5 text-gray-500 group-hover:text-primary transition-colors" />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-2 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
            <span className="text-[10px] text-gray-500 group-hover:text-primary transition-colors font-medium">
              Wishlist
            </span>
          </Link>

          {/* Account */}
          <Link
            to={isAuthenticated ? "/account?tab=profile" : "/login"}
            className="flex flex-col items-center gap-0.5 min-w-[56px] py-1 group"
          >
            {isAuthenticated ? (
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white font-bold text-[10px]">
                {user?.name?.charAt(0) || "U"}
              </div>
            ) : (
              <User className="h-5 w-5 text-gray-500 group-hover:text-primary transition-colors" />
            )}
            <span className="text-[10px] text-gray-500 group-hover:text-primary transition-colors font-medium">
              {isAuthenticated ? "Account" : "Sign In"}
            </span>
          </Link>
        </div>

        {/* Safe area spacer for iPhone home indicator */}
        <div className="h-safe-area-inset-bottom" />
      </nav>

      {/* Bottom padding so page content isn't hidden behind mobile bottom nav */}
      <div className="lg:hidden h-16" />
    </>
  );
};


// import { Link, useNavigate } from "react-router-dom";
// import { useState } from "react";
// import {
//   Search,
//   Heart,
//   ShoppingCart,
//   Menu,
//   User,
//   LogIn,
//   Package,
//   LogOut,
//   Settings,
//   Phone,
//   MapPin,
//   X,
// } from "lucide-react";
// import logo from "@/assets/logo.png";
// import { useShop } from "@/context/ShopContext";
// import { useAuth } from "@/context/AuthContext";
// import { Button } from "../ui/button";

// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";

// export const MainNav = ({ onMenuToggle }: { onMenuToggle: () => void }) => {
//   const { cartCount, wishlist, setMiniCartOpen } = useShop();
//   const { isAuthenticated, user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [q, setQ] = useState("");
//   const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

//   const onSearch = (e: React.FormEvent) => {
//     e.preventDefault();
//     navigate(`/shop${q ? `?q=${encodeURIComponent(q)}` : ""}`);
//     setMobileSearchOpen(false);
//   };

//   const handleLogout = () => {
//     logout();
//     navigate("/");
//   };

//   return (
//     <>

//       <div className="bg-white sticky top-0 z-40 shadow-md">
//         <div className="container">
//           {/* Main Header Row */}
//           <div className="flex items-center justify-between gap-4 h-16 md:h-20">
//             {/* Menu Button (Mobile) */}
//             <button
//               onClick={onMenuToggle}
//               className="lg:hidden p-2 -ml-2 rounded-md hover:bg-gray-100 transition-colors"
//               aria-label="Open menu"
//             >
//               <Menu className="h-5 w-5" />
//             </button>

//             {/* Logo */}
//             <Link to="/" className="flex items-center shrink-0">
//               <img
//                 src={logo}
//                 alt="UPAYON"
//                 className="h-12 md:h-16 w-auto object-contain"
//               />
//             </Link>

//             {/* Desktop Navigation */}
//             <div className="hidden lg:flex items-center gap-6 ml-8">
//               {[
//                 { name: "Home", path: "/" },
//                 { name: "Shop", path: "/shop" },
//                 { name: "Hot Deals", path: "/hot-deals" },
//                 { name: "New Arrivals", path: "/new-arrivals" },
//                 { name: "Trending", path: "/trending" },
//                 { name: "Featured", path: "/featured" },
//               ].map((item) => (
//                 <Link
//                   key={item.name}
//                   to={item.path}
//                   className="text-gray-700 hover:text-primary font-medium transition-colors text-sm whitespace-nowrap"
//                 >
//                   {item.name}
//                 </Link>
//               ))}
//             </div>

//             {/* Search Bar (Desktop) */}
//             <form
//               onSubmit={onSearch}
//               className="hidden md:flex flex-1 max-w-md ml-4"
//             >
//               <div className="relative w-full">
//                 <input
//                   value={q}
//                   onChange={(e) => setQ(e.target.value)}
//                   placeholder="I am shopping for..."
//                   className="w-full h-10 px-4 pr-12 rounded-lg border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:border-primary focus:bg-white transition-colors"
//                 />
//                 <button
//                   type="submit"
//                   className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 rounded-md bg-primary text-white grid place-items-center hover:bg-primary/90 transition-colors"
//                 >
//                   <Search className="h-4 w-4" />
//                 </button>
//               </div>
//             </form>

//             {/* Right Actions */}
//             <div className="flex items-center gap-2 sm:gap-3">
//               {/* Mobile Search Toggle */}
//               <button
//                 onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
//                 className="md:hidden p-2 rounded-md hover:bg-gray-100 transition-colors"
//               >
//                 <Search className="h-5 w-5" />
//               </button>

//               {/* Wishlist */}
//               <Link
//                 to="/wishlist"
//                 className="hidden sm:flex items-center gap-1.5 p-2 rounded-md hover:bg-gray-100 transition-colors relative"
//               >
//                 <Heart className="h-5 w-5" />
//                 {wishlist.length > 0 && (
//                   <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
//                     {wishlist.length}
//                   </span>
//                 )}
//                 <span className="hidden lg:inline text-sm text-gray-700">
//                   Wishlist
//                 </span>
//               </Link>

//               {/* User Dropdown */}
//               <DropdownMenu>
//                 <DropdownMenuTrigger asChild>
//                   <Button
//                     variant="ghost"
//                     size="sm"
//                     className="hidden sm:flex gap-1.5 h-9 px-2 rounded-lg hover:bg-gray-100"
//                   >
//                     {isAuthenticated ? (
//                       <div className="w-7 h-7 rounded-full bg-gradient-to-r from-primary to-primary/70 flex items-center justify-center text-white font-semibold text-sm">
//                         {user?.name?.charAt(0) || "U"}
//                       </div>
//                     ) : (
//                       <User className="h-5 w-5" />
//                     )}
//                     <span className="hidden lg:inline text-sm text-gray-700">
//                       {isAuthenticated ? "Account" : "Sign In"}
//                     </span>
//                   </Button>
//                 </DropdownMenuTrigger>

//                 <DropdownMenuContent align="end" className="w-56">
//                   {isAuthenticated ? (
//                     <>
//                       <DropdownMenuLabel>
//                         <div className="flex flex-col">
//                           <span>{user?.name}</span>
//                           <span className="text-xs font-normal text-muted-foreground">
//                             {user?.email}
//                           </span>
//                         </div>
//                       </DropdownMenuLabel>
//                       <DropdownMenuSeparator />
//                       <DropdownMenuItem asChild>
//                         <Link to="/account?tab=orders">
//                           <Package className="h-4 w-4 mr-2" />
//                           My Orders
//                         </Link>
//                       </DropdownMenuItem>
//                       <DropdownMenuItem asChild>
//                         <Link to="/account?tab=profile">
//                           <Settings className="h-4 w-4 mr-2" />
//                           My Profile
//                         </Link>
//                       </DropdownMenuItem>
//                       <DropdownMenuSeparator />
//                       <DropdownMenuItem onClick={handleLogout}>
//                         <LogOut className="h-4 w-4 mr-2" />
//                         Logout
//                       </DropdownMenuItem>
//                     </>
//                   ) : (
//                     <>
//                       <DropdownMenuLabel>My Account</DropdownMenuLabel>
//                       <DropdownMenuSeparator />
//                       <DropdownMenuItem asChild>
//                         <Link to="/login">
//                           <LogIn className="h-4 w-4 mr-2" />
//                           Login
//                         </Link>
//                       </DropdownMenuItem>
//                       <DropdownMenuItem asChild>
//                         <Link to="/register">
//                           <User className="h-4 w-4 mr-2" />
//                           Register
//                         </Link>
//                       </DropdownMenuItem>
//                     </>
//                   )}
//                 </DropdownMenuContent>
//               </DropdownMenu>

//               {/* Cart */}
//               <button
//                 onClick={() => setMiniCartOpen(true)}
//                 className="relative p-2 rounded-md hover:bg-gray-100 transition-colors"
//               >
//                 <ShoppingCart className="h-5 w-5" />
//                 {cartCount > 0 && (
//                   <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center">
//                     {cartCount}
//                   </span>
//                 )}
//               </button>
//             </div>
//           </div>

//           {/* Mobile Search Dropdown */}
//           {mobileSearchOpen && (
//             <div className="md:hidden py-3 border-t border-gray-100">
//               <form onSubmit={onSearch} className="flex gap-2">
//                 <div className="relative flex-1">
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
//                   <input
//                     value={q}
//                     onChange={(e) => setQ(e.target.value)}
//                     placeholder="I am shopping for..."
//                     className="w-full h-10 pl-9 pr-4 rounded-lg border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:border-primary focus:bg-white"
//                     autoFocus
//                   />
//                 </div>
//                 <button
//                   type="submit"
//                   className="px-4 h-10 rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary/90"
//                 >
//                   Search
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setMobileSearchOpen(false)}
//                   className="p-2 rounded-lg hover:bg-gray-100"
//                 >
//                   <X className="h-5 w-5" />
//                 </button>
//               </form>
//             </div>
//           )}
//         </div>
//       </div>
//     </>
//   );
// };

// // import { Link, useNavigate } from "react-router-dom";
// // import { useState } from "react";
// // import {
// //   Search,
// //   Heart,
// //   ShoppingCart,
// //   Menu,
// //   User,
// //   LogIn,
// //   Package,
// //   MapPin,
// //   LogOut,
// //   Settings,
// // } from "lucide-react";
// // import { Logo } from "@/components/Logo";
// // import logo from "@/assets/logo.png"
// // import { useShop } from "@/context/ShopContext";
// // import { useAuth } from "@/context/AuthContext"; // Assuming you have an AuthContext
// // import { Button } from "../ui/button";

// // import {
// //   DropdownMenu,
// //   DropdownMenuContent,
// //   DropdownMenuItem,
// //   DropdownMenuLabel,
// //   DropdownMenuSeparator,
// //   DropdownMenuTrigger,
// // } from "@/components/ui/dropdown-menu";
// // import { Avatar } from "antd";

// // export const MainNav = ({ onMenuToggle }: { onMenuToggle: () => void }) => {
// //   const { cartCount, wishlist, setMiniCartOpen } = useShop();
// //   const { isAuthenticated, user, logout } = useAuth(); // Add auth hook
// //   const navigate = useNavigate();
// //   const [q, setQ] = useState("");

// //   const onSearch = (e: React.FormEvent) => {
// //     e.preventDefault();
// //     navigate(`/shop${q ? `?q=${encodeURIComponent(q)}` : ""}`);
// //   };

// //   const handleLogout = () => {
// //     logout();
// //     navigate("/");
// //   };

// //   return (
// //     <div className="bg-card sticky top-0 z-40 shadow-soft">
// //       <div className="container flex items-center gap-6 h-20">
// //         <button
// //           onClick={onMenuToggle}
// //           className="lg:hidden p-2 -ml-2 rounded-md hover:bg-muted transition-colors"
// //           aria-label="Open menu"
// //         >
// //           <Menu className="h-6 w-6" />
// //         </button>

        
// //  <Link to="/" className="flex items-center gap-2 group">
// //             <div className="w-24 h-24  sm:w-28 sm:h-28 md:w-32 md:h-32 lg:w-40 lg:h-40 transition-transform group-hover:scale-105">
// //               <img
// //                 src={logo}
// //                 alt="SB Global Education"
// //                 className="w-28 h-[120px] object-contain border rounded-b-sm  shadow bg-white"
// //               />
// //             </div>
// //           </Link>

// //         <form
// //           onSubmit={onSearch}
// //           className="hidden md:flex flex-1 max-w-3xl mx-auto"
// //         >
// //           <input
// //             value={q}
// //             onChange={(e) => setQ(e.target.value)}
// //             placeholder="I am shopping for..."
// //             className="flex-1 h-12 px-5 rounded-l-md border border-border bg-background text-sm focus:outline-none focus:border-primary"
// //           />
// //           <button
// //             type="submit"
// //             className="h-12 w-14 rounded-r-md bg-primary text-secondary-foreground grid place-items-center hover:bg-primary/90 transition-colors"
// //             aria-label="Search"
// //           >
// //             <Search className="h-5 w-5" />
// //           </button>
// //         </form>

// //         <div className="flex items-center gap-6 ml-auto">
// //           <DropdownMenu>
// //             <DropdownMenuTrigger asChild>
// //               <Button
// //                 variant="ghost"
// //                 size="sm"
// //                 className="hidden md:flex gap-2 h-11 px-3"
// //               >
// //                 {isAuthenticated ? (
// //                   // Only show profile image when logged in
// //                   <div className="relative">
// //                     {user?.thumbnail ? (
// //                       <img
// //                         src={user.thumbnail}
// //                         alt={user.name}
// //                         className="w-8 h-8 rounded-full object-cover border-2 border-primary"
// //                       />
// //                     ) : (
// //                       <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-purple-600 flex items-center justify-center text-white font-semibold">
// //                         {user?.name?.charAt(0) || "U"}
// //                       </div>
// //                     )}
// //                   </div>
// //                 ) : (
// //                   // Show account icon with text when logged out
// //                   <>
// //                     <User className="h-5 w-5" />
// //                     <div className="text-left leading-tight">
// //                       <div className="text-[10px] text-muted-foreground">
// //                         Account
// //                       </div>
// //                       <div className="text-xs font-semibold">Sign In</div>
// //                     </div>
// //                   </>
// //                 )}
// //               </Button>
// //             </DropdownMenuTrigger>

// //             <DropdownMenuContent align="end" className="w-56">
// //               {isAuthenticated ? (
// //                 <>
// //                   <DropdownMenuLabel>
// //                     <div className="flex flex-col">
// //                       <span>{user?.name}</span>
// //                       <span className="text-xs font-normal text-muted-foreground">
// //                         {user?.email}
// //                       </span>
// //                     </div>
// //                   </DropdownMenuLabel>
// //                   <DropdownMenuSeparator />

// //                   <DropdownMenuItem asChild>
// //                     <Link to="/account?tab=orders">
// //                       <Package className="h-4 w-4 mr-2" />
// //                       My Orders
// //                     </Link>
// //                   </DropdownMenuItem>

                 

// //                   <DropdownMenuItem asChild>
// //                     <Link to="/account?tab=profile">
// //                       <Settings className="h-4 w-4 mr-2" />
// //                       My Profile
// //                     </Link>
// //                   </DropdownMenuItem>

// //                   <DropdownMenuSeparator />

// //                   <DropdownMenuItem onClick={handleLogout}>
// //                     <LogOut className="h-4 w-4 mr-2" />
// //                     Logout
// //                   </DropdownMenuItem>
// //                 </>
// //               ) : (
// //                 <>
// //                   <DropdownMenuLabel>My Account</DropdownMenuLabel>
// //                   <DropdownMenuSeparator />

// //                   <DropdownMenuItem asChild>
// //                     <Link to="/login">
// //                       <LogIn className="h-4 w-4 mr-2" />
// //                       Login
// //                     </Link>
// //                   </DropdownMenuItem>

// //                   <DropdownMenuItem asChild>
// //                     <Link to="/register">
// //                       <User className="h-4 w-4 mr-2" />
// //                       Register
// //                     </Link>
// //                   </DropdownMenuItem>
// //                 </>
// //               )}
// //             </DropdownMenuContent>
// //           </DropdownMenu>

// //           <Link
// //             to="/wishlist"
// //             className="hidden md:flex flex-col items-center gap-0.5 text-xs text-muted-foreground hover:text-primary transition-colors"
// //           >
// //             <div className="relative">
// //               <Heart className="h-6 w-6" />
// //               <span className="absolute -top-2 -right-2 h-5 min-w-5 px-1 rounded-full bg-primary text-secondary-foreground text-[10px] font-bold grid place-items-center">
// //                 {wishlist.length}
// //               </span>
// //             </div>
// //             <span>Wishlist</span>
// //           </Link>

// //           <button
// //             onClick={() => setMiniCartOpen(true)}
// //             className="flex flex-col items-center gap-0.5 text-xs text-muted-foreground hover:text-primary transition-colors"
// //             aria-label="Cart"
// //           >
// //             <div className="relative">
// //               <ShoppingCart className="h-6 w-6" />
// //               <span className="absolute -top-2 -right-2 h-5 min-w-5 px-1 rounded-full bg-primary text-secondary-foreground text-[10px] font-bold grid place-items-center">
// //                 {cartCount}
// //               </span>
// //             </div>
// //             <span>Cart</span>
// //           </button>
// //         </div>
// //       </div>

// //       {/* Mobile search */}
// //       <form onSubmit={onSearch} className="md:hidden container pb-3 flex">
// //         <input
// //           value={q}
// //           onChange={(e) => setQ(e.target.value)}
// //           placeholder="I am shopping for..."
// //           className="flex-1 h-10 px-4 rounded-l-md border border-border bg-background text-sm focus:outline-none"
// //         />
// //         <button
// //           type="submit"
// //           className="h-10 w-12 rounded-r-md bg-primary text-secondary-foreground grid place-items-center"
// //         >
// //           <Search className="h-4 w-4" />
// //         </button>
// //       </form>
// //     </div>
// //   );
// // };
