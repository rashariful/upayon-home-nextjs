"use client";

import CampaignCard from "@/components/campaign/CampaignCard";
import Skeleton from "@/components/campaign/Skeleton";

import type { Campaign } from "@/lib/campaign";

interface CampaignClientProps {
  campaigns: Campaign[];
  loading?: boolean;
}

export default function CampaignClient({
  campaigns,
  loading,
}: CampaignClientProps) {
  if (loading) {
    return <Skeleton />;
  }

  if (!campaigns.length) {
    return (
      <div className="container mx-auto px-4 py-20 flex flex-col items-center text-center text-gray-400 gap-3">
        <p className="text-lg font-semibold">
          No campaigns yet
        </p>

        <p className="text-sm">
          Check back soon for exciting deals!
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      {campaigns.map((campaign, i) => (
        <CampaignCard
          key={campaign._id}
          campaign={campaign}
          index={i}
        />
      ))}
    </div>
  );
}