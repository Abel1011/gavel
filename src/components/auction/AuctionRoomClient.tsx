"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mic,
  CalendarDays,
  Volume2,
  VolumeX,
  TrendingUp,
  Gavel,
  Zap,
  Radio,
  ArrowLeft,
  Clock,
  Shield,
  ChevronUp,
  Eye,
  Wallet,
  X,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { CountdownTimer } from "@/components/auction/CountdownTimer";
import { StoryAudioPlayer } from "@/components/audio/StoryAudioPlayer";
import { useAuctioneer } from "@/lib/useAuctioneer";
import { IS_DEMO_MODE } from "@/lib/demo/config";
import type { AuctionItem, Bid, DemoAuctionEvent } from "@/lib/types";

function buildWinnerCheckoutHref(auctionId: string, amount: number) {
  const searchParams = new URLSearchParams({
    amount: String(Math.round(amount)),
  });

  return `/winner/${auctionId}?${searchParams.toString()}`;
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}

function stripEmotionMarkers(value: string) {
  return value
    .replace(/\[[^[\]]+\]\s*/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function getInitialAuctioneerMessage(
  auction: AuctionItem,
  isLive: boolean,
  isUpcoming: boolean,
  isEnded: boolean
) {
  if (isLive) {
    const liveAmount = auction.currentBid ?? auction.startingPrice;

    return `The lot is live. I have ${formatCurrency(liveAmount)} in play. Step in now if you want to take the lead.`;
  }

  if (auction.storyScript) {
    const transcript = stripEmotionMarkers(auction.storyScript);
    const preview = transcript.split(/(?<=[.!?])\s+/).slice(0, 2).join(" ");

    if (preview) {
      return preview;
    }
  }

  if (isUpcoming) {
    return "Let me share the fascinating story behind this piece before bidding begins...";
  }

  if (isEnded) {
    return "This piece has found its new home. Let me tell you its remarkable journey...";
  }

  return "The story behind this lot is ready to be narrated.";
}

function AnimatedPrice({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const [isFlashing, setIsFlashing] = useState(false);
  const prevValue = useRef(value);

  useEffect(() => {
    if (value === prevValue.current) return;
    setIsFlashing(true);
    const start = prevValue.current;
    const diff = value - start;
    const duration = 600;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    prevValue.current = value;

    const timeoutId = setTimeout(() => setIsFlashing(false), 800);
    return () => clearTimeout(timeoutId);
  }, [value]);

  return (
    <span className={`transition-all duration-300 ${isFlashing ? "scale-105 text-white" : ""}`}>
      {formatCurrency(display)}
    </span>
  );
}

function PhaseIndicator({ phase }: { phase: string }) {
  const phases = [
    { key: "story", label: "Opening", icon: Radio },
    { key: "bidding", label: "Bidding", icon: Gavel },
    { key: "closing", label: "Closing", icon: Clock },
    { key: "sold", label: "Sold", icon: Zap },
  ];
  const currentIdx = phases.findIndex((step) => step.key === phase);

  return (
    <div className="flex items-center gap-1 w-full">
      {phases.map((step, index) => {
        const Icon = step.icon;
        const isActive = index === currentIdx;
        const isPast = index < currentIdx;
        return (
          <div key={step.key} className="flex-1 flex flex-col items-center gap-1.5">
            <div
              className={`h-1 w-full rounded-full transition-all duration-700 ${
                isPast
                  ? "bg-[var(--color-gold)]"
                  : isActive
                    ? "bg-gradient-to-r from-[var(--color-gold)] to-[var(--color-gold)]/30 animate-pulse"
                    : "bg-[var(--color-border-subtle)]"
              }`}
            />
            <div className="flex items-center gap-1">
              <Icon
                className={`w-2.5 h-2.5 ${
                  isActive
                    ? "text-[var(--color-gold)]"
                    : isPast
                      ? "text-[var(--color-gold)]/60"
                      : "text-[var(--color-text-muted)]/40"
                }`}
              />
              <span
                className={`text-[8px] uppercase tracking-[0.15em] ${
                  isActive
                    ? "text-[var(--color-gold)]"
                    : isPast
                      ? "text-[var(--color-text-secondary)]"
                      : "text-[var(--color-text-muted)]/40"
                }`}
              >
                {step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function getSuggestedNextAsk(currentBid: number) {
  const increment =
    currentBid >= 100_000 ? 5_000 : currentBid >= 40_000 ? 2_500 : 1_000;

  return currentBid + increment;
}

const OPENING_CALLS = [
  (currentBid: number, nextAsk: number) =>
    `The room is open at ${formatCurrency(currentBid)}. Who takes us to ${formatCurrency(nextAsk)}?`,
  (currentBid: number, nextAsk: number) =>
    `I have ${formatCurrency(currentBid)} on the board. One more paddle brings us to ${formatCurrency(nextAsk)}.`,
  (currentBid: number, nextAsk: number) =>
    `We are live at ${formatCurrency(currentBid)}. Do not wait too long; ${formatCurrency(nextAsk)} takes control.`,
  (currentBid: number, nextAsk: number) =>
    `Holding steady at ${formatCurrency(currentBid)}. I am looking for ${formatCurrency(nextAsk)} now.`,
  (currentBid: number, nextAsk: number) =>
    `${formatCurrency(currentBid)} is with me. Step in at ${formatCurrency(nextAsk)} and lead the room.`,
];

const IDLE_AUCTION_CUES = [
  "No new bid has arrived. Ask who gives more and briefly sell the lot by title or product detail.",
  "The room is quiet. Keep pressure on the next ask and remind bidders this lot is still live.",
  "Hold the room like a real auctioneer: current bid, next ask, one product detail, then ask for the next paddle.",
  "Do not check if anyone is still there. Call for the next bid and create urgency around the lot.",
  "Keep the cadence moving with a fresh auction line, not a phone check-in.",
];

function buildOpeningCall(currentBid: number, nextAsk: number, index: number) {
  return OPENING_CALLS[index % OPENING_CALLS.length](currentBid, nextAsk);
}

function buildAuctioneerContext(auction: AuctionItem, currentBid: number) {
  return [
    `Auction title: ${auction.title}`,
    `Category: ${auction.category}`,
    `Product detail: ${auction.description}`,
    `Seller: ${auction.seller.name}`,
    `Current bid: ${formatCurrency(currentBid)}`,
    `Starting bid: ${formatCurrency(auction.startingPrice)}`,
    "Mode: live auction only.",
    "Do not narrate provenance or the seller story during the live lot.",
  ].join("\n");
}

export function AuctionRoomClient({ auction }: { auction: AuctionItem }) {
  const router = useRouter();
  const isLive = auction.status === "live";
  const isUpcoming = auction.status === "upcoming";
  const isEnded = auction.status === "ended";
  const hasDemoTimeline = Boolean(
    IS_DEMO_MODE && isLive && auction.demoTimeline && auction.demoTimeline.length > 0
  );
  const narrationReady = Boolean(auction.audioStoryUrl);
  const narrationPending =
    !narrationReady &&
    (auction.storyAssetStatus === "pending" ||
      auction.storyAssetStatus === "generating");
  const narrationTranscript = auction.storyScript
    ? stripEmotionMarkers(auction.storyScript)
    : null;
  const listingFeeLabel =
    typeof auction.paymentAmount === "number" && auction.paymentCurrency
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: auction.paymentCurrency.toUpperCase(),
          maximumFractionDigits: 0,
        }).format(auction.paymentAmount / 100)
      : null;

  const [currentBid, setCurrentBid] = useState(auction.currentBid ?? 0);
  const [bids, setBids] = useState<Bid[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const demoAudioRef = useRef<HTMLAudioElement | null>(null);
  const demoTimerIdsRef = useRef<number[]>([]);
  const [auctioneerMessage, setAuctioneerMessage] = useState(
    getInitialAuctioneerMessage(auction, isLive, isUpcoming, isEnded)
  );
  const currentBidRef = useRef(currentBid);
  const liveVoiceEnabledRef = useRef(false);
  const openingCallIndexRef = useRef(0);
  const idleCueIndexRef = useRef(0);
  const [phase, setPhase] = useState<"story" | "bidding" | "closing" | "sold">(
    isEnded ? "sold" : "story"
  );
  const [energy, setEnergy] = useState(isLive ? 30 : isEnded ? 100 : 0);
  const [showBidConfirm, setShowBidConfirm] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [liveVoiceEnabled, setLiveVoiceEnabled] = useState(false);
  const [liveVoiceState, setLiveVoiceState] = useState<
    "off" | "ready" | "connecting" | "speaking" | "error"
  >("off");
  const [liveVoiceError, setLiveVoiceError] = useState<string | null>(null);
  const [isDemoRunning, setIsDemoRunning] = useState(false);
  const [demoHasStarted, setDemoHasStarted] = useState(false);
  const [winnerJourneyArmed, setWinnerJourneyArmed] = useState(false);
  const [isWinnerCheckoutPending, setIsWinnerCheckoutPending] = useState(false);
  const liveVoiceStartInFlightRef = useRef(false);
  const winnerJourneyArmedRef = useRef(false);
  const [viewerCount] = useState(
    isLive
      ? Math.floor(Math.random() * 200) + 180
      : isUpcoming
        ? Math.floor(Math.random() * 50) + 20
        : 0
  );

  const {
    status: auctioneerStatus,
    isSpeaking: isAuctioneerSpeaking,
    error: auctioneerError,
    startAuctioneer,
    stopAuctioneer,
    sendRoomUpdate,
  } = useAuctioneer({
    onMessage: (message) => {
      setAuctioneerMessage(message);
      setLiveVoiceError(null);
    },
    onError: (message) => {
      setLiveVoiceState("error");
      setLiveVoiceError(message);
    },
  });

  const stopStoryAudio = useCallback(() => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  }, []);

  const stopDemoAudio = useCallback(() => {
    demoTimerIdsRef.current.forEach((timerId) => window.clearTimeout(timerId));
    demoTimerIdsRef.current = [];

    if (demoAudioRef.current) {
      demoAudioRef.current.pause();
      demoAudioRef.current = null;
    }
  }, []);

  const announceAuctioneer = useCallback((message: string) => {
      setAuctioneerMessage(message);
  }, []);

  const playDemoAudio = useCallback((event: DemoAuctionEvent) => {
    if (demoAudioRef.current) {
      demoAudioRef.current.pause();
    }

    const audio = new Audio(event.audioUrl);
    audio.muted = isMuted;
    demoAudioRef.current = audio;

    void audio.play().catch(() => {
      setLiveVoiceError("Tap Replay Auction to allow browser audio playback.");
    });
  }, [isMuted]);

  const applyDemoEvent = useCallback((event: DemoAuctionEvent) => {
    const winnerCheckoutReady =
      hasDemoTimeline && event.phase === "sold";
    const displayMessage = winnerCheckoutReady
      ? `Going once. Going twice. Hammer down at ${formatCurrency(event.currentBid)}. Your secure checkout is ready.`
      : event.displayMessage;

    setPhase(event.phase);
    setCurrentBid(event.currentBid);
    setEnergy(event.energy);
    announceAuctioneer(displayMessage);
    setLiveVoiceError(null);
    setLiveVoiceState(event.phase === "sold" ? "ready" : "speaking");
    playDemoAudio(event);

    const bidAmount = winnerCheckoutReady ? event.currentBid : event.amount;
    const bidder = winnerCheckoutReady ? "You" : event.bidder;
    const bidMethod = winnerCheckoutReady ? "button" : event.method;

    if (bidAmount && bidder && bidMethod) {
      setBids((previousBids) => {
        if (previousBids.some((bid) => bid.id === event.id)) {
          return previousBids;
        }

        return [
          {
            id: event.id,
            auctionId: auction.id,
            bidder,
            amount: bidAmount,
            timestamp: new Date(),
            method: bidMethod,
          },
          ...previousBids,
        ];
      });
    }

    if (event.phase === "sold") {
      setIsDemoRunning(false);
    }
  }, [announceAuctioneer, auction.id, hasDemoTimeline, playDemoAudio]);

  const startDemoAuction = useCallback(() => {
    const timeline = auction.demoTimeline;

    if (!hasDemoTimeline || !timeline?.length) {
      return;
    }

    stopDemoAudio();
    winnerJourneyArmedRef.current = false;
    setWinnerJourneyArmed(false);
    setIsWinnerCheckoutPending(false);
    setBids([]);
    setCurrentBid(timeline[0]?.currentBid ?? auction.currentBid ?? auction.startingPrice);
    setEnergy(timeline[0]?.energy ?? 34);
    setPhase("story");
    setLiveVoiceEnabled(false);
    setLiveVoiceState("speaking");
    setDemoHasStarted(true);
    setIsDemoRunning(true);

    const [firstEvent, ...remainingEvents] = timeline;

    if (firstEvent) {
      applyDemoEvent(firstEvent);
    }

    demoTimerIdsRef.current = remainingEvents.map((event) =>
      window.setTimeout(() => applyDemoEvent(event), Math.max(0, event.atMs - (firstEvent?.atMs ?? 0)))
    );
  }, [applyDemoEvent, auction.currentBid, auction.demoTimeline, auction.startingPrice, hasDemoTimeline, stopDemoAudio]);

  const getNextOpeningCall = useCallback((amount?: number) => {
    const currentAmount = amount ?? (currentBidRef.current || auction.startingPrice);
    const nextAsk = getSuggestedNextAsk(currentAmount);
    const message = buildOpeningCall(currentAmount, nextAsk, openingCallIndexRef.current);

    openingCallIndexRef.current += 1;
    return message;
  }, [auction.startingPrice]);

  const enableLiveVoice = useCallback(
    async () => {
      if (!isLive || hasDemoTimeline) {
        return false;
      }

      if (liveVoiceStartInFlightRef.current) {
        return true;
      }

      if (
        (auctioneerStatus === "connected" || auctioneerStatus === "connecting")
      ) {
        return true;
      }

      const currentAmount = currentBidRef.current || auction.startingPrice;
      const nextAsk = getSuggestedNextAsk(currentAmount);

      liveVoiceStartInFlightRef.current = true;
      stopStoryAudio();
      setLiveVoiceEnabled(true);
      setLiveVoiceError(null);
      setLiveVoiceState("connecting");

      try {
        const started = await startAuctioneer({
          auctionContext: buildAuctioneerContext(auction, currentAmount),
          auctionTitle: auction.title,
          category: auction.category,
          status: "live",
          currentBid: currentAmount,
          currency: auction.paymentCurrency || "USD",
          nextAsk,
          firstMessage: getNextOpeningCall(currentAmount),
        });

        if (started) {
          stopStoryAudio();
          return true;
        }

        void stopAuctioneer();
        setLiveVoiceState("error");
        setLiveVoiceError("The conversational auctioneer could not start. Try Enable Live Voice again.");
        return false;
      } finally {
        liveVoiceStartInFlightRef.current = false;
      }
    },
    [
      auction,
      auctioneerStatus,
      getNextOpeningCall,
      hasDemoTimeline,
      isLive,
      startAuctioneer,
      stopAuctioneer,
      stopStoryAudio,
    ]
  );

  const disableLiveVoice = useCallback(() => {
    liveVoiceStartInFlightRef.current = false;

    if (
      auctioneerStatus === "connected" ||
      auctioneerStatus === "connecting"
    ) {
      void stopAuctioneer();
    }

    stopStoryAudio();
    setLiveVoiceEnabled(false);
  }, [auctioneerStatus, stopAuctioneer, stopStoryAudio]);

  const handleToggleLiveVoice = useCallback(async () => {
    if (liveVoiceEnabledRef.current) {
      disableLiveVoice();
      return;
    }

    await enableLiveVoice();
  }, [disableLiveVoice, enableLiveVoice]);

  const handleReplayAuctioneer = useCallback(async () => {
    if (hasDemoTimeline) {
      startDemoAuction();
      return;
    }

    const currentAmount = currentBidRef.current || auction.startingPrice;
    const nextAsk = getSuggestedNextAsk(currentAmount);

    setLiveVoiceError(null);

    if (!liveVoiceEnabledRef.current) {
      await enableLiveVoice();
      return;
    }

    if (auctioneerStatus === "connected") {
      sendRoomUpdate({
        currentBid: currentAmount,
        currency: auction.paymentCurrency || "USD",
        nextAsk,
        method: "system",
        momentumLabel: phase === "closing" ? "final call" : "live room",
        phase: phase === "story" ? "opening" : phase,
        cue: "restate the current live call",
      });
      return;
    }

    await enableLiveVoice();
  }, [
    auction.paymentCurrency,
    auction.startingPrice,
    auctioneerStatus,
    enableLiveVoice,
    hasDemoTimeline,
    phase,
    sendRoomUpdate,
    startDemoAuction,
  ]);

  const simulateBid = useCallback(() => {
    const baseBid = currentBidRef.current;
    const increment = Math.floor(Math.random() * 5000) + 1000;
    const newAmount = baseBid + increment;
    const bidder = ["Anonymous Collector", "Art Dealer NYC", "EuroWatch Co.", "Private Bidder"][
      Math.floor(Math.random() * 4)
    ];

    setCurrentBid(newAmount);
    setEnergy((prev) => Math.min(100, prev + 15));
    setBids((prev) => [
      {
        id: `bid-${Date.now()}`,
        auctionId: auction.id,
        bidder,
        amount: newAmount,
        timestamp: new Date(),
        method: Math.random() > 0.5 ? "voice" : "button",
      },
      ...prev,
    ]);

    announceAuctioneer(
      `${formatCurrency(newAmount)} from ${bidder}! Strong pressure in the room. Do I hear ${formatCurrency(newAmount + increment)}?`
    );

    if (liveVoiceEnabledRef.current && auctioneerStatus === "connected") {
      sendRoomUpdate({
        currentBid: newAmount,
        currency: auction.paymentCurrency || "USD",
        nextAsk: newAmount + increment,
        bidder,
        method: Math.random() > 0.5 ? "voice" : "button",
        momentumLabel: phase === "closing" ? "closing pressure" : "room momentum rising",
        phase: phase === "story" ? "opening" : phase,
        cue: "a new competing bid hit the room",
      });
    }
  }, [announceAuctioneer, auction.id, auction.paymentCurrency, auctioneerStatus, phase, sendRoomUpdate]);

  useEffect(() => {
    if (auction.status !== "live" || hasDemoTimeline) return;

    const timers = [
      setTimeout(() => {
        setPhase("bidding");
        announceAuctioneer(getNextOpeningCall());
      }, 5000),
      setTimeout(() => simulateBid(), 8000),
      setTimeout(() => simulateBid(), 13000),
      setTimeout(() => {
        setPhase("closing");
        simulateBid();
      }, 18000),
    ];

    return () => timers.forEach(clearTimeout);
  }, [announceAuctioneer, auction.status, getNextOpeningCall, hasDemoTimeline, simulateBid]);

  useEffect(() => {
    currentBidRef.current = currentBid;
  }, [currentBid]);

  useEffect(() => {
    if (!hasDemoTimeline || demoHasStarted) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      startDemoAuction();
    }, 900);

    return () => window.clearTimeout(timeoutId);
  }, [demoHasStarted, hasDemoTimeline, startDemoAuction]);

  useEffect(() => {
    liveVoiceEnabledRef.current = liveVoiceEnabled;
  }, [liveVoiceEnabled]);

  useEffect(() => {
    if (!liveVoiceEnabled) {
      return;
    }

    if (auctioneerStatus === "connecting") {
      setLiveVoiceState("connecting");
      return;
    }

    if (auctioneerStatus === "connected") {
      setLiveVoiceState(isAuctioneerSpeaking ? "speaking" : "ready");
      return;
    }

    if (auctioneerError) {
      setLiveVoiceState("error");
      setLiveVoiceError(auctioneerError);
      return;
    }

    if (auctioneerStatus === "disconnected" && !liveVoiceStartInFlightRef.current) {
      setLiveVoiceState("error");
      setLiveVoiceError("The conversational auctioneer disconnected. Tap Enable Live Voice again.");
    }
  }, [
    auctioneerError,
    auctioneerStatus,
    isAuctioneerSpeaking,
    liveVoiceEnabled,
  ]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }

    if (demoAudioRef.current) {
      demoAudioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  useEffect(() => {
    return () => stopDemoAudio();
  }, [stopDemoAudio]);

  useEffect(() => {
    if (hasDemoTimeline || !isLive || !liveVoiceEnabled || auctioneerStatus !== "connected") {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (isAuctioneerSpeaking) {
        return;
      }

      const currentAmount = currentBidRef.current || auction.startingPrice;
      const nextAsk = getSuggestedNextAsk(currentAmount);
      const cue = IDLE_AUCTION_CUES[idleCueIndexRef.current % IDLE_AUCTION_CUES.length];

      idleCueIndexRef.current += 1;
      sendRoomUpdate({
        currentBid: currentAmount,
        currency: auction.paymentCurrency || "USD",
        nextAsk,
        method: "system",
        momentumLabel: "no new bid yet",
        phase: phase === "story" ? "opening" : phase,
        cue,
      });
    }, 12000);

    return () => window.clearInterval(intervalId);
  }, [
    auction.paymentCurrency,
    auction.startingPrice,
    auctioneerStatus,
    hasDemoTimeline,
    isAuctioneerSpeaking,
    isLive,
    liveVoiceEnabled,
    phase,
    sendRoomUpdate,
  ]);

  useEffect(() => {
    if (liveVoiceEnabled) {
      setLiveVoiceState((prev) => (prev === "off" ? "ready" : prev));
      return;
    }

    setLiveVoiceState("off");
    stopStoryAudio();
    setLiveVoiceError(null);
  }, [liveVoiceEnabled, stopStoryAudio]);

  useEffect(() => {
    if (!hasDemoTimeline || phase !== "sold") {
      return;
    }

    // Wait for the SOLD audio to finish (~8s) then redirect
    const timeoutId = window.setTimeout(() => {
      setIsWinnerCheckoutPending(true);
      router.push(buildWinnerCheckoutHref(auction.id, currentBidRef.current));
    }, 8000);

    return () => window.clearTimeout(timeoutId);
  }, [auction.id, hasDemoTimeline, phase, router]);

  const handlePlaceBid = () => {
    if (hasDemoTimeline) {
      if (phase === "sold") {
        setIsWinnerCheckoutPending(true);
        router.push(buildWinnerCheckoutHref(auction.id, currentBidRef.current));
        return;
      }

      winnerJourneyArmedRef.current = true;
      setWinnerJourneyArmed(true);
      setEnergy((prev) => Math.min(100, prev + 8));
      setShowBidConfirm(true);
      setTimeout(() => setShowBidConfirm(false), 2000);
      setShowDemoModal(true);
      return;
    }

    const baseBid = currentBidRef.current;
    const increment = 2500;
    const newAmount = baseBid + increment;
    const nextAsk = newAmount + increment;
    setCurrentBid(newAmount);
    setEnergy((prev) => Math.min(100, prev + 20));
    setShowBidConfirm(true);
    setTimeout(() => setShowBidConfirm(false), 2000);
    setBids((prev) => [
      {
        id: `bid-${Date.now()}`,
        auctionId: auction.id,
        bidder: "You",
        amount: newAmount,
        timestamp: new Date(),
        method: "button",
      },
      ...prev,
    ]);
    announceAuctioneer(
      `${formatCurrency(newAmount)}! Bold move. The room is with you. Going once...`
    );

    if (liveVoiceEnabledRef.current && auctioneerStatus === "connected") {
      sendRoomUpdate({
        currentBid: newAmount,
        currency: auction.paymentCurrency || "USD",
        nextAsk,
        bidder: "You",
        method: "button",
        momentumLabel: "you took the lead",
        phase: phase === "story" ? "opening" : phase,
        cue: "the user just placed the highest bid",
      });
    }
  };

  const liveVoiceStatusLabel =
    hasDemoTimeline
      ? isDemoRunning
        ? "Playing"
        : demoHasStarted
          ? "Complete"
          : "Ready"
      : liveVoiceState === "off"
      ? "Off"
      : liveVoiceState === "connecting"
        ? "Connecting"
        : liveVoiceState === "speaking"
          ? "Speaking"
          : auctioneerStatus === "connected"
            ? "Connected"
            : liveVoiceState === "ready"
              ? "Armed"
              : "Error";

  const liveVoiceStatusMessage =
    hasDemoTimeline
      ? isDemoRunning
        ? "Auction playback is synchronized with the live room state."
        : demoHasStarted
          ? "Auction playback complete. Replay the lot whenever you want another pass."
          : "Auction playback is ready for the next sequence."
      : liveVoiceState === "off"
      ? "Enable live voice to connect the conversational auctioneer."
      : auctioneerStatus === "connecting"
          ? "Bootstrapping the live auctioneer session and opening realtime audio."
          : liveVoiceState === "speaking"
            ? "The conversational auctioneer is speaking live over the current bidding action."
          : auctioneerStatus === "connected"
            ? "Conversational auctioneer connected. Place a bid and the agent will react live."
            : liveVoiceError ||
              "The live conversational auctioneer disconnected and needs another tap.";

  const winnerCheckoutHref = buildWinnerCheckoutHref(auction.id, currentBid);
  const showWinnerCheckout = hasDemoTimeline && phase === "sold";

  return (
    <div className="relative min-h-screen -mt-24">
      <div className="absolute inset-0 h-[45vh] overflow-hidden -z-10">
        <Image
          src={auction.imageUrl}
          alt=""
          fill
          className="object-cover scale-105 blur-sm opacity-30"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#030305]/60 via-[#030305]/80 to-[#030305]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,165,92,0.05),transparent_60%)]" />
      </div>

      <div className="pt-28 pb-4 px-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <Link
            href="/auctions"
            className="flex items-center gap-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span className="text-xs tracking-wide">Back to Auctions</span>
          </Link>

          <div className="flex items-center gap-3">
            {isLive && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-accent-red)]/10 border border-[var(--color-accent-red)]/20">
                <div className="relative">
                  <div className="w-2 h-2 rounded-full bg-[var(--color-accent-red)]" />
                  <div className="absolute inset-0 w-2 h-2 rounded-full bg-[var(--color-accent-red)] animate-ping" />
                </div>
                <span className="text-[10px] font-medium text-[var(--color-accent-red)] uppercase tracking-wider">Live</span>
              </div>
            )}
            {isUpcoming && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-electric)]/10 border border-[var(--color-electric)]/20">
                <Clock className="w-3 h-3 text-[var(--color-electric)]" />
                <span className="text-[10px] font-medium text-[var(--color-electric)] uppercase tracking-wider">Upcoming</span>
              </div>
            )}
            {isEnded && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-gold)]/10 border border-[var(--color-gold)]/20">
                <Gavel className="w-3 h-3 text-[var(--color-gold)]" />
                <span className="text-[10px] font-medium text-[var(--color-gold)] uppercase tracking-wider">Sold</span>
              </div>
            )}
            {viewerCount > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
                <Eye className="w-3 h-3 text-[var(--color-text-muted)]" />
                <span className="text-[10px] text-[var(--color-text-secondary)]">{viewerCount} watching</span>
              </div>
            )}

          </div>
        </div>
      </div>

      <div className="px-6 max-w-7xl mx-auto pb-6">
        <div className="flex flex-col md:flex-row md:items-end gap-4 md:gap-8">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[9px] uppercase tracking-[0.3em] text-[var(--color-gold)]/70 px-2.5 py-1 rounded-md bg-[var(--color-gold)]/[0.06] border border-[var(--color-gold)]/10">
                {auction.category}
              </span>
              <span className="text-[9px] text-[var(--color-text-muted)]">by {auction.seller.name}</span>
            </div>
            <h1 className="font-display text-3xl md:text-5xl font-light tracking-tight leading-[1.1]">
              {auction.title}
            </h1>
            <p className="text-[var(--color-text-secondary)]/60 text-sm font-light mt-3 max-w-xl">
              {auction.description}
            </p>
          </div>
          <div className="md:hidden">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[var(--color-text-muted)] mb-1">Current Bid</p>
            <p className="font-display text-3xl text-[var(--color-gold)]">
              <AnimatedPrice value={currentBid} />
            </p>
          </div>
        </div>
      </div>

      {isLive && (
        <div className="px-6 max-w-7xl mx-auto pb-6">
          <PhaseIndicator phase={phase} />
        </div>
      )}

      {isUpcoming && (
        <div className="px-6 max-w-7xl mx-auto pb-6">
          <div className="flex items-center gap-4 px-5 py-4 rounded-xl bg-[var(--color-electric)]/[0.04] border border-[var(--color-electric)]/15">
            <Clock className="w-5 h-5 text-[var(--color-electric)]" />
            <div className="flex-1">
              <p className="text-sm font-medium text-[var(--color-electric-light)]">Auction starts in</p>
              <p className="text-[10px] text-[var(--color-text-muted)]">Listen to the AI narrate this item&apos;s story while you wait</p>
            </div>
            <div className="text-right">
              <CountdownTimer endTime={auction.startTime} />
            </div>
          </div>
        </div>
      )}

      {isEnded && (
        <div className="px-6 max-w-7xl mx-auto pb-6">
          <div className="flex items-center gap-4 px-5 py-4 rounded-xl bg-[var(--color-gold)]/[0.04] border border-[var(--color-gold)]/15">
            <Gavel className="w-5 h-5 text-[var(--color-gold)]" />
            <div className="flex-1">
              <p className="text-sm font-medium text-[var(--color-gold)]">Sold for {formatCurrency(currentBid)}</p>
              <p className="text-[10px] text-[var(--color-text-muted)]">Listen to the AI narrate this item&apos;s story and provenance</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-wider">{auction.bidCount} bids total</p>
            </div>
          </div>
        </div>
      )}

      <div className="px-6 max-w-7xl mx-auto pb-16">
        <div className="grid lg:grid-cols-[1fr_400px] gap-6">
          <div className="space-y-6">
            <div className="relative rounded-3xl overflow-hidden border border-[var(--color-border-subtle)] group">
              <div className="relative aspect-[4/3] md:aspect-[16/10] overflow-hidden">
                <Image
                  src={auction.imageUrl}
                  alt={auction.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  priority
                />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
              </div>
              {isLive && (
                <div className="absolute bottom-4 left-4 right-4 z-10">
                  <div className="bg-black/50 backdrop-blur-md rounded-full p-1 border border-white/5">
                    <div
                      className="h-1 rounded-full transition-all duration-1000 ease-out"
                      style={{
                        width: `${energy}%`,
                        background:
                          energy > 70
                            ? "linear-gradient(90deg, #b8860b, #c9a55c, #e8d5a3, #fff)"
                            : "linear-gradient(90deg, #b8860b, #c9a55c, #e8d5a3)",
                        boxShadow:
                          energy > 70
                            ? "0 0 12px rgba(201,165,92,0.6)"
                            : "0 0 6px rgba(201,165,92,0.3)",
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2 px-1">
                    <span className="text-[8px] uppercase tracking-[0.2em] text-white/50">Auction Energy</span>
                    <span className="text-[9px] font-mono text-[var(--color-gold)]">{energy}%</span>
                  </div>
                </div>
              )}
              {isEnded && (
                <div className="absolute inset-0 flex items-center justify-center z-10">
                  <div className="px-6 py-3 rounded-xl bg-black/60 backdrop-blur-md border border-[var(--color-gold)]/20">
                    <p className="font-display text-2xl text-[var(--color-gold)] tracking-wider">SOLD</p>
                  </div>
                </div>
              )}
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-[var(--color-gold)]/10 bg-gradient-to-br from-[var(--color-surface-card)] to-[var(--color-surface)]">
              <div
                className="absolute inset-0 transition-all duration-1000"
                style={{
                  background: isLive
                    ? phase === "bidding"
                      ? "radial-gradient(ellipse at 30% 50%, rgba(201,165,92,0.06), transparent 60%)"
                      : phase === "closing"
                        ? "radial-gradient(ellipse at 50% 50%, rgba(239,68,68,0.05), transparent 60%)"
                        : "radial-gradient(ellipse at 70% 50%, rgba(99,102,241,0.03), transparent 60%)"
                    : "radial-gradient(ellipse at 50% 50%, rgba(201,165,92,0.03), transparent 70%)",
                }}
              />

              <div className="relative z-10 p-6 md:p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--color-gold)]/20 to-[var(--color-gold)]/5 flex items-center justify-center border border-[var(--color-gold)]/15 shadow-lg shadow-[var(--color-gold)]/5">
                      {isLive ? (
                        <Gavel className="w-6 h-6 text-[var(--color-gold)]" />
                      ) : (
                        <Radio className="w-6 h-6 text-[var(--color-gold)]" />
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[var(--color-accent-green)] border-2 border-[var(--color-surface-card)] flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-base font-medium tracking-wide">
                        {isLive ? "AI Auctioneer" : "AI Narrator"}
                      </p>
                      <div
                        className={`px-2 py-0.5 rounded-md border ${
                          narrationReady
                            ? "bg-[var(--color-accent-green)]/10 border-[var(--color-accent-green)]/20"
                            : narrationPending
                              ? "bg-[var(--color-electric)]/10 border-[var(--color-electric)]/20"
                              : auction.storyAssetStatus === "error"
                                ? "bg-[var(--color-accent-red)]/10 border-[var(--color-accent-red)]/20"
                                : "bg-[var(--color-accent-green)]/10 border-[var(--color-accent-green)]/20"
                        }`}
                      >
                        <span
                          className={`text-[8px] uppercase tracking-wider font-medium ${
                            narrationReady
                              ? "text-[var(--color-accent-green)]"
                              : narrationPending
                                ? "text-[var(--color-electric-light)]"
                                : auction.storyAssetStatus === "error"
                                  ? "text-[var(--color-accent-red)]"
                                  : "text-[var(--color-accent-green)]"
                          }`}
                        >
                          {narrationReady
                            ? "Ready"
                            : narrationPending
                              ? "Generating"
                              : auction.storyAssetStatus === "error"
                                ? "Retry"
                                : isLive
                                  ? "Speaking"
                                  : "Narrating"}
                        </span>
                      </div>
                    </div>
                    <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">
                      {narrationReady
                        ? auction.voiceName
                          ? `Story track rendered with the ${auction.voiceName} voice profile`
                          : "Story track rendered and attached to this lot"
                        : narrationPending
                          ? "Generating the emotional script, voice design, and saved audio track"
                          : auction.storyAssetStatus === "error"
                            ? "Narration generation failed for this lot"
                            : isLive
                              ? phase === "story"
                                  ? "Setting the opening tone and driving the first bids"
                                : phase === "bidding"
                                  ? "Actively taking bids from the room"
                                  : "Final call — going once, going twice..."
                              : isUpcoming
                                ? "Sharing the story of this piece before bidding opens"
                                : "Telling the remarkable story of this sold piece"}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border ${
                      isMuted
                        ? "border-[var(--color-border-subtle)] bg-transparent"
                        : "border-[var(--color-gold)]/20 bg-[var(--color-gold)]/5"
                    }`}
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4 text-[var(--color-text-muted)]" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-[var(--color-gold)]" />
                    )}
                  </button>
                </div>

                <div className="mb-6 rounded-xl overflow-hidden bg-black/20 px-4 py-4 border border-[var(--color-border-subtle)]">
                  <div className="flex items-center justify-between w-full h-10">
                    {Array.from({ length: 140 }).map((_, index) => (
                      <div
                        key={index}
                        className={`w-[2px] rounded-full transition-all duration-500 ${
                          isMuted ? "bg-[var(--color-text-muted)]/20" : "bg-[var(--color-gold)] animate-float"
                        }`}
                        style={{
                          height: isMuted
                            ? "15%"
                            : `${30 + Math.sin(index * 0.45) * 35 + Math.cos(index * 0.9) * 20}%`,
                          animationDelay: `${index * 0.02}s`,
                          animationDuration: `${1.2 + (index % 4) * 0.4}s`,
                          opacity: isMuted ? 0.3 : 0.4 + Math.sin(index * 0.35) * 0.3,
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="relative bg-[var(--color-surface)]/40 rounded-2xl p-6 border border-[var(--color-border-subtle)]">
                  <div className="absolute top-0 left-8 -translate-y-1/2 w-4 h-4 bg-[var(--color-surface)]/40 border-l border-t border-[var(--color-border-subtle)] rotate-45" />
                  <p className="text-base text-[var(--color-text-secondary)] italic leading-relaxed font-light font-display">
                    &ldquo;{auctioneerMessage}&rdquo;
                  </p>
                </div>

                {isLive && (
                  <div className="mt-5 rounded-2xl border border-[var(--color-electric)]/20 bg-[var(--color-electric)]/[0.04] px-4 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">
                          Live auctioneer voice
                        </p>
                        <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                          {liveVoiceStatusMessage}
                        </p>
                      </div>
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-electric-light)]">
                        {liveVoiceStatusLabel}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3">
                      {hasDemoTimeline ? (
                        <button
                          onClick={startDemoAuction}
                          className="px-4 py-2 rounded-xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/10 text-xs tracking-[0.12em] uppercase text-[var(--color-gold)] hover:bg-[var(--color-gold)]/15 transition-colors"
                        >
                          {demoHasStarted ? "Replay Auction" : "Play Auction Audio"}
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={handleToggleLiveVoice}
                            className={`px-4 py-2 rounded-xl border text-xs tracking-[0.12em] uppercase transition-colors ${
                              liveVoiceEnabled
                                ? "border-[var(--color-electric)]/25 bg-[var(--color-electric)]/10 text-[var(--color-electric-light)]"
                                : "border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:border-[var(--color-electric)]/30 hover:text-[var(--color-text-primary)]"
                            }`}
                          >
                            {liveVoiceEnabled ? "Disable Live Voice" : "Enable Live Voice"}
                          </button>
                          <button
                            onClick={handleReplayAuctioneer}
                            className="px-4 py-2 rounded-xl border border-[var(--color-gold)]/20 text-xs tracking-[0.12em] uppercase text-[var(--color-gold)] hover:bg-[var(--color-gold)]/5 transition-colors"
                          >
                            Speak Current Call
                          </button>
                        </>
                      )}
                    </div>

                  </div>
                )}

                {!isLive && narrationReady && auction.audioStoryUrl && (
                  <div className="mt-5">
                    <StoryAudioPlayer
                      src={auction.audioStoryUrl}
                      title="Story audio"
                      subtitle={
                        auction.storyEmotions && auction.storyEmotions.length > 0
                          ? `Emotion cues: ${auction.storyEmotions.join(", ")}`
                          : "Narration rendered and saved on this auction record."
                      }
                      voiceName={auction.voiceName ?? undefined}
                      autoPlay
                    />
                  </div>
                )}

                {narrationPending && (
                  <div className="mt-5 rounded-2xl border border-[var(--color-electric)]/20 bg-[var(--color-electric)]/[0.04] px-4 py-4">
                    <p className="text-sm font-medium text-[var(--color-electric-light)]">
                      Generating auction narration
                    </p>
                    <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                      The seller story is being expanded into an emotional script and rendered into a saved audio track.
                    </p>
                  </div>
                )}

                {auction.storyAssetStatus === "error" && (
                  <div className="mt-5 rounded-2xl border border-[var(--color-accent-red)]/20 bg-[var(--color-accent-red)]/5 px-4 py-4">
                    <p className="text-sm font-medium text-[var(--color-accent-red)]">
                      Narration unavailable
                    </p>
                    <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                      {auction.storyAssetError ||
                        "The narration assets could not be generated for this lot yet."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl p-6 md:p-8 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/50">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-lg bg-[var(--color-gold)]/[0.06] flex items-center justify-center border border-[var(--color-gold)]/10">
                  <Radio className="w-3.5 h-3.5 text-[var(--color-gold)]" />
                </div>
                <div>
                  <h3 className="text-sm font-medium tracking-wide">Item Provenance</h3>
                  <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-[0.15em]">The story behind this piece</p>
                </div>
              </div>
              <p className="text-[var(--color-text-secondary)]/80 text-[15px] leading-[1.9] font-light">
                {auction.story}
              </p>
            </div>

            {narrationTranscript && (
              <div className="rounded-2xl p-6 md:p-8 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/40">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-8 rounded-lg bg-[var(--color-gold)]/[0.06] flex items-center justify-center border border-[var(--color-gold)]/10">
                    <Radio className="w-3.5 h-3.5 text-[var(--color-gold)]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium tracking-wide">Narration Transcript</h3>
                    <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
                      Generated from the seller brief
                    </p>
                  </div>
                </div>

                {auction.storyEmotions && auction.storyEmotions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {auction.storyEmotions.map((emotion) => (
                      <span
                        key={emotion}
                        className="px-2.5 py-1 rounded-full border border-[var(--color-gold)]/15 bg-[var(--color-gold)]/[0.05] text-[10px] uppercase tracking-[0.15em] text-[var(--color-gold)]"
                      >
                        {emotion}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-[var(--color-text-secondary)]/80 text-[15px] leading-[1.9] font-light whitespace-pre-line">
                  {narrationTranscript}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <div className="relative rounded-2xl overflow-hidden border border-[var(--color-gold)]/15">
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-gold)]/[0.04] via-transparent to-[var(--color-gold)]/[0.02]" />
              {isLive && energy > 70 && (
                <div className="absolute inset-0 bg-[var(--color-gold)]/[0.02] animate-pulse" />
              )}
              <div className="relative z-10 p-6 md:p-8 text-center">
                <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-[0.35em] mb-2">
                  {isEnded ? "Final Price" : isUpcoming ? "Starting Price" : "Current Bid"}
                </p>
                <p className="font-display text-5xl md:text-6xl font-light text-gradient-shine mb-5 leading-none">
                  {isUpcoming ? (
                    formatCurrency(auction.startingPrice)
                  ) : (
                    <AnimatedPrice value={currentBid} />
                  )}
                </p>
                <div className="flex items-center justify-center gap-4 text-[var(--color-text-muted)] text-xs mb-5">
                  {isLive && (
                    <>
                      <span className="flex items-center gap-1.5">
                        <TrendingUp className="w-3 h-3" />
                        {bids.length + auction.bidCount} bids
                      </span>
                      <span className="w-px h-3 bg-[var(--color-border)]" />
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        <CountdownTimer endTime={auction.endTime} />
                      </span>
                    </>
                  )}
                  {isUpcoming && (
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-[var(--color-electric)]" />
                      <span className="text-[var(--color-electric)]">
                        Starts in <CountdownTimer endTime={auction.startTime} />
                      </span>
                    </span>
                  )}
                  {isEnded && (
                    <span className="flex items-center gap-1.5">
                      <Gavel className="w-3 h-3 text-[var(--color-gold)]" />
                      <span>{auction.bidCount} bids • Sold</span>
                    </span>
                  )}
                </div>
                {!isUpcoming && (
                  <>
                    <div className="flex items-center justify-between text-[9px] text-[var(--color-text-muted)] mb-1">
                      <span>Starting: {formatCurrency(auction.startingPrice)}</span>
                      <span className="text-[var(--color-gold)]">
                        +{Math.round(((currentBid - auction.startingPrice) / auction.startingPrice) * 100)}%
                      </span>
                    </div>
                    <div className="h-1 rounded-full bg-[var(--color-surface-overlay)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[var(--color-gold-dark)] to-[var(--color-gold)]"
                        style={{ width: `${Math.min(100, ((currentBid - auction.startingPrice) / auction.startingPrice) * 50 + 20)}%` }}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {isLive && (
              <div className="rounded-2xl p-5 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/50 space-y-4">
                <button
                  onClick={handlePlaceBid}
                  disabled={isWinnerCheckoutPending}
                  className={`relative w-full py-5 rounded-2xl text-sm tracking-wide group overflow-hidden ${
                    isWinnerCheckoutPending
                      ? "btn-gold opacity-70 cursor-wait"
                      : "btn-gold glow-gold"
                  }`}
                >
                  {isWinnerCheckoutPending ? (
                    <span className="flex items-center justify-center gap-2 text-white">
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Redirecting to Payment...
                    </span>
                  ) : showBidConfirm ? (
                    <span className="flex items-center justify-center gap-2 text-white">
                      <ChevronUp className="w-4 h-4" />
                      Bid Placed!
                    </span>
                  ) : showWinnerCheckout ? (
                    <span className="flex items-center justify-center gap-2">
                      <Shield className="w-4 h-4 group-hover:animate-pulse" />
                      Continue to Payment
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Zap className="w-4 h-4 group-hover:animate-pulse" />
                      Bid {formatCurrency(currentBid + 2500)}
                    </span>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 pt-1">
                  <Shield className="w-3 h-3 text-[var(--color-text-muted)]/50" />
                  <p className="text-[9px] text-[var(--color-text-muted)]/70 tracking-wide">
                    {showWinnerCheckout
                      ? isWinnerCheckoutPending
                        ? "Hammer down. Opening secure checkout..."
                        : "Hammer down. Continue to the payment panel."
                      : hasDemoTimeline && winnerJourneyArmed
                        ? "Paddle registered. When the lot closes, we continue into secure checkout."
                        : "Secured by Stripe • Powered by ElevenLabs"}
                  </p>
                </div>

                {showWinnerCheckout && (
                  <Link
                    href={winnerCheckoutHref}
                    className="block w-full rounded-2xl border border-[var(--color-gold)]/20 px-5 py-4 text-center text-xs tracking-[0.18em] uppercase text-[var(--color-gold)] transition-colors hover:bg-[var(--color-gold)]/5"
                  >
                    Open Winner Panel
                  </Link>
                )}
              </div>
            )}

            {isUpcoming && (
              <div className="rounded-2xl p-5 border border-[var(--color-electric)]/15 bg-[var(--color-electric)]/[0.02] space-y-4">
                <button className="w-full py-5 rounded-2xl border border-[var(--color-electric)]/30 text-sm tracking-wide text-[var(--color-electric-light)] hover:bg-[var(--color-electric)]/5 transition-colors flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4" />
                  Set Reminder
                </button>
                <p className="text-[9px] text-[var(--color-text-muted)] text-center tracking-wide">
                  Get notified when bidding opens
                </p>
              </div>
            )}

            {isEnded && (
              <div className="rounded-2xl p-5 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/50 space-y-4">
                <div className="text-center py-3">
                  <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-[0.2em] mb-2">Auction Completed</p>
                  <p className="text-sm text-[var(--color-text-secondary)]">
                    This item sold after {auction.bidCount} bids
                  </p>
                </div>
                <Link
                  href="/auctions"
                  className="block w-full py-4 rounded-2xl border border-[var(--color-gold)]/20 text-sm tracking-wide text-[var(--color-gold)] hover:bg-[var(--color-gold)]/5 transition-colors text-center"
                >
                  Browse Active Auctions
                </Link>
              </div>
            )}

            <div className="rounded-2xl p-5 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/30 space-y-4">
              <div>
                <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-[0.2em] mb-1">Listing Snapshot</p>
                <p className="text-sm font-medium">Everything captured from the seller intake</p>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[var(--color-text-muted)]">Seller</span>
                  <span className="text-right text-[var(--color-text-primary)]">{auction.seller.name}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[var(--color-text-muted)]">Category</span>
                  <span className="text-right text-[var(--color-text-primary)]">{auction.category}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[var(--color-text-muted)]">Starting Bid</span>
                  <span className="text-right text-[var(--color-text-primary)]">{formatCurrency(auction.startingPrice)}</span>
                </div>
                {auction.planName && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--color-text-muted)]">Plan</span>
                    <span className="text-right text-[var(--color-text-primary)]">{auction.planName}</span>
                  </div>
                )}
                {typeof auction.successFeePercentage === "number" && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--color-text-muted)]">Sale Fee</span>
                    <span className="text-right text-[var(--color-text-primary)]">{auction.successFeePercentage}%</span>
                  </div>
                )}
                {auction.estimatedSaleAt && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--color-text-muted)] inline-flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5" />
                      Estimated Sale
                    </span>
                    <span className="text-right text-[var(--color-text-primary)]">{formatDate(auction.estimatedSaleAt)}</span>
                  </div>
                )}
                {listingFeeLabel && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--color-text-muted)] inline-flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5" />
                      Listing Fee Paid
                    </span>
                    <span className="text-right text-[var(--color-text-primary)]">{listingFeeLabel}</span>
                  </div>
                )}
                {auction.storyAssetStatus && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--color-text-muted)]">Narration Status</span>
                    <span className="text-right text-[var(--color-text-primary)] capitalize">
                      {auction.storyAssetStatus}
                    </span>
                  </div>
                )}
                {auction.voiceName && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--color-text-muted)]">Voice Profile</span>
                    <span className="text-right text-[var(--color-text-primary)]">{auction.voiceName}</span>
                  </div>
                )}
              </div>
            </div>

            {isLive && (
              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/50 overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border-subtle)]">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <div className="w-2 h-2 rounded-full bg-[var(--color-accent-red)]" />
                      <div className="absolute inset-0 w-2 h-2 rounded-full bg-[var(--color-accent-red)] animate-ping" />
                    </div>
                    <h3 className="text-xs font-medium tracking-wide">Live Feed</h3>
                  </div>
                  <span className="text-[9px] text-[var(--color-text-muted)] font-mono">
                    {bids.length + auction.bidCount} bids
                  </span>
                </div>
                <div className="max-h-[360px] overflow-y-auto">
                  {bids.length === 0 && (
                    <div className="text-center py-12 px-5">
                      <div className="w-10 h-10 rounded-xl bg-[var(--color-surface-overlay)] flex items-center justify-center mx-auto mb-3">
                        <Gavel className="w-4 h-4 text-[var(--color-text-muted)]/40" />
                      </div>
                      <p className="text-xs text-[var(--color-text-muted)]">Waiting for first bid...</p>
                      <p className="text-[9px] text-[var(--color-text-muted)]/50 mt-1">The AI auctioneer is warming up</p>
                    </div>
                  )}
                  {bids.map((bid, index) => (
                    <div
                      key={bid.id}
                      className={`flex items-center justify-between px-5 py-3.5 border-b border-[var(--color-border-subtle)]/50 transition-all duration-500 ${
                        index === 0 ? "bg-[var(--color-gold)]/[0.03]" : ""
                      }`}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-medium ${
                          bid.bidder === "You"
                            ? "bg-[var(--color-gold)]/10 text-[var(--color-gold)] border border-[var(--color-gold)]/20"
                            : "bg-[var(--color-surface-overlay)] text-[var(--color-text-muted)] border border-[var(--color-border-subtle)]"
                        }`}>
                          {bid.bidder === "You" ? "Y" : bid.bidder.charAt(0)}
                        </div>
                        <div>
                          <p className={`text-xs font-medium ${bid.bidder === "You" ? "text-[var(--color-gold)]" : "text-[var(--color-text-primary)]"}`}>
                            {bid.bidder}
                          </p>
                          <p className="text-[9px] text-[var(--color-text-muted)] flex items-center gap-1">
                            {bid.method === "voice" ? (
                              <>
                                <Mic className="w-2.5 h-2.5" /> Voice
                              </>
                            ) : (
                              <>
                                <Zap className="w-2.5 h-2.5" /> Button
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                      <p className="font-mono text-xs text-[var(--color-gold)] font-medium">
                        {formatCurrency(bid.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl p-5 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-gold)]/10 to-transparent flex items-center justify-center border border-[var(--color-gold)]/10 text-sm text-[var(--color-gold)]">
                  {auction.seller.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium tracking-wide">{auction.seller.name}</p>
                  <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-[0.15em]">Verified Seller</p>
                </div>
                <Shield className="w-4 h-4 text-[var(--color-accent-green)]/60" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowDemoModal(false)} />
          <div className="relative w-full max-w-md rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-8 shadow-2xl">
            <button
              onClick={() => setShowDemoModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/5 transition-colors"
            >
              <X className="w-4 h-4 text-[var(--color-text-muted)]" />
            </button>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10">
                <span className="text-2xl">🎬</span>
              </div>
              <h3 className="font-display text-xl font-medium">Demo Mode</h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                You&apos;re watching a simulated live auction. The AI auctioneer will continue calling bids and when the lot closes, you&apos;ll be taken to the winner checkout — powered by Stripe in test mode.
              </p>
              <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                No real charges will be made.
              </p>
            </div>

            <button
              onClick={() => setShowDemoModal(false)}
              className="btn-gold mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm tracking-[0.12em]"
            >
              Got it — continue watching
            </button>
          </div>
        </div>
      )}
    </div>
  );
}