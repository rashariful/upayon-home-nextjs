import { useEffect, useState, useMemo } from "react";
import { Flame, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchAPI } from "@/lib/fetchAPI";
import {
  getDiscountedPrice,
  type Campaign,
  type CampaignProduct,
} from "@/lib/campaign";
import { ProductCardCampaign } from "../shop/ProductCardCampaign";

// ─── Countdown Hook ───────────────────────────────────────────────────────────
const useCountdown = (target: Date) => {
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
};

// ─── Countdown Cell ───────────────────────────────────────────────────────────
const CountdownCell = ({ value, label }: { value: number; label: string }) => (
  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-3 py-2 min-w-[52px] text-center shadow-inner">
    <div className="text-xl md:text-2xl font-extrabold text-white tabular-nums leading-none">
      {String(value).padStart(2, "0")}
    </div>
    <div className="text-[9px] uppercase tracking-widest text-white/70 mt-1">
      {label}
    </div>
  </div>
);

const Separator = () => (
  <span className="text-white/60 font-bold text-lg mb-1 select-none">:</span>
);

// ─── Skeleton Loader ──────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="bg-white rounded-xl p-3 animate-pulse h-56">
    <div className="aspect-square bg-gray-200 rounded-lg mb-3" />
    <div className="h-3 bg-gray-200 rounded mb-2 w-3/4" />
    <div className="h-4 bg-gray-200 rounded w-1/2" />
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
export const FlashSale = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCampaignIndex, setActiveCampaignIndex] = useState(0);

  // Fetch campaigns
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        const res = await fetchAPI("/campaign");
        if (Array.isArray(res)) {
          // Only active campaigns with products
          const active = res.filter(
            (c: Campaign) => c.isActive && c.products?.length > 0
          );
          setCampaigns(active);
        }
      } catch (error) {
        console.error("Campaign fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  const campaign = campaigns[activeCampaignIndex] ?? null;

  const endDate = useMemo(
    () => (campaign?.endDate ? new Date(campaign.endDate) : new Date()),
    [campaign?.endDate]
  );

  const { days, hours, mins, secs, isExpired } = useCountdown(endDate);

  const items: CampaignProduct[] = campaign?.products ?? [];

  // Don't render if no data and not loading
  if (!loading && campaigns.length === 0) return null;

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
        <div
          className="absolute -right-16 -top-16 w-64 h-64 rounded-full opacity-5 pointer-events-none"
          style={{ background: "white" }}
        />

        {/* ── Header ── */}
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          {/* Left: Title + Campaign Tabs */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-white/15 backdrop-blur grid place-items-center shadow-inner border border-white/20">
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
                  <p className="text-xs text-white/60 mt-0.5">
                    {campaign.subTitle}
                  </p>
                )}
              </div>
            </div>

            {/* Campaign switcher tabs (if multiple) */}
            {campaigns.length > 1 && (
              <div className="flex gap-2 ml-14">
                {campaigns.map((c, i) => (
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

          {/* Right: Countdown */}
          {!isExpired ? (
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 mr-1">
                <Clock className="h-4 w-4 text-white/80" />
                <span className="text-xs font-semibold text-white/80">
                  Ends in
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <CountdownCell value={days} label="Days" />
                <Separator />
                <CountdownCell value={hours} label="Hrs" />
                <Separator />
                <CountdownCell value={mins} label="Min" />
                <Separator />
                <CountdownCell value={secs} label="Sec" />
              </div>
            </div>
          ) : (
            <div className="bg-white/10 rounded-xl px-4 py-2 text-white/80 text-sm font-medium">
              Sale Ended
            </div>
          )}
        </div>

        {/* ── Products Grid ── */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-white/60">
            <p className="text-sm">No products in this campaign yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {items.map((p: CampaignProduct) => {
              const campaignPrice = getDiscountedPrice(p.price, campaign);

              return (
                <ProductCardCampaign
                  key={p._id}
                  campaign={campaign}
                  product={{
                    ...p,
                    originalPrice: p.price,
                    campaignPrice,
                  }}
                />
              );
            })}
          </div>
        )}

        {/* ── Footer: View All ── */}
        {!loading && items.length > 0 && campaign?.slug && (
          <div className="relative mt-6 flex justify-center">
            <Link
             to={`/shop/campaign/${campaign.slug}`}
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
};