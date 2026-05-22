import { Metadata } from "next";
import ProductsClient from "./ProductsClient";

export const metadata: Metadata = {
  title: "All Products",
  description: "Browse all products at Upayon",
};

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    tag?: string;
    page?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    marketingTags?: string;
    campaign?: string;
  }>;
}

async function getShopData(
  searchParams: Awaited<ShopPageProps["searchParams"]>
) {
  const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

  try {
    if (searchParams.campaign) {
      const url = `${BASE_URL}/campaign/slug/${searchParams.campaign}`;
    
      const res = await fetch(url, { cache: "no-store" });
      const json = await res.json();
  
      const products = json?.data?.products ?? [];
      return { products, total: products.length, page: 1, pages: 1 };
    }

    const params = new URLSearchParams();
    if (searchParams.q)         params.set("q",           searchParams.q);
    if (searchParams.category)  params.set("category",    searchParams.category);
    if (searchParams.page)      params.set("page",        searchParams.page);
    if (searchParams.sort)      params.set("sort",        searchParams.sort);
    if (searchParams.minPrice)  params.set("minPrice",    searchParams.minPrice);
    if (searchParams.maxPrice)  params.set("maxPrice",    searchParams.maxPrice);

    const tag = searchParams.tag;
    const marketingTags = searchParams.marketingTags || tag;
    if (marketingTags) params.set("marketingTags", marketingTags);

    const res = await fetch(`${BASE_URL}/product?${params.toString()}`, {
      cache: "no-store",
    });

    if (!res.ok) throw new Error("Failed to fetch products");

    const json = await res.json();
    return json?.data ?? json;
  } catch (error) {
    console.error("❌ Shop page fetch failed:", error);
    return { products: [], total: 0, page: 1, pages: 1 };
  }
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const resolvedParams = await searchParams;
 
  const data = await getShopData(resolvedParams);
 

  return <ProductsClient initialData={data} searchParams={resolvedParams} />;
}


// import { Metadata } from "next";
// import ProductsClient from "./ProductsClient";

// export const metadata: Metadata = {
//   title: "All Products",
//   description: "Browse all products at Upayon",
// };

// export const dynamic = "force-dynamic";

// interface ShopPageProps {
//   searchParams: Promise<{
//     q?: string;
//     category?: string;
//     tag?: string;
//     page?: string;
//     sort?: string;
//     minPrice?: string;
//     maxPrice?: string;
//     marketingTags?: string;
//     campaign?: string; // ✅ NEW
//   }>;
// }

// async function getShopData(
//   searchParams: Awaited<ShopPageProps["searchParams"]>
// ) {
//   try {
//     const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
//     const params = new URLSearchParams();

//     if (searchParams.q)         params.set("q",         searchParams.q);
//     if (searchParams.category)  params.set("category",  searchParams.category);
//     if (searchParams.page)      params.set("page",       searchParams.page);
//     if (searchParams.sort)      params.set("sort",       searchParams.sort);
//     if (searchParams.minPrice)  params.set("minPrice",   searchParams.minPrice);
//     if (searchParams.maxPrice)  params.set("maxPrice",   searchParams.maxPrice);
//     if (searchParams.campaign)  params.set("campaign",   searchParams.campaign); // ✅ NEW

//     const tag = searchParams.tag;
//     const marketingTags = searchParams.marketingTags || tag;
//     if (marketingTags) {
//       params.set("marketingTags", marketingTags);
//     }

//     const res = await fetch(`${BASE_URL}/product?${params.toString()}`, {
//       cache: "no-store",
//     });

//     if (!res.ok) throw new Error("Failed to fetch products");

//     const json = await res.json();
//     return json?.data ?? json;
//   } catch (error) {
//     console.error("Shop page fetch failed:", error);
//     return { products: [], total: 0, page: 1, pages: 1 };
//   }
// }

// export default async function ShopPage({ searchParams }: ShopPageProps) {
//   const resolvedParams = await searchParams;
//   const data = await getShopData(resolvedParams);

//   return <ProductsClient initialData={data} searchParams={resolvedParams} />;
// }


// import { Metadata } from "next";
// import ProductsClient from "./ProductsClient";

// export const metadata: Metadata = {
//   title: "All Products",
//   description: "Browse all products at Upayon",
// };

// export const dynamic = "force-dynamic";

// interface ShopPageProps {
//   searchParams: Promise<{
//     q?: string;
//     category?: string;
//     tag?: string;
//     page?: string;
//     sort?: string;
//     minPrice?: string;
//     maxPrice?: string;
//     marketingTags?: string; // ✅ FIXED
//   }>;
// }

// async function getShopData(
//   searchParams: Awaited<ShopPageProps["searchParams"]>
// ) {
//   try {
//     const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
//     const params = new URLSearchParams();

//     if (searchParams.q) params.set("q", searchParams.q);
//     if (searchParams.category) params.set("category", searchParams.category);
//     if (searchParams.page) params.set("page", searchParams.page);
//     if (searchParams.sort) params.set("sort", searchParams.sort);
//     if (searchParams.minPrice) params.set("minPrice", searchParams.minPrice);
//     if (searchParams.maxPrice) params.set("maxPrice", searchParams.maxPrice);

//     // ✅ FIXED HERE (backend compatible)
//   const tag = searchParams.tag;
// const marketingTags = searchParams.marketingTags || tag;

// if (marketingTags) {
//   params.set("marketingTags", marketingTags);
// }

//     const res = await fetch(
//       `${BASE_URL}/product?${params.toString()}`,
//       {
//         cache: "no-store",
//       }
//     );

//     if (!res.ok) throw new Error("Failed to fetch products");

//     const json = await res.json();
//     return json?.data ?? json;
//   } catch (error) {
//     console.error("Shop page fetch failed:", error);
//     return { products: [], total: 0, page: 1, pages: 1 };
//   }
// }

// export default async function ShopPage({ searchParams }: ShopPageProps) {
//   const resolvedParams = await searchParams;

//   const data = await getShopData(resolvedParams);


//   return <ProductsClient initialData={data} searchParams={resolvedParams} />;
// }