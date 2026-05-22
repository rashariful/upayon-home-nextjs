import { TopBar } from "@/components/layout/TopBar";
import { MainNav } from "@/components/layout/MainNav";
import { CategoryNav } from "@/components/layout/CategoryNav";
import { Footer } from "@/components/layout/Footer";
import { MiniCart } from "@/components/shop/MiniCart";
import { QuickViewModal } from "@/components/shop/QuickViewModal";

// This is a SERVER COMPONENT - no useState here
// Interactive parts (MiniCart, QuickView) are Client Components inside
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopBar />
      {/* MainNav is Client Component (has useState for mobile menu) */}
      <MainNav />
      <CategoryNav />
      <main className="flex-1">{children}</main>
      <Footer />
      <MiniCart />
      <QuickViewModal />
    </div>
  );
}
