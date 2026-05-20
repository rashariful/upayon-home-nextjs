import { Link } from "react-router-dom";
import { Heart, Eye, ShoppingBag, Star } from "lucide-react";
import { useShop, resolvePrice } from "@/context/ShopContext";
import { cn } from "@/lib/utils";
import { useGtmEvents } from "@/hooks/useGtmEvents";

const badgeStyles: Record<string, string> = {
  new: "bg-secondary text-secondary-foreground",
  hot: "bg-sale text-sale-foreground",
  sale: "bg-primary text-primary-foreground",
  best: "bg-foreground text-background",
};

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    slug: string;
    price: number;
    discountPrice?: number;
    campaignPrice?: number;
    originalPrice?: number;
    thumbnail?: { url: string };
    marketingTags?: string[];
    stockStatus?: string;
    rating?: number;
    reviews?: number;
    [key: string]: any;
  };
  compact?: boolean;
}

export const ProductCard = ({ product, compact = false }: ProductCardProps) => {
  const {
    addToCart,
    toggleWishlist,
    inWishlist,
    setQuickViewProduct,
    setQuickViewId,
  } = useShop();
  const { trackAddToCart, trackEvent } = useGtmEvents();

  // ✅ resolvePrice: campaign > discount > original
  const price = resolvePrice(product);

  // ✅ discount % based on effective price vs original
  const originalPrice = product.originalPrice ?? product.price;
  const discount =
    price < originalPrice
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const wished = inWishlist(product._id);
  const badge = product?.marketingTags?.[0];
  const hasDiscount = price < originalPrice;

  return (
    <div className="group relativec rounded-2xl overflow-hidden border border-border shadow-card hover:shadow-hover transition-smooth hover:-translate-y-1">
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Link
          to={`/product/slug/${product.slug}`}
          onClick={() =>
            trackEvent("select_item", {
              ecommerce: {
                items: [
                  { item_id: product._id, item_name: product.name, price },
                ],
              },
            })
          }
        >
          <img
            src={product?.thumbnail?.url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {badge && (
            <span
              className={cn(
                "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider",
                badgeStyles[badge] || "bg-muted text-foreground",
              )}
            >
              {badge}
            </span>
          )}
          {/* ✅ discount % সঠিকভাবে দেখাচ্ছে */}
          {discount > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-sale text-sale-foreground text-[10px] font-bold">
              -{discount}%
            </span>
          )}
        </div>

        {/* Hover Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
          <button
            onClick={() => {
              toggleWishlist(product);
              trackEvent("add_to_wishlist", {
                ecommerce: {
                  items: [
                    { item_id: product._id, item_name: product.name, price },
                  ],
                },
              });
            }}
            className={cn(
              "h-9 w-9 rounded-full grid place-items-center shadow-soft transition-colors",
              wished
                ? "bg-sale text-sale-foreground"
                : "bg-card text-foreground hover:bg-primary hover:text-primary-foreground",
            )}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart className={cn("h-4 w-4", wished && "fill-current")} />
          </button>

          <button
            onClick={() => {
              setQuickViewProduct(product);
              trackEvent("quick_view", {
                item_id: product._id,
                item_name: product.name,
              });
            }}
            className="h-9 w-9 rounded-full bg-card text-foreground hover:bg-primary hover:text-primary-foreground grid place-items-center shadow-soft transition-colors"
            aria-label="Quick view"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        {/* Add to Cart */}
        <button
          onClick={() => {
            addToCart(product);
            trackAddToCart({
              id: product._id,
              name: product.name,
              price,
              quantity: 1,
            });
          }}
          className="absolute bottom-0 inset-x-0 h-11 gradient-hero text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300"
        >
          <ShoppingBag className="h-4 w-4" />
          Add to Cart
        </button>
      </div>

      {/* Info */}
      <div className="p-4 space-y-1.5">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
          {product.stockStatus}
        </div>

        <Link
          to={`/product/slug/${product.slug}`}
          onClick={() =>
            trackEvent("select_item", {
              ecommerce: {
                items: [
                  { item_id: product._id, item_name: product.name, price },
                ],
              },
            })
          }
        >
          <h3
            className={cn(
              "font-semibold leading-snug line-clamp-2 hover:text-primary transition-colors",
              compact ? "text-sm" : "text-sm md:text-[15px]",
            )}
          >
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-primary text-primary" />
          <span className="font-medium text-foreground">
            {product.rating || 4.5}
          </span>
          <span>({product.reviews || 0})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 pt-1">
          <span className="text-lg font-extrabold text-primary">
            {/* ✅ Math.round সবসময় */}৳{Math.round(price)}
          </span>
          {/* ✅ original price strikethrough শুধু discount থাকলে */}
          {hasDiscount && (
            <span className="text-sm text-muted-foreground line-through">
              ৳{Math.round(originalPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// import { Link } from "react-router-dom";
// import { Heart, Eye, ShoppingBag, Star } from "lucide-react";
// import { useShop } from "@/context/ShopContext";
// import { cn } from "@/lib/utils";
// import { useGtmEvents } from "@/hooks/useGtmEvents";

// const badgeStyles: Record<string, string> = {
//   new: "bg-secondary text-secondary-foreground",
//   hot: "bg-sale text-sale-foreground",
//   sale: "bg-primary text-primary-foreground",
//   best: "bg-foreground text-background",
// };

// export const ProductCard = ({ product, compact = false }: any) => {
//   const { addToCart, toggleWishlist, inWishlist, setQuickViewId } = useShop();

//   // ✅ GTM
//   const { trackAddToCart, trackEvent } = useGtmEvents();

//   const discount =
//     product.discountPrice && product.price
//       ? Math.round(
//           ((product.price - product.discountPrice) / product.price) * 100,
//         )
//       : 0;

//   const wished = inWishlist(product._id);

//   // take first marketing tag as badge
//   const badge = product?.marketingTags?.[0];

//   // const price =  product.discountPrice || product.price;
//   const price = product.campaignPrice ?? product.discountPrice ?? product.price;

//   return (
//     <div
//       key={product.id}
//       className=" group relative bg-card rounded-2xl overflow-hidden border border-border shadow-card hover:shadow-hover transition-smooth hover:-translate-y-1"
//     >
//       {/* Image */}
//       <div className="relative aspect-square overflow-hidden bg-muted">
//         {/* ✅ select_item */}
//         <Link
//           to={`/product/slug/${product.slug}`}
//           onClick={() =>
//             trackEvent("select_item", {
//               ecommerce: {
//                 items: [
//                   {
//                     item_id: product._id,
//                     item_name: product.name,
//                     price,
//                   },
//                 ],
//               },
//             })
//           }
//         >
//           <img
//             src={product?.thumbnail?.url}
//             alt={product.name}
//             loading="lazy"
//             className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
//           />
//         </Link>

//         {/* Badges */}
//         <div className="absolute top-3 left-3 flex flex-col gap-1.5">
//           {badge && (
//             <span
//               className={cn(
//                 "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider",
//                 badgeStyles[badge] || "bg-muted text-foreground",
//               )}
//             >
//               {badge}
//             </span>
//           )}

//           {discount > 0 && (
//             <span className="px-2 py-0.5 rounded-md bg-sale text-sale-foreground text-[10px] font-bold">
//               -{discount}%
//             </span>
//           )}
//         </div>

//         {/* Hover Actions */}
//         <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
//           {/* ✅ Wishlist */}
//           <button
//             onClick={() => {
//               toggleWishlist(product);

//               trackEvent("add_to_wishlist", {
//                 ecommerce: {
//                   items: [
//                     {
//                       item_id: product._id,
//                       item_name: product.name,
//                       price,
//                     },
//                   ],
//                 },
//               });
//             }}
//             className={cn(
//               "h-9 w-9 rounded-full grid place-items-center shadow-soft transition-colors",
//               wished
//                 ? "bg-sale text-sale-foreground"
//                 : "bg-card text-foreground hover:bg-primary hover:text-primary-foreground",
//             )}
//           >
//             <Heart className={cn("h-4 w-4", wished && "fill-current")} />
//           </button>

//           {/* Quick View */}
//           <button
//             onClick={() => {
//               setQuickViewId(product._id);

//               trackEvent("quick_view", {
//                 item_id: product._id,
//                 item_name: product.name,
//               });
//             }}
//             className="h-9 w-9 rounded-full bg-card text-foreground hover:bg-primary hover:text-primary-foreground grid place-items-center shadow-soft transition-colors"
//           >
//             <Eye className="h-4 w-4" />
//           </button>
//         </div>

//         {/* ✅ Add to Cart */}
//         <button
//           onClick={() => {
//             addToCart(product);

//             trackAddToCart({
//               id: product._id,
//               name: product.name,
//               price,
//               quantity: 1,
//             });
//           }}
//           className="absolute bottom-0 inset-x-0 h-11 gradient-hero text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300"
//         >
//           <ShoppingBag className="h-4 w-4" />
//           Add to Cart
//         </button>
//       </div>

//       {/* Info */}
//       <div className="p-4 space-y-1.5">
//         <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
//           {product.stockStatus}
//         </div>

//         {/* ✅ select_item */}
//         <Link
//           to={`/product/slug/${product.slug}`}
//           onClick={() =>
//             trackEvent("select_item", {
//               ecommerce: {
//                 items: [
//                   {
//                     item_id: product._id,
//                     item_name: product.name,
//                     price,
//                   },
//                 ],
//               },
//             })
//           }
//         >
//           <h3
//             className={cn(
//               "font-semibold leading-snug line-clamp-2 hover:text-primary transition-colors",
//               compact ? "text-sm" : "text-sm md:text-[15px]",
//             )}
//           >
//             {product.name}
//           </h3>
//         </Link>

//         {/* Rating fallback */}
//         <div className="flex items-center gap-1 text-xs text-muted-foreground">
//           <Star className="h-3.5 w-3.5 fill-primary text-primary" />

//           <span className="font-medium text-foreground">
//             {product.rating || 4.5}
//           </span>

//           <span>({product.reviews || 0})</span>
//         </div>

//         {/* Price */}
//         {/* <div className="flex items-baseline gap-2 pt-1">
//           <span className="text-lg font-extrabold text-primary">
//             ৳{price}
//           </span>

//           {product.discountPrice && (
//             <span className="text-sm text-muted-foreground line-through">
//               ৳{product.price}
//             </span>
//           )}
//         </div> */}

//         <div className="flex items-baseline gap-2 pt-1">
//           <span className="text-lg font-extrabold text-primary">৳{price}</span>

//           {(product.campaignPrice || product.discountPrice) && (
//             <span className="text-sm text-muted-foreground line-through">
//               ৳{product.originalPrice || product.price}
//             </span>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };
