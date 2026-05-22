"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { ProductCardCampaign } from "@/components/shop/ProductCardCampaign";

import {
  getDiscountedPrice,
  getDiscountLabel,
  type Campaign,
  type CampaignProduct,
} from "@/lib/campaign";

interface ProductSliderProps {
  products: CampaignProduct[];
  campaign: Campaign;
}

export default function ProductSlider({
  products,
  campaign,
}: ProductSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const SCROLL = 280;

  const checkScroll = useCallback(() => {
    const el = trackRef.current;

    if (!el) return;

    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const scroll = (dir: "left" | "right") => {
    trackRef.current?.scrollBy({
      left: dir === "left" ? -SCROLL : SCROLL,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const el = trackRef.current;

    if (!el) return;

    checkScroll();

    el.addEventListener("scroll", checkScroll, { passive: true });

    return () => {
      el.removeEventListener("scroll", checkScroll);
    };
  }, [products, checkScroll]);

  if (products.length === 0) {
    return (
      <div className="py-10 text-center text-gray-400 text-sm">
        No products added to this campaign yet.
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Left */}
      <button
        onClick={() => scroll("left")}
        aria-label="Scroll left"
        className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-10 w-9 h-9 rounded-full bg-white shadow-lg border border-gray-100 flex items-center justify-center transition-all duration-200
          ${
            canLeft
              ? "opacity-100 hover:scale-110 hover:shadow-xl"
              : "opacity-0 pointer-events-none"
          }`}
      >
        <ChevronLeft className="h-4 w-4 text-gray-700" />
      </button>

      {/* Track */}
      <div
        ref={trackRef}
        className="flex gap-3 overflow-x-auto scroll-smooth pb-2 no-scrollbar"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {products.map((product, i) => {
          const campaignPrice = getDiscountedPrice(
            product.price,
            campaign
          );

          const discountLabel = getDiscountLabel(
            product.price,
            campaign
          );

          return (
            <div
              key={product._id}
              className="flex-shrink-0 w-[200px] md:w-[220px] relative"
              style={{
                scrollSnapAlign: "start",
                animation: `fadeSlideUp 0.4s ease both`,
                animationDelay: `${i * 60}ms`,
              }}
            >
              {discountLabel && (
                <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                  {discountLabel}
                </div>
              )}

              <ProductCardCampaign
                campaign={campaign}
                product={{
                  ...product,
                  originalPrice: product.price,
                  campaignPrice,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Right */}
      <button
        onClick={() => scroll("right")}
        aria-label="Scroll right"
        className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 z-10 w-9 h-9 rounded-full bg-white shadow-lg border border-gray-100 flex items-center justify-center transition-all duration-200
          ${
            canRight
              ? "opacity-100 hover:scale-110 hover:shadow-xl"
              : "opacity-0 pointer-events-none"
          }`}
      >
        <ChevronRight className="h-4 w-4 text-gray-700" />
      </button>

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }

        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}