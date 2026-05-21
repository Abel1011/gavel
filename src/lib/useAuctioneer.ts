"use client";

import { useConversation } from "@elevenlabs/react";
import { useCallback, useState } from "react";

interface UseAuctioneerOptions {
  onMessage?: (message: string) => void;
  onBidDetected?: (amount: number) => void;
  onError?: (message: string) => void;
}

interface StartAuctioneerOptions {
  auctionContext: string;
  auctionTitle?: string;
  category?: string;
  status?: "live" | "upcoming" | "ended";
  currentBid?: number;
  currency?: string;
  nextAsk?: number;
  firstMessage?: string;
}

interface AuctioneerRoomUpdate {
  currentBid: number;
  currency?: string;
  nextAsk?: number;
  bidder?: string;
  method?: "voice" | "button" | "system";
  momentumLabel?: string;
  phase?: "opening" | "bidding" | "closing" | "sold";
  cue?: string;
}

const LIVE_AUCTIONEER_BRIEF = [
  "Live auction only.",
  "Speak with urgency, elegance, pressure, and emotional lift.",
  "Keep each line short and focused on the current bid, next ask, or closing cadence.",
  "Do not tell the seller story during live bidding.",
].join(" ");

function formatBidAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildRoomUpdateMessage({
  currentBid,
  currency = "USD",
  nextAsk,
  bidder,
  method,
  momentumLabel,
  phase,
  cue,
}: AuctioneerRoomUpdate) {
  const currentBidDisplay = formatBidAmount(currentBid, currency);
  const nextAskDisplay =
    typeof nextAsk === "number" ? formatBidAmount(nextAsk, currency) : undefined;

  return [
    "[ROOM_UPDATE]",
    `current_bid=${currentBidDisplay}`,
    typeof nextAsk === "number" ? `next_ask=${nextAskDisplay}` : null,
    bidder ? `bidder=${bidder}` : null,
    method ? `method=${method}` : null,
    momentumLabel ? `momentum=${momentumLabel}` : null,
    phase ? `phase=${phase}` : null,
    cue ? `cue=${cue}` : null,
    "Respond as the live auctioneer with one short line.",
    "Never ask if anyone is still there; ask who gives more and push the next bid.",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function useAuctioneer({ onMessage, onBidDetected, onError }: UseAuctioneerOptions = {}) {
  const [isConnected, setIsConnected] = useState(false);
  const [agentMessage, setAgentMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const conversation = useConversation({
    micMuted: true,
    onConnect: () => setIsConnected(true),
    onDisconnect: () => setIsConnected(false),
    onError: (message) => {
      setError(message);
      onError?.(message);
    },
    onMessage: (message) => {
      if (message.source === "ai") {
        setAgentMessage(message.message);
        onMessage?.(message.message);

        // Detect bid amounts in agent responses
        const bidMatch = message.message.match(/\$[\d,]+/);
        if (bidMatch) {
          const amount = parseInt(bidMatch[0].replace(/[$,]/g, ""), 10);
          if (!isNaN(amount)) {
            onBidDetected?.(amount);
          }
        }
      }
    },
  });

  const startAuctioneer = useCallback(async ({
    auctionContext,
    auctionTitle,
    category,
    status = "live",
    currentBid,
    currency = "USD",
    nextAsk,
    firstMessage,
  }: StartAuctioneerOptions) => {
    if (status !== "live") {
      console.warn("Auctioneer agent only starts for live auctions");
      return false;
    }

    try {
      setError(null);

      const response = await fetch("/api/convai/auctioneer/session", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || "Unable to bootstrap the live auctioneer");
      }

      const payload = (await response.json()) as {
        signedUrl?: string;
      };

      if (!payload.signedUrl) {
        throw new Error("Auctioneer signed URL missing from the session response");
      }

      await navigator.mediaDevices.getUserMedia({ audio: true });

      const currentBidDisplay =
        typeof currentBid === "number"
          ? formatBidAmount(currentBid, currency)
          : undefined;
      const nextAskDisplay =
        typeof nextAsk === "number"
          ? formatBidAmount(nextAsk, currency)
          : undefined;
      const dynamicVariables: Record<string, string | number | boolean> = {
        auction_context: auctionContext,
        auction_status: "live",
        auctioneer_brief: LIVE_AUCTIONEER_BRIEF,
        emotional_delivery: "high",
        auction_title: auctionTitle || "Live auction lot",
        lot_category: category || "Collectible",
        momentum_label: "opening",
      };

      if (typeof currentBid === "number") {
        dynamicVariables.current_bid_amount = currentBid;
      }

      if (currentBidDisplay) {
        dynamicVariables.current_bid_display = currentBidDisplay;
      }

      if (nextAskDisplay) {
        dynamicVariables.next_ask_display = nextAskDisplay;
      }

      conversation.startSession({
        signedUrl: payload.signedUrl,
        dynamicVariables,
        overrides: {
          agent: {
            firstMessage:
              firstMessage ||
              (currentBidDisplay
                ? `The lot is live. I have ${currentBidDisplay} in play. ${nextAskDisplay ? `I want ${nextAskDisplay} next.` : "Step in now if you want the lead."}`
                : "The lot is live. Step in now if you want the lead."),
          },
        },
      });

      return true;
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to start the live auctioneer";

      setError(message);
      onError?.(message);
      return false;
    }

  }, [conversation, onError]);

  const sendRoomUpdate = useCallback((update: AuctioneerRoomUpdate) => {
    if (!isConnected || conversation.status !== "connected") {
      return false;
    }

    conversation.sendUserMessage(buildRoomUpdateMessage(update));
    return true;
  }, [conversation, isConnected]);

  const stopAuctioneer = useCallback(async () => {
    conversation.endSession();
  }, [conversation]);

  const setMicMuted = useCallback((nextMuted: boolean) => {
    conversation.setMuted(nextMuted);
  }, [conversation]);

  return {
    isConnected,
    agentMessage,
    error,
    status: conversation.status,
    isSpeaking: conversation.isSpeaking,
    isListening: conversation.isListening,
    isMicMuted: conversation.isMuted,
    startAuctioneer,
    stopAuctioneer,
    sendRoomUpdate,
    setMicMuted,
  };
}
