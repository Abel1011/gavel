export type AuctionStatus = "upcoming" | "live" | "ended";

export type StoryAssetStatus = "pending" | "generating" | "ready" | "error";

export interface AuctionItem {
  id: string;
  title: string;
  description: string;
  story: string;
  imageUrl: string;
  seller: {
    name: string;
    avatar: string;
    email?: string | null;
  };
  startingPrice: number;
  currentBid: number;
  bidCount: number;
  startTime: Date;
  endTime: Date;
  status: AuctionStatus;
  category: string;
  planId?: string | null;
  planName?: string | null;
  paymentAmount?: number | null;
  paymentCurrency?: string | null;
  successFeePercentage?: number | null;
  estimatedSaleAt?: Date | null;
  detailsCompletedAt?: Date | null;
  storyAssetStatus?: StoryAssetStatus | null;
  storyAssetError?: string | null;
  storyScript?: string | null;
  storyEmotions?: string[];
  voiceDesignPrompt?: string | null;
  voiceId?: string | null;
  voiceName?: string | null;
  assetsGeneratedAt?: Date | null;
  audioStoryUrl?: string | null;
  audioMusicUrl?: string;
  demoTimeline?: DemoAuctionEvent[];
}

export interface Bid {
  id: string;
  auctionId: string;
  bidder: string;
  amount: number;
  timestamp: Date;
  method: "voice" | "button";
}

export interface DemoAuctionEvent {
  id: string;
  atMs: number;
  phase: "story" | "bidding" | "closing" | "sold";
  currentBid: number;
  nextAsk?: number;
  bidder?: string;
  amount?: number;
  method?: "voice" | "button";
  energy: number;
  message: string;
  displayMessage: string;
  audioUrl: string;
}
