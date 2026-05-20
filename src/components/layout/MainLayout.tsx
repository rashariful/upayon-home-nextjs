import { Outlet } from "react-router-dom";
import { useState } from "react";

import { TopBar } from "./TopBar";
import { MainNav } from "./MainNav";
import { CategoryNav } from "./CategoryNav";
import { Footer } from "./Footer";
import { MiniCart } from "@/components/shop/MiniCart";
import { QuickViewModal } from "@/components/shop/QuickViewModal";
import { LiveChat } from "@/components/LiveChat";
// import PopupModal from "../PopupModal";

const MainLayout = () => {
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopBar />
      <MainNav onMenuToggle={() => setMobileMenu(true)} />
      <CategoryNav
        mobileOpen={mobileMenu}
        onClose={() => setMobileMenu(false)}
      />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
      <MiniCart />
      <QuickViewModal />
      {/* <LiveChat /> */}
            {/* <PopupModal />  */}

    </div>
  );
};

export default MainLayout;

// import { ReactNode, useState } from "react";
// import { TopBar } from "./TopBar";
// import { MainNav } from "./MainNav";
// import { CategoryNav } from "./CategoryNav";
// import { Footer } from "./Footer";
// import { MiniCart } from "@/components/shop/MiniCart";
// import { QuickViewModal } from "@/components/shop/QuickViewModal";
// import { LiveChat } from "@/components/LiveChat";

// export const Layout = ({ children }: { children: ReactNode }) => {
//   const [mobileMenu, setMobileMenu] = useState(false);
//   return (
//     <div className="min-h-screen flex flex-col bg-background">
//       <TopBar />
//       <MainNav onMenuToggle={() => setMobileMenu(true)} />
//       <CategoryNav mobileOpen={mobileMenu} onClose={() => setMobileMenu(false)} />
//       <main className="flex-1">{children}</main>
//       <Footer />
//       <MiniCart />
//       <QuickViewModal />
//       <LiveChat />
//     </div>
//   );
// };
