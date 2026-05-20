import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/shop/ProductCard";
import { useShop } from "@/context/ShopContext";
import { useState, useMemo, useEffect, Suspense, lazy } from "react";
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
  ChevronLeft,
} from "lucide-react";
import { useGtmEvents } from "@/hooks/useGtmEvents";
import { fetchAPI } from "@/lib/fetchAPI";
import DOMPurify from "dompurify";
import { Card } from "antd";

// Lazy Tabs
const DescriptionTab = lazy(() =>
  Promise.resolve({
    default: ({ content }: { content: string }) => (
      <div
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(content || "No description available."),
        }}
        className="prose prose-lg max-w-none dark:prose-invert"
      />
    ),
  }),
);

const SpecificationsTab = lazy(() =>
  Promise.resolve({
    default: ({ specifications }: { specifications: any[] }) => (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <tbody className="divide-y divide-border">
            {specifications?.length > 0 ? (
              specifications.map((spec: any, idx: number) => (
                <tr key={idx} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3 text-sm font-semibold text-foreground w-1/3 bg-muted/30">
                    {spec.label || spec.key}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {spec.value}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={2}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No specifications available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    ),
  }),
);

const ReviewsTab = lazy(() =>
  Promise.resolve({
    default: ({ reviews, rating }: { reviews: any[]; rating: number }) => {
      const [showAll, setShowAll] = useState(false);

      const displayedReviews = showAll ? reviews : reviews?.slice(0, 3);

      return (
        <div className="space-y-6">
          <div className="flex items-center gap-4 pb-4 border-b border-border">
            <div className="text-center">
              <div className="text-4xl font-bold text-foreground">
                {rating || 0}
              </div>

              <div className="flex mt-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(rating || 0)
                        ? "fill-primary text-primary"
                        : "text-muted"
                    }`}
                  />
                ))}
              </div>

              <div className="text-xs text-muted-foreground mt-1">
                Based on {reviews?.length || 0} reviews
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {reviews?.length > 0 ? (
              <>
                {displayedReviews.map((review: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-border bg-card"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-semibold text-foreground">
                        {review.user?.name || "Anonymous"}
                      </div>

                      <div className="text-xs text-muted-foreground">
                        {review.date
                          ? new Date(review.date).toLocaleDateString()
                          : "Recent"}
                      </div>
                    </div>

                    <div className="flex mb-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < (review.rating || 0)
                              ? "fill-primary text-primary"
                              : "text-muted"
                          }`}
                        />
                      ))}
                    </div>

                    {review.comment && (
                      <p className="text-sm text-muted-foreground">
                        {review.comment}
                      </p>
                    )}
                  </div>
                ))}

                {reviews.length > 3 && !showAll && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowAll(true)}
                  >
                    Load All {reviews.length} Reviews
                  </Button>
                )}
              </>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No reviews yet.
              </div>
            )}
          </div>
        </div>
      );
    },
  }),
);

// Skeletons
const ProductDetailsSkeleton = () => (
  <div className="container py-10">
    <div className="grid lg:grid-cols-2 gap-10">
      <div className="aspect-square bg-muted animate-pulse rounded-3xl" />

      <div className="space-y-5">
        <div className="h-8 w-3/4 bg-muted animate-pulse rounded" />
        <div className="h-4 w-32 bg-muted animate-pulse rounded" />
        <div className="h-12 w-40 bg-muted animate-pulse rounded" />
      </div>
    </div>
  </div>
);

const TabSkeleton = () => (
  <div className="space-y-4">
    <div className="h-4 w-full bg-muted animate-pulse rounded" />
    <div className="h-4 w-5/6 bg-muted animate-pulse rounded" />
    <div className="h-4 w-4/6 bg-muted animate-pulse rounded" />
  </div>
);

const RelatedProductsSkeleton = () => (
  <section className="container py-12">
    <div className="h-8 w-64 bg-muted animate-pulse rounded mb-6" />

    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="space-y-3">
          <div className="aspect-square bg-muted animate-pulse rounded-xl" />
          <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
        </div>
      ))}
    </div>
  </section>
);

const ProductDetails = () => {
  const { slug } = useParams();

  const navigate = useNavigate();

  const { addToCart, toggleWishlist, inWishlist } = useShop();

  const { trackContentView, trackAddToCart } = useGtmEvents();

  const [product, setProduct] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);

  const [isLoadingRelated, setIsLoadingRelated] = useState(true);

  const [activeTab, setActiveTab] = useState<
    "description" | "specifications" | "reviews"
  >("description");

  const [qty, setQty] = useState(1);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const [isZoomed, setIsZoomed] = useState(false);

  const [zoomPosition, setZoomPosition] = useState({
    x: 0,
    y: 0,
  });

  // Fetch Product By Slug
  useEffect(() => {
    if (!slug) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);

        const res = await fetchAPI(`/product/slug/${slug}`);

        setProduct(res?.data || res);
      } catch (error) {
        console.error(error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  // Related Products
  useEffect(() => {
    if (!product?._id || !product?.category?._id) {
      setIsLoadingRelated(false);
      return;
    }

    const fetchRelatedProducts = async () => {
      try {
        setIsLoadingRelated(true);

        const res = await fetchAPI(
          `/product/related/${product._id}?category=${product.category._id}`,
        );

        setRelatedProducts(res?.data || res);
      } catch (error) {
        console.error(error);
        setRelatedProducts([]);
      } finally {
        setIsLoadingRelated(false);
      }
    };

    fetchRelatedProducts();
  }, [product]);

  // Images
  const allImages = useMemo(() => {
    const images = [];

    if (product?.thumbnail?.url) {
      images.push(product.thumbnail.url);
    }

    if (product?.images?.length > 0) {
      product.images.forEach((img: any) => {
        if (img.url) images.push(img.url);
      });
    }

    return images;
  }, [product]);

  // Reset states
  useEffect(() => {
    setSelectedImageIndex(0);
    setIsZoomed(false);
    setActiveTab("description");
  }, [product?._id]);

  // GTM View
  useEffect(() => {
    if (!product) return;

    trackContentView({
      id: product._id,
      name: product.name,
      price: product.discountPrice || product.price || 0,
    });
  }, [product]);

  // Loading
  if (loading) {
    return <ProductDetailsSkeleton />;
  }

  // Not Found
  if (!product) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-bold mb-3">Product not found</h1>

        <Button onClick={() => navigate("/shop")}>Back to shop</Button>
      </div>
    );
  }

  const price = product.discountPrice || product.price || 0;

  const discount =
    product.discountPrice && product.price
      ? product.price - product.discountPrice
      : 0;

  const wished = inWishlist(product._id);

  // Zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;

    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();

    const x = ((e.clientX - left) / width) * 100;

    const y = ((e.clientY - top) / height) * 100;

    setZoomPosition({ x, y });
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="bg-muted/40 border-b border-border">
        <div className="container py-5 flex items-center gap-2 text-sm">
          <Link to="/">Home</Link>

          <ChevronRight className="h-3 w-3" />

          <Link to="/shop">Shop</Link>

          <ChevronRight className="h-3 w-3" />

          <span className="font-semibold">{product.name}</span>
        </div>
      </div>

      {/* Main */}
      <div className="container py-10 grid lg:grid-cols-2 gap-10">
        {/* Image */}
        <div className="sticky top-24 self-start">
          <div
            className={`relative aspect-square rounded-3xl overflow-hidden bg-muted ${
              isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
            }`}
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
          >
            {allImages?.length > 0 ? (
              <img
                src={allImages[selectedImageIndex]}
                alt={product.name}
                className={`w-full h-full object-cover transition-transform duration-200 ${
                  isZoomed ? "scale-150" : "scale-100"
                }`}
                style={
                  isZoomed
                    ? {
                        transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                      }
                    : {}
                }
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                No Image
              </div>
            )}

            {allImages.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === 0 ? allImages.length - 1 : prev - 1,
                    )
                  }
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === allImages.length - 1 ? 0 : prev + 1,
                    )
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {allImages.length > 1 && (
            <div className="flex gap-2 mt-4 overflow-x-auto">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    selectedImageIndex === idx
                      ? "border-primary"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={img}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-5">
          <div>
            <div className="text-xs uppercase tracking-widest text-secondary font-bold mb-2">
              {product.stockStatus || "In Stock"}
            </div>

            <h1 className="text-3xl font-extrabold">{product.name}</h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.round(product.rating || 0)
                      ? "fill-primary text-primary"
                      : "text-muted"
                  }`}
                />
              ))}
            </div>

            <span className="text-sm text-muted-foreground">
              {product.rating || 0} · {product.reviews?.length || 0} reviews
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-primary">
              ৳{price.toLocaleString()}
            </span>

            {product.discountPrice && (
              <>
                <span className="line-through text-muted-foreground">
                  ৳{product.price.toLocaleString()}
                </span>

                <span className="text-xs bg-sale/10 text-sale px-2 py-0.5 rounded">
                  Save ৳{discount.toLocaleString()}
                </span>
              </>
            )}
          </div>

          {/* Description */}
          {product.shortDescription && (
            <p className="text-muted-foreground border-l-4 border-primary pl-4">
              {product.shortDescription}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-muted rounded-xl">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-12 w-12 grid place-items-center"
              >
                <Minus className="h-4 w-4" />
              </button>

              <span className="w-10 text-center font-bold">{qty}</span>

              <button
                onClick={() => setQty((q) => q + 1)}
                className="h-12 w-12 grid place-items-center"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              size="lg"
              className="flex-1"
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
              Add To Cart
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={() => toggleWishlist(product)}
            >
              <Heart
                className={`h-4 w-4 ${wished ? "fill-sale text-sale" : ""}`}
              />
            </Button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-3 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="h-5 w-5 mx-auto mb-1" />
              <div className="text-xs font-semibold">Free Delivery</div>
            </div>

            <div className="text-center">
              <ShieldCheck className="h-5 w-5 mx-auto mb-1" />
              <div className="text-xs font-semibold">Secure Payment</div>
            </div>

            <div className="text-center">
              <RotateCcw className="h-5 w-5 mx-auto mb-1" />
              <div className="text-xs font-semibold">Easy Returns</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="container py-12">
        <div className="flex gap-4 ">
          {["description", "specifications", "reviews"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`relative px-5 py-2.5 capitalize rounded text-sm font-semibold transition-all duration-300 border ${
                activeTab === tab
                  ? "bg-primary text-white border-primary shadow-md"
                  : "bg-white text-foreground border-border hover:border-primary hover:text-primary"
              }`}
            >
              {tab}

              {/* Active Bottom Line */}
              {/* <span
                className={`absolute left-1/2 -translate-x-1/2 bottom-0 h-[3px] rounded-full bg-white transition-all duration-300 ${
                  activeTab === tab ? "w-8 opacity-100" : "w-0 opacity-0"
                }`}
              /> */}
            </button>
          ))}
        </div>

        <Card className="p-6 max-w-4xl mt-4">
          <Suspense fallback={<TabSkeleton />}>
            {activeTab === "description" && (
              <DescriptionTab content={product.description} />
            )}

            {activeTab === "specifications" && (
              <SpecificationsTab
                specifications={product.specifications || []}
              />
            )}

            {activeTab === "reviews" && (
              <ReviewsTab
                reviews={product.reviews || []}
                rating={product.rating || 0}
              />
            )}
          </Suspense>
        </Card>
      </div>

      {/* Related */}
      {isLoadingRelated ? (
        <RelatedProductsSkeleton />
      ) : relatedProducts?.length > 0 ? (
        <section className="container py-12 border-t border-border">
          <h2 className="text-2xl font-extrabold mb-6">You May Also Like</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map((p: any) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default ProductDetails;

// import { Link, useNavigate, useParams } from "react-router-dom";
// import { Button } from "@/components/ui/button";
// import { ProductCard } from "@/components/shop/ProductCard";
// import { useShop } from "@/context/ShopContext";
// import { useState, useMemo, useEffect, Suspense, lazy } from "react";
// import {
//   ChevronRight,
//   Star,
//   Plus,
//   Minus,
//   ShoppingBag,
//   Heart,
//   Truck,
//   ShieldCheck,
//   RotateCcw,
//   ChevronLeft,
// } from "lucide-react";
// import { useGtmEvents } from "@/hooks/useGtmEvents";
// import { fetchAPI } from "@/lib/fetchAPI";
// import DOMPurify from "dompurify";

// // Lazy load tab components
// const DescriptionTab = lazy(() => Promise.resolve({ default: ({ content }: { content: string }) => (
//   <div
//     dangerouslySetInnerHTML={{
//       __html: DOMPurify.sanitize(content || "No description available."),
//     }}
//     className="prose prose-lg max-w-none dark:prose-invert"
//   />
// )}));

// const SpecificationsTab = lazy(() => Promise.resolve({ default: ({ specifications }: { specifications: any[] }) => (
//   <div className="overflow-x-auto">
//     <table className="min-w-full divide-y divide-border">
//       <tbody className="divide-y divide-border">
//         {specifications?.length > 0 ? specifications.map((spec: any, idx: number) => (
//           <tr key={idx} className="hover:bg-muted/50 transition-colors">
//             <td className="px-4 py-3 text-sm font-semibold text-foreground w-1/3 bg-muted/30">
//               {spec.label || spec.key}
//             </td>
//             <td className="px-4 py-3 text-sm text-muted-foreground">
//               {spec.value}
//             </td>
//           </tr>
//         )) : (
//           <tr>
//             <td colSpan={2} className="px-4 py-8 text-center text-muted-foreground">
//               No specifications available.
//             </td>
//           </tr>
//         )}
//       </tbody>
//     </table>
//   </div>
// )}));

// const ReviewsTab = lazy(() => Promise.resolve({ default: ({ reviews, rating }: { reviews: any[], rating: number }) => {
//   const [showAll, setShowAll] = useState(false);
//   const displayedReviews = showAll ? reviews : reviews?.slice(0, 3);

//   return (
//     <div className="space-y-6">
//       {/* Rating Summary */}
//       <div className="flex items-center gap-4 pb-4 border-b border-border">
//         <div className="text-center">
//           <div className="text-4xl font-bold text-foreground">{rating || 0}</div>
//           <div className="flex mt-1">
//             {Array.from({ length: 5 }).map((_, i) => (
//               <Star
//                 key={i}
//                 className={`h-4 w-4 ${
//                   i < Math.round(rating || 0)
//                     ? "fill-primary text-primary"
//                     : "text-muted"
//                 }`}
//               />
//             ))}
//           </div>
//           <div className="text-xs text-muted-foreground mt-1">
//             Based on {reviews?.length || 0} reviews
//           </div>
//         </div>
//       </div>

//       {/* Reviews List */}
//       <div className="space-y-4">
//         {reviews?.length > 0 ? (
//           <>
//             {displayedReviews.map((review: any, idx: number) => (
//               <div key={idx} className="p-4 rounded-xl border border-border bg-card">
//                 <div className="flex items-center justify-between mb-2">
//                   <div className="font-semibold text-foreground">
//                     {review.user?.name || "Anonymous"}
//                   </div>
//                   <div className="text-xs text-muted-foreground">
//                     {review.date ? new Date(review.date).toLocaleDateString() : "Recent"}
//                   </div>
//                 </div>
//                 <div className="flex mb-2">
//                   {Array.from({ length: 5 }).map((_, i) => (
//                     <Star
//                       key={i}
//                       className={`h-3 w-3 ${
//                         i < (review.rating || 0)
//                           ? "fill-primary text-primary"
//                           : "text-muted"
//                       }`}
//                     />
//                   ))}
//                 </div>
//                 {review.comment && (
//                   <p className="text-sm text-muted-foreground">{review.comment}</p>
//                 )}
//               </div>
//             ))}
//             {reviews.length > 3 && !showAll && (
//               <Button
//                 variant="outline"
//                 className="w-full"
//                 onClick={() => setShowAll(true)}
//               >
//                 Load All {reviews.length} Reviews
//               </Button>
//             )}
//           </>
//         ) : (
//           <div className="text-center py-8 text-muted-foreground">
//             No reviews yet. Be the first to review this product!
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }}));

// // Skeleton Components
// const ProductDetailsSkeleton = () => (
//   <div>
//     <div className="bg-muted/40 border-b border-border">
//       <div className="container py-5">
//         <div className="h-4 w-48 bg-muted animate-pulse rounded" />
//       </div>
//     </div>
//     <div className="container py-10 grid lg:grid-cols-2 gap-10">
//       <div className="space-y-4">
//         <div className="aspect-square bg-muted animate-pulse rounded-3xl" />
//         <div className="flex gap-2">
//           {[1, 2, 3, 4].map((i) => (
//             <div key={i} className="w-20 h-20 bg-muted animate-pulse rounded-lg" />
//           ))}
//         </div>
//       </div>
//       <div className="space-y-5">
//         <div className="h-8 w-3/4 bg-muted animate-pulse rounded" />
//         <div className="h-4 w-32 bg-muted animate-pulse rounded" />
//         <div className="h-12 w-40 bg-muted animate-pulse rounded" />
//         <div className="space-y-2">
//           <div className="h-4 w-full bg-muted animate-pulse rounded" />
//           <div className="h-4 w-5/6 bg-muted animate-pulse rounded" />
//           <div className="h-4 w-4/6 bg-muted animate-pulse rounded" />
//         </div>
//         <div className="flex gap-3">
//           <div className="h-12 w-32 bg-muted animate-pulse rounded-xl" />
//           <div className="h-12 flex-1 bg-muted animate-pulse rounded-lg" />
//           <div className="h-12 w-12 bg-muted animate-pulse rounded-lg" />
//         </div>
//       </div>
//     </div>
//   </div>
// );

// const TabSkeleton = () => (
//   <div className="space-y-4">
//     <div className="h-4 w-full bg-muted animate-pulse rounded" />
//     <div className="h-4 w-5/6 bg-muted animate-pulse rounded" />
//     <div className="h-4 w-4/6 bg-muted animate-pulse rounded" />
//     <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
//   </div>
// );

// const RelatedProductsSkeleton = () => (
//   <section className="container py-12">
//     <div className="h-8 w-64 bg-muted animate-pulse rounded mb-6" />
//     <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//       {[1, 2, 3, 4].map((i) => (
//         <div key={i} className="space-y-3">
//           <div className="aspect-square bg-muted animate-pulse rounded-xl" />
//           <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
//           <div className="h-4 w-1/2 bg-muted animate-pulse rounded" />
//         </div>
//       ))}
//     </div>
//   </section>
// );

// // Main Component
// const ProductDetails = () => {
//   const { slug } = useParams();
//   const navigate = useNavigate();
//   const [relatedProducts, setRelatedProducts] = useState([]);
//   const [activeTab, setActiveTab] = useState<"description" | "specifications" | "reviews">("description");
//   const { products, addToCart, toggleWishlist, inWishlist } = useShop();
//   const { trackContentView, trackAddToCart } = useGtmEvents();

//   const [qty, setQty] = useState(1);
//   const [selectedImageIndex, setSelectedImageIndex] = useState(0);
//   const [isZoomed, setIsZoomed] = useState(false);
//   const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
//   const [isLoadingRelated, setIsLoadingRelated] = useState(true);

//   // Product find
//   const product = useMemo(
//     () => products.find((p: any) => p.slug === slug),
//     [products, slug]
//   );

//   // Prepare image array
//   const allImages = useMemo(() => {
//     const images = [];
//     if (product?.thumbnail?.url) {
//       images.push(product.thumbnail.url);
//     }
//     if (product?.images && product.images.length > 0) {
//       product.images.forEach((img: any) => {
//         if (img.url) images.push(img.url);
//       });
//     }
//     return images;
//   }, [product]);

//   // Reset states when product changes
//   useEffect(() => {
//     setSelectedImageIndex(0);
//     setIsZoomed(false);
//     setActiveTab("description");
//   }, [product?._id]);

//   // Fetch related products
//   useEffect(() => {
//     if (!product?.category?._id) {
//       setIsLoadingRelated(false);
//       return;
//     }

//     const fetchRelatedProducts = async () => {
//       setIsLoadingRelated(true);
//       try {
//         const res = await fetchAPI(`/product?category=${product.category._id}&limit=4`);
//         // Filter out current product
//         const filtered = res.filter((p: any) => p._id !== product._id);
//         setRelatedProducts(filtered);
//       } catch (error) {
//         console.error("Failed to fetch related products:", error);
//         setRelatedProducts([]);
//       } finally {
//         setIsLoadingRelated(false);
//       }
//     };

//     fetchRelatedProducts();
//   }, [product]);

//   const price = product?.discountPrice || product?.price || 0;
//   const wished = product ? inWishlist(product._id) : false;

//   // View item event
//   useEffect(() => {
//     if (!product) return;
//     trackContentView({
//       id: product._id,
//       name: product.name,
//       price,
//     });
//   }, [product?._id, trackContentView, product, price]);

//   // Handle mouse move for zoom effect
//   const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
//     if (!isZoomed) return;
//     const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
//     const x = ((e.clientX - left) / width) * 100;
//     const y = ((e.clientY - top) / height) * 100;
//     setZoomPosition({ x, y });
//   };

//   const handlePreviousImage = () => {
//     setSelectedImageIndex((prev) =>
//       prev === 0 ? allImages.length - 1 : prev - 1
//     );
//   };

//   const handleNextImage = () => {
//     setSelectedImageIndex((prev) =>
//       prev === allImages.length - 1 ? 0 : prev + 1
//     );
//   };

//   if (!product) {
//     return (
//       <div className="container py-20 text-center">
//         <h1 className="text-2xl font-bold mb-3">Product not found</h1>
//         <Button onClick={() => navigate("/shop")}>Back to shop</Button>
//       </div>
//     );
//   }

//   const discount = product.discountPrice && product.price
//     ? product.price - product.discountPrice
//     : 0;

//   return (
//     <div>
//       {/* Breadcrumb */}
//       <div className="bg-muted/40 border-b border-border sticky top-0 z-10 backdrop-blur-sm bg-background/95">
//         <div className="container py-5 flex items-center gap-2 text-sm flex-wrap">
//           <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">
//             Home
//           </Link>
//           <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
//           <Link to="/shop" className="text-muted-foreground hover:text-primary transition-colors">
//             Shop
//           </Link>
//           <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
//           <span className="font-semibold line-clamp-1 text-foreground">{product.name}</span>
//         </div>
//       </div>

//       {/* MAIN */}
//       <div className="container py-10 grid lg:grid-cols-2 gap-10">
//         {/* IMAGE SECTION */}
//         <div className="sticky top-24 self-start">
//           {/* Main Image with Zoom */}
//           <div
//             className={`relative aspect-square rounded-3xl overflow-hidden bg-muted shadow-card group ${
//               isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
//             }`}
//             onMouseEnter={() => setIsZoomed(true)}
//             onMouseLeave={() => setIsZoomed(false)}
//             onMouseMove={handleMouseMove}
//             onClick={() => setIsZoomed(!isZoomed)}
//           >
//             {allImages.length > 0 ? (
//               <div className="w-full h-full overflow-hidden">
//                 <img
//                   src={allImages[selectedImageIndex]}
//                   alt={product.name}
//                   className={`w-full h-full object-cover transition-transform duration-200 ${
//                     isZoomed ? "scale-150" : "scale-100"
//                   }`}
//                   style={
//                     isZoomed
//                       ? {
//                           transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
//                           transform: "scale(2)",
//                         }
//                       : {}
//                   }
//                   loading="eager"
//                 />
//               </div>
//             ) : (
//               <div className="w-full h-full flex items-center justify-center bg-muted">
//                 <span className="text-muted-foreground">No Image</span>
//               </div>
//             )}

//             {/* Navigation Arrows */}
//             {allImages.length > 1 && (
//               <>
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     handlePreviousImage();
//                   }}
//                   className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary"
//                   aria-label="Previous image"
//                 >
//                   <ChevronLeft className="h-5 w-5" />
//                 </button>
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     handleNextImage();
//                   }}
//                   className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary"
//                   aria-label="Next image"
//                 >
//                   <ChevronRight className="h-5 w-5" />
//                 </button>
//               </>
//             )}

//             {/* Image Counter */}
//             {allImages.length > 1 && (
//               <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
//                 {selectedImageIndex + 1} / {allImages.length}
//               </div>
//             )}
//           </div>

//           {/* Thumbnail Navigation */}
//           {allImages.length > 1 && (
//             <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-thin">
//               {allImages.map((img, idx) => (
//                 <button
//                   key={idx}
//                   onClick={() => setSelectedImageIndex(idx)}
//                   className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
//                     selectedImageIndex === idx
//                       ? "border-primary shadow-md scale-105"
//                       : "border-transparent opacity-70 hover:opacity-100 hover:scale-105"
//                   }`}
//                   aria-label={`View image ${idx + 1}`}
//                 >
//                   <img
//                     src={img}
//                     alt={`${product.name} thumbnail ${idx + 1}`}
//                     className="w-full h-full object-cover"
//                     loading="lazy"
//                   />
//                 </button>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* INFO */}
//         <div className="space-y-5">
//           <div>
//             <div className="text-xs uppercase tracking-widest text-secondary font-bold mb-2">
//               {product.stockStatus === "In Stock" ? "✓ IN STOCK" : product.stockStatus || "AVAILABLE"}
//             </div>
//             <h1 className="text-3xl md:text-4xl font-extrabold text-foreground">
//               {product.name}
//             </h1>
//           </div>

//           {/* Rating */}
//           <div className="flex items-center gap-3">
//             <div className="flex">
//               {Array.from({ length: 5 }).map((_, i) => (
//                 <Star
//                   key={i}
//                   className={`h-4 w-4 ${
//                     i < Math.round(product.rating || 4.5)
//                       ? "fill-primary text-primary"
//                       : "text-muted"
//                   }`}
//                 />
//               ))}
//             </div>
//             <span className="text-sm text-muted-foreground">
//               {product.rating || 4.5} · {product.reviews?.length || 0} reviews
//             </span>
//           </div>

//           {/* PRICE */}
//           <div className="flex items-baseline gap-3">
//             <span className="text-4xl font-extrabold text-primary">
//               ৳{price.toLocaleString()}
//             </span>
//             {product.discountPrice && (
//               <>
//                 <span className="line-through text-muted-foreground">
//                   ৳{product.price.toLocaleString()}
//                 </span>
//                 <span className="text-xs bg-sale/10 text-sale px-2 py-0.5 rounded font-semibold">
//                   Save ৳{discount.toLocaleString()}
//                 </span>
//               </>
//             )}
//           </div>

//           {/* Short Description */}
//           {product.shortDescription && (
//             <p className="text-muted-foreground border-l-4 border-primary pl-4 py-2 bg-muted/30 rounded-r">
//               {product.shortDescription}
//             </p>
//           )}

//           {/* ACTIONS */}
//           <div className="flex items-center gap-3">
//             {/* qty */}
//             <div className="flex items-center bg-muted rounded-xl">
//               <button
//                 onClick={() => setQty((q) => Math.max(1, q - 1))}
//                 className="h-12 w-12 grid place-items-center hover:bg-muted-foreground/10 transition-colors rounded-l-xl"
//                 aria-label="Decrease quantity"
//               >
//                 <Minus className="h-4 w-4" />
//               </button>
//               <span className="w-10 text-center font-bold">{qty}</span>
//               <button
//                 onClick={() => setQty((q) => q + 1)}
//                 className="h-12 w-12 grid place-items-center hover:bg-muted-foreground/10 transition-colors rounded-r-xl"
//                 aria-label="Increase quantity"
//               >
//                 <Plus className="h-4 w-4" />
//               </button>
//             </div>

//             {/* ADD TO CART */}
//             <Button
//               size="lg"
//               className="flex-1 shadow-lg hover:shadow-xl transition-all"
//               onClick={() => {
//                 addToCart(product, qty);
//                 trackAddToCart({
//                   id: product._id,
//                   name: product.name,
//                   price,
//                   quantity: qty,
//                 });
//               }}
//             >
//               <ShoppingBag className="h-4 w-4 mr-2" />
//               Add to Cart
//             </Button>

//             <Button
//               size="lg"
//               variant="outline"
//               onClick={() => toggleWishlist(product)}
//               className="hover:scale-105 transition-transform"
//               aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
//             >
//               <Heart
//                 className={`h-4 w-4 transition-colors ${
//                   wished ? "fill-sale text-sale" : ""
//                 }`}
//               />
//             </Button>
//           </div>

//           {/* FEATURES */}
//           <div className="grid grid-cols-3 gap-3 pt-5 border-t border-border">
//             <div className="text-center group cursor-pointer">
//               <Truck className="h-5 w-5 mx-auto mb-1 group-hover:text-primary transition-colors" />
//               <div className="text-xs font-semibold">Free Delivery</div>
//               <div className="text-xs text-muted-foreground">On orders ৳1000+</div>
//             </div>
//             <div className="text-center group cursor-pointer">
//               <ShieldCheck className="h-5 w-5 mx-auto mb-1 group-hover:text-primary transition-colors" />
//               <div className="text-xs font-semibold">Secure Payment</div>
//               <div className="text-xs text-muted-foreground">100% Protected</div>
//             </div>
//             <div className="text-center group cursor-pointer">
//               <RotateCcw className="h-5 w-5 mx-auto mb-1 group-hover:text-primary transition-colors" />
//               <div className="text-xs font-semibold">Easy Returns</div>
//               <div className="text-xs text-muted-foreground">7 Days Policy</div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* TABS SECTION */}
//       <div className="container py-12">
//         <div className="border-b border-border">
//           <div className="flex gap-6 overflow-x-auto scrollbar-thin">
//             <button
//               onClick={() => setActiveTab("description")}
//               className={`pb-3 px-1 text-sm font-semibold transition-all relative whitespace-nowrap ${
//                 activeTab === "description"
//                   ? "text-primary border-b-2 border-primary"
//                   : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               Description
//             </button>
//             <button
//               onClick={() => setActiveTab("specifications")}
//               className={`pb-3 px-1 text-sm font-semibold transition-all relative whitespace-nowrap ${
//                 activeTab === "specifications"
//                   ? "text-primary border-b-2 border-primary"
//                   : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               Specifications
//             </button>
//             <button
//               onClick={() => setActiveTab("reviews")}
//               className={`pb-3 px-1 text-sm font-semibold transition-all relative whitespace-nowrap ${
//                 activeTab === "reviews"
//                   ? "text-primary border-b-2 border-primary"
//                   : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               Reviews ({product.reviews?.length || 0})
//             </button>
//           </div>
//         </div>

//         <div className="py-8">
//           <Suspense fallback={<TabSkeleton />}>
//             {activeTab === "description" && (
//               <DescriptionTab content={product.description} />
//             )}
//             {activeTab === "specifications" && (
//               <SpecificationsTab specifications={product.specifications || []} />
//             )}
//             {activeTab === "reviews" && (
//               <ReviewsTab reviews={product.reviews || []} rating={product.rating || 0} />
//             )}
//           </Suspense>
//         </div>
//       </div>

//       {/* RELATED PRODUCTS - Renders at the very end */}
//       {isLoadingRelated ? (
//         <RelatedProductsSkeleton />
//       ) : relatedProducts.length > 0 && (
//         <section className="container py-12 border-t border-border">
//           <h2 className="text-2xl font-extrabold mb-6 flex items-center gap-2">
//             <span>You May Also Like</span>
//             <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
//           </h2>
//           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//             {relatedProducts.map((p: any) => (
//               <ProductCard key={p._id} product={p} />
//             ))}
//           </div>
//         </section>
//       )}
//     </div>
//   );
// };

// export default ProductDetails;

// this si gmni version

// import { Link, useNavigate, useParams } from "react-router-dom";
// import { Button } from "@/components/ui/button";
// import { ProductCard } from "@/components/shop/ProductCard";
// import { useShop } from "@/context/ShopContext";
// import { useState, useMemo, useEffect } from "react";
// import {
//   ChevronRight,
//   Star,
//   Plus,
//   Minus,
//   ShoppingBag,
//   Heart,
//   Truck,
//   ShieldCheck,
//   RotateCcw,
// } from "lucide-react";
// import { useGtmEvents } from "@/hooks/useGtmEvents";
// import { fetchAPI } from "@/lib/fetchAPI";
// import { cn } from "@/lib/utils";

// const ProductDetails = () => {
//   const { slug } = useParams();
//   const navigate = useNavigate();
//   const [relatedProducts, setRelatedProducts] = useState([]);
//   const { products, addToCart, toggleWishlist, inWishlist } = useShop();
//   const { trackContentView, trackAddToCart } = useGtmEvents();

//   const [qty, setQty] = useState(1);
//   const [selectedImg, setSelectedImg] = useState("");
//   const [zoomStyle, setZoomStyle] = useState({ display: "none" });

//   // ১. প্রোডাক্ট ফাইন্ড লজিক
//   const product = useMemo(
//     () => products.find((p) => p.slug === slug),
//     [products, slug]
//   );

//   // ২. ইমেজ সেট করার ফিক্স (ডেটা লোড হওয়ার সাথে সাথে মেইন ইমেজ দেখাবে)
//   useEffect(() => {
//     if (product) {
//       const mainImg = product.thumbnail?.url || (product.images?.length > 0 ? product.images[0].url : "");
//       setSelectedImg(mainImg);
//     }
//   }, [product]);

//   // ৩. রিলেটেড প্রোডাক্ট ফিক্স
//   useEffect(() => {
//     if (!product?.category?._id) return;

//     const fetchRelatedProducts = async () => {
//       try {
//         const res = await fetchAPI(`/product?category=${product.category._id}`);
//         // বর্তমান প্রোডাক্ট বাদ দিয়ে বাকি ৪টি দেখাবে
//         const filtered = res.filter((p) => p._id !== product._id).slice(0, 4);
//         setRelatedProducts(filtered);
//       } catch (error) {
//         console.error("Failed to fetch related products:", error);
//       }
//     };

//     fetchRelatedProducts();
//   }, [product?._id, product?.category?._id]);

//   // ৪. জুম ইফেক্ট লজিক (Amazon Style)
//   const handleMouseMove = (e) => {
//     const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
//     const x = ((e.pageX - left - window.scrollX) / width) * 100;
//     const y = ((e.pageY - top - window.scrollY) / height) * 100;
//     setZoomStyle({
//       display: "block",
//       transformOrigin: `${x}% ${y}%`,
//       transform: "scale(2.5)", // কতটুকু জুম হবে
//     });
//   };

//   if (!product) return <div className="container py-20 text-center text-xl font-bold">Loading...</div>;

//   const price = product?.discountPrice || product?.price || 0;
//   const discount = product.discountPrice ? product.price - product.discountPrice : 0;
//   const wished = inWishlist(product._id);

//   return (
//     <div className="pb-20">
//       {/* Breadcrumb */}
//       <div className="bg-muted/40 border-b">
//         <div className="container py-4 flex items-center gap-2 text-sm text-muted-foreground">
//           <Link to="/">Home</Link> <ChevronRight size={14} />
//           <Link to="/shop">Shop</Link> <ChevronRight size={14} />
//           <span className="text-foreground font-medium truncate">{product.name}</span>
//         </div>
//       </div>

//       <div className="container py-10">
//         <div className="grid lg:grid-cols-2 gap-12">

//           {/* গ্যালারি এবং মেইন ইমেজ */}
//           <div className="flex flex-col-reverse md:flex-row gap-4">
//             {/* থাম্বনেইল লিস্ট - ইমেজ থাকলে দেখাবে */}
//             {product.images?.length > 0 && (
//               <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto max-h-[500px] no-scrollbar">
//                 {/* মেইন থাম্বনেইল */}
//                 <button
//                   onClick={() => setSelectedImg(product.thumbnail.url)}
//                   className={cn(
//                     "w-20 h-20 rounded-xl border-2 overflow-hidden flex-shrink-0 transition-all",
//                     selectedImg === product.thumbnail.url ? "border-primary shadow-lg scale-95" : "border-transparent opacity-70"
//                   )}
//                 >
//                   <img src={product.thumbnail.url} className="w-full h-full object-cover" alt="thumb" />
//                 </button>
//                 {/* বাকি ইমেজগুলো */}
//                 {product.images.map((img) => (
//                   <button
//                     key={img._id}
//                     onClick={() => setSelectedImg(img.url)}
//                     className={cn(
//                       "w-20 h-20 rounded-xl border-2 overflow-hidden flex-shrink-0 transition-all",
//                       selectedImg === img.url ? "border-primary shadow-lg scale-95" : "border-transparent opacity-70"
//                     )}
//                   >
//                     <img src={img.url} className="w-full h-full object-cover" alt="thumb" />
//                   </button>
//                 ))}
//               </div>
//             )}

//             {/* মেইন ইমেজ উইথ জুম */}
//             <div
//               className="relative flex-1 aspect-square rounded-[2rem] overflow-hidden bg-muted border group cursor-zoom-in"
//               onMouseMove={handleMouseMove}
//               onMouseLeave={() => setZoomStyle({ display: "none" })}
//             >
//               <img
//                 src={selectedImg}
//                 alt={product.name}
//                 className="w-full h-full object-contain transition-transform duration-200"
//                 style={zoomStyle}
//               />
//             </div>
//           </div>

//           {/* ইনফো সেকশন */}
//           <div className="space-y-6">
//             <div>
//               <p className="text-primary font-bold uppercase tracking-widest text-xs mb-2">
//                 {product.brand?.name} • {product.stockStatus}
//               </p>
//               <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">{product.name}</h1>
//             </div>

//             <div className="flex items-center gap-4 text-sm">
//                <div className="flex text-yellow-500">
//                   {[...Array(5)].map((_, i) => <Star key={i} size={16} fill={i < 4 ? "currentColor" : "none"} />)}
//                </div>
//                <span className="text-muted-foreground">(24 Customer Reviews)</span>
//             </div>

//             <div className="flex items-center gap-3">
//               <span className="text-4xl font-black text-primary">৳{price.toLocaleString()}</span>
//               {product.discountPrice && (
//                 <div className="flex flex-col">
//                   <span className="text-muted-foreground line-through text-sm">৳{product.price.toLocaleString()}</span>
//                   <span className="text-red-500 text-xs font-bold">Save ৳{discount.toLocaleString()}</span>
//                 </div>
//               )}
//             </div>

//             <p className="text-muted-foreground leading-relaxed">
//               {product.description || "Experience top-quality performance with the Philips NA231 Air Fryer. Perfect for healthy cooking with minimal oil."}
//             </p>

//             <div className="flex flex-wrap items-center gap-4 pt-4">
//               <div className="flex items-center bg-muted rounded-2xl p-1 border">
//                 <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-10 grid place-items-center hover:text-primary transition-colors"><Minus size={18}/></button>
//                 <span className="w-10 text-center font-bold text-lg">{qty}</span>
//                 <button onClick={() => setQty(q => q + 1)} className="w-10 h-10 grid place-items-center hover:text-primary transition-colors"><Plus size={18}/></button>
//               </div>

//               <Button
//                 size="lg"
//                 className="flex-1 h-12 rounded-2xl text-base font-bold shadow-lg shadow-primary/20"
//                 onClick={() => addToCart(product, qty)}
//               >
//                 <ShoppingBag className="mr-2" size={20} /> Add to Cart
//               </Button>

//               <Button
//                 variant="outline"
//                 size="icon"
//                 className={cn("h-12 w-12 rounded-2xl", wished && "bg-red-50 border-red-200")}
//                 onClick={() => toggleWishlist(product)}
//               >
//                 <Heart size={20} className={wished ? "fill-red-500 text-red-500" : ""} />
//               </Button>
//             </div>

//             <div className="grid grid-cols-3 gap-4 pt-8 border-t">
//               <div className="flex flex-col items-center gap-2 text-center">
//                 <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary"><Truck size={20}/></div>
//                 <span className="text-[10px] font-bold uppercase">Free Delivery</span>
//               </div>
//               <div className="flex flex-col items-center gap-2 text-center">
//                 <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary"><ShieldCheck size={20}/></div>
//                 <span className="text-[10px] font-bold uppercase">Original</span>
//               </div>
//               <div className="flex flex-col items-center gap-2 text-center">
//                 <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary"><RotateCcw size={20}/></div>
//                 <span className="text-[10px] font-bold uppercase">7 Days Return</span>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* রিলেটেড প্রোডাক্ট সেকশন */}
//         {relatedProducts.length > 0 && (
//           <section className="mt-20">
//             <div className="flex items-center justify-between mb-8">
//               <h2 className="text-2xl font-black">Related Products</h2>
//               <div className="h-1 flex-1 bg-muted mx-6 hidden md:block" />
//               <Link to="/shop" className="text-primary font-bold text-sm hover:underline">View All</Link>
//             </div>
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
//               {relatedProducts.map((p) => (
//                 <ProductCard key={p._id} product={p} />
//               ))}
//             </div>
//           </section>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ProductDetails;

// import { Link, useNavigate, useParams } from "react-router-dom";
// import { Button } from "@/components/ui/button";
// import { ProductCard } from "@/components/shop/ProductCard";
// import { useShop } from "@/context/ShopContext";
// import { useState, useMemo, useEffect } from "react";
// import {
//   ChevronRight,
//   Star,
//   Plus,
//   Minus,
//   ShoppingBag,
//   Heart,
//   Truck,
//   ShieldCheck,
//   RotateCcw,
// } from "lucide-react";
// import { useGtmEvents } from "@/hooks/useGtmEvents";
// import { fetchAPI } from "@/lib/fetchAPI";

// const ProductDetails = () => {
//   const { slug } = useParams();
//   const navigate = useNavigate();
// const [relatedProducts, setRelatedProducts] = useState([]);
//   const { products, addToCart, toggleWishlist, inWishlist } = useShop();
//   const { trackContentView, trackAddToCart } = useGtmEvents();

//   const [qty, setQty] = useState(1);

//   // 🔥 product find
//   const product = useMemo(
//     () => products.find((p: any) => p.slug === slug),
//     [products, slug]
//   );

// useEffect(() => {
//   if (!product?.category?._id) return;

//   const fetchRelatedProducts = async () => {
//     try {
//       const res = await fetchAPI(
//         `/product?category=${product.category._id}`
//       );

//       // current product remove + only 4 products
//       // const filtered = res.filter(
//       //   (p: any) => p._id !== product._id
//       // );
// setRelatedProducts(res)
//       // setRelatedProducts(res.slice(0, 4));
//     } catch (error) {
//       console.error("Failed to fetch related products:", error);
//     }
//   };

//   fetchRelatedProducts();
// }, [product]);

// console.log(product)

//   const price = product?.discountPrice || product?.price || 0;

//   const wished = product ? inWishlist(product._id) : false;

//   // 🔥 VIEW ITEM EVENT (FIXED)
//   useEffect(() => {
//     if (!product) return;

//     trackContentView({
//       id: product._id,
//       name: product.name,
//       price,
//     });
//   }, [product?._id]);

//   if (!product) {
//     return (
//       <div className="container py-20 text-center">
//         <h1 className="text-2xl font-bold mb-3">Product not found</h1>
//         <Button onClick={() => navigate("/shop")}>Back to shop</Button>
//       </div>
//     );
//   }

//   const discount =
//     product.discountPrice && product.price
//       ? product.price - product.discountPrice
//       : 0;

//   return (
//     <div>
//       {/* Breadcrumb */}
//       <div className="bg-muted/40 border-b border-border">
//         <div className="container py-5 flex items-center gap-2 text-sm flex-wrap">
//           <Link to="/" className="text-muted-foreground hover:text-primary">
//             Home
//           </Link>
//           <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />

//           <Link to="/shop" className="text-muted-foreground hover:text-primary">
//             Shop
//           </Link>
//           <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />

//           <span className="font-semibold line-clamp-1">
//             {product.name}
//           </span>
//         </div>
//       </div>

//       {/* MAIN */}
//       <div className="container py-10 grid lg:grid-cols-2 gap-10">

//         {/* IMAGE */}
//         <div>
//           <div className="aspect-square rounded-3xl overflow-hidden bg-muted shadow-card">
//             <img
//               src={product?.thumbnail?.url}
//               alt={product.name}
//               className="h-full w-full object-cover"
//             />
//           </div>
//         </div>

//         {/* INFO */}
//         <div className="space-y-5">

//           <div>
//             <div className="text-xs uppercase tracking-widest text-secondary font-bold mb-2">
//               {product.stockStatus}
//             </div>

//             <h1 className="text-3xl md:text-4xl font-extrabold">
//               {product.name}
//             </h1>
//           </div>

//           {/* Rating */}
//           <div className="flex items-center gap-3">
//             <div className="flex">
//               {Array.from({ length: 5 }).map((_, i) => (
//                 <Star
//                   key={i}
//                   className={`h-4 w-4 ${
//                     i < Math.round(product.rating || 4.5)
//                       ? "fill-primary text-primary"
//                       : "text-muted"
//                   }`}
//                 />
//               ))}
//             </div>

//             <span className="text-sm text-muted-foreground">
//               {product.rating || 4.5} · {product.reviews || 0}
//             </span>
//           </div>

//           {/* PRICE */}
//           <div className="flex items-baseline gap-3">
//             <span className="text-4xl font-extrabold text-primary">
//               ৳{price}
//             </span>

//             {product.discountPrice && (
//               <>
//                 <span className="line-through text-muted-foreground">
//                   ৳{product.price}
//                 </span>

//                 <span className="text-xs bg-sale/10 text-sale px-2 py-0.5 rounded">
//                   Save ৳{discount}
//                 </span>
//               </>
//             )}
//           </div>

//           {/* DESCRIPTION */}
//           <p className="text-muted-foreground">
//             {product.description}
//           </p>

//           {/* ACTIONS */}
//           <div className="flex items-center gap-3">

//             {/* qty */}
//             <div className="flex items-center bg-muted rounded-xl">
//               <button
//                 onClick={() => setQty((q) => Math.max(1, q - 1))}
//                 className="h-12 w-12 grid place-items-center"
//               >
//                 <Minus className="h-4 w-4" />
//               </button>

//               <span className="w-10 text-center font-bold">
//                 {qty}
//               </span>

//               <button
//                 onClick={() => setQty((q) => q + 1)}
//                 className="h-12 w-12 grid place-items-center"
//               >
//                 <Plus className="h-4 w-4" />
//               </button>
//             </div>

//             {/* ADD TO CART (🔥 TRACK FIXED) */}
//             <Button
//               size="lg"
//               className="flex-1"
//               onClick={() => {
//                 addToCart(product, qty);

//                 trackAddToCart({
//                   id: product._id,
//                   name: product.name,
//                   price,
//                   quantity: qty,
//                 });
//               }}
//             >
//               <ShoppingBag className="h-4 w-4 mr-2" />
//               Add to Cart
//             </Button>

//             <Button
//               size="lg"
//               variant="outline"
//               onClick={() => toggleWishlist(product)}
//             >
//               <Heart
//                 className={`h-4 w-4 ${
//                   wished ? "fill-sale text-sale" : ""
//                 }`}
//               />
//             </Button>
//           </div>

//           {/* FEATURES */}
//           <div className="grid grid-cols-3 gap-3 pt-5 border-t">
//             <div className="text-center">
//               <Truck className="h-5 w-5 mx-auto mb-1" />
//               <div className="text-xs font-semibold">Free Delivery</div>
//             </div>

//             <div className="text-center">
//               <ShieldCheck className="h-5 w-5 mx-auto mb-1" />
//               <div className="text-xs font-semibold">Safe</div>
//             </div>

//             <div className="text-center">
//               <RotateCcw className="h-5 w-5 mx-auto mb-1" />
//               <div className="text-xs font-semibold">Return</div>
//             </div>
//           </div>

//         </div>
//       </div>

//       {/* RELATED */}
//       {relatedProducts.length > 0 && (
//         <section className="container py-12">
//           <h2 className="text-2xl font-extrabold mb-6">
//             Related Products
//           </h2>

//           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//             {relatedProducts.map((p: any) => (
//               <ProductCard key={p._id} product={p} />
//             ))}
//           </div>
//         </section>
//       )}
//     </div>
//   );
// };

// export default ProductDetails;

// import { Link, useNavigate, useParams } from "react-router-dom";
// import { Button } from "@/components/ui/button";
// import { ProductCard } from "@/components/shop/ProductCard";
// import { useShop } from "@/context/ShopContext";
// import { useState, useMemo, useEffect } from "react";
// import {
//   ChevronRight,
//   Star,
//   Plus,
//   Minus,
//   ShoppingBag,
//   Heart,
//   Truck,
//   ShieldCheck,
//   RotateCcw,
// } from "lucide-react";
// import { useGtmEvents } from "@/hooks/useGtmEvents";
// import { fetchAPI } from "@/lib/fetchAPI";

// const ProductDetails = () => {
//   const { slug } = useParams();
//   const navigate = useNavigate();
//   const [relatedProducts, setRelatedProducts] = useState([]);
//   const { products, addToCart, toggleWishlist, inWishlist, loading: contextLoading } = useShop();
//   const { trackContentView, trackAddToCart } = useGtmEvents();

//   const [qty, setQty] = useState(1);
//   const [imageLoaded, setImageLoaded] = useState(false);

//   // product find
//   const product = useMemo(
//     () => products.find((p: any) => p.slug === slug),
//     [products, slug]
//   );

//   // Fetch related products
//   useEffect(() => {
//     if (!product?.category?._id) return;

//     const fetchRelatedProducts = async () => {
//       try {
//         const res = await fetchAPI(`/product?category=${product.category._id}`);
//         setRelatedProducts(res);
//       } catch (error) {
//         console.error("Failed to fetch related products:", error);
//       }
//     };

//     fetchRelatedProducts();
//   }, [product]);

//   const price = product?.discountPrice || product?.price || 0;
//   const wished = product ? inWishlist(product._id) : false;

//   // VIEW ITEM EVENT
//   useEffect(() => {
//     if (!product) return;
//     trackContentView({
//       id: product._id,
//       name: product.name,
//       price,
//     });
//   }, [product?._id]);

//   const discount = product?.discountPrice && product?.price
//     ? product.price - product.discountPrice
//     : 0;

//   // Skeleton Loader Component
//   const ProductDetailsSkeleton = () => (
//     <div>
//       {/* Breadcrumb Skeleton */}
//       <div className="bg-muted/40 border-b border-border">
//         <div className="container py-5">
//           <div className="flex items-center gap-2">
//             <div className="h-4 w-16 bg-muted-foreground/10 rounded animate-pulse"></div>
//             <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30" />
//             <div className="h-4 w-12 bg-muted-foreground/10 rounded animate-pulse"></div>
//             <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30" />
//             <div className="h-4 w-24 bg-muted-foreground/10 rounded animate-pulse"></div>
//           </div>
//         </div>
//       </div>

//       {/* Main Content Skeleton */}
//       <div className="container py-10 grid lg:grid-cols-2 gap-10">
//         {/* Image Skeleton */}
//         <div>
//           <div className="aspect-square rounded-3xl overflow-hidden bg-muted animate-pulse"></div>
//         </div>

//         {/* Info Skeleton */}
//         <div className="space-y-5">
//           <div>
//             <div className="h-3 w-24 bg-muted-foreground/10 rounded animate-pulse mb-2"></div>
//             <div className="h-8 w-3/4 bg-muted-foreground/10 rounded animate-pulse"></div>
//           </div>

//           {/* Rating Skeleton */}
//           <div className="flex items-center gap-3">
//             <div className="flex gap-1">
//               {[...Array(5)].map((_, i) => (
//                 <div key={i} className="h-4 w-4 bg-muted-foreground/10 rounded animate-pulse"></div>
//               ))}
//             </div>
//             <div className="h-4 w-20 bg-muted-foreground/10 rounded animate-pulse"></div>
//           </div>

//           {/* Price Skeleton */}
//           <div className="flex items-baseline gap-3">
//             <div className="h-10 w-28 bg-muted-foreground/10 rounded animate-pulse"></div>
//             <div className="h-5 w-20 bg-muted-foreground/10 rounded animate-pulse"></div>
//           </div>

//           {/* Description Skeleton */}
//           <div className="space-y-2">
//             <div className="h-4 w-full bg-muted-foreground/10 rounded animate-pulse"></div>
//             <div className="h-4 w-11/12 bg-muted-foreground/10 rounded animate-pulse"></div>
//             <div className="h-4 w-10/12 bg-muted-foreground/10 rounded animate-pulse"></div>
//           </div>

//           {/* Actions Skeleton */}
//           <div className="flex items-center gap-3">
//             <div className="h-12 w-32 bg-muted-foreground/10 rounded-xl animate-pulse"></div>
//             <div className="flex-1 h-12 bg-muted-foreground/10 rounded-xl animate-pulse"></div>
//             <div className="h-12 w-12 bg-muted-foreground/10 rounded-xl animate-pulse"></div>
//           </div>

//           {/* Features Skeleton */}
//           <div className="grid grid-cols-3 gap-3 pt-5 border-t">
//             {[...Array(3)].map((_, i) => (
//               <div key={i} className="text-center">
//                 <div className="h-5 w-5 mx-auto mb-1 bg-muted-foreground/10 rounded animate-pulse"></div>
//                 <div className="h-3 w-16 mx-auto bg-muted-foreground/10 rounded animate-pulse"></div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   const RelatedProductsSkeleton = () => (
//     <section className="container py-12">
//       <div className="h-8 w-48 bg-muted-foreground/10 rounded animate-pulse mb-6"></div>
//       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//         {[...Array(4)].map((_, i) => (
//           <div key={i} className="rounded-xl border bg-card">
//             <div className="aspect-square bg-muted animate-pulse rounded-t-xl"></div>
//             <div className="p-3 space-y-2">
//               <div className="h-4 w-full bg-muted-foreground/10 rounded animate-pulse"></div>
//               <div className="h-4 w-2/3 bg-muted-foreground/10 rounded animate-pulse"></div>
//               <div className="h-5 w-20 bg-muted-foreground/10 rounded animate-pulse"></div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </section>
//   );

//   // Loading State - Show Skeleton
//   if (contextLoading || !products.length) {
//     return (
//       <>
//         <ProductDetailsSkeleton />
//         <RelatedProductsSkeleton />
//       </>
//     );
//   }

//   // Product not found
//   if (!product) {
//     return (
//       <div className="container py-20 text-center">
//         <h1 className="text-2xl font-bold mb-3">Product not found</h1>
//         <Button onClick={() => navigate("/shop")}>Back to shop</Button>
//       </div>
//     );
//   }

//   // Actual Product Render
//   return (
//     <div>
//       {/* Breadcrumb */}
//       <div className="bg-muted/40 border-b border-border">
//         <div className="container py-5 flex items-center gap-2 text-sm flex-wrap">
//           <Link to="/" className="text-muted-foreground hover:text-primary">
//             Home
//           </Link>
//           <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />

//           <Link to="/shop" className="text-muted-foreground hover:text-primary">
//             Shop
//           </Link>
//           <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />

//           <span className="font-semibold line-clamp-1">{product.name}</span>
//         </div>
//       </div>

//       {/* MAIN */}
//       <div className="container py-10 grid lg:grid-cols-2 gap-10">
//         {/* IMAGE with loading state */}
//         <div>
//           <div className="aspect-square rounded-3xl overflow-hidden bg-muted shadow-card relative">
//             {!imageLoaded && (
//               <div className="absolute inset-0 bg-muted animate-pulse"></div>
//             )}
//             <img
//               src={product?.thumbnail?.url}
//               alt={product.name}
//               className={`h-full w-full object-cover transition-op duration-300 ${
//                 imageLoaded ? "opacity-100" : "opacity-0"
//               }`}
//               onLoad={() => setImageLoaded(true)}
//             />
//           </div>
//         </div>

//         {/* INFO */}
//         <div className="space-y-5">
//           <div>
//             <div className="text-xs uppercase tracking-widest text-secondary font-bold mb-2">
//               {product.stockStatus || "In Stock"}
//             </div>
//             <h1 className="text-3xl md:text-4xl font-extrabold">{product.name}</h1>
//           </div>

//           {/* Rating */}
//           <div className="flex items-center gap-3">
//             <div className="flex">
//               {Array.from({ length: 5 }).map((_, i) => (
//                 <Star
//                   key={i}
//                   className={`h-4 w-4 ${
//                     i < Math.round(product.rating || 4.5)
//                       ? "fill-primary text-primary"
//                       : "text-muted"
//                   }`}
//                 />
//               ))}
//             </div>
//             <span className="text-sm text-muted-foreground">
//               {product.rating || 4.5} · {product.reviews || 0} reviews
//             </span>
//           </div>

//           {/* PRICE */}
//           <div className="flex items-baseline gap-3">
//             <span className="text-4xl font-extrabold text-primary">৳{price}</span>
//             {product.discountPrice && (
//               <>
//                 <span className="line-through text-muted-foreground">
//                   ৳{product.price}
//                 </span>
//                 <span className="text-xs bg-sale/10 text-sale px-2 py-0.5 rounded">
//                   Save ৳{discount}
//                 </span>
//               </>
//             )}
//           </div>

//           {/* DESCRIPTION */}
//           <p className="text-muted-foreground">{product.description}</p>

//           {/* ACTIONS */}
//           <div className="flex items-center gap-3">
//             <div className="flex items-center bg-muted rounded-xl">
//               <button
//                 onClick={() => setQty((q) => Math.max(1, q - 1))}
//                 className="h-12 w-12 grid place-items-center hover:bg-muted-foreground/10 transition"
//               >
//                 <Minus className="h-4 w-4" />
//               </button>
//               <span className="w-10 text-center font-bold">{qty}</span>
//               <button
//                 onClick={() => setQty((q) => q + 1)}
//                 className="h-12 w-12 grid place-items-center hover:bg-muted-foreground/10 transition"
//               >
//                 <Plus className="h-4 w-4" />
//               </button>
//             </div>

//             <Button
//               size="lg"
//               className="flex-1"
//               onClick={() => {
//                 addToCart(product, qty);
//                 trackAddToCart({
//                   id: product._id,
//                   name: product.name,
//                   price,
//                   quantity: qty,
//                 });
//               }}
//             >
//               <ShoppingBag className="h-4 w-4 mr-2" />
//               Add to Cart
//             </Button>

//             <Button
//               size="lg"
//               variant="outline"
//               onClick={() => toggleWishlist(product)}
//             >
//               <Heart
//                 className={`h-4 w-4 ${
//                   wished ? "fill-sale text-sale" : ""
//                 }`}
//               />
//             </Button>
//           </div>

//           {/* FEATURES */}
//           <div className="grid grid-cols-3 gap-3 pt-5 border-t">
//             <div className="text-center">
//               <Truck className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
//               <div className="text-xs font-semibold">Free Delivery</div>
//             </div>
//             <div className="text-center">
//               <ShieldCheck className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
//               <div className="text-xs font-semibold">Safe</div>
//             </div>
//             <div className="text-center">
//               <RotateCcw className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
//               <div className="text-xs font-semibold">Return</div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* RELATED PRODUCTS */}
//       {relatedProducts.length > 0 && (
//         <section className="container py-12">
//           <h2 className="text-2xl font-extrabold mb-6">Related Products</h2>
//           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//             {relatedProducts.map((p: any) => (
//               <ProductCard key={p._id} product={p} />
//             ))}
//           </div>
//         </section>
//       )}
//     </div>
//   );
// };

// export default ProductDetails;
