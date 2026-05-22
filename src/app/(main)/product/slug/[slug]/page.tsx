import { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetailsClient from "../../ProductDetailsClient";
// import { ProductDetailsClient } from "@/components/shop/ProductDetailsClient";

// ✅ ISR - Revalidate every 10 minutes
export const revalidate = 600;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string) {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
    const res = await fetch(`${BASE_URL}/product/slug/${slug}`, {
      next: {
        revalidate: 600,
        tags: [`product-${slug}`],
      },
    });

    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Failed to fetch product");

    const json = await res.json();
    return json?.data ?? json;
  } catch (error) {
    console.error("Product fetch failed:", error);
    return null;
  }
}

// ✅ Dynamic metadata per product - great for SEO
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: product.name,
    description: product.description?.slice(0, 160) || `Buy ${product.name} at Upayon`,
    openGraph: {
      title: product.name,
      description: product.description?.slice(0, 160),
      images: product.thumbnail?.url ? [product.thumbnail.url] : [],
    },
  };
}

// ✅ Pre-build popular products at build time (optional)
// export async function generateStaticParams() {
//   const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
//   const res = await fetch(`${BASE_URL}/product?limit=100&sort=popular`);
//   const data = await res.json();
//   return (data?.data?.products || []).map((p: any) => ({ slug: p.slug }));
// }

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  

  if (!product) notFound();

  return <ProductDetailsClient product={product} />;
}
