import { Link, useNavigate } from "react-router-dom";
import { useShop } from "@/context/ShopContext";
import { resolvePrice } from "@/context/ShopContext";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { useGtmEvents } from "@/hooks/useGtmEvents";
import { useEffect } from "react";

const Cart = () => {
  const { cart, updateQty, removeFromCart, cartTotal, clearCart } = useShop();
  const { trackEvent, trackInitialCheckout } = useGtmEvents();
  const navigate = useNavigate();

  const shipping = cartTotal >= 1000 || cartTotal === 0 ? 0 : 60;
  const total = cartTotal + shipping;

  // ── view_cart GTM ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!cart.length) return;
    const t = setTimeout(() => {
      trackEvent("view_cart", {
        ecommerce: {
          currency: "BDT",
          value: total,
          items: cart.map(({ product, qty }) => ({
            item_id: product._id,
            item_name: product.name,
            // ✅ campaign > discount > original
            price: resolvePrice(product),
            quantity: qty,
          })),
        },
      });
    }, 300);
    return () => clearTimeout(t);
  }, [cart, total, trackEvent]);

  // ── Checkout handler ───────────────────────────────────────────────────────
  const handleCheckout = () => {
    if (!cart.length) return;
    trackInitialCheckout({
      total,
      items: cart.map(({ product, qty }) => ({
        id: product._id,
        name: product.name,
        // ✅ campaign > discount > original
        price: resolvePrice(product),
        quantity: qty,
      })),
    });
    setTimeout(() => navigate("/checkout"), 200);
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="bg-muted/40 border-b border-border">
        <div className="container py-5 flex items-center gap-2 text-sm">
          <Link to="/" className="text-muted-foreground hover:text-primary">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-semibold">Shopping Cart</span>
        </div>
      </div>

      <div className="container py-10">
        <h1 className="text-3xl font-extrabold mb-8">Shopping Cart</h1>

        {cart.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-3xl">
            <div className="h-24 w-24 mx-auto rounded-full bg-card grid place-items-center mb-5">
              <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
            <Button size="lg" asChild>
              <Link to="/shop">Shop Products</Link>
            </Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_360px] gap-8">
            {/* ── Items ── */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden">
              {cart.map(({ product, qty }) => {
                // ✅ resolvePrice: campaign > discount > original
                const price = resolvePrice(product);
                const hasDiscount =
                  (product.campaignPrice ?? product.discountPrice) !== undefined &&
                  price < product.price;

                return (
                  <div
                    key={product._id}
                    className="grid md:grid-cols-[1fr_120px_120px_40px] gap-4 items-center p-5 border-t border-border first:border-t-0"
                  >
                    {/* Product info */}
                    <div className="flex gap-4">
                      <img
                        src={product?.thumbnail?.url}
                        alt={product.name}
                        className="h-20 w-20 rounded-lg object-contain mix-blend-multiply"
                      />
                      <div>
                        <Link
                          to={`/product/slug/${product.slug}`}
                          className="font-semibold hover:text-primary line-clamp-2 text-sm"
                        >
                          {product.name}
                        </Link>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-sm font-bold text-primary">
                            ৳{Math.round(price)}
                          </span>
                          {/* Strikethrough original price if discounted */}
                          {hasDiscount && (
                            <span className="text-xs text-muted-foreground line-through">
                              ৳{Math.round(product.price)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Qty controls */}
                    <div className="flex items-center bg-muted rounded-lg w-fit">
                      <button
                        onClick={() => updateQty(product._id, qty - 1)}
                        className="h-8 w-8 grid place-items-center hover:text-primary"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">
                        {qty}
                      </span>
                      <button
                        onClick={() => updateQty(product._id, qty + 1)}
                        className="h-8 w-8 grid place-items-center hover:text-primary"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Row total */}
                    <div className="text-right font-bold">
                      ৳{Math.round(price * qty)}
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromCart(product._id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}

              <div className="p-5 border-t border-border flex justify-between">
                <Button variant="ghost" onClick={clearCart}>
                  Clear Cart
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/shop">Continue Shopping</Link>
                </Button>
              </div>
            </div>

            {/* ── Summary ── */}
            <aside className="bg-card rounded-2xl border border-border p-6 h-fit sticky top-32">
              <h2 className="font-bold text-lg mb-4">Order Summary</h2>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>৳{Math.round(cartTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className={shipping === 0 ? "text-green-600 font-semibold" : ""}>
                    {shipping === 0 ? "FREE" : `৳${shipping}`}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Free shipping on orders over ৳1000
                  </p>
                )}
                <div className="border-t pt-2 flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-primary text-xl">৳{Math.round(total)}</span>
                </div>
              </div>

              <Button size="lg" className="w-full mt-5" onClick={handleCheckout}>
                Proceed to Checkout
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>

              <p className="text-xs text-center mt-3 text-muted-foreground">
                Secure checkout · COD · bKash · Card
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;

// import { Link, useNavigate } from "react-router-dom";
// import { useShop } from "@/context/ShopContext";
// import { Button } from "@/components/ui/button";
// import {
//   Plus,
//   Minus,
//   Trash2,
//   ShoppingBag,
//   ChevronRight,
//   ArrowRight,
// } from "lucide-react";
// import { useGtmEvents } from "@/hooks/useGtmEvents";
// import { useEffect } from "react";

// const Cart = () => {
//   const {
//     cart,
//     updateQty,
//     removeFromCart,
//     cartTotal,
//     clearCart,
//   } = useShop();

//   const { trackEvent, trackInitialCheckout } = useGtmEvents();
//   const navigate = useNavigate();

//   const shipping = cartTotal >= 1000 || cartTotal === 0 ? 0 : 60;
//   const total = cartTotal + shipping;

//   // 🔥 VIEW CART (safe + no spam)
//   useEffect(() => {
//     if (!cart.length) return;

//     const t = setTimeout(() => {
//       trackEvent("view_cart", {
//         ecommerce: {
//           currency: "BDT",
//           value: total,
//           items: cart.map(({ product, qty }) => ({
//             item_id: product._id,
//             item_name: product.name,
//             price: product.discountPrice || product.price,
//             quantity: qty,
//           })),
//         },
//       });
//     }, 300);

//     return () => clearTimeout(t);
//   }, [cart, total, trackEvent]);

//   // 🔥 SAFE CHECKOUT HANDLER (IMPORTANT FIX)
//   const handleCheckout = () => {
//     if (!cart.length) return;

//     // 1. track GA4 begin_checkout
//     trackInitialCheckout({
//       total,
//       items: cart.map(({ product, qty }) => ({
//         id: product._id,
//         name: product.name,
//         price: product.discountPrice || product.price,
//         quantity: qty,
//       })),
//     });

//     // 2. small delay to ensure GTM fires
//     setTimeout(() => {
//       navigate("/checkout");
//     }, 200);
//   };

//   return (
//     <div>
//       {/* Breadcrumb */}
//       <div className="bg-muted/40 border-b border-border">
//         <div className="container py-5 flex items-center gap-2 text-sm">
//           <Link to="/" className="text-muted-foreground hover:text-primary">
//             Home
//           </Link>
//           <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
//           <span className="font-semibold">Shopping Cart</span>
//         </div>
//       </div>

//       <div className="container py-10">
//         <h1 className="text-3xl font-extrabold mb-8">Shopping Cart</h1>

//         {cart.length === 0 ? (
//           <div className="text-center py-20 bg-muted/30 rounded-3xl">
//             <div className="h-24 w-24 mx-auto rounded-full bg-card grid place-items-center mb-5">
//               <ShoppingBag className="h-10 w-10 text-muted-foreground" />
//             </div>
//             <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
//             <Button size="lg" asChild>
//               <Link to="/shop">Shop Products</Link>
//             </Button>
//           </div>
//         ) : (
//           <div className="grid lg:grid-cols-[1fr_360px] gap-8">

//             {/* ITEMS */}
//             <div className="bg-card rounded-2xl border border-border overflow-hidden">

//               {cart.map(({ product, qty }) => {
//                 const price = product.discountPrice || product.price;

//                 return (
//                   <div
//                     key={product._id}
//                     className="grid md:grid-cols-[1fr_120px_120px_40px] gap-4 items-center p-5 border-t border-border"
//                   >
//                     <div className="flex gap-4">
//                       <img
//                         src={product?.thumbnail?.url}
//                         className="h-20 w-20 rounded-lg object-cover"
//                       />

//                       <div>
//                         <Link
//                           to={`/product/slug/${product.slug}`}
//                           className="font-semibold hover:text-primary"
//                         >
//                           {product.name}
//                         </Link>

//                         <div className="text-sm font-bold text-primary">
//                           ৳{price}
//                         </div>
//                       </div>
//                     </div>

//                     {/* qty */}
//                     <div className="flex items-center bg-muted rounded-lg w-fit">
//                       <button onClick={() => updateQty(product._id, qty - 1)}>
//                         <Minus className="h-3 w-3" />
//                       </button>

//                       <span className="w-8 text-center">{qty}</span>

//                       <button onClick={() => updateQty(product._id, qty + 1)}>
//                         <Plus className="h-3 w-3" />
//                       </button>
//                     </div>

//                     <div className="text-right font-bold">
//                       ৳{price * qty}
//                     </div>

//                     <button
//                       onClick={() => removeFromCart(product._id)}
//                       className="text-muted-foreground hover:text-destructive"
//                     >
//                       <Trash2 className="h-4 w-4" />
//                     </button>
//                   </div>
//                 );
//               })}

//               <div className="p-5 border-t border-border flex justify-between">
//                 <Button variant="ghost" onClick={clearCart}>
//                   Clear Cart
//                 </Button>

//                 <Button variant="outline" asChild>
//                   <Link to="/shop">Continue Shopping</Link>
//                 </Button>
//               </div>
//             </div>

//             {/* SUMMARY */}
//             <aside className="bg-card rounded-2xl border border-border p-6 h-fit sticky top-32">

//               <h2 className="font-bold text-lg mb-4">Order Summary</h2>

//               <div className="space-y-2 text-sm">
//                 <div className="flex justify-between">
//                   <span>Subtotal</span>
//                   <span>৳{cartTotal}</span>
//                 </div>

//                 <div className="flex justify-between">
//                   <span>Shipping</span>
//                   <span>{shipping === 0 ? "FREE" : `৳${shipping}`}</span>
//                 </div>

//                 <div className="border-t pt-2 flex justify-between font-bold">
//                   <span>Total</span>
//                   <span className="text-primary text-xl">৳{total}</span>
//                 </div>
//               </div>

//               {/* ✅ FIXED BUTTON */}
//               <Button
//                 size="lg"
//                 className="w-full mt-5"
//                 onClick={handleCheckout}
//               >
//                 Proceed to Checkout
//                 <ArrowRight className="h-4 w-4 ml-2" />
//               </Button>

//               <p className="text-xs text-center mt-3 text-muted-foreground">
//                 Secure checkout · COD · bKash · Card
//               </p>

//             </aside>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Cart;
