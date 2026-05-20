export type DiscountType = "percentage" | "fixed";

export interface Campaign {
  _id: string;
  name: string;
  subTitle?: string;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  products: CampaignProduct[];
  createdAt: string;
  updatedAt: string;
  slug: string;
}

export interface CampaignProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice?: number;
  thumbnail?: { url: string };
  marketingTags?: string[];
  [key: string]: any;
}

/**
 * Returns final price after campaign discount (floor at 0)
 */
export const getDiscountedPrice = (
  price: number,
  campaign: Campaign | null | undefined
): number => {
  if (!campaign || price <= 0) return price;

  if (campaign.discountType === "percentage") {
    return Math.max(0, price - (price * campaign.discountValue) / 100);
  }

  return Math.max(0, price - campaign.discountValue);
};

/**
 * Returns actual BDT amount saved (not percentage)
 */
export const getSaveValue = (
  price: number,
  campaign: Campaign | null | undefined
): number => {
  if (!campaign || price <= 0) return 0;

  if (campaign.discountType === "percentage") {
    return (price * campaign.discountValue) / 100;
  }

  return Math.min(campaign.discountValue, price);
};

/**
 * Returns UI label: "50% OFF" or "৳99 OFF"
 */
export const getDiscountLabel = (
  price: number,
  campaign: Campaign | null | undefined
): string => {
  if (!campaign) return "";

  if (campaign.discountType === "percentage") {
    return `${campaign.discountValue}% OFF`;
  }

  return `৳${Math.min(campaign.discountValue, price)} OFF`;
};