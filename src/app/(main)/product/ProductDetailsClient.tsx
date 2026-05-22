"use client";

import { useState, Suspense, lazy } from "react";
import Link from "next/link";
import DOMPurify from "dompurify";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import {
  ChevronRight,
  Star,
  Plus,
  Minus,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

import { useShop } from "@/context/ShopContext";
import { useGtmEvents } from "@/hooks/useGtmEvents";

/* ───────── Tabs ───────── */

const DescriptionTab = lazy(() =>
  Promise.resolve({
    default: ({ content }: { content: string }) => (
      <div
        className="prose max-w-none"
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(content || ""),
        }}
      />
    ),
  })
);

const SpecificationsTab = lazy(() =>
  Promise.resolve({
    default: ({ specifications }: { specifications: any[] }) => (
      <table className="w-full">
        <tbody>
          {specifications?.length ? (
            specifications.map((s, i) => (
              <tr key={i}>
                <td className="p-3 font-semibold bg-muted/30">
                  {s.label || s.key}
                </td>
                <td className="p-3 text-muted-foreground">{s.value}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td className="p-4 text-center">No data</td>
            </tr>
          )}
        </tbody>
      </table>
    ),
  })
);

/* ───────── MAIN ───────── */

export default function ProductClient({ product }: any) {
  const { addToCart, toggleWishlist, inWishlist } = useShop();
  const { trackAddToCart } = useGtmEvents();

  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<
    "description" | "specifications" | "reviews"
  >("description");

  const price = product.discountPrice || product.price;
  const wished = inWishlist(product._id);

  return (
    <div>
      {/* Breadcrumb */}
      <div className="border-b bg-muted/40">
        <div className="container py-4 flex gap-2 text-sm">
          <Link href="/">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/products">Product</Link>
          <ChevronRight className="h-3 w-3" />
          <span>{product.name}</span>
        </div>
      </div>

      {/* MAIN */}
      <div className="container py-10 grid lg:grid-cols-2 gap-10">
        {/* IMAGE */}
        <div className="aspect-square bg-muted rounded-2xl overflow-hidden">
          <img
            src={product.thumbnail?.url}
            className="w-full h-full object-cover"
          />
        </div>

        {/* INFO */}
        <div className="space-y-5">
          <h1 className="text-3xl font-bold">{product.name}</h1>

          <div className="text-3xl font-extrabold text-primary">
            ৳{price}
          </div>

          {/* qty */}
          <div className="flex gap-3 items-center">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))}>
              <Minus />
            </button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => q + 1)}>
              <Plus />
            </button>
          </div>

          {/* actions */}
          <div className="flex gap-3">
            <Button
              onClick={() => {
                addToCart(product, qty);
                trackAddToCart({
                  id: product._id,
                  name: product.name,
                  price,
                  quantity: qty,
                });
              }}
            >
              <ShoppingBag className="h-4 w-4 mr-2" />
              Add to Cart
            </Button>

            <Button variant="outline" onClick={() => toggleWishlist(product)}>
              <Heart className={wished ? "fill-red-500" : ""} />
            </Button>
          </div>

          {/* features */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t">
            <div className="text-center">
              <Truck className="mx-auto" />
              Free Delivery
            </div>
            <div className="text-center">
              <ShieldCheck className="mx-auto" />
              Secure Payment
            </div>
            <div className="text-center">
              <RotateCcw className="mx-auto" />
              Easy Return
            </div>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="container py-10">
        <div className="flex gap-3 mb-5">
          {["description", "specifications", "reviews"].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t as any)}
              className={`px-4 py-2 border rounded ${
                activeTab === t ? "bg-primary text-white" : ""
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <Card className="p-5">
          <Suspense fallback={<p>Loading...</p>}>
            {activeTab === "description" && (
              <DescriptionTab content={product.description} />
            )}

            {activeTab === "specifications" && (
              <SpecificationsTab
                specifications={product.specifications || []}
              />
            )}
          </Suspense>
        </Card>
      </div>
    </div>
  );
}