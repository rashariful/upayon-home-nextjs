"use client";

import Link from "next/link";
import { Clock, Tag, Zap } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import ProductSlider from "./ProductSlider";
import { TimerBlock, Sep } from "./TimerBlock";

import type { Campaign } from "@/lib/campaign";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function useCountdown(endDate: string): TimeLeft {
  const calc = useCallback((): TimeLeft => {
    const diff = new Date(endDate).getTime() - Date.now();

    if (diff <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        isExpired: true,
      };
    }

    return {
      days: Math.floor(diff / 86_400_000),
      hours: Math.floor((diff % 86_400_000) / 3_600_000),
      minutes: Math.floor((diff % 3_600_000) / 60_000),
      seconds: Math.floor((diff % 60_000) / 1_000),
      isExpired: false,
    };
  }, [endDate]);

  const [time, setTime] = useState<TimeLeft>(calc);

  useEffect(() => {
    const id = setInterval(() => {
      setTime(calc());
    }, 1000);

    return () => clearInterval(id);
  }, [calc]);

  return time;
}

const GRADIENT_PRESETS = [
  "from-rose-600 via-orange-500 to-amber-400",
  "from-violet-700 via-purple-600 to-fuchsia-500",
  "from-cyan-600 via-teal-500 to-emerald-400",
  "from-blue-700 via-indigo-600 to-sky-400",
  "from-red-700 via-rose-500 to-pink-400",
];

interface CampaignCardProps {
  campaign: Campaign;
  index: number;
}

export default function CampaignCard({
  campaign,
  index,
}: CampaignCardProps) {
  const isExpired =
    new Date(campaign.endDate).getTime() < Date.now();

  const isLive = campaign.isActive && !isExpired;

  const time = useCountdown(campaign.endDate);

  const gradient =
    GRADIENT_PRESETS[index % GRADIENT_PRESETS.length];

  const discountBadge =
    campaign.discountType === "percentage"
      ? `${campaign.discountValue}% OFF`
      : `৳${campaign.discountValue} OFF`;

  return (
    <div className="rounded-2xl overflow-hidden bg-white shadow-sm border border-gray-100">
      {/* Banner */}
      <div className={`relative bg-gradient-to-r ${gradient}`}>
        <div className="relative p-5 md:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          {/* Left */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full
                ${
                  isLive
                    ? "bg-white/20 text-white"
                    : "bg-black/30 text-white/80"
                }`}
              >
                {isLive ? "Live Now" : "Expired"}
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-white leading-tight">
              {campaign.name}
            </h2>

            {campaign.subTitle && (
              <p className="text-sm text-white/80 mt-1">
                {campaign.subTitle}
              </p>
            )}

            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm border border-white/30 text-white px-3 py-1 rounded-full text-sm font-bold">
                <Tag className="h-3.5 w-3.5" />
                {discountBadge}
              </span>
            </div>
          </div>

          {/* Right */}
          <div className="flex flex-col items-start md:items-end gap-2">
            <div className="flex items-center gap-1.5 text-white/80 text-xs font-semibold uppercase tracking-wider">
              <Clock className="h-3.5 w-3.5" />
              {isLive ? "Ends in" : "Ended"}
            </div>

            <div className="flex items-end gap-1.5">
              <TimerBlock value={time.days} label="Days" />
              <Sep />
              <TimerBlock value={time.hours} label="Hrs" />
              <Sep />
              <TimerBlock value={time.minutes} label="Min" />
              <Sep />
              <TimerBlock value={time.seconds} label="Sec" />
            </div>

            <p className="text-white/60 text-[11px] mt-1">
              {new Date(campaign.startDate).toLocaleDateString(
                "en-BD"
              )}{" "}
              —{" "}
              {new Date(campaign.endDate).toLocaleDateString(
                "en-BD"
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />

            <h3 className="text-base font-bold text-gray-800">
              Campaign Products
            </h3>

            <span className="text-xs text-gray-400 font-medium">
              ({campaign.products.length})
            </span>
          </div>

          <Link
            href={`/products/${campaign.slug}`}
            className="text-primary text-sm font-semibold hover:underline"
          >
            View All →
          </Link>
        </div>

        <ProductSlider
          products={campaign.products}
          campaign={campaign}
        />
      </div>
    </div>
  );
}