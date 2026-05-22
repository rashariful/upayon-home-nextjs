"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useShop } from "@/context/ShopContext";
import { useGtmEvents } from "@/hooks/useGtmEvents";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingBag, X, ChevronRight } from "lucide-react";

interface WishlistClientProps {
  products: any[];
}

export default function WishlistClient({ products }: WishlistClientProps) {
  const { wishlist, toggleWishlist, addToCart } = useShop();
  const { trackAddToCart, trackEvent } = useGtmEvents();

  // ✅ memoized filtering (performance fix)
  const items = useMemo(() => {
    return products.filter((p) => wishlist.includes(p._id));
  }, [products, wishlist]);

  // ✅ GTM: View Wishlist
  useEffect(() => {
    if (!items.length) return;

    trackEvent("view_wishlist", {
      ecommerce: {
        items: items.map((p) => ({
          item_id: p._id,
          item_name: p.name,
          price: p.discountPrice || p.price,
        })),
      },
    });
  }, [items, trackEvent]);

  return (
    <div>
      {/* Breadcrumb */}
      <div className="bg-muted/40 border-b border-border">
        <div className="container mx-auto py-5 flex items-center gap-2 text-sm px-4">
          <Link href="/" className="text-muted-foreground hover:text-primary">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-semibold">Wishlist</span>
        </div>
      </div>

      <div className="container mx-auto py-10 px-4">
        <h1 className="text-3xl font-extrabold mb-8">
          My Wishlist{" "}
          <span className="text-muted-foreground text-lg">
            ({items.length})
          </span>
        </h1>

        {/* Empty */}
        {items.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-3xl max-w-4xl mx-auto">
            <div className="h-24 w-24 mx-auto rounded-full bg-card grid place-items-center mb-5 shadow-sm border border-border">
              <Heart className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-muted-foreground mb-6">
              Save products you love for later
            </p>

            <Button size="lg" asChild>
              <Link href="/shop">Discover Products</Link>
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((p) => {
              const price = p.discountPrice || p.price;

              const handleSelect = () => {
                trackEvent("select_item", {
                  ecommerce: {
                    items: [
                      {
                        item_id: p._id,
                        item_name: p.name,
                        price,
                      },
                    ],
                  },
                });
              };

              return (
                <div
                  key={p._id}
                  className="bg-card rounded-2xl border border-border p-4 flex gap-4 shadow-sm relative group"
                >
                  {/* Remove */}
                  <button
                    onClick={() => {
                      toggleWishlist(p);
                      trackEvent("remove_from_wishlist", {
                        ecommerce: {
                          items: [
                            {
                              item_id: p._id,
                              item_name: p.name,
                              price,
                            },
                          ],
                        },
                      });
                    }}
                    className="absolute top-3 right-3 text-muted-foreground hover:text-destructive z-10"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  {/* Image */}
                  <Link
                    href={`/product/slug/${p.slug}`}
                    onClick={handleSelect}
                    className="shrink-0 relative h-24 w-24 rounded-xl overflow-hidden border border-border bg-muted"
                  >
                    <Image
                      src={p?.thumbnail?.url || "/placeholder-product.png"}
                      alt={p?.name || "Product"}
                      fill
                      sizes="96px"
                      className="object-cover transition-transform group-hover:scale-105"
                    />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/slug/${p.slug}`}
                      onClick={handleSelect}
                      className="font-semibold text-sm line-clamp-2 hover:text-primary"
                    >
                      {p.name}
                    </Link>

                    <div className="text-xs text-muted-foreground mt-0.5">
                      {p.unit || "1 unit"}
                    </div>

                    <div className="font-bold text-primary mt-1">
                      ৳{price}
                    </div>

                    <Button
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        addToCart(p);
                        trackAddToCart({
                          id: p._id,
                          name: p.name,
                          price,
                          quantity: 1,
                        });
                      }}
                    >
                      <ShoppingBag className="h-3.5 w-3.5 mr-1.5" />
                      Add to Cart
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}