import { Link } from "react-router-dom";
import { Product } from "@/data/products";
import { ProductCard } from "@/components/shop/ProductCard";

export const ProductGrid = ({
  title,
  subtitle,
  items,
  link = "/shop",
}: {
  title: string;
  subtitle?: string;
  items: Product[];
  link?: string;
}) => (
  <section className="container py-10">
    <div className="flex items-end justify-between mb-6">
      <div>
        {subtitle && <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-1">{subtitle}</div>}
        <h2 className="text-2xl md:text-3xl font-extrabold">{title}</h2>
      </div>
      <Link to={link} className="text-sm font-semibold text-primary hover:underline">See All →</Link>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
      {items.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  </section>
);
