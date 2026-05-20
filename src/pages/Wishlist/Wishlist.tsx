import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

import { useShop } from "@/context/ShopContext";
import { fetchAPI } from "@/lib/fetchAPI";

import { Button } from "@/components/ui/button";

import { Heart, ShoppingBag, X, ChevronRight } from "lucide-react";

import { useGtmEvents } from "@/hooks/useGtmEvents";

const Wishlist = () => {
  const { wishlist, toggleWishlist, addToCart } = useShop();

  // ✅ GTM
  const { trackAddToCart, trackEvent } = useGtmEvents();

  const [products, setProducts] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  // ✅ fetch products from backend
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const res = await fetchAPI<any[]>("/product");

        setProducts(res);
      } catch (err) {
        console.error("Failed to load products", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  // ✅ filter wishlist items
  const items = products.filter((p) => wishlist.includes(p._id));

  // ✅ wishlist view
  useEffect(() => {
    if (items.length === 0) return;

    trackEvent("view_wishlist", {
      ecommerce: {
        items: items.map((p) => ({
          item_id: p._id,
          item_name: p.name,
          price: p.discountPrice || p.price,
        })),
      },
    });
  }, [items.length]);

  return (
    <div>
      {/* Breadcrumb */}
      <div className="bg-muted/40 border-b border-border">
        <div className="container py-5 flex items-center gap-2 text-sm">
          <Link to="/" className="text-muted-foreground hover:text-primary">
            Home
          </Link>

          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />

          <span className="font-semibold">Wishlist</span>
        </div>
      </div>

      <div className="container py-10">
        <h1 className="text-3xl font-extrabold mb-8">
          My Wishlist{" "}
          <span className="text-muted-foreground text-lg">
            ({items.length})
          </span>
        </h1>

        {/* loading */}
        {loading && (
          <div className="text-center py-10 text-muted-foreground">
            Loading products...
          </div>
        )}

        {/* empty state */}
        {!loading && items.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-3xl">
            <div className="h-24 w-24 mx-auto rounded-full bg-card grid place-items-center mb-5 shadow-soft">
              <Heart className="h-10 w-10 text-muted-foreground" />
            </div>

            <h2 className="text-xl font-bold mb-2">Your wishlist is empty</h2>

            <p className="text-muted-foreground mb-6">
              Save products you love for later
            </p>

            <Button size="lg" asChild>
              <Link to="/shop">Discover Products</Link>
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((p) => {
              const id = p._id;

              const price = p.discountPrice || p.price;

              return (
                <div
                  key={id}
                  className="bg-card rounded-2xl border border-border p-4 flex gap-4 shadow-card relative group"
                >
                  {/* remove wishlist */}
                  <button
                    onClick={() => {
                      toggleWishlist(p);

                      // ✅ remove wishlist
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
                    className="absolute top-3 right-3 text-muted-foreground hover:text-destructive"
                    aria-label="Remove"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  {/* product image */}
                  <Link
                    to={`/product/slug/${p.slug}`}
                    className="shrink-0"
                    onClick={() =>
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
                      })
                    }
                  >
                    <img
                      src={p?.thumbnail?.url}
                      alt={p.name}
                      className="h-24 w-24 rounded-xl object-cover"
                      loading="lazy"
                    />
                  </Link>

                  {/* info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/slug/${p.slug}`}
                      className="font-semibold text-sm line-clamp-2 hover:text-primary"
                      onClick={() =>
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
                        })
                      }
                    >
                      {p.name}
                    </Link>

                    <div className="text-xs text-muted-foreground mt-0.5">
                      {p.unit}
                    </div>

                    <div className="font-bold text-primary mt-1">৳{price}</div>

                    {/* add to cart */}
                    <Button
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        addToCart(p);

                        // ✅ add_to_cart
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
};

export default Wishlist;
