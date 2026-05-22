// ✅ SERVER COMPONENT — data comes from parent server component as props
// Renders product grid — no client JS needed for the grid itself

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { AddToCartButton } from "@/components/shop/AddToCartButton"; // Client Component

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice?: number;
  thumbnail?: { url: string; public_id?: string };
  marketingTags?: string[];
  stockStatus?: string;
  rating?: number;
}

interface ProductSectionProps {
  products: Product[];
  title: string;
  subtitle?: string;
  tag?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function ProductSection({
  products,
  title,
  subtitle,
  tag,
  icon,
  className = "",
}: ProductSectionProps) {
  if (!products?.length) return null;

  return (
    <section className={`container py-10 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              {icon}
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            {subtitle && (
              <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        {tag && (
          <Link
            href={`/products?tag=${tag}`}
            className="flex items-center gap-1 text-sm text-primary font-medium hover:underline"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {products.slice(0, 12).map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}

// ── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product }: { product: Product }) {
  const price = product.discountPrice || product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 hover:border-primary/30 hover:shadow-lg transition-all overflow-hidden">
      {/* Image */}
      <Link href={`/product/slug/${product.slug}`} className="block relative aspect-square overflow-hidden">
        {product.thumbnail?.url ? (
          <Image
            src={product.thumbnail.url}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            <span className="text-gray-300 text-4xl">📦</span>
          </div>
        )}

        {/* Discount Badge */}
        {hasDiscount && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
            -{discountPct}%
          </span>
        )}

        {/* Stock Badge */}
        {product.stockStatus === "out_of_stock" && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-800 text-xs font-semibold px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="p-3">
        <Link href={`/product/slug/${product.slug}`}>
          <h3 className="text-sm font-medium text-gray-800 line-clamp-2 group-hover:text-primary transition-colors leading-tight mb-2">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1.5 mb-3">
          <span className="text-base font-bold text-primary">
            ৳{price.toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="text-xs text-gray-400 line-through">
              ৳{product.price.toLocaleString()}
            </span>
          )}
        </div>

        {/* Add to Cart — Client Component island */}
        <AddToCartButton product={product} />
      </div>
    </div>
  );
}
