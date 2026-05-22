"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { fetchAPI } from "@/lib/fetchAPI";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice?: number;
  campaignPrice?: number;
  originalPrice?: number;
  thumbnail?: { url: string; public_id?: string };
  marketingTags?: string[];
  stockStatus?: string;
  rating?: number;
  reviews?: number;
  description?: string;
  [key: string]: any;
}

export interface CartItem {
  product: Product;
  qty: number;
}

interface ShopCtx {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  loading: boolean;
  productsLoaded: boolean;

  addToCart: (p: Product, qty?: number) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;

  toggleWishlist: (p: Product) => void;
  inWishlist: (id: string) => boolean;

  cartCount: number;
  cartTotal: number;

  miniCartOpen: boolean;
  setMiniCartOpen: (v: boolean) => void;

  // ✅ quickViewProduct — full object, ID না
  // campaign product হলে campaignPrice সহ পুরো object আসবে
  quickViewProduct: Product | null;
  setQuickViewId: (id: string | null) => void;
  setQuickViewProduct: (p: Product | null) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const ShopCtx = createContext<ShopCtx | null>(null);

// ─── Helper: resolve effective price ─────────────────────────────────────────

export const resolvePrice = (p: Product): number =>
  p.campaignPrice ?? p.discountPrice ?? p.price;

// ─── Provider ─────────────────────────────────────────────────────────────────

export const ShopProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useLocalStorage<CartItem[]>("bchb-cart", []);
  const [wishlist, setWishlist] = useLocalStorage<string[]>("bchb-wishlist", []);
  const [miniCartOpen, setMiniCartOpen] = useState(false);

  // ✅ quickViewProduct — full product object store করে
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // ── Fetch products ──────────────────────────────────────────────────────────
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const data = await fetchAPI<Product[]>("/product");
        const list = Array.isArray(data) ? data : (data as any)?.data ?? [];
        setProducts(list);
      } catch (err) {
        console.error("Failed to load products:", err);
        toast.error("Failed to load products");
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  // ── Cart ───────────────────────────────────────────────────────────────────
  const addToCart = useCallback(
    (p: Product, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.product._id === p._id);
        if (existing) {
          return prev.map((i) =>
            i.product._id === p._id ? { ...i, qty: i.qty + qty } : i
          );
        }
        return [...prev, { product: p, qty }];
      });
      setMiniCartOpen(true);
      toast.success(`${p.name} added to cart`);
    },
    [setCart]
  );

  const removeFromCart = useCallback(
    (id: string) => {
      setCart((prev) => prev.filter((i) => i.product._id !== id));
      toast("Item removed from cart");
    },
    [setCart]
  );

  const updateQty = useCallback(
    (id: string, qty: number) => {
      setCart((prev) =>
        prev.map((i) =>
          i.product._id === id ? { ...i, qty: Math.max(1, qty) } : i
        )
      );
    },
    [setCart]
  );

  const clearCart = useCallback(() => setCart([]), [setCart]);

  // ── Wishlist ───────────────────────────────────────────────────────────────
  const toggleWishlist = useCallback(
    (p: Product) => {
      setWishlist((prev) => {
        if (prev.includes(p._id)) {
          toast("Removed from wishlist");
          return prev.filter((id) => id !== p._id);
        }
        toast.success("Added to wishlist");
        return [...prev, p._id];
      });
    },
    [setWishlist]
  );

  const inWishlist = useCallback(
    (id: string) => wishlist.includes(id),
    [wishlist]
  );

  // ── setQuickViewId — backward compat ──────────────────────────────────────
  // ✅ ID দিলে products list থেকে খুঁজে set করে
  // campaign product এর জন্য setQuickViewProduct directly call করো
  const setQuickViewId = useCallback(
    (id: string | null) => {
      if (!id) {
        setQuickViewProduct(null);
        return;
      }
      const found = products.find((p) => p._id === id);
      if (found) setQuickViewProduct(found);
      // ✅ found না হলেও null set করা হয় না
      // কারণ campaign product setQuickViewProduct দিয়ে আসতে পারে
    },
    [products]
  );

  // ── Derived ────────────────────────────────────────────────────────────────
  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty * resolvePrice(item.product), 0),
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  // ── Value ──────────────────────────────────────────────────────────────────
  const value = useMemo<ShopCtx>(
    () => ({
      products,
      cart,
      wishlist,
      loading,
      productsLoaded: !loading && products.length > 0,

      addToCart,
      removeFromCart,
      updateQty,
      clearCart,

      toggleWishlist,
      inWishlist,

      cartCount,
      cartTotal,

      miniCartOpen,
      setMiniCartOpen,

      quickViewProduct,
      setQuickViewId,
      setQuickViewProduct,
    }),
    [
      products,
      cart,
      wishlist,
      loading,
      addToCart,
      removeFromCart,
      updateQty,
      clearCart,
      toggleWishlist,
      inWishlist,
      cartCount,
      cartTotal,
      miniCartOpen,
      quickViewProduct,
      setQuickViewId,
      setQuickViewProduct,
    ]
  );

  return <ShopCtx.Provider value={value}>{children}</ShopCtx.Provider>;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useShop = () => {
  const ctx = useContext(ShopCtx);
  if (!ctx) throw new Error("useShop must be used within <ShopProvider>");
  return ctx;
};


// import {
//   createContext,
//   useCallback,
//   useContext,
//   useMemo,
//   useState,
//   ReactNode,
//   useEffect,
// } from "react";
// import { useLocalStorage } from "@/hooks/useLocalStorage";
// import { fetchAPI } from "@/lib/fetchAPI";
// import { toast } from "sonner";

// // ─── Types ────────────────────────────────────────────────────────────────────

// export interface Product {
//   _id: string;
//   name: string;
//   slug: string;
//   price: number;
//   discountPrice?: number;
//   campaignPrice?: number;
//   originalPrice?: number;
//   thumbnail?: { url: string; public_id?: string };
//   marketingTags?: string[];
//   [key: string]: any;
// }

// export interface CartItem {
//   product: Product;
//   qty: number;
// }

// interface ShopCtx {
//   products: Product[];
//   cart: CartItem[];
//   wishlist: string[];
//   loading: boolean;
//   productsLoaded: boolean;

//   addToCart: (p: Product, qty?: number) => void;
//   removeFromCart: (id: string) => void;
//   updateQty: (id: string, qty: number) => void;
//   clearCart: () => void;

//   toggleWishlist: (p: Product) => void;
//   inWishlist: (id: string) => boolean;

//   cartCount: number;
//   cartTotal: number;

//   miniCartOpen: boolean;
//   setMiniCartOpen: (v: boolean) => void;

//   quickViewId: string | null;
//   setQuickViewId: (id: string | null) => void;
// }

// // ─── Context ──────────────────────────────────────────────────────────────────

// const ShopCtx = createContext<ShopCtx | null>(null);

// // ─── Helper: resolve effective price ─────────────────────────────────────────

// /**
//  * Campaign > Discount > Original
//  * Used consistently in cart total and anywhere price is needed.
//  */
// export const resolvePrice = (p: Product): number =>
//   p.campaignPrice ?? p.discountPrice ?? p.price;

// // ─── Provider ─────────────────────────────────────────────────────────────────

// export const ShopProvider = ({ children }: { children: ReactNode }) => {
//   const [products, setProducts] = useState<Product[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [cart, setCart] = useLocalStorage<CartItem[]>("bchb-cart", []);
//   const [wishlist, setWishlist] = useLocalStorage<string[]>("bchb-wishlist", []);
//   const [miniCartOpen, setMiniCartOpen] = useState(false);
//   const [quickViewId, setQuickViewId] = useState<string | null>(null);

//   // ── Fetch products ──────────────────────────────────────────────────────────
//   useEffect(() => {
//     const loadProducts = async () => {
//       try {
//         setLoading(true);
//         const data = await fetchAPI<Product[]>("/product");
//         const list = Array.isArray(data) ? data : (data as any)?.data ?? [];
//         setProducts(list);
//       } catch (err) {
//         console.error("Failed to load products:", err);
//         toast.error("Failed to load products");
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadProducts();
//   }, []);

//   // ── Cart actions ────────────────────────────────────────────────────────────

//   const addToCart = useCallback(
//     (p: Product, qty = 1) => {
//       setCart((prev) => {
//         const existing = prev.find((i) => i.product._id === p._id);
//         if (existing) {
//           return prev.map((i) =>
//             i.product._id === p._id ? { ...i, qty: i.qty + qty } : i
//           );
//         }
//         return [...prev, { product: p, qty }];
//       });

//       setMiniCartOpen(true);
//       toast.success(`${p.name} added to cart`);
//     },
//     [setCart]
//   );

//   const removeFromCart = useCallback(
//     (id: string) => {
//       setCart((prev) => prev.filter((i) => i.product._id !== id));
//       toast("Item removed from cart");
//     },
//     [setCart]
//   );

//   const updateQty = useCallback(
//     (id: string, qty: number) => {
//       setCart((prev) =>
//         prev.map((i) =>
//           i.product._id === id ? { ...i, qty: Math.max(1, qty) } : i
//         )
//       );
//     },
//     [setCart]
//   );

//   const clearCart = useCallback(() => {
//     setCart([]);
//   }, [setCart]);

//   // ── Wishlist actions ────────────────────────────────────────────────────────

//   const toggleWishlist = useCallback(
//     (p: Product) => {
//       setWishlist((prev) => {
//         if (prev.includes(p._id)) {
//           toast("Removed from wishlist");
//           return prev.filter((id) => id !== p._id);
//         }
//         toast.success("Added to wishlist");
//         return [...prev, p._id];
//       });
//     },
//     [setWishlist]
//   );

//   const inWishlist = useCallback(
//     (id: string) => wishlist.includes(id),
//     [wishlist]
//   );

//   // ── Derived values ──────────────────────────────────────────────────────────

//   /**
//    * ✅ Respects campaignPrice > discountPrice > price
//    * So campaign products are correctly totalled in cart
//    */
//   const cartTotal = useMemo(
//     () =>
//       cart.reduce((sum, item) => sum + item.qty * resolvePrice(item.product), 0),
//     [cart]
//   );

//   const cartCount = useMemo(
//     () => cart.reduce((sum, item) => sum + item.qty, 0),
//     [cart]
//   );

//   // ── Context value ───────────────────────────────────────────────────────────

//   const value = useMemo<ShopCtx>(
//     () => ({
//       products,
//       cart,
//       wishlist,
//       loading,
//       productsLoaded: !loading && products.length > 0,

//       addToCart,
//       removeFromCart,
//       updateQty,
//       clearCart,

//       toggleWishlist,
//       inWishlist,

//       cartCount,
//       cartTotal,

//       miniCartOpen,
//       setMiniCartOpen,

//       quickViewId,
//       setQuickViewId,
//     }),
//     [
//       products,
//       cart,
//       wishlist,
//       loading,
//       addToCart,
//       removeFromCart,
//       updateQty,
//       clearCart,
//       toggleWishlist,
//       inWishlist,
//       cartCount,
//       cartTotal,
//       miniCartOpen,
//       quickViewId,
//     ]
//   );

//   return <ShopCtx.Provider value={value}>{children}</ShopCtx.Provider>;
// };

// // ─── Hook ─────────────────────────────────────────────────────────────────────

// export const useShop = () => {
//   const ctx = useContext(ShopCtx);
//   if (!ctx) throw new Error("useShop must be used within <ShopProvider>");
//   return ctx;
// };

// import {
//   createContext,
//   useCallback,
//   useContext,
//   useMemo,
//   useState,
//   ReactNode,
//   useEffect,
// } from "react";
// import { useLocalStorage } from "@/hooks/useLocalStorage";
// import { fetchAPI } from "@/lib/fetchAPI";
// import { toast } from "sonner";

// export type Product = any; // 🔥 ideally define proper type

// export type CartItem = { product: Product; qty: number };

// type Ctx = {
//   products: Product[];
//   cart: CartItem[];
//   wishlist: string[];
//   loading: boolean; // ✅ loading state যোগ করুন
//   productsLoaded: boolean; // ✅ আলাদাভাবে products লোড হওয়ার স্টেট

//   addToCart: (p: Product, qty?: number) => void;
//   removeFromCart: (id: string) => void;
//   updateQty: (id: string, qty: number) => void;
//   clearCart: () => void;

//   toggleWishlist: (p: Product) => void;
//   inWishlist: (id: string) => boolean;

//   cartCount: number;
//   cartTotal: number;

//   miniCartOpen: boolean;
//   setMiniCartOpen: (v: boolean) => void;

//   quickViewId: string | null;
//   setQuickViewId: (id: string | null) => void;
// };

// const ShopCtx = createContext<Ctx | null>(null);

// export const ShopProvider = ({ children }: { children: ReactNode }) => {
//   const [products, setProducts] = useState<Product[]>([]);
//   const [loading, setLoading] = useState(true); // ✅ loading state
//   const [cart, setCart] = useLocalStorage<CartItem[]>("bchb-cart", []);
//   const [wishlist, setWishlist] = useLocalStorage<string[]>("bchb-wishlist", []);
//   const [miniCartOpen, setMiniCartOpen] = useState(false);
//   const [quickViewId, setQuickViewId] = useState<string | null>(null);

//   // ✅ Fetch products from API with loading state
//   useEffect(() => {
//     const loadProducts = async () => {
//       try {
//         setLoading(true); // স্টার্ট লোডিং
//         const data = await fetchAPI<Product[]>("/product");
//         setProducts(data);
//       } catch (err) {
//         console.error("Failed to load products", err);
//         toast.error("Failed to load products");
//       } finally {
//         setLoading(false); // লোডিং শেষ
//       }
//     };

//     loadProducts();
//   }, []);

//   // ✅ Add to cart
//   const addToCart = useCallback(
//     (p: Product, qty = 1) => {
//       setCart((c) => {
//         const existing = c.find((i) => i.product._id === p._id);

//         if (existing) {
//           return c.map((i) =>
//             i.product._id === p._id
//               ? { ...i, qty: i.qty + qty }
//               : i
//           );
//         }

//         return [...c, { product: p, qty }];
//       });

//       setMiniCartOpen(true);
//       toast.success(`${p.name} added to cart`);
//     },
//     [setCart]
//   );

//   const removeFromCart = useCallback(
//     (id: string) => {
//       setCart((c) => c.filter((i) => i.product._id !== id));
//     },
//     [setCart]
//   );

//   const updateQty = useCallback(
//     (id: string, qty: number) => {
//       setCart((c) =>
//         c.map((i) =>
//           i.product._id === id
//             ? { ...i, qty: Math.max(1, qty) }
//             : i
//         )
//       );
//     },
//     [setCart] // ✅ dependency যোগ করুন
//   );

//   const clearCart = useCallback(() => setCart([]), [setCart]);

//   // ✅ Wishlist
//   const toggleWishlist = useCallback(
//     (p: Product) => {
//       setWishlist((w) => {
//         if (w.includes(p._id)) {
//           toast("Removed from wishlist");
//           return w.filter((id) => id !== p._id);
//         }

//         toast.success("Added to wishlist");
//         return [...w, p._id];
//       });
//     },
//     [setWishlist]
//   );

//   const inWishlist = useCallback(
//     (id: string) => wishlist.includes(id),
//     [wishlist]
//   );

//   // ✅ Totals (respect discount)
//   const cartTotal = useMemo(() => {
//     return cart.reduce((sum, item) => {
//       const price =
//         item.product.discountPrice || item.product.price;
//       return sum + item.qty * price;
//     }, 0);
//   }, [cart]);

//   const cartCount = useMemo(
//     () => cart.reduce((s, i) => s + i.qty, 0),
//     [cart]
//   );

//   const value = useMemo<Ctx>(
//     () => ({
//       products,
//       cart,
//       wishlist,
//       loading, // ✅ loading state যোগ করুন
//       productsLoaded: !loading && products.length > 0, // ✅ অতিরিক্ত হেল্পার

//       addToCart,
//       removeFromCart,
//       updateQty,
//       clearCart,

//       toggleWishlist,
//       inWishlist,

//       cartCount,
//       cartTotal,

//       miniCartOpen,
//       setMiniCartOpen,

//       quickViewId,
//       setQuickViewId,
//     }),
//     [
//       products,
//       cart,
//       wishlist,
//       loading, // ✅ dependency যোগ করুন
//       addToCart,
//       removeFromCart,
//       updateQty,
//       clearCart,
//       toggleWishlist,
//       inWishlist,
//       cartCount,
//       cartTotal,
//       miniCartOpen,
//       quickViewId,
//     ]
//   );

//   return <ShopCtx.Provider value={value}>{children}</ShopCtx.Provider>;
// };

// export const useShop = () => {
//   const ctx = useContext(ShopCtx);
//   if (!ctx) throw new Error("useShop must be used within ShopProvider");
//   return ctx;
// };
