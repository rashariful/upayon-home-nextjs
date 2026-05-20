import { Link } from "react-router-dom";
import { Heart, Eye, ShoppingCart } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { cn } from "@/lib/utils";
import { useGtmEvents } from "@/hooks/useGtmEvents";
import type { Campaign } from "@/lib/campaign";
import { getDiscountLabel } from "@/lib/campaign";

interface ProductCardCampaignProps {
  product: {
    _id: string;
    name: string;
    slug: string;
    price: number;
    originalPrice?: number;
    campaignPrice?: number;
    discountPrice?: number;
    thumbnail?: { url: string };
    marketingTags?: string[];
    [key: string]: any;
  };
  campaign?: Campaign | null;
}

export const ProductCardCampaign = ({
  product,
  campaign,
}: ProductCardCampaignProps) => {
  const { addToCart, toggleWishlist, inWishlist, setQuickViewId } = useShop();
  const { trackAddToCart, trackEvent } = useGtmEvents();

  const wished = inWishlist(product._id);

  // Final display price: campaign > discount > original
  const displayPrice =
    product.campaignPrice ?? product.discountPrice ?? product.price;

  // Original price for strikethrough
  const originalPrice = product.originalPrice ?? product.price;

  // Discount label from campaign type
  const discountLabel = getDiscountLabel(
    product.originalPrice ?? product.price,
    campaign,
  );

  const hasDiscount = displayPrice < originalPrice;

  return (
    <div className="group relative flex flex-col bg-card rounded-xl p-3 border border-transparent hover:border-primary/20 hover:shadow-md shadow-sm transition-all duration-300 h-full">
      {/* Discount Badge */}
      {discountLabel && (
        <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
          {discountLabel}
        </div>
      )}

      {/* Image Area */}
      <div className="relative aspect-square mb-3">
        <Link
          to={`/product/slug/${product.slug}`}
          onClick={() =>
            trackEvent("select_item", {
              ecommerce: {
                items: [
                  {
                    item_id: product._id,
                    item_name: product.name,
                    price: displayPrice,
                  },
                ],
              },
            })
          }
          className="block h-full"
        >
          <img
            src={product?.thumbnail?.url}
            alt={product.name}
            className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Floating Actions */}
        <div className="absolute top-0 right-0 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={() => {
              setQuickViewId(product._id);
              trackEvent("quick_view", {
                item_id: product._id,
                item_name: product.name,
              });
            }}
            className="h-8 w-8 rounded-full bg-blue-50 text-primary flex items-center justify-center hover:bg-blue-100 transition-colors shadow-sm"
            title="Quick View"
          >
            <Eye className="h-4 w-4" />
          </button>

          <button
            onClick={() => {
              toggleWishlist(product);
              trackEvent("add_to_wishlist", {
                ecommerce: {
                  items: [
                    {
                      item_id: product._id,
                      item_name: product.name,
                      price: displayPrice,
                    },
                  ],
                },
              });
            }}
            className={cn(
              "h-8 w-8 rounded-full flex items-center justify-center transition-colors shadow-sm",
              wished
                ? "bg-rose-500 text-white"
                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-100",
            )}
            title={wished ? "Remove from Wishlist" : "Add to Wishlist"}
          >
            <Heart className={cn("h-4 w-4", wished && "fill-current")} />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-grow">
        <Link to={`/product/slug/${product.slug}`}>
          <h3 className="text-[13px] font-medium text-gray-800 line-clamp-2 mb-2 hover:text-primary transition-colors leading-snug">
            {product.name || "Product Name"}
          </h3>
        </Link>

        {/* Price & Cart */}
        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-base font-extrabold text-primary leading-none">
              ৳{Math.round(displayPrice)}
            </span>

            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through mt-0.5">
                ৳{Math.round(originalPrice)}
              </span>
            )}
          </div>

          <button
            onClick={() => {
              addToCart(product);
              trackAddToCart({
                id: product._id,
                name: product.name,
                price: displayPrice,
                quantity: 1,
              });
            }}
            className="h-9 w-9 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 hover:bg-primary/80 active:scale-90 transition-all flex-shrink-0"
            title="Add to Cart"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// import { Link } from "react-router-dom";
// import {
//   Heart,
//   Eye,
//   ShoppingCart,
//   Star,
//   MessageSquare,
//   Scale,
// } from "lucide-react";
// import { useShop } from "@/context/ShopContext";
// import { cn } from "@/lib/utils";
// import { useGtmEvents } from "@/hooks/useGtmEvents";

// // Badges logic (Apnar context theke neya)
// const badgeStyles: Record<string, string> = {
//   new: "bg-blue-500 text-white",
//   hot: "bg-red-500 text-white",
//   sale: "bg-orange-500 text-white",
//   best: "bg-black text-white",
// };

// export const ProductCardCampaign = ({ product }: any) => {
//   const { addToCart, toggleWishlist, inWishlist, setQuickViewId } = useShop();
//   const { trackAddToCart, trackEvent } = useGtmEvents();

//   const discount =
//     product.discountPrice && product.price
//       ? Math.round(
//           ((product.price - product.discountPrice) / product.price) * 100,
//         )
//       : 0;

//   const wished = inWishlist(product._id);
//   const badge = product?.marketingTags?.[0]; // First badge
//   const price = product.campaignPrice ?? product.discountPrice ?? product.price;

//   return (
//     <div className="group relative flex flex-col bg-white rounded-md p-4 border border-transparent hover:border-gray-100 shadow-sm transition-all duration-300 h-full max-w-[220px]">
//       {/* Top Section: ID & Badge */}
//      <div className="absolute top-0 left-0 z-10">
//   <div className="relative">
//     <div className="absolute -top-1 -left-1 w-16 h-16 overflow-hidden">
//       <span className="absolute top-2 -left-6 w-20 rotate-45 bg-primary text-white text-[8px] font-bold text-center py-0.5 shadow-md">
//         {badge}
//       </span>
//     </div>
//   </div>
// </div>

//       {/* Image Area */}
//       <div className="relative aspect-square mb-4 px-2">
//         <Link
//           to={`/product/slug/${product.slug}`}
//           onClick={() =>
//             trackEvent("select_item", {
//               ecommerce: {
//                 items: [
//                   { item_id: product._id, item_name: product.name, price },
//                 ],
//               },
//             })
//           }
//           className="block h-full"
//         >
//           <img
//             src={product?.thumbnail?.url}
//             alt={product.name}
//             className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
//           />
//         </Link>

//         {/* Floating Actions (image_8d7223.jpg style) */}
//         <div className="absolute top-0 right-0 flex flex-col gap-2">
//           {/* Quick View Button */}
//           <button
//             onClick={() => {
//               setQuickViewId(product._id);
//               trackEvent("quick_view", {
//                 item_id: product._id,
//                 item_name: product.name,
//               });
//             }}
//             className="h-8 w-8 rounded-full bg-blue-50 text-primary flex items-center justify-center hover:bg-blue-100 transition-colors"
//           >
//             <Eye className="h-4 w-4" />
//           </button>

//           {/* Wishlist Button */}
//           <button
//             onClick={() => {
//               toggleWishlist(product);
//               trackEvent("add_to_wishlist", {
//                 ecommerce: {
//                   items: [
//                     { item_id: product._id, item_name: product.name, price },
//                   ],
//                 },
//               });
//             }}
//             className={cn(
//               "h-8 w-8 rounded-full flex items-center justify-center transition-colors shadow-sm",
//               wished
//                 ? "bg-rose-500 text-white"
//                 : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-100",
//             )}
//           >
//             <Heart className={cn("h-4 w-4", wished && "fill-current")} />
//           </button>
//         </div>
//       </div>

//       {/* Product Info */}
//       <div className="flex flex-col flex-grow">
//         <Link to={`/product/slug/${product.slug}`}>
//           <h3 className="text-[13px] font-medium text-gray-800 line-clamp-1 mb-1 hover:text-primary transition-colors">
//             {product.name || "Product Name"}
//           </h3>
//         </Link>

//         {/* Rating & Reviews */}

//         {/* Price and Cart Button Row */}
//         <div className="mt-auto flex items-end justify-between">
//           <div className="flex items-baseline gap-2 pt-1">
//             <span className="text-lg font-extrabold text-primary">
//               ৳{Math.round(price)}
//             </span>

//             {(product.campaignPrice || product.discountPrice) && (
//               <span className="text-sm text-muted-foreground line-through">
//                 ৳{Math.round(product.originalPrice || product.price)}
//               </span>
//             )}
//           </div>

//           {/* Add to Cart Button */}
//           <button
//             onClick={() => {
//               addToCart(product);
//               trackAddToCart({
//                 id: product._id,
//                 name: product.name,
//                 price,
//                 quantity: 1,
//               });
//             }}
//             className="h-10 w-10 bg-primary  z-auto text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/10 hover:bg-primary/70 active:scale-90 transition-all"
//           >
//             <ShoppingCart className="h-5 w-5" />
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };
