// components/QuickViewModal.tsx

"use client";

import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

import {
  Star,
  Plus,
  Minus,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import Link from "next/link";

import { useShop, resolvePrice } from "@/context/ShopContext";
import { useGtmEvents } from "@/hooks/useGtmEvents";

export const QuickViewModal = () => {
  const {
    quickViewProduct: product,
    inWishlist,
    addToCart,
    setQuickViewId,
  } = useShop();

  const { trackAddToCart } = useGtmEvents();
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const wished = inWishlist(product._id);

  const price = resolvePrice(product);
  const originalPrice =
    product.originalPrice ?? product.price;

  const hasDiscount = price < originalPrice;

  const discount = hasDiscount
    ? Math.round(
        ((originalPrice - price) /
          originalPrice) *
          100
      )
    : 0;

  const handleAddToCart = () => {
    addToCart(product, qty);

    trackAddToCart(product, qty);

    setQuickViewId(null);
  };

  return (
    <Dialog
      open={!!product}
      onOpenChange={(o) => !o && setQuickViewId(null)}
    >
      <DialogContent className="max-w-3xl p-0 overflow-hidden">
        <div className="grid md:grid-cols-2">
          {/* IMAGE */}
          <div className="bg-muted aspect-square relative">
            <img
              src={product?.thumbnail?.url}
              alt={product.name}
              className="h-full w-full object-contain mix-blend-multiply p-4"
            />

            {discount > 0 && (
              <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                -{discount}%
              </span>
            )}
          </div>

          {/* CONTENT */}
          <div className="p-6 md:p-8 space-y-4 overflow-y-auto max-h-[90vh]">
            {product.stockStatus && (
              <div className="text-xs uppercase tracking-wider text-secondary font-bold">
                {product.stockStatus}
              </div>
            )}

            <h2 className="text-2xl font-extrabold leading-tight">
              {product.name}
            </h2>

            {/* RATING */}
            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i <
                      Math.round(product.rating ?? 4.5)
                        ? "fill-primary text-primary"
                        : "text-muted"
                    }`}
                  />
                ))}
              </div>

              <span className="text-muted-foreground">
                ({product.reviews ?? 0} reviews)
              </span>
            </div>

            {/* PRICE */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-primary">
                ৳{Math.round(price)}
              </span>

              {hasDiscount && (
                <span className="text-lg text-muted-foreground line-through">
                  ৳{Math.round(originalPrice)}
                </span>
              )}

              {discount > 0 && (
                <span className="text-sm font-bold text-red-500">
                  -{discount}%
                </span>
              )}
            </div>

            {hasDiscount && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-lg inline-block">
                You save ৳
                {Math.round(originalPrice - price)}
              </div>
            )}

            {/* DESCRIPTION */}
            {product.description && (
              <p className="text-sm text-muted-foreground line-clamp-3">
                {product.description}
              </p>
            )}

            {/* QTY + ACTIONS */}
            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center bg-muted rounded-lg">
                <button
                  onClick={() =>
                    setQty((q) =>
                      Math.max(1, q - 1)
                    )
                  }
                  className="h-11 w-11 grid place-items-center"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <span className="w-10 text-center font-bold">
                  {qty}
                </span>

                <button
                  onClick={() =>
                    setQty((q) => q + 1)
                  }
                  className="h-11 w-11 grid place-items-center"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                size="lg"
                className="flex-1"
                onClick={handleAddToCart}
              >
                <ShoppingBag className="h-4 w-4 mr-2" />
                Add to Cart
              </Button>

              <Button
                size="lg"
                variant="outline"
                aria-label={
                  wished
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
              >
                <Heart
                  className={`h-4 w-4 ${
                    wished
                      ? "fill-red-500 text-red-500"
                      : ""
                  }`}
                />
              </Button>
            </div>

            {qty > 1 && (
              <p className="text-xs text-muted-foreground">
                Subtotal:{" "}
                <span className="font-bold">
                  ৳{Math.round(price * qty)}
                </span>
              </p>
            )}

            {/* INFO */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Truck className="h-4 w-4" />
                Free over ৳1000
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4" />
                100% Fresh Guarantee
              </div>
            </div>

            <Link
              href={`/product/slug/${product.slug}`}
              onClick={() => setQuickViewId(null)}
              className="text-sm text-primary font-semibold hover:underline"
            >
              View full details →
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};