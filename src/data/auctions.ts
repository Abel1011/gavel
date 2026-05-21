import type { AuctionItem, DemoAuctionEvent } from "@/lib/types";
import demoAssets from "./demo-assets.json";

type DemoAssets = typeof demoAssets;
type DemoStoryAssets = DemoAssets["stories"][keyof DemoAssets["stories"]];

function getDemoStoryAssets(id: string): DemoStoryAssets | undefined {
  return (demoAssets.stories as Record<string, DemoStoryAssets | undefined>)[id];
}

function getDemoTimeline(id: string): DemoAuctionEvent[] | undefined {
  return demoAssets.liveAuction.auctionId === id
    ? (demoAssets.liveAuction.timeline as DemoAuctionEvent[])
    : undefined;
}

const now = new Date();
const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);
const inThreeHours = new Date(now.getTime() + 3 * 60 * 60 * 1000);
const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
const generatedAt = new Date(demoAssets.generatedAt);
const estimatedSaleAt = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);

const rolexAssets = getDemoStoryAssets("vintage-rolex-1965");
const banksyAssets = getDemoStoryAssets("banksy-original-2008");
const ferrariAssets = getDemoStoryAssets("ferrari-250-gt-model");

export const demoAuctions: AuctionItem[] = [
  {
    id: "vintage-rolex-1965",
    title: "1965 Rolex Submariner Ref. 5513",
    description:
      "An exceptional vintage Rolex Submariner from 1965 with original gilt dial, matching patina on all hands, and the coveted meters-first designation.",
    story:
      "This watch spent 30 years on the wrist of a Navy diver who wore it on every dive from the Mediterranean to the Pacific. The scratches on the case tell stories of coral reefs and sunken ships. When he retired, he placed it in a drawer — until his granddaughter discovered it and realized its significance.",
    imageUrl: "/images/hero-rolex.png",
    seller: { name: "Heritage Timepieces", avatar: "/demo/seller-1.jpg" },
    startingPrice: 45000,
    currentBid: 67500,
    bidCount: 23,
    startTime: new Date(now.getTime() - 30 * 60 * 1000),
    endTime: inOneHour,
    status: "live",
    category: "Watches",
    planId: "premium",
    planName: "Premium",
    paymentAmount: 24900,
    paymentCurrency: "usd",
    successFeePercentage: 2.5,
    estimatedSaleAt,
    detailsCompletedAt: generatedAt,
    storyAssetStatus: "ready",
    storyScript: rolexAssets?.storyScript,
    storyEmotions: rolexAssets?.storyEmotions,
    voiceDesignPrompt: rolexAssets?.voiceDesignPrompt,
    voiceId: rolexAssets?.voiceId,
    voiceName: rolexAssets?.voiceName,
    assetsGeneratedAt: generatedAt,
    audioStoryUrl: rolexAssets?.audioStoryUrl,
    demoTimeline: getDemoTimeline("vintage-rolex-1965"),
  },
  {
    id: "banksy-original-2008",
    title: "Banksy 'Girl with Balloon' Screen Print",
    description:
      "Signed screen print from the limited edition of 150. Authenticated by Pest Control. Pristine condition with original Banksy certificate.",
    story:
      "Acquired directly from a Shoreditch gallery opening in 2008, this piece hung in a Camden flat for 15 years. The owner — a street art photographer — traded three months of documentation work for it. It's one of the few remaining signed editions in private hands.",
    imageUrl: "/images/hero-art.png",
    seller: { name: "Modern Art Collective", avatar: "/demo/seller-2.jpg" },
    startingPrice: 120000,
    currentBid: 120000,
    bidCount: 0,
    startTime: inOneHour,
    endTime: inThreeHours,
    status: "upcoming",
    category: "Art",
    planId: "premium",
    planName: "Premium",
    paymentAmount: 24900,
    paymentCurrency: "usd",
    successFeePercentage: 2.5,
    estimatedSaleAt: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
    detailsCompletedAt: generatedAt,
    storyAssetStatus: "ready",
    storyScript: banksyAssets?.storyScript,
    storyEmotions: banksyAssets?.storyEmotions,
    voiceDesignPrompt: banksyAssets?.voiceDesignPrompt,
    voiceId: banksyAssets?.voiceId,
    voiceName: banksyAssets?.voiceName,
    assetsGeneratedAt: generatedAt,
    audioStoryUrl: banksyAssets?.audioStoryUrl,
  },
  {
    id: "ferrari-250-gt-model",
    title: "1962 Ferrari 250 GT - 1:8 Scale Model",
    description:
      "Hand-built amalgam collection 1:8 scale model of the legendary Ferrari 250 GT SWB. Over 2,000 hours of craftsmanship in every detail.",
    story:
      "Commissioned by a Formula 1 engineer who worked at Maranello in the 1990s. He provided factory blueprints to the model maker, making this the most accurate reproduction ever created. Each wire in the engine bay is individually routed to match the original.",
    imageUrl: "/images/hero-ferrari.png",
    seller: { name: "Motorsport Heritage", avatar: "/demo/seller-3.jpg" },
    startingPrice: 8500,
    currentBid: 12200,
    bidCount: 41,
    startTime: yesterday,
    endTime: new Date(now.getTime() - 2 * 60 * 60 * 1000),
    status: "ended",
    category: "Collectibles",
    planId: "pro",
    planName: "Pro",
    paymentAmount: 9900,
    paymentCurrency: "usd",
    successFeePercentage: 4,
    estimatedSaleAt: yesterday,
    detailsCompletedAt: generatedAt,
    storyAssetStatus: "ready",
    storyScript: ferrariAssets?.storyScript,
    storyEmotions: ferrariAssets?.storyEmotions,
    voiceDesignPrompt: ferrariAssets?.voiceDesignPrompt,
    voiceId: ferrariAssets?.voiceId,
    voiceName: ferrariAssets?.voiceName,
    assetsGeneratedAt: generatedAt,
    audioStoryUrl: ferrariAssets?.audioStoryUrl,
  },
];

export function getAuction(id: string): AuctionItem | undefined {
  return demoAuctions.find((a) => a.id === id);
}
