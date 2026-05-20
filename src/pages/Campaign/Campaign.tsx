import { fetchAPI } from "@/lib/fetchAPI";
import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Zap, Clock, Tag } from "lucide-react";
import { ProductCardCampaign } from "@/components/shop/ProductCardCampaign";
import {
  getDiscountedPrice,
  getDiscountLabel,
  type Campaign,
  type CampaignProduct,
} from "@/lib/campaign";

// ─── Countdown Hook ───────────────────────────────────────────────────────────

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
    if (diff <= 0)
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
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
    const id = setInterval(() => setTime(calc()), 1_000);
    return () => clearInterval(id);
  }, [calc]);

  return time;
}

// ─── TimerBlock ───────────────────────────────────────────────────────────────

function TimerBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center overflow-hidden">
        <span className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />
        <span className="relative text-white font-black text-xl md:text-2xl tabular-nums leading-none">
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span className="mt-1 text-[9px] md:text-[10px] text-white/70 uppercase tracking-widest font-semibold">
        {label}
      </span>
    </div>
  );
}

function Sep() {
  return (
    <span className="text-white/60 font-black text-xl md:text-2xl mb-5 leading-none select-none">
      :
    </span>
  );
}

// ─── Product Slider ───────────────────────────────────────────────────────────

function ProductSlider({
  products,
  campaign,
}: {
  products: CampaignProduct[];
  campaign: Campaign;
}) {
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
    return () => el.removeEventListener("scroll", checkScroll);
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
      {/* Left Arrow */}
      <button
        onClick={() => scroll("left")}
        aria-label="Scroll left"
        className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-10 w-9 h-9 rounded-full bg-white shadow-lg border border-gray-100 flex items-center justify-center transition-all duration-200
          ${canLeft ? "opacity-100 hover:scale-110 hover:shadow-xl" : "opacity-0 pointer-events-none"}`}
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
          const campaignPrice = getDiscountedPrice(product.price, campaign);
          // ✅ correct label: "50% OFF" or "৳99 OFF" based on discountType
          const discountLabel = getDiscountLabel(product.price, campaign);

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
              {/* ✅ Correct badge: type-aware */}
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

      {/* Right Arrow */}
      <button
        onClick={() => scroll("right")}
        aria-label="Scroll right"
        className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 z-10 w-9 h-9 rounded-full bg-white shadow-lg border border-gray-100 flex items-center justify-center transition-all duration-200
          ${canRight ? "opacity-100 hover:scale-110 hover:shadow-xl" : "opacity-0 pointer-events-none"}`}
      >
        <ChevronRight className="h-4 w-4 text-gray-700" />
      </button>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes pulse-ring {
          0%   { transform: scale(1);   opacity: .6; }
          70%  { transform: scale(1.4); opacity: 0;  }
          100% { transform: scale(1.4); opacity: 0;  }
        }
        @keyframes bannerSlide {
          from { opacity: 0; transform: translateX(-24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}

// ─── Gradient Presets ─────────────────────────────────────────────────────────

const GRADIENT_PRESETS = [
  "from-rose-600 via-orange-500 to-amber-400",
  "from-violet-700 via-purple-600 to-fuchsia-500",
  "from-cyan-600 via-teal-500 to-emerald-400",
  "from-blue-700 via-indigo-600 to-sky-400",
  "from-red-700 via-rose-500 to-pink-400",
];

// ─── Campaign Card ────────────────────────────────────────────────────────────

function CampaignCard({
  campaign,
  index,
}: {
  campaign: Campaign;
  index: number;
}) {
  const isExpired = new Date(campaign.endDate).getTime() < Date.now();
  const isLive = campaign.isActive && !isExpired;
  const time = useCountdown(campaign.endDate);
  const gradient = GRADIENT_PRESETS[index % GRADIENT_PRESETS.length];

  // ✅ Type-aware discount label for the badge pill
  const discountBadge =
    campaign.discountType === "percentage"
      ? `${campaign.discountValue}% OFF`
      : `৳${campaign.discountValue} OFF`;

  return (
    <div
      className="rounded-2xl overflow-hidden bg-white shadow-sm border border-gray-100"
      style={{ animation: `fadeSlideUp 0.5s ease ${index * 100}ms both` }}
    >
      {/* ── Animated Banner ── */}
      <div className={`relative bg-gradient-to-r ${gradient} overflow-hidden`}>
        {/* decorative blobs & shimmer */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/10 animate-pulse" />
          <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-white/10 animate-pulse [animation-delay:500ms]" />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg,transparent,transparent 20px,rgba(255,255,255,.05) 20px,rgba(255,255,255,.05) 40px)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.12) 50%, transparent 70%)",
              backgroundSize: "200% 100%",
              animation: "shimmer 3s linear infinite",
            }}
          />
        </div>

        <div className="relative p-5 md:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          {/* Left */}
          <div style={{ animation: "bannerSlide 0.5s ease both" }}>
            {/* Live / Expired pill */}
            <div className="flex items-center gap-2 mb-2">
              {isLive && (
                <span className="relative flex h-2.5 w-2.5">
                  <span
                    className="absolute inline-flex h-full w-full rounded-full bg-white opacity-75"
                    style={{
                      animation:
                        "pulse-ring 1.2s cubic-bezier(0,0,.2,1) infinite",
                    }}
                  />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
                </span>
              )}
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full
                  ${isLive ? "bg-white/20 text-white" : "bg-black/30 text-white/80"}`}
              >
                {isLive ? "Live Now" : "Expired"}
              </span>
            </div>

            {/* ✅ campaign.name (was campaign.title — undefined) */}
            <h2 className="text-2xl md:text-3xl font-black text-white leading-tight drop-shadow-sm">
              {campaign.name}
            </h2>
            {campaign.subTitle && (
              <p className="text-sm text-white/80 mt-1">{campaign.subTitle}</p>
            )}

            {/* ✅ Type-aware discount pill */}
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm border border-white/30 text-white px-3 py-1 rounded-full text-sm font-bold">
                <Tag className="h-3.5 w-3.5" />
                {discountBadge}
              </span>
            </div>
          </div>

          {/* Right — Countdown */}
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
              {new Date(campaign.startDate).toLocaleDateString("en-BD")} —{" "}
              {new Date(campaign.endDate).toLocaleDateString("en-BD")}
            </p>
          </div>
        </div>
      </div>

      {/* ── Products ── */}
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
            to={`/shop/campaign/${campaign.slug}`}
            className="text-primary text-sm font-semibold hover:underline underline-offset-2 hover:opacity-80 transition-opacity"
          >
            View All →
          </Link>
        </div>

        <ProductSlider products={campaign.products} campaign={campaign} />
      </div>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function Skeleton() {
  return (
    <div className="container mx-auto px-4 py-10 space-y-6">
      {[...Array(2)].map((_, i) => (
        <div
          key={i}
          className="rounded-2xl overflow-hidden border border-gray-100"
        >
          <div className="h-40 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
          <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, j) => (
              <div key={j} className="h-52 rounded-xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const CampaignPage = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        const res = await fetchAPI("/campaign");
        // ✅ res.data থেকে নাও (API response: { success, data: [...] })
        const list = Array.isArray(res) ? res : res?.data ?? [];
        setCampaigns(list);
      } catch (err) {
        console.error("Campaign fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  if (loading) return <Skeleton />;

  if (!campaigns.length) {
    return (
      <div className="container mx-auto px-4 py-20 flex flex-col items-center text-center text-gray-400 gap-3">
        <Zap className="h-10 w-10 text-gray-200" />
        <p className="text-lg font-semibold">No campaigns yet</p>
        <p className="text-sm">Check back soon for exciting deals!</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      {campaigns.map((campaign, i) => (
        <CampaignCard key={campaign._id} campaign={campaign} index={i} />
      ))}
    </div>
  );
};

export default CampaignPage;