import { Metadata } from "next";
import CampaignClient from "./CampaignClient";


export const metadata: Metadata = {
  title: "Campaign",
  description: "Explore current campaigns and flash sales at Upayon",
};

export const revalidate = 300; // 5 minutes ISR

async function getCampaigns() {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
    const res = await fetch(`${BASE_URL}/campaign`, {
      next: { revalidate: 300, tags: ["campaigns"] },
    });
    if (!res.ok) throw new Error("Failed to fetch campaigns");
    const json = await res.json();
    return json?.data ?? json;
  } catch {
    return [];
  }
}

export default async function CampaignPage() {
  const campaigns = await getCampaigns();
  return <CampaignClient campaigns={campaigns} />;
}
