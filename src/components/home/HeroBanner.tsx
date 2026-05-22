"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { CategorySidebar } from "@/components/layout/CategoryNav";
import * as Icons from "lucide-react";
import Image from "next/image";

interface Banner {
  _id: string;
  name: string;
  thumbnail: string;
  redirectUrl: string;
  bannerType: "primary" | "secondary" | "popup";
  isActive: boolean;
}

interface Category {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  parentCategory: string | null;
  isActive: boolean;
}

interface HeroBannerProps {
  bannersData: {
    primary: Banner[];
    secondary: Banner[];
    popup: Banner[];
  };
  categories: Category[];
}

export function HeroBanner({ bannersData, categories }: HeroBannerProps) {
  const router = useRouter();

  const primaryBanners = bannersData?.primary || [];
  const secondaryBanners = bannersData?.secondary || [];

  const [currentPrimaryIndex, setCurrentPrimaryIndex] = useState(0);
  const [secondaryStartIndex, setSecondaryStartIndex] = useState(0);

  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);

  const secondaryContainerRef = useRef<HTMLDivElement>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.pageX - dragOffset);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setDragOffset(e.pageX - startX);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const threshold = 100;

    if (
      dragOffset < -threshold &&
      currentPrimaryIndex < primaryBanners.length - 1
    ) {
      setCurrentPrimaryIndex((prev) => prev + 1);
    } else if (dragOffset > threshold && currentPrimaryIndex > 0) {
      setCurrentPrimaryIndex((prev) => prev - 1);
    }

    setDragOffset(0);
  };

  const nextSlide = () =>
    setCurrentPrimaryIndex((prev) => (prev + 1) % primaryBanners.length);

  const prevSlide = () =>
    setCurrentPrimaryIndex((prev) =>
      prev === 0 ? primaryBanners.length - 1 : prev - 1,
    );

  useEffect(() => {
    if (primaryBanners.length <= 1) return;
    autoPlayRef.current = setInterval(nextSlide, 5000);
    return () => clearInterval(autoPlayRef.current!);
  }, [currentPrimaryIndex, primaryBanners.length]);

  useEffect(() => {
    const el = secondaryContainerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (secondaryBanners.length <= 3) return;
      e.preventDefault();

      if (e.deltaY > 0) {
        setSecondaryStartIndex((prev) =>
          prev + 1 <= secondaryBanners.length - 3 ? prev + 1 : prev,
        );
      } else {
        setSecondaryStartIndex((prev) => Math.max(0, prev - 1));
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [secondaryBanners.length]);

  const Icon = ({ name, className }: { name: string; className?: string }) => {
    const LucideIcon = (Icons as any)[name] || Icons.Circle;
    return <LucideIcon className={className} />;
  };

  return (
    <div className="container mx-auto px-4 py-6 select-none">
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:h-[480px]">
        <CategorySidebar categories={categories} />

        {/* Main Banner */}
        <div
          className="flex-1 relative overflow-hidden rounded-md shadow-sm bg-gray-50 border border-border group h-[250px] sm:h-[350px] lg:h-full"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <div
            className={`flex h-full w-full ${
              !isDragging ? "transition-transform duration-500 ease-out" : ""
            }`}
            style={{
              transform: `translateX(calc(-${
                currentPrimaryIndex * 100
              }% + ${dragOffset}px))`,
            }}
          >
            {primaryBanners.map((banner) => (
              /* 🔥 FIX: 'relative' class add kora hoyeche jate fill image thik thake */
              <div
                key={banner._id}
                onClick={() => router.push(banner.redirectUrl)}
                className="w-full h-full flex-shrink-0 cursor-pointer relative"
              >
                <Image
                  src={banner.thumbnail}
                  alt={banner.name || "banner"}
                  fill
                  priority={currentPrimaryIndex === 0}
                  className="object-cover pointer-events-none"
                />
              </div>
            ))}
          </div>

          {/* Arrows */}
          {primaryBanners.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-orange-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 hidden lg:block z-10 cursor-pointer"
              >
                <Icon name="ChevronLeft" className="w-6 h-6" />
              </button>

              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-orange-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 hidden lg:block z-10 cursor-pointer"
              >
                <Icon name="ChevronRight" className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Indicators */}
          {primaryBanners.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {primaryBanners.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    currentPrimaryIndex === i
                      ? "bg-orange-500 w-8"
                      : "bg-gray-300 w-3"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Secondary */}
        <div
          ref={secondaryContainerRef}
          className="w-full lg:w-64 h-[400px] lg:h-full overflow-hidden"
        >
          <div
            className="flex flex-col gap-3 h-full transition-transform duration-500 ease-in-out"
            style={{
              transform: `translateY(-${secondaryStartIndex * 34.5}%)`,
            }}
          >
            {secondaryBanners.map((banner) => (
              <div
                key={banner._id}
                className="h-[31.5%] w-full rounded-md overflow-hidden cursor-pointer group relative shadow-sm border flex-shrink-0"
                onClick={() => router.push(banner.redirectUrl)}
              >
                <Image
                  src={banner.thumbnail}
                  alt={banner.name || "banner"}
                  fill
                  className="object-cover pointer-events-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}