// src/components/HeroBanner.tsx
import { CategorySidebar } from "@/components/layout/CategoryNav";
import { fetchAPI } from "@/lib/fetchAPI";
import React, { useState, useEffect, useRef } from "react";

interface Banner {
  _id: string;
  name: string;
  thumbnail: string;
  redirectUrl: string;
  bannerType: "primary" | "secondary" | "popup";
  isActive: boolean;
}

// 🎯 প্রপ্স টাইপ ডিফাইন
interface HeroBannerProps {
  bannersData: {
    primary: Banner[];
    secondary: Banner[];
    popup: Banner[];
  };
}

const HeroBanner: React.FC = ({ bannersData, categories }) => {
  // 🎯 ব্যাকএন্ডের গ্রুপিং করা ডাটা সরাসরি স্টেট-এ সেট হচ্ছে
  const primaryBanners = bannersData?.primary || [];
  const secondaryBanners = bannersData?.secondary || [];
  
  
  const [currentPrimaryIndex, setCurrentPrimaryIndex] = useState(0);
  const [secondaryStartIndex, setSecondaryStartIndex] = useState(0);
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const secondaryContainerRef = useRef<HTMLDivElement>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  // 🗑️ আগের লোড ব্যানার্স ওয়ালা useEffect-টি সম্পূর্ণ রিমুভ করে দিন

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

  // const [primaryBanners, setPrimaryBanners] = useState<Banner[]>([]);
  // const [secondaryBanners, setSecondaryBanners] = useState<Banner[]>([]);
  // const [currentPrimaryIndex, setCurrentPrimaryIndex] = useState(0);
  // const [secondaryStartIndex, setSecondaryStartIndex] = useState(0);
  // const navigate = useNavigate();
  // const [isDragging, setIsDragging] = useState(false);
  // const [startX, setStartX] = useState(0);
  // const [dragOffset, setDragOffset] = useState(0);

  // const secondaryContainerRef = useRef<HTMLDivElement>(null);
  // const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  // useEffect(() => {
  //   const loadBanners = async () => {
  //     const response = await fetchAPI<Banner[]>("/banner");
  //     if (response) {
  //       setPrimaryBanners(
  //         response.filter((b) => b.bannerType === "primary" && b.isActive),
  //       );
  //       setSecondaryBanners(
  //         response.filter((b) => b.bannerType === "secondary" && b.isActive),
  //       );
  //     }
  //   };
  //   loadBanners();
  // }, []);

  // useEffect(() => {
  //   const el = secondaryContainerRef.current;
  //   if (!el) return;

  //   const handleWheel = (e: WheelEvent) => {
  //     if (secondaryBanners.length <= 3) return;
  //     e.preventDefault();
  //     if (e.deltaY > 0) {
  //       setSecondaryStartIndex((prev) =>
  //         prev + 1 <= secondaryBanners.length - 3 ? prev + 1 : prev,
  //       );
  //     } else {
  //       setSecondaryStartIndex((prev) => Math.max(0, prev - 1));
  //     }
  //   };

  //   el.addEventListener("wheel", handleWheel, { passive: false });
  //   return () => el.removeEventListener("wheel", handleWheel);
  // }, [secondaryBanners.length]);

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
    autoPlayRef.current = setInterval(nextSlide, 5000);
    return () => clearInterval(autoPlayRef.current!);
  }, [currentPrimaryIndex, primaryBanners.length]);

  return (
    <div className="container mx-auto px-4 py-6 select-none">
      {/* 
          items-stretch নিশ্চিত করে যে সব চাইল্ড (Sidebar, Main, Right) 
          একই উচ্চতা (সর্বোচ্চ উচ্চতা যা সাইডবারের আছে) পাবে।
      */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:h-[480px]">
        {/* Left Side: Category Menu */}
        {/* <CategorySidebar /> */}
        <CategorySidebar categories={categories}/>

        {/* Middle Side: Main Banner */}
        <div
          className="flex-1 relative overflow-hidden rounded-md shadow-sm bg-gray-50 border border-border group"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <div
            className={`flex h-full ${!isDragging ? "transition-transform duration-500 ease-out" : ""}`}
            style={{
              transform: `translateX(calc(-${currentPrimaryIndex * 100}% + ${dragOffset}px))`,
            }}
          >
            {primaryBanners.map((banner) => (
              <div
               key={banner._id}
               onClick={() => navigate(banner.redirectUrl)}
                className="w-full h-full flex-shrink-0 cursor-pointer">
                <img
                  src={banner.thumbnail}
                  className="w-full h-full object-cover pointer-events-none"
                  alt=""
                />
              </div>
            ))}
          </div>

          {/* Navigation Arrows */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-orange-500 hover:bg-orange-600 text-white p-2 rounded-full shadow-md z-10 transition-all opacity-0 group-hover:opacity-100 hidden lg:block"
          >
            <Icon name="ChevronLeft" className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-orange-500 hover:bg-orange-600 text-white p-2 rounded-full shadow-md z-10 transition-all opacity-0 group-hover:opacity-100 hidden lg:block"
          >
            <Icon name="ChevronRight" className="w-6 h-6" />
          </button>

          {/* Indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {primaryBanners.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${currentPrimaryIndex === i ? "bg-orange-500 w-8" : "bg-gray-300 w-3"}`}
              />
            ))}
          </div>
        </div>

        {/* Right Side: Secondary Banners */}
        <div
          ref={secondaryContainerRef}
          className="w-full lg:w-64 h-full overflow-hidden"
        >
          <div
            className="flex flex-col gap-3 h-full transition-transform duration-500 ease-in-out"
            style={{ transform: `translateY(-${secondaryStartIndex * 34.5}%)` }}
          >
            {secondaryBanners.map((banner) => (
              <div
                key={banner._id}
                className="h-[31.5%] w-full flex-shrink-0 rounded-md overflow-hidden cursor-pointer group relative shadow-sm border border-border"
                onClick={() => navigate(banner.redirectUrl)}
              >
                <img
                  src={banner.thumbnail}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  alt=""
                />

                <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ক্যাটাগরি ফাইলে আইকন রেন্ডারিং সহজ করতে এই ফাংশনটি রাখুন
const Icon = ({ name, className }: { name: string; className?: string }) => {
  const LucideIcon = (Icons as any)[name] || Icons.Circle;
  return <LucideIcon className={className} />;
};

import * as Icons from "lucide-react";
import { useNavigate } from "react-router-dom";

export default HeroBanner;
