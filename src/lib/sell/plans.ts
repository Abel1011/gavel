export type SellPlanId = "starter" | "pro" | "premium";

export interface SellPlan {
  id: SellPlanId;
  name: string;
  price: number;
  tagline: string;
  description: string;
  features: string[];
  successFeePercentage: number;
  estimatedSaleDays: number;
  highlighted?: boolean;
}

export const SELL_PLANS: SellPlan[] = [
  {
    id: "starter",
    name: "Starter",
    price: 19,
    tagline: "Fast entry for everyday sellers",
    description: "A polished auction listing with premium storytelling fundamentals.",
    successFeePercentage: 5,
    estimatedSaleDays: 7,
    features: [
      "Standard listing placement",
      "AI voice narration after purchase",
      "24-hour auction window",
      "Basic seller analytics",
    ],
  },
  {
    id: "pro",
    name: "Featured",
    price: 49,
    tagline: "Higher visibility for premium items",
    description: "The flagship plan for sellers who want more attention and stronger conversion.",
    successFeePercentage: 3,
    estimatedSaleDays: 5,
    features: [
      "Featured placement in the marketplace",
      "Premium AI auctioneer narration",
      "48-hour auction window",
      "Live bidding callouts",
      "Detailed auction analytics",
    ],
    highlighted: true,
  },
  {
    id: "premium",
    name: "Guaranteed Sell",
    price: 99,
    tagline: "White-glove handling for top-value lots",
    description: "Maximum exposure, concierge support, and the strongest sell-through positioning.",
    successFeePercentage: 1.5,
    estimatedSaleDays: 3,
    features: [
      "Homepage featured spot",
      "Priority seller onboarding",
      "Guaranteed sell review workflow",
      "Extended 7-day auction window",
      "Custom AI storytelling tone",
      "Buyer verification support",
    ],
  },
];

export function getSellPlan(planId: string | null | undefined): SellPlan | undefined {
  return SELL_PLANS.find((plan) => plan.id === planId);
}