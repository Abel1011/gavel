"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Radio,
  Sparkles,
  Wallet,
  Zap,
} from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { getSellPlan, type SellPlanId } from "@/lib/sell/plans";
import { StoryAudioPlayer } from "@/components/audio/StoryAudioPlayer";
import type { StoryAssetStatus } from "@/lib/types";

interface CheckoutPayload {
  sessionId: string;
  auctionId: string | null;
  planId: SellPlanId;
  planName: string;
  amount: number;
  currency: string;
  customerEmail: string | null;
  itemTitle: string | null;
  paymentCompletedAt: string | null;
  estimatedSaleAt: string | null;
  storyAssetStatus: StoryAssetStatus | null;
  storyAssetError: string | null;
  storyScript: string | null;
  storyEmotions: string[];
  voiceName: string | null;
  audioStoryUrl: string | null;
}

function formatDate(
  value: string,
  options: Intl.DateTimeFormatOptions = {
    month: "long",
    day: "numeric",
    year: "numeric",
  }
) {
  return new Intl.DateTimeFormat("en-US", options).format(new Date(value));
}

function formatPercentage(value: number) {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [checkout, setCheckout] = useState<CheckoutPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [assetError, setAssetError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(sessionId));
  const [isGeneratingAssets, setIsGeneratingAssets] = useState(false);

  useEffect(() => {
    const activeSessionId = sessionId ?? "";

    if (!activeSessionId) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadCheckout() {
      try {
        const response = await fetch(
          `/api/sell/session?session_id=${encodeURIComponent(activeSessionId)}`,
          { cache: "no-store" }
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load listing summary");
        }

        if (cancelled) {
          return;
        }

        setCheckout(data.checkout as CheckoutPayload);
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load listing summary"
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadCheckout();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId || !checkout || isGeneratingAssets) {
      return;
    }

    if (checkout.storyAssetStatus !== "pending") {
      return;
    }

    let cancelled = false;

    async function generateAssets() {
      setIsGeneratingAssets(true);
      setAssetError(null);
      setCheckout((currentCheckout) =>
        currentCheckout
          ? {
              ...currentCheckout,
              storyAssetStatus: "generating",
              storyAssetError: null,
            }
          : currentCheckout
      );

      try {
        const response = await fetch("/api/sell/assets", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sessionId }),
        });
        const data = await response.json();

        if (!response.ok) {
          if (!cancelled && data.checkout) {
            setCheckout(data.checkout as CheckoutPayload);
          }

          throw new Error(data.error || "Failed to generate narration assets");
        }

        if (!cancelled) {
          setCheckout(data.checkout as CheckoutPayload);
        }
      } catch (generationError) {
        if (!cancelled) {
          const message =
            generationError instanceof Error
              ? generationError.message
              : "Failed to generate narration assets";

          setAssetError(message);
          setCheckout((currentCheckout) =>
            currentCheckout
              ? {
                  ...currentCheckout,
                  storyAssetStatus: "error",
                  storyAssetError: message,
                }
              : currentCheckout
          );
        }
      } finally {
        if (!cancelled) {
          setIsGeneratingAssets(false);
        }
      }
    }

    void generateAssets();

    return () => {
      cancelled = true;
    };
  }, [checkout, isGeneratingAssets, sessionId]);

  const selectedPlan = checkout ? getSellPlan(checkout.planId) : null;
  const amountLabel = checkout
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: checkout.currency.toUpperCase(),
        maximumFractionDigits: 0,
      }).format(checkout.amount / 100)
    : null;
  const paymentDateLabel = checkout?.paymentCompletedAt
    ? formatDate(checkout.paymentCompletedAt, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : null;
  const estimatedSaleLabel = checkout?.estimatedSaleAt
    ? formatDate(checkout.estimatedSaleAt)
    : null;
  const successFeeLabel = selectedPlan
    ? `${formatPercentage(selectedPlan.successFeePercentage)}%`
    : null;
  const narrationReady = Boolean(checkout?.audioStoryUrl);
  const narrationGenerating =
    isGeneratingAssets || checkout?.storyAssetStatus === "generating";
  const narrationPending = checkout?.storyAssetStatus === "pending";
  const narrationError = assetError || checkout?.storyAssetError || null;
  const auctionHref = checkout
    ? checkout.auctionId
      ? `/auctions/${checkout.auctionId}`
      : "/auctions"
    : "/auctions";

  return (
    <div className="relative min-h-screen flex items-center justify-center">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(201,165,92,0.06),transparent_60%)]" />
      </div>

      <div className="max-w-3xl mx-auto px-6 text-center">
        <div className="relative mx-auto w-20 h-20 mb-8">
          <div className="absolute inset-0 rounded-full bg-[var(--color-accent-green)]/10 animate-ping" />
          <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[var(--color-accent-green)]/20 to-[var(--color-accent-green)]/5 flex items-center justify-center border border-[var(--color-accent-green)]/20">
            <Check className="w-8 h-8 text-[var(--color-accent-green)]" />
          </div>
        </div>

        <h1 className="font-display text-4xl md:text-5xl font-light tracking-tight mb-4">
          Listing Submitted
        </h1>
        <p className="text-[var(--color-text-secondary)]/70 font-light mb-10 max-w-2xl mx-auto">
          Payment is confirmed and your item brief is now in Gavel. Your seller record now carries the paid plan, the product brief, and an estimated sale date.
        </p>

        <div className="rounded-2xl p-6 border border-[var(--color-gold)]/15 bg-[var(--color-surface-card)]/35 text-left mb-8">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-2 border-[var(--color-gold)]/30 border-t-[var(--color-gold)] rounded-full animate-spin" />
            </div>
          ) : error ? (
            <p className="text-sm text-[var(--color-accent-red)] text-center">{error}</p>
          ) : checkout ? (
            <>
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)]/70 mb-2">
                    Seller Summary
                  </p>
                  <h2 className="font-display text-3xl font-light">
                    {checkout.itemTitle || checkout.planName}
                  </h2>
                  <p className="text-sm text-[var(--color-text-secondary)]/65 mt-1">
                    {checkout.customerEmail || "Seller session confirmed"}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-green)]/10 border border-[var(--color-accent-green)]/20 flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5 text-[var(--color-accent-green)]" />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-4">
                  <div className="flex items-center gap-2 mb-2 text-[var(--color-gold)]">
                    <Wallet className="w-4 h-4" />
                    <p className="text-[10px] uppercase tracking-[0.18em]">Payment</p>
                  </div>
                  <p className="text-lg font-medium">{amountLabel}</p>
                  <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                    {paymentDateLabel || "Paid"}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-4">
                  <div className="flex items-center gap-2 mb-2 text-[var(--color-gold)]">
                    <Sparkles className="w-4 h-4" />
                    <p className="text-[10px] uppercase tracking-[0.18em]">Sale Fee</p>
                  </div>
                  <p className="text-lg font-medium">{successFeeLabel || "Plan rate"}</p>
                  <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                    applied when the item sells
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-4">
                  <div className="flex items-center gap-2 mb-2 text-[var(--color-gold)]">
                    <CalendarDays className="w-4 h-4" />
                    <p className="text-[10px] uppercase tracking-[0.18em]">Estimated Sale</p>
                  </div>
                  <p className="text-lg font-medium">{estimatedSaleLabel || "Pending"}</p>
                  <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                    based on your selected plan
                  </p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-[var(--color-text-secondary)]/70 text-center">
              Your listing was saved, but the summary is not available right now.
            </p>
          )}
        </div>

        {checkout && (
          <div className="rounded-2xl p-6 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/30 text-left mb-8">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)]/70 mb-2">
                  Narration Assets
                </p>
                <h3 className="font-display text-2xl font-light">
                  {narrationReady
                    ? "Audio ready for the auction page"
                    : narrationGenerating || narrationPending
                      ? "Generating assets for this lot"
                      : narrationError
                        ? "Narration generation needs another try"
                        : "Narration queue is standing by"}
                </h3>
                <p className="text-sm text-[var(--color-text-secondary)]/70 mt-2 max-w-2xl">
                  {narrationReady
                    ? `The final voice track is stored on the listing and can now be played from the auction page${checkout.voiceName ? ` using the ${checkout.voiceName} voice profile` : ""}.`
                    : narrationGenerating || narrationPending
                      ? "Gavel is writing the emotional story script, designing the voice, and rendering the final audio file that will be saved to this auction record."
                      : narrationError
                        ? narrationError
                        : "Your seller brief is saved and ready for narration generation."}
                </p>
              </div>

              {narrationGenerating || narrationPending ? (
                <div className="w-11 h-11 rounded-2xl border border-[var(--color-gold)]/20 bg-[var(--color-gold)]/5 flex items-center justify-center shrink-0">
                  <div className="w-5 h-5 border-2 border-[var(--color-gold)]/30 border-t-[var(--color-gold)] rounded-full animate-spin" />
                </div>
              ) : narrationReady ? (
                <div className="w-11 h-11 rounded-2xl border border-[var(--color-accent-green)]/20 bg-[var(--color-accent-green)]/10 flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5 text-[var(--color-accent-green)]" />
                </div>
              ) : (
                <div className="w-11 h-11 rounded-2xl border border-[var(--color-accent-red)]/20 bg-[var(--color-accent-red)]/10 flex items-center justify-center shrink-0">
                  <Radio className="w-5 h-5 text-[var(--color-accent-red)]" />
                </div>
              )}
            </div>

            {(narrationGenerating || narrationPending) && (
              <div className="grid sm:grid-cols-3 gap-3 mb-5">
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-gold)] mb-2">Stage 1</p>
                  <p className="text-sm font-medium">Script drafting</p>
                  <p className="text-[10px] text-[var(--color-text-muted)] mt-1">Turning the seller story into a full narrated reveal</p>
                </div>
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-gold)] mb-2">Stage 2</p>
                  <p className="text-sm font-medium">Voice design</p>
                  <p className="text-[10px] text-[var(--color-text-muted)] mt-1">Matching the narration tone to the product and provenance</p>
                </div>
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-gold)] mb-2">Stage 3</p>
                  <p className="text-sm font-medium">Audio render</p>
                  <p className="text-[10px] text-[var(--color-text-muted)] mt-1">Saving the final narration URL directly into the auction record</p>
                </div>
              </div>
            )}

            {narrationReady && checkout.audioStoryUrl && (
              <StoryAudioPlayer
                src={checkout.audioStoryUrl}
                title="Narration preview"
                subtitle={
                  checkout.storyEmotions.length > 0
                    ? `Emotion cues: ${checkout.storyEmotions.join(", ")}`
                    : "Voice track stored and ready."
                }
                voiceName={checkout.voiceName ?? undefined}
                autoPlay
              />
            )}
          </div>
        )}

        <div className="rounded-2xl p-6 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/30 text-left mb-8">
          <h3 className="text-xs font-medium tracking-wide mb-5 text-center">What happens next</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-[var(--color-gold)]/[0.08] flex items-center justify-center border border-[var(--color-gold)]/10 mt-0.5">
                <Sparkles className="w-3 h-3 text-[var(--color-gold)]" />
              </div>
              <div>
                <p className="text-sm font-medium">Payment + Brief Linked</p>
                <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">Your paid session and product details are stored together in the same seller record</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-[var(--color-gold)]/[0.08] flex items-center justify-center border border-[var(--color-gold)]/10 mt-0.5">
                <Radio className="w-3 h-3 text-[var(--color-gold)]" />
              </div>
              <div>
                <p className="text-sm font-medium">Narration Queue</p>
                <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">
                  {narrationReady
                    ? "The generated voice track is already attached to the listing and ready on the auction page"
                    : narrationGenerating || narrationPending
                      ? "The AI auctioneer is generating the emotional script, voice design, and saved audio now"
                      : narrationError
                        ? "Narration generation hit an error and may need another attempt"
                        : "The AI auctioneer can now generate the story and voice performance from your saved brief"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-[var(--color-gold)]/[0.08] flex items-center justify-center border border-[var(--color-gold)]/10 mt-0.5">
                <Zap className="w-3 h-3 text-[var(--color-gold)]" />
              </div>
              <div>
                <p className="text-sm font-medium">Estimated Sale Scheduled</p>
                <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">Gavel can now review the listing, schedule the auction, and target the projected sell date</p>
              </div>
            </div>
          </div>
        </div>

        {sessionId && (
          <p className="text-[9px] text-[var(--color-text-muted)]/50 font-mono mb-6 break-all">
            ref: {sessionId}
          </p>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href={auctionHref}
            className="inline-flex items-center gap-2 btn-gold px-8 py-4 rounded-xl text-sm tracking-wide group"
          >
            <span className="inline-flex items-center gap-2">
              View Auction Page
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
          <Link
            href="/auctions"
            className="inline-flex items-center gap-2 btn-outline px-8 py-4 rounded-xl text-sm tracking-wide group"
          >
            Browse All Auctions
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SellSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[var(--color-gold)]/30 border-t-[var(--color-gold)] rounded-full animate-spin" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
