import { QuickCategories } from "@/components/home/QuickCategories";
import { FlashSale } from "@/components/home/FlashSale";

import { PromoBanners } from "@/components/home/PromoBanners";
import { FeatureStrip } from "@/components/home/FeatureStrip";
import { ProductSection } from "./Product/ProductSection";
import { Flame, Gift, ShoppingBag, Sparkles, Star, TrendingUp } from "lucide-react";
import HeroBanner from "./Banner/HeroBanner";

import { fetchAPI } from "@/lib/fetchAPI";
import { useEffect, useState } from "react";
import { CategorySidebar } from "@/components/layout/CategoryNav";
import HomePageSkeleton from "@/components/HomePageSkeleton";
const Index = () => {
const [homeData, setHomeData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getHomeData = async () => {
      try {
        // ⚡ ব্যাকএন্ডের নতুন এগ্রিগেটেড এপিআই এন্ডপয়েন্ট
        const res = await fetchAPI<any>("/product/home-page"); 
        
        if (res) setHomeData(res);
      } catch (err) {
        console.error("Failed to fetch home page data:", err);
      } finally {
        setLoading(false);
      }
    };
    getHomeData();
  }, []);

  if (loading) return <section className="container mx-auto">
    <HomePageSkeleton/>
  </section>;
  if (!homeData) return <div className="text-center py-20">No data found.</div>;

  
  return (
   
<div>
  {/* <HeroBanner/> */}
  <HeroBanner bannersData={homeData.banners} categories={homeData.categories} />


  <QuickCategories categories={homeData.categories} />

  {/* <ProductSection
    tag="new"
    title="New Arrivals"
    subtitle="Just landed fresh products"
    icon={<Sparkles className="h-5 w-5" />}
  /> */}

  <ProductSection 
        products={homeData.products?.newArrivals || []} 
        title="New Arrivals" 
        subtitle="Just In Stock" 
        tag="new"
        icon={<ShoppingBag/>} 
      />

  <FlashSale />
  {/* <CategorySidebar categories={homeData?.categories || []} /> */}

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

  {/* <ProductGrid
    title="Best Selling"
    subtitle="Top rated products this week"
    items={bestSelling}
    link="/shop"
    icon={<Star className="h-5 w-5" />}
  /> */}

  <ProductSection
    products={homeData.products?.featured || []} 
    tag="featured"
    title="Featured Picks"
    subtitle="Editor’s choice products"
    icon={<Gift className="h-5 w-5" />}
  />
</div>

  );
};

export default Index;



