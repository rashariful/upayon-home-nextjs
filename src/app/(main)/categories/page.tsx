import { Metadata } from "next";
import { CategoriesClient } from "@/components/shop/CategoriesClient";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse all product categories at Upayon",
};

export const revalidate = 3600; // 1 hour ISR (categories change rarely)

async function getCategories() {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
    const res = await fetch(`${BASE_URL}/category`, {
      next: { revalidate: 3600, tags: ["categories"] },
    });
    if (!res.ok) throw new Error("Failed to fetch categories");
    const json = await res.json();
    return json?.data ?? json;
  } catch {
    return [];
  }
}

export default async function CategoriesPage() {
  const categories = await getCategories();
  return <CategoriesClient categories={categories} />;
}
