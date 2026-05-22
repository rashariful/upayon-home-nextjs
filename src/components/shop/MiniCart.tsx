"use client";

import { X, ShoppingBag, Trash2, Plus, Minus } from "lucide-react";
import { useShop, resolvePrice } from "@/context/ShopContext";
import { Button } from "@/components/ui/button";
import { useEffect, useRef } from "react";
import { useGtmEvents } from "@/hooks/useGtmEvents";
import Link from "next/link";

export const MiniCart = () => {
  const {
    miniCartOpen,
    setMiniCartOpen,
    cart,
    cartTotal,
    updateQty,
    removeFromCart,
  } = useShop();

  const { trackEvent, trackInitialCheckout } = useGtmEvents();
  const trackedRef = useRef(false);

  // ── Body scroll lock ───────────────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = miniCartOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [miniCartOpen]);

  // ── view_cart GTM (fire once per open) ────────────────────────────────────
  useEffect(() => {
    if (!miniCartOpen || !cart.length || trackedRef.current) return;
    trackedRef.current = true;
    trackEvent("view_cart", {
      ecommerce: {
        currency: "BDT",
        value: cartTotal,
        items: cart.map(({ product, qty }) => ({
          item_id: product._id,
          item_name: product.name,
          // ✅ campaign > discount > original
          price: resolvePrice(product),
          quantity: qty,
        })),
      },
    });
  }, [miniCartOpen, cart, cartTotal, trackEvent]);

  // Reset tracker when closed
  useEffect(() => {
    if (!miniCartOpen) trackedRef.current = false;
  }, [miniCartOpen]);

  if (!miniCartOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-foreground/50 z-50 animate-fade-in"
        onClick={() => setMiniCartOpen(false)}
      />

      {/* Sidebar */}
      <aside className="fixed top-0 right-0 h-full w-full max-w-md bg-card z-50 shadow-hover animate-slide-in-right flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-primary text-primary-foreground">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            <span className="font-bold">
              Your Cart ({cart.reduce((s, i) => s + i.qty, 0)})
            </span>
          </div>
          <button onClick={() => setMiniCartOpen(false)} className="hover:opacity-80">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Empty state */}
        {cart.length === 0 ? (
          <div className="flex-1 grid place-items-center p-6 text-center">
            <div>
              <div className="h-20 w-20 mx-auto rounded-full bg-muted grid place-items-center mb-4">
                <ShoppingBag className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-1">Your cart is empty</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Add fresh products to get started
              </p>
              <Button onClick={() => setMiniCartOpen(false)} asChild>
                <Link href="/shop">Browse Products</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {cart.map(({ product, qty }) => {
                // ✅ resolvePrice: campaign > discount > original
                const price = resolvePrice(product);
                const hasDiscount =
                  (product.campaignPrice ?? product.discountPrice) !== undefined &&
                  price < product.price;

                return (
                  <div
                    key={product._id}
                    className="flex gap-3 p-3 rounded-xl bg-muted/40 hover:bg-muted/60 transition-colors"
                  >
                    {/* Image */}
                    <img
                      src={product?.thumbnail?.url}
                      alt={product.name}
                      className="h-20 w-20 rounded-lg object-contain mix-blend-multiply flex-shrink-0"
                      loading="lazy"
                    />

                    <div className="flex-1 min-w-0">
                      {/* Name */}
                      <Link
                        href={`/product/slug/${product.slug}`}
                        onClick={() => {
                          setMiniCartOpen(false);
                          trackEvent("select_item", {
                            ecommerce: {
                              items: [{
                                item_id: product._id,
                                item_name: product.name,
                                price,
                              }],
                            },
                          });
                        }}
                        className="font-semibold text-sm line-clamp-2 hover:text-primary"
                      >
                        {product.name}
                      </Link>

                      {/* Stock */}
                      {product.stockStatus && (
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          {product.stockStatus}
                        </div>
                      )}

                      {/* Price row */}
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="text-sm font-bold text-primary">
                          ৳{Math.round(price)}
                        </span>
                        {/* ✅ Strikethrough if discounted */}
                        {hasDiscount && (
                          <span className="text-xs text-muted-foreground line-through">
                            ৳{Math.round(product.price)}
                          </span>
                        )}
                      </div>

                      {/* Qty + Row total */}
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 bg-card rounded-lg border border-border">
                          <button
                            onClick={() => updateQty(product._id, qty - 1)}
                            className="h-7 w-7 grid place-items-center hover:text-primary"
                            aria-label="Decrease"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-sm font-semibold w-6 text-center">
                            {qty}
                          </span>
                          <button
                            onClick={() => updateQty(product._id, qty + 1)}
                            className="h-7 w-7 grid place-items-center hover:text-primary"
                            aria-label="Increase"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-bold text-primary text-sm">
                          ৳{Math.round(price * qty)}
                        </span>
                      </div>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => {
                        removeFromCart(product._id);
                        trackEvent("remove_from_cart", {
                          ecommerce: {
                            items: [{
                              item_id: product._id,
                              item_name: product.name,
                              price,
                              quantity: qty,
                            }],
                          },
                        });
                      }}
                      className="text-muted-foreground hover:text-destructive self-start transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="border-t border-border p-5 space-y-3 bg-muted/20">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-bold text-lg">৳{Math.round(cartTotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Shipping & taxes calculated at checkout
              </p>

              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => setMiniCartOpen(false)} asChild>
                  <Link href="/cart">View Cart</Link>
                </Button>
                <Button
                  onClick={() => {
                    setMiniCartOpen(false);
                    trackInitialCheckout({
                      total: cartTotal,
                      items: cart.map(({ product, qty }) => ({
                        id: product._id,
                        name: product.name,
                        // ✅ campaign > discount > original
                        price: resolvePrice(product),
                        quantity: qty,
                      })),
                    });
                  }}
                  asChild
                >
                  <Link href="/checkout">Checkout</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
};


// import { Link } from "react-router-dom";
// import {
//   X,
//   ShoppingBag,
//   Trash2,
//   Plus,
//   Minus,
// } from "lucide-react";

// import { useShop } from "@/context/ShopContext";
// import { Button } from "@/components/ui/button";
// import { useEffect, useRef } from "react";
// import { useGtmEvents } from "@/hooks/useGtmEvents";

// export const MiniCart = () => {
//   const {
//     miniCartOpen,
//     setMiniCartOpen,
//     cart,
//     cartTotal,
//     updateQty,
//     removeFromCart,
//   } = useShop();

//   // ✅ GTM
//   const {
//     trackEvent,
//     trackInitialCheckout,
//   } = useGtmEvents();

//   // ✅ prevent multiple fires
//   const trackedRef = useRef(false);

//   // body scroll lock
//   useEffect(() => {
//     document.body.style.overflow = miniCartOpen
//       ? "hidden"
//       : "";

//     return () => {
//       document.body.style.overflow = "";
//     };
//   }, [miniCartOpen]);

//   // ✅ view_cart
//   useEffect(() => {
//     if (!miniCartOpen) return;
//     if (cart.length === 0) return;

//     if (trackedRef.current) return;

//     trackedRef.current = true;

//     trackEvent("view_cart", {
//       ecommerce: {
//         currency: "BDT",
//         value: cartTotal,
//         items: cart.map(({ product, qty }) => ({
//           item_id: product._id,
//           item_name: product.name,
//           price:
//             product.discountPrice ||
//             product.price,
//           quantity: qty,
//         })),
//       },
//     });
//   }, [miniCartOpen]);

//   // reset tracker when minicart closes
//   useEffect(() => {
//     if (!miniCartOpen) {
//       trackedRef.current = false;
//     }
//   }, [miniCartOpen]);

//   if (!miniCartOpen) return null;

//   return (
//     <>
//       {/* Overlay */}
//       <div
//         className="fixed inset-0 bg-foreground/50 z-50 animate-fade-in"
//         onClick={() => setMiniCartOpen(false)}
//       />

//       {/* Sidebar */}
//       <aside className="fixed top-0 right-0 h-full w-full max-w-md bg-card z-50 shadow-hover animate-slide-in-right flex flex-col">
        
//         {/* Header */}
//         <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-primary text-primary-foreground">
//           <div className="flex items-center gap-2">
//             <ShoppingBag className="h-5 w-5" />

//             <span className="font-bold">
//               Your Cart (
//               {cart.reduce(
//                 (s, i) => s + i.qty,
//                 0
//               )}
//               )
//             </span>
//           </div>

//           <button
//             onClick={() =>
//               setMiniCartOpen(false)
//             }
//             className="hover:opacity-80"
//           >
//             <X className="h-5 w-5" />
//           </button>
//         </div>

//         {/* Empty */}
//         {cart.length === 0 ? (
//           <div className="flex-1 grid place-items-center p-6 text-center">
//             <div>
//               <div className="h-20 w-20 mx-auto rounded-full bg-muted grid place-items-center mb-4">
//                 <ShoppingBag className="h-8 w-8 text-muted-foreground" />
//               </div>

//               <h3 className="font-semibold mb-1">
//                 Your cart is empty
//               </h3>

//               <p className="text-sm text-muted-foreground mb-4">
//                 Add fresh products to get started
//               </p>

//               <Button
//                 onClick={() =>
//                   setMiniCartOpen(false)
//                 }
//                 asChild
//               >
//                 <Link to="/shop">
//                   Browse Products
//                 </Link>
//               </Button>
//             </div>
//           </div>
//         ) : (
//           <>
//             {/* Items */}
//             <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
//               {cart.map(({ product, qty }) => {
//                 const price =
//                   product.discountPrice ||
//                   product.price;

//                 return (
//                   <div
//                     key={product._id}
//                     className="flex gap-3 p-3 rounded-xl bg-muted/40 hover:bg-muted/60 transition-colors"
//                   >
//                     {/* Image */}
//                     <img
//                       src={product?.thumbnail?.url}
//                       alt={product.name}
//                       className="h-20 w-20 rounded-lg object-cover"
//                       loading="lazy"
//                     />

//                     <div className="flex-1 min-w-0">
                      
//                       {/* Product Link */}
//                       <Link
//                         to={`/product/slug/${product.slug}`}
//                         onClick={() => {
//                           setMiniCartOpen(false);

//                           // ✅ select_item
//                           trackEvent(
//                             "select_item",
//                             {
//                               ecommerce: {
//                                 items: [
//                                   {
//                                     item_id:
//                                       product._id,
//                                     item_name:
//                                       product.name,
//                                     price,
//                                   },
//                                 ],
//                               },
//                             }
//                           );
//                         }}
//                         className="font-semibold text-sm line-clamp-2 hover:text-primary"
//                       >
//                         {product.name}
//                       </Link>

//                       {/* Stock */}
//                       <div className="text-[11px] text-muted-foreground">
//                         {product.stockStatus}
//                       </div>

//                       {/* Qty + Price */}
//                       <div className="flex items-center justify-between mt-2">
                        
//                         {/* Qty */}
//                         <div className="flex items-center gap-1 bg-card rounded-lg border border-border">
//                           <button
//                             onClick={() =>
//                               updateQty(
//                                 product._id,
//                                 qty - 1
//                               )
//                             }
//                             className="h-7 w-7 grid place-items-center hover:text-primary"
//                           >
//                             <Minus className="h-3 w-3" />
//                           </button>

//                           <span className="text-sm font-semibold w-6 text-center">
//                             {qty}
//                           </span>

//                           <button
//                             onClick={() =>
//                               updateQty(
//                                 product._id,
//                                 qty + 1
//                               )
//                             }
//                             className="h-7 w-7 grid place-items-center hover:text-primary"
//                           >
//                             <Plus className="h-3 w-3" />
//                           </button>
//                         </div>

//                         {/* Price */}
//                         <span className="font-bold text-primary">
//                           ৳{price * qty}
//                         </span>
//                       </div>
//                     </div>

//                     {/* Remove */}
//                     <button
//                       onClick={() => {
//                         removeFromCart(
//                           product._id
//                         );

//                         // ✅ remove_from_cart
//                         trackEvent(
//                           "remove_from_cart",
//                           {
//                             ecommerce: {
//                               items: [
//                                 {
//                                   item_id:
//                                     product._id,
//                                   item_name:
//                                     product.name,
//                                   price,
//                                   quantity: qty,
//                                 },
//                               ],
//                             },
//                           }
//                         );
//                       }}
//                       className="text-muted-foreground hover:text-destructive self-start"
//                     >
//                       <Trash2 className="h-4 w-4" />
//                     </button>
//                   </div>
//                 );
//               })}
//             </div>

//             {/* Footer */}
//             <div className="border-t border-border p-5 space-y-3 bg-muted/20">
              
//               {/* Total */}
//               <div className="flex items-center justify-between text-sm">
//                 <span className="text-muted-foreground">
//                   Subtotal
//                 </span>

//                 <span className="font-bold text-lg">
//                   ৳{cartTotal}
//                 </span>
//               </div>

//               <p className="text-xs text-muted-foreground">
//                 Shipping & taxes calculated at checkout
//               </p>

//               {/* Actions */}
//               <div className="grid grid-cols-2 gap-2">
                
//                 {/* View Cart */}
//                 <Button
//                   variant="outline"
//                   onClick={() =>
//                     setMiniCartOpen(false)
//                   }
//                   asChild
//                 >
//                   <Link to="/cart">
//                     View Cart
//                   </Link>
//                 </Button>

//                 {/* Checkout */}
//                 <Button
//                   onClick={() => {
//                     setMiniCartOpen(false);

//                     // ✅ begin_checkout
//                     trackInitialCheckout({
//                       total: cartTotal,
//                       items: cart.map(
//                         ({
//                           product,
//                           qty,
//                         }) => ({
//                           id: product._id,
//                           name: product.name,
//                           price:
//                             product.discountPrice ||
//                             product.price,
//                           quantity: qty,
//                         })
//                       ),
//                     });
//                   }}
//                   asChild
//                 >
//                   <Link to="/checkout">
//                     Checkout
//                   </Link>
//                 </Button>
//               </div>
//             </div>
//           </>
//         )}
//       </aside>
//     </>
//   );
// };