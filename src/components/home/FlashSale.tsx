"use client";

// ✅ FlashSale stays as Client Component because:
// 1. Live countdown timer needs useEffect + setInterval
// 2. Campaign data changes frequently (not suitable for ISR)
// 3. Uses React Query for client-side caching

import { useEffect, useState, useMemo } from "react";
import { Flame, Clock, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";

type Campaign = {
  _id: string;
  name: string;
  slug: string;
  subTitle?: string;
  isActive: boolean;
  endDate: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  products: CampaignProduct[];
};

type CampaignProduct = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  thumbnail?: { url: string };
};

// ── Countdown Hook ───────────────────────────────────────────────────────────
function useCountdown(target: Date) {
  const [time, setTime] = useState(() =>
    Math.max(0, target.getTime() - Date.now())
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(Math.max(0, target.getTime() - Date.now()));
    }, 1000);
    return () => clearInterval(interval);
  }, [target]);

  return {
    days: Math.floor(time / 86_400_000),
    hours: Math.floor((time / 3_600_000) % 24),
    mins: Math.floor((time / 60_000) % 60),
    secs: Math.floor((time / 1_000) % 60),
    isExpired: time === 0,
  };
}

function CountdownCell({ value, label }: { value: number; label: string }) {
  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-3 py-2 min-w-[52px] text-center">
      <div className="text-xl md:text-2xl font-extrabold text-white tabular-nums leading-none">
        {String(value).padStart(2, "0")}
      </div>
      <div className="text-[9px] uppercase tracking-widest text-white/70 mt-1">
        {label}
      </div>
    </div>
  );
}

const SkeletonCard = () => (
  <div className="bg-white rounded-xl p-3 animate-pulse h-56">
    <div className="aspect-square bg-gray-200 rounded-lg mb-3" />
    <div className="h-3 bg-gray-200 rounded mb-2 w-3/4" />
    <div className="h-4 bg-gray-200 rounded w-1/2" />
  </div>
);

export function FlashSale() {
  const [activeCampaignIndex, setActiveCampaignIndex] = useState(0);

  // ✅ React Query for client-side caching (stale 5 min)
  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ["campaigns"],
    queryFn: async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/campaign`
      );
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      const all = json?.data ?? json;
      return Array.isArray(all)
        ? all.filter((c: Campaign) => c.isActive && c.products?.length > 0)
        : [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes client cache
  });

  const campaign = campaigns[activeCampaignIndex] ?? null;

  const endDate = useMemo(
    () => (campaign?.endDate ? new Date(campaign.endDate) : new Date()),
    [campaign?.endDate]
  );

  const { days, hours, mins, secs, isExpired } = useCountdown(endDate);

  if (!isLoading && campaigns.length === 0) return null;

  return (
    <section className="container py-12">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/80 p-6 md:p-8 shadow-2xl">
        {/* Background decoration */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 15% 50%, white 0%, transparent 55%), radial-gradient(circle at 85% 20%, white 0%, transparent 40%)",
          }}
        />

        {/* Header */}
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-white/15 backdrop-blur grid place-items-center border border-white/20">
                <Flame className="h-5 w-5 text-white animate-bounce" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
                  Limited Time Offer
                </p>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">
                  {campaign?.name ?? "Flash Sale"}
                </h2>
                {campaign?.subTitle && (
                  <p className="text-xs text-white/60 mt-0.5">{campaign.subTitle}</p>
                )}
              </div>
            </div>

            {campaigns.length > 1 && (
              <div className="flex gap-2 ml-14">
                {campaigns.map((c: Campaign, i: number) => (
                  <button
                    key={c._id}
                    onClick={() => setActiveCampaignIndex(i)}
                    className={`text-xs font-semibold px-3 py-1 rounded-full transition-all ${
                      i === activeCampaignIndex
                        ? "bg-white text-primary shadow"
                        : "bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Countdown */}
          {!isExpired ? (
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 mr-1">
                <Clock className="h-4 w-4 text-white/80" />
                <span className="text-xs font-semibold text-white/80">Ends in</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CountdownCell value={days} label="Days" />
                <span className="text-white/60 font-bold text-lg mb-1">:</span>
                <CountdownCell value={hours} label="Hrs" />
                <span className="text-white/60 font-bold text-lg mb-1">:</span>
                <CountdownCell value={mins} label="Min" />
                <span className="text-white/60 font-bold text-lg mb-1">:</span>
                <CountdownCell value={secs} label="Sec" />
              </div>
            </div>
          ) : (
            <div className="bg-white/10 rounded-xl px-4 py-2 text-white/80 text-sm font-medium">
              Sale Ended
            </div>
          )}
        </div>

        {/* Products */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : campaign?.products?.length === 0 ? (
          <div className="text-center py-12 text-white/60">
            <p className="text-sm">No products in this campaign yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {campaign?.products?.map((p: CampaignProduct) => {
              const discountValue = campaign.discountValue ?? 0;
              const campaignPrice =
                campaign.discountType === "percentage"
                  ? Math.round(p.price * (1 - discountValue / 100))
                  : Math.max(0, p.price - discountValue);

              return (
                <Link
                  key={p._id}
                  href={`/product/slug/${p.slug}`}
                  className="bg-white rounded-xl overflow-hidden hover:shadow-lg transition-shadow group"
                >
                  <div className="relative aspect-square">
                    {p.thumbnail?.url ? (
                      <Image
                        src={p.thumbnail.url}
                        alt={p.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform"
                        sizes="(max-width: 640px) 50vw, 16vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-100" />
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium text-gray-800 line-clamp-2 mb-1">{p.name}</p>
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-bold text-primary">৳{campaignPrice.toLocaleString()}</span>
                      <span className="text-xs text-gray-400 line-through">৳{p.price.toLocaleString()}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* View All */}
        {!isLoading && campaign?.products?.length > 0 && campaign?.slug && (
          <div className="relative mt-6 flex justify-center">
            <Link
              href={`/shop/campaign/${campaign.slug}`}
              className="inline-flex items-center gap-2 bg-white text-primary font-bold text-sm px-6 py-2.5 rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all"
            >
              View All Deals
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
