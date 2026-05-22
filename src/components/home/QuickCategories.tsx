"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Card } from "../ui/card";
import { cn } from "@/lib/utils";

type Category = {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  parentCategory: string | null;
  isActive: boolean;
};

export const QuickCategories = ({ categories = [] }: { categories?: Category[] }) => {
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);
  const [activeDot, setActiveDot] = useState(0);

  const trackRef = useRef<HTMLDivElement>(null);

  const VISIBLE = 9;
  const SCROLL_AMT = VISIBLE * 102;

  const totalDots = Math.ceil(categories.length / VISIBLE);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;

    const s = el.scrollLeft;
    const max = el.scrollWidth - el.clientWidth;

    setShowLeft(s > 10);
    setShowRight(s < max - 10);
    setActiveDot(Math.round(s / SCROLL_AMT));
  };

  const scrollTo = (dir: "left" | "right") => {
    trackRef.current?.scrollBy({
      left: dir === "left" ? -SCROLL_AMT : SCROLL_AMT,
      behavior: "smooth",
    });
  };

  // EMPTY STATE
  if (!categories.length) {
    return (
      <section className="container mx-auto">
        <Card className="p-4">
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-2 flex-shrink-0"
              >
                <div className="w-20 h-20 rounded-full bg-muted animate-pulse" />
                <div className="w-14 h-3 rounded bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section className="container mx-auto">
      <Card className="p-4">
        <div className="flex items-end justify-between mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
              Browse by
            </p>
            <h2 className="text-2xl font-bold">Shop by category</h2>
          </div>
        </div>

        <div className="relative">
          {/* LEFT BUTTON */}
          <button
            onClick={() => scrollTo("left")}
            className={cn(
              "absolute left-0 top-10 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-background border flex items-center justify-center shadow-sm transition-opacity hover:bg-muted",
              !showLeft && "opacity-0 pointer-events-none"
            )}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* SCROLL AREA */}
          <div
            ref={trackRef}
            onScroll={handleScroll}
            className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-4 overflow-x-auto scrollbar-none pb-1"
            style={{ scrollbarWidth: "none" }}
          >
            {categories.map((c) => (
              <Link
                key={c._id}
                href={`/products?category=${c.slug}`}
                className="group flex flex-col items-center gap-2.5 flex-shrink-0 w-[110px]"
              >
                <div className="w-24 h-24 rounded-full border bg-muted/40 flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105 group-hover:border-primary/50">
                  <img
                    src={c.thumbnail}
                    alt={c.name}
                    className="w-16 h-16 object-contain"
                  />
                </div>
                <span className="text-sm font-medium text-center text-muted-foreground group-hover:text-foreground">
                  {c.name}
                </span>
              </Link>
            ))}
          </div>

          {/* RIGHT BUTTON */}
          <button
            onClick={() => scrollTo("right")}
            className={cn(
              "absolute right-0 top-10 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-background border flex items-center justify-center shadow-sm transition-opacity hover:bg-muted",
              !showRight && "opacity-0 pointer-events-none"
            )}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* DOTS */}
        {categories.length > VISIBLE && (
          <div className="flex justify-center gap-1.5 mt-3">
            {Array.from({ length: totalDots }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1.5 rounded-full bg-border transition-all duration-200",
                  activeDot === i ? "w-4 bg-foreground/50" : "w-1.5"
                )}
              />
            ))}
          </div>
        )}
      </Card>
    </section>
  );
};

// // ✅ SERVER COMPONENT — receives data from HomePage server component
// // No fetch, no useEffect, no useState — pure render

// import Link from "next/link";
// import Image from "next/image";
// import { ArrowRight } from "lucide-react";
// import { Card } from "../ui/card";

// type Category = {
//   _id: string;
//   name: string;
//   slug: string;
//   thumbnail: string;
//   parentCategory: string | null;
//   isActive: boolean;
// };

// interface QuickCategoriesProps {
//   categories?: Category[];
// }

// export function QuickCategories({ categories = [] }: QuickCategoriesProps) {
//   if (!categories.length) return null;

//   // Show only top-level active categories
//   const topLevel = categories
//     .filter((c) => c.isActive && !c.parentCategory)
//     .slice(0, 12);

//   return (
//     <section className="container mx-auto">

//       <Card className="p-4">

//       <div className="flex items-center justify-between mb-5">
//         <h2 className="text-xl font-bold text-gray-900">Shop by Category</h2>
//         <Link
//           href="/categories"
//           className="flex items-center gap-1 text-sm text-primary font-medium hover:underline"
//         >
//           View All <ArrowRight className="h-3.5 w-3.5" />
//         </Link>
//       </div>

//       <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-3">
//         {topLevel.map((cat) => (
//           <Link
//             key={cat._id}
//             href={`/shop?category=${cat.slug}`}
//             className="flex flex-col items-center gap-2 group"
//           >
//             <div className="w-full aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200 group-hover:border-primary group-hover:shadow-md transition-all">
//               {cat.thumbnail ? (
//                 <Image
//                   src={cat.thumbnail}
//                   alt={cat.name}
//                   width={96}
//                   height={96}
//                   className="w-full h-full object-cover group-hover:scale-105 transition-transform"
//                 />
//               ) : (
//                 <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
//                   <span className="text-2xl font-bold text-primary/40">
//                     {cat.name.charAt(0)}
//                   </span>
//                 </div>
//               )}
//             </div>
//             <span className="text-[11px] font-medium text-gray-700 group-hover:text-primary transition-colors text-center leading-tight line-clamp-2">
//               {cat.name}
//             </span>
//           </Link>
//         ))}
//       </div>
//       </Card>
//     </section>
//   );
// }
