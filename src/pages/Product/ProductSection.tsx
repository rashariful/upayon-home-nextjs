import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

import { fetchAPI } from "@/lib/fetchAPI";
import { ProductCard } from "@/components/shop/ProductCard";

interface Props {
  tag: "featured" | "trending" | "new" | "hot";
  title: string;
  subtitle: string;
  icon?: React.ReactNode;
  className?: string;
}

export const ProductSection = ({
  products,
  tag,
  title,
  subtitle,
  icon,
  className,
}: Props) => {
  // const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  
  // useEffect(() => {
  //   const load = async () => {
  //     try {
  //       setLoading(true);

  //       const res = await fetchAPI<any[]>(`/product?marketingTags=${tag}`);
  //       setProducts(res || []);
  //     } catch (err) {
  //       console.error("ProductSection error:", err);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   load();
  // }, [tag]);
// if (products.length === 0) return null;
  // if (!loading && products.length === 0) return null;

  return (
    <section className={`py-12 ${className}`}>
      <div className="container mx-auto">

        {/* HEADER */}
        <div className="flex items-end justify-between mb-6">
          <div className="flex items-start gap-3">
            {icon && (
              <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary grid place-items-center">
                {icon}
              </div>
            )}

            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-primary/70 flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                {subtitle}
              </div>

              <h2 className="text-2xl md:text-3xl font-extrabold">
                {title}
              </h2>
            </div>
          </div>

          {/* SEE ALL BUTTON */}
          <Link
            to={`/shop?badge=${tag}`}
            className="
              group inline-flex items-center gap-2
              px-5 py-2.5 rounded-xl
              border border-primary/30
              text-primary font-semibold text-sm
              bg-primary/5
              hover:bg-primary hover:text-white
              hover:border-primary
              transition-all duration-300
              shadow-sm hover:shadow-lg
            "
          >
            See All
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* GRID */}
        {loading ? (
          <div className="text-sm text-muted-foreground py-10">
            Loading products...
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products?.map((p) => (
              <ProductCard key={p._id || p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
