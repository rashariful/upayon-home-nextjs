import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useShop, resolvePrice } from "@/context/ShopContext";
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
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useGtmEvents } from "@/hooks/useGtmEvents";

export const QuickViewModal = () => {
 const { quickViewProduct: product,inWishlist,addToCart, setQuickViewProduct, setQuickViewId } = useShop();


  const { trackAddToCart } = useGtmEvents();
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const wished = inWishlist(product._id);

  // ✅ resolvePrice: campaign > discount > original
  const price = resolvePrice(product);
  const originalPrice = product.originalPrice ?? product.price;
  const hasDiscount = price < originalPrice;
  const discount = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    addToCart(product, qty);
    trackAddToCart({
      id: product._id,
      name: product.name,
      price,
      quantity: qty,
    });
    setQuickViewId(null);
  };

  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && setQuickViewId(null)}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden">
        <div className="grid md:grid-cols-2">

          {/* Image */}
          <div className="bg-muted aspect-square relative">
            <img
              src={product?.thumbnail?.url}
              alt={product.name}
              className="h-full w-full object-contain mix-blend-multiply p-4"
            />
            {/* Discount badge on image */}
            {discount > 0 && (
              <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                -{discount}%
              </span>
            )}
          </div>

          {/* Content */}
          <div className="p-6 md:p-8 space-y-4 overflow-y-auto max-h-[90vh]">

            {/* Stock Status */}
            {product.stockStatus && (
              <div className="text-xs uppercase tracking-wider text-secondary font-bold">
                {product.stockStatus}
              </div>
            )}

            <h2 className="text-2xl font-extrabold leading-tight">
              {product.name}
            </h2>

            {/* Rating */}
            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(product.rating ?? 4.5)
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

            {/* ✅ Price — resolvePrice based */}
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

            {/* ✅ Savings callout */}
            {hasDiscount && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-lg inline-block">
                You save ৳{Math.round(originalPrice - price)}
              </div>
            )}

            {/* Description */}
            {product.description && (
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                {product.description}
              </p>
            )}

            {/* Qty + Actions */}
            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center bg-muted rounded-lg">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-11 w-11 grid place-items-center hover:text-primary transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="h-11 w-11 grid place-items-center hover:text-primary transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button size="lg" className="flex-1" onClick={handleAddToCart}>
                <ShoppingBag className="h-4 w-4 mr-2" />
                Add to Cart
              </Button>

              <Button
                size="lg"
                variant="outline"
                // onClick={() => (product)}
                aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  className={`h-4 w-4 transition-colors ${
                    wished ? "fill-red-500 text-red-500" : ""
                  }`}
                />
              </Button>
            </div>

            {/* Subtotal hint */}
            {qty > 1 && (
              <p className="text-xs text-muted-foreground">
                Subtotal:{" "}
                <span className="font-bold text-foreground">
                  ৳{Math.round(price * qty)}
                </span>
              </p>
            )}

            {/* Extra Info */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Truck className="h-4 w-4 text-secondary flex-shrink-0" />
                Free over ৳1000
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-secondary flex-shrink-0" />
                100% Fresh Guarantee
              </div>
            </div>

            <Link
              to={`/product/slug/${product.slug}`}
              onClick={() => setQuickViewId(null)}
              className="block text-sm text-primary font-semibold hover:underline underline-offset-2 pt-1"
            >
              View full details →
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};






// import { Dialog, DialogContent } from "@/components/ui/dialog";
// import { useShop } from "@/context/ShopContext";
// import { Star, Plus, Minus, ShoppingBag, Heart, Truck, ShieldCheck } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { useState, useEffect } from "react";
// import { Link } from "react-router-dom";

// export const QuickViewModal = () => {
//   const {
//     quickViewId,
//     setQuickViewId,
//     addToCart,
//     toggleWishlist,
//     inWishlist,
//     products, // ✅ make sure your context has this
//   } = useShop();

//   const [qty, setQty] = useState(1);

//   // ✅ find product from API list
//   const product = products?.find((p: any) => p._id === quickViewId);

//   useEffect(() => {
//     if (quickViewId) setQty(1);
//   }, [quickViewId]);

//   if (!product) return null;

//   const wished = inWishlist(product._id);

//   const discount =
//     product.discountPrice && product.price
//       ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
//       : 0;

//   return (
//     <Dialog open={!!quickViewId} onOpenChange={(o) => !o && setQuickViewId(null)}>
//       <DialogContent className="max-w-3xl p-0 overflow-hidden">
//         <div className="grid md:grid-cols-2">
          
//           {/* Image */}
//           <div className="bg-muted aspect-square">
//             <img
//               src={product?.thumbnail?.url}
//               alt={product.name}
//               className="h-full w-full object-cover"
//             />
//           </div>

//           {/* Content */}
//           <div className="p-6 md:p-8 space-y-4">
            
//             {/* Stock Status */}
//             <div className="text-xs uppercase tracking-wider text-secondary font-bold">
//               {product.stockStatus}
//             </div>

//             <h2 className="text-2xl font-extrabold leading-tight">
//               {product.name}
//             </h2>

//             {/* Rating fallback */}
//             <div className="flex items-center gap-2 text-sm">
//               <div className="flex items-center gap-0.5">
//                 {Array.from({ length: 5 }).map((_, i) => (
//                   <Star
//                     key={i}
//                     className={`h-4 w-4 ${
//                       i < Math.round(product.rating || 4.5)
//                         ? "fill-primary text-primary"
//                         : "text-muted"
//                     }`}
//                   />
//                 ))}
//               </div>
//               <span className="text-muted-foreground">
//                 ({product.reviews || 0} reviews)
//               </span>
//             </div>

//             {/* Price */}
//             <div className="flex items-baseline gap-3">
//               <span className="text-3xl font-extrabold text-primary">
//                 ৳{product.discountPrice || product.price}
//               </span>

//               {product.discountPrice && (
//                 <span className="text-lg text-muted-foreground line-through">
//                   ৳{product.price}
//                 </span>
//               )}

//               {discount > 0 && (
//                 <span className="text-sm font-bold text-sale">
//                   -{discount}%
//                 </span>
//               )}
//             </div>

//             {/* Description */}
//             <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
//               {product.description}
//             </p>

//             {/* Quantity + Actions */}
//             <div className="flex items-center gap-3 pt-2">
//               <div className="flex items-center bg-muted rounded-lg">
//                 <button
//                   onClick={() => setQty((q) => Math.max(1, q - 1))}
//                   className="h-11 w-11 grid place-items-center hover:text-primary"
//                 >
//                   <Minus className="h-4 w-4" />
//                 </button>

//                 <span className="w-10 text-center font-bold">{qty}</span>

//                 <button
//                   onClick={() => setQty((q) => q + 1)}
//                   className="h-11 w-11 grid place-items-center hover:text-primary"
//                 >
//                   <Plus className="h-4 w-4" />
//                 </button>
//               </div>

//               <Button
//                 size="lg"
//                 className="flex-1"
//                 onClick={() => {
//                   addToCart(product, qty);
//                   setQuickViewId(null);
//                 }}
//               >
//                 <ShoppingBag className="h-4 w-4 mr-2" />
//                 Add to Cart
//               </Button>

//               <Button
//                 size="lg"
//                 variant="outline"
//                 onClick={() => toggleWishlist(product)}
//               >
//                 <Heart
//                   className={`h-4 w-4 ${
//                     wished ? "fill-sale text-sale" : ""
//                   }`}
//                 />
//               </Button>
//             </div>

//             {/* Extra Info */}
//             <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
//               <div className="flex items-center gap-2 text-xs">
//                 <Truck className="h-4 w-4 text-secondary" />
//                 Free over ৳1000
//               </div>
//               <div className="flex items-center gap-2 text-xs">
//                 <ShieldCheck className="h-4 w-4 text-secondary" />
//                 100% Fresh Guarantee
//               </div>
//             </div>

//             {/* ✅ FIXED SLUG ROUTE */}
//             <Link
//               to={`/product/slug/${product.slug}`}
//               onClick={() => setQuickViewId(null)}
//               className="block text-sm text-primary font-semibold hover:underline pt-1"
//             >
//               View full details →
//             </Link>
//           </div>
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// };
