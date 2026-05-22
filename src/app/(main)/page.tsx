import { Metadata } from "next";
import { HeroBanner } from "@/components/home/HeroBanner";
import { QuickCategories } from "@/components/home/QuickCategories";
import { FlashSale } from "@/components/home/FlashSale";
import { PromoBanners } from "@/components/home/PromoBanners";
import { FeatureStrip } from "@/components/home/FeatureStrip";
import { ProductSection } from "@/components/home/ProductSection";
import { Flame, Gift, ShoppingBag, TrendingUp } from "lucide-react";

export const metadata: Metadata = {
  title: "Upayon - Premium Garment & Industrial Parts Bangladesh",
  description:
    "Shop premium garment spare parts and industrial essentials at Upayon Bangladesh. Fast delivery, guaranteed quality.",
};

// ✅ ISR - Revalidate every 5 minutes
// পেইজটা build time-এ একবার render হবে, তারপর প্রতি 5 মিনিটে background-এ update হবে
// User সবসময় cached HTML পাবে — কোনো loading নেই!
export const revalidate = 300; // 5 minutes

async function getHomePageData() {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

    // ✅ Server-side fetch with Next.js cache
    // এটা browser এ যাচ্ছে না — directly server থেকে API call হচ্ছে
    const res = await fetch(`${BASE_URL}/product/home-page`, {
      next: {
        revalidate: 300, // ISR: 5 minutes cache
        tags: ["homepage"], // cache tag for manual revalidation
      },
    });

    if (!res.ok) throw new Error("Failed to fetch homepage data");

    const json = await res.json();
    return json?.data ?? json;
  } catch (error) {
    console.error("Homepage data fetch failed:", error);
    // Return empty data — page still renders without crashing
    return {
      banners: { primary: [], secondary: [], popup: [] },
      categories: [],
      products: {
        newArrivals: [],
        trending: [],
        hot: [],
        featured: [],
      },
    };
  }
}

// ✅ SERVER COMPONENT - No useEffect, no useState, no loading spinner
// Data fetched at build time / ISR — instant HTML for the user

export default async function HomePage() {
  const homeData = await getHomePageData();

  return (
    <div>
      {/* HeroBanner gets data as props — no client-side fetch */}
      <HeroBanner
        bannersData={homeData.banners}
        categories={homeData.categories}
      />

      <QuickCategories categories={homeData.categories} />

      <ProductSection
        products={homeData.products?.newArrivals || []}
        title="New Arrivals"
        subtitle="Just In Stock"
        tag="new"
        icon={<ShoppingBag />}
      />

      {/* FlashSale needs live countdown — stays as Client Component with its own fetch */}
      <FlashSale />

      <ProductSection
        products={homeData.products?.trending || []}
        tag="trending"
        title="Trending Now"
        subtitle="Most loved by customers"
        icon={<TrendingUp className="h-5 w-5" />}
        className="bg-gray-100 border-y-2 border-yellow-500"
      />

      <ProductSection
        products={homeData.products?.hot || []}
        tag="hot"
        title="Hot Deals"
        subtitle="Limited time offers running fast"
        icon={<Flame className="h-5 w-5" />}
        className="bg-red-50 text-red-900"
      />

      <PromoBanners />

      <ProductSection
        products={homeData.products?.featured || []}
        tag="featured"
        title="Featured Picks"
        subtitle="Editor's choice products"
        icon={<Gift className="h-5 w-5" />}
      />

      <FeatureStrip />
    </div>
  );
}
