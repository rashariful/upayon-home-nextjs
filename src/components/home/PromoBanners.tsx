"use client";

import Link from "next/link";
import Image from "next/image";
import veggies from "@/assets/promo-veggies.jpg";
import rice from "@/assets/promo-rice.jpg";
import { ArrowRight } from "lucide-react";

export const PromoBanners = () => {
  return (
    <section className="container py-10 grid md:grid-cols-2 gap-5">
      {/* Banner 1 */}
      <Link
        href="/shop?category=fresh-produce"
        className="group relative rounded-3xl overflow-hidden h-72 shadow-card hover:shadow-hover transition-shadow"
      >
        <Image
          src={veggies}
          alt="Fresh vegetables"
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          priority={false}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-secondary/95 via-secondary/60 to-transparent" />

        <div className="relative h-full flex flex-col justify-center p-8 max-w-xs text-secondary-foreground">
          <div className="text-xs font-bold uppercase tracking-widest opacity-80 mb-2">
            Save Big
          </div>

          <div className="text-4xl font-extrabold leading-tight mb-2">
            50% OFF
          </div>

          <div className="text-base font-medium mb-5 opacity-95">
            on fresh vegetables this week
          </div>

          <span className="inline-flex items-center gap-2 text-sm font-bold w-fit border-b-2 border-secondary-foreground pb-1 group-hover:gap-3 transition-all">
            Shop Now <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </Link>

      {/* Banner 2 */}
      <Link
        href="/shop?category=rice-grains"
        className="group relative rounded-3xl overflow-hidden h-72 shadow-card hover:shadow-hover transition-shadow"
      >
        <Image
          src={rice}
          alt="Premium rice"
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/60 to-transparent" />

        <div className="relative h-full flex flex-col justify-center p-8 max-w-xs text-primary-foreground">
          <div className="text-xs font-bold uppercase tracking-widest opacity-80 mb-2">
            Premium Quality
          </div>

          <div className="text-4xl font-extrabold leading-tight mb-2">
            Basmati & More
          </div>

          <div className="text-base font-medium mb-5 opacity-95">
            Authentic grains from trusted mills
          </div>

          <span className="inline-flex items-center gap-2 text-sm font-bold w-fit border-b-2 border-primary-foreground pb-1 group-hover:gap-3 transition-all">
            Explore <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </section>
  );
};