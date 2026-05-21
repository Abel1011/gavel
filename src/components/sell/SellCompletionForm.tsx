"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Shield,
  Sparkles,
  Volume2,
  Zap,
} from "lucide-react";
import { getSellerDisplayName } from "@/lib/auctions/shared";
import { getSellPlan } from "@/lib/sell/plans";

interface CheckoutPayload {
  sessionId: string;
  paymentStatus: string;
  planId: "starter" | "pro" | "premium";
  planName: string;
  amount: number;
  currency: string;
  customerEmail: string | null;
  itemTitle: string | null;
  sellerDisplayName: string | null;
  category: string | null;
  startingPrice: number | null;
  productDescription: string | null;
  productStory: string | null;
  coverImageUrl: string | null;
  auctionId: string | null;
  detailsCompleted: boolean;
  paymentCompletedAt: string | null;
  estimatedSaleAt: string | null;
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

const categoryOptions = [
  "Watches",
  "Art",
  "Collectibles",
  "Jewelry",
  "Vehicles",
  "Fashion",
  "Other",
];

export function SellCompletionForm({ sessionId }: { sessionId: string | null }) {
  const [checkout, setCheckout] = useState<CheckoutPayload | null>(null);
  const [itemTitle, setItemTitle] = useState("");
  const [sellerDisplayName, setSellerDisplayName] = useState("");
  const [itemCategory, setItemCategory] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productStory, setProductStory] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(sessionId));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(
    sessionId ? null : "Missing checkout reference."
  );

  useEffect(() => {
    const activeSessionId = sessionId ?? "";

    if (!activeSessionId) {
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
          throw new Error(data.error || "Failed to load checkout");
        }

        if (cancelled) {
          return;
        }

        const nextCheckout = data.checkout as CheckoutPayload;
        setCheckout(nextCheckout);
        setItemTitle(nextCheckout.itemTitle ?? "");
        setSellerDisplayName(
          nextCheckout.sellerDisplayName ??
            getSellerDisplayName(undefined, nextCheckout.customerEmail)
        );
        setItemCategory(nextCheckout.category ?? "");
        setStartingPrice(
          nextCheckout.startingPrice ? String(nextCheckout.startingPrice) : ""
        );
        setProductDescription(nextCheckout.productDescription ?? "");
        setProductStory(nextCheckout.productStory ?? "");
        setCoverImageUrl(nextCheckout.coverImageUrl ?? "");
        setError(null);
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load checkout"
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

  const startingPriceValue = Number.parseFloat(startingPrice.replace(/,/g, ""));
  const normalizedStartingPriceValue = Number.isFinite(startingPriceValue)
    ? startingPriceValue
    : 0;

  const isFormComplete = Boolean(
    itemTitle.trim() &&
      itemCategory.trim() &&
      normalizedStartingPriceValue > 0 &&
      productDescription.trim() &&
      productStory.trim()
  );

  const amountLabel = checkout
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: checkout.currency.toUpperCase(),
        maximumFractionDigits: 0,
      }).format(checkout.amount / 100)
    : null;

  const selectedPlan = checkout ? getSellPlan(checkout.planId) : null;
  const paymentDateLabel = checkout?.paymentCompletedAt
    ? formatDate(checkout.paymentCompletedAt, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : null;
  const estimatedSaleLabel = checkout
    ? checkout.estimatedSaleAt
      ? formatDate(checkout.estimatedSaleAt)
      : selectedPlan
        ? formatDate(
            new Date(
              Date.now() + selectedPlan.estimatedSaleDays * 24 * 60 * 60 * 1000
            ).toISOString()
          )
        : null
    : null;
  const successFeeLabel = selectedPlan
    ? `${formatPercentage(selectedPlan.successFeePercentage)}%`
    : null;

  const handleSubmit = async () => {
    if (!sessionId || !isFormComplete) {
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/sell/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId,
          itemTitle,
          sellerDisplayName,
          category: itemCategory,
          startingPrice: normalizedStartingPriceValue,
          productDescription,
          productStory,
          coverImageUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save listing details");
      }

      window.location.href = `/sell/success?session_id=${encodeURIComponent(
        sessionId
      )}`;
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Failed to save listing details"
      );
      setIsSaving(false);
    }
  };

  if (!sessionId) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/40 p-10 text-center">
          <h1 className="font-display text-4xl font-light mb-4">Missing Checkout</h1>
          <p className="text-sm text-[var(--color-text-secondary)]/70 mb-6">
            We need a valid Stripe session before the item details can be unlocked.
          </p>
          <Link href="/sell" className="btn-gold inline-flex items-center gap-2 px-7 py-4 rounded-xl text-sm tracking-wide">
            Back to Plans
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_15%,rgba(201,165,92,0.05),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(201,165,92,0.03),transparent_55%)]" />
      </div>

      <section className="px-6 pt-16 pb-24">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center gap-4 text-[10px] uppercase tracking-[0.35em] text-[var(--color-gold)]/70 mb-8">
            <span className="px-3 py-1 rounded-full border border-[var(--color-gold)]/20 bg-[var(--color-gold)]/[0.05]">
              Plan Purchased
            </span>
            <span className="px-3 py-1 rounded-full border border-[var(--color-gold)]/20 bg-[var(--color-gold)]/[0.05]">
              Payment Confirmed
            </span>
            <span className="px-3 py-1 rounded-full border border-[var(--color-gold)]/30 bg-[var(--color-gold)] text-[var(--color-surface)]">
              Complete Item Details
            </span>
          </div>

          {isLoading ? (
            <div className="min-h-[60vh] flex items-center justify-center">
              <div className="w-10 h-10 border-2 border-[var(--color-gold)]/20 border-t-[var(--color-gold)] rounded-full animate-spin" />
            </div>
          ) : error || !checkout ? (
            <div className="max-w-lg rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/40 p-10">
              <h1 className="font-display text-4xl font-light mb-4">Couldn&apos;t Load Your Checkout</h1>
              <p className="text-sm text-[var(--color-text-secondary)]/70 mb-6">
                {error || "The paid session could not be found."}
              </p>
              <Link href="/sell" className="btn-gold inline-flex items-center gap-2 px-7 py-4 rounded-xl text-sm tracking-wide">
                Back to Plans
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
              <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/35 p-8 md:p-10 backdrop-blur-sm">
                <p className="text-[10px] uppercase tracking-[0.4em] text-[var(--color-gold)]/70 mb-5">
                  Seller Intake
                </p>
                <h1 className="font-display text-4xl md:text-6xl font-light leading-tight mb-5">
                  Complete your
                  <span className="text-gradient-gold"> item brief</span>
                </h1>
                <p className="text-base text-[var(--color-text-secondary)]/65 max-w-2xl mb-10">
                  Your payment is already secured. Now tell Gavel what you&apos;re selling so the platform can generate the story, narration, and auction setup.
                </p>

                <div className="grid md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <label className="block text-[10px] font-medium mb-2 text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
                      Item Title <span className="text-[var(--color-accent-red)]">*</span>
                    </label>
                    <input
                      type="text"
                      value={itemTitle}
                      onChange={(event) => setItemTitle(event.target.value)}
                      placeholder="e.g., 1965 Rolex Submariner Ref. 5513"
                      className="w-full px-5 py-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]/40 focus:outline-none focus:border-[var(--color-gold)]/30 transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium mb-2 text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
                      Seller Display Name
                    </label>
                    <input
                      type="text"
                      value={sellerDisplayName}
                      onChange={(event) => setSellerDisplayName(event.target.value)}
                      placeholder="e.g., Heritage Timepieces"
                      className="w-full px-5 py-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]/40 focus:outline-none focus:border-[var(--color-gold)]/30 transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <label className="block text-[10px] font-medium mb-2 text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
                      Category <span className="text-[var(--color-accent-red)]">*</span>
                    </label>
                    <select
                      value={itemCategory}
                      onChange={(event) => setItemCategory(event.target.value)}
                      className="w-full px-5 py-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-gold)]/30 transition-all text-sm appearance-none"
                    >
                      <option value="">Select</option>
                      {categoryOptions.map((option) => (
                        <option key={option} value={option.toLowerCase()}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium mb-2 text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
                      Starting Price (USD) <span className="text-[var(--color-accent-red)]">*</span>
                    </label>
                    <input
                      type="text"
                      value={startingPrice}
                      onChange={(event) => setStartingPrice(event.target.value)}
                      placeholder="e.g., 12,000"
                      className="w-full px-5 py-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]/40 focus:outline-none focus:border-[var(--color-gold)]/30 transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="mb-5">
                  <label className="block text-[10px] font-medium mb-2 text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
                    Cover Image Path
                  </label>
                  <input
                    type="text"
                    value={coverImageUrl}
                    onChange={(event) => setCoverImageUrl(event.target.value)}
                    placeholder="e.g., /images/hero-rolex.png"
                    className="w-full px-5 py-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]/40 focus:outline-none focus:border-[var(--color-gold)]/30 transition-all text-sm"
                  />
                  <p className="text-[11px] text-[var(--color-text-muted)]/75 mt-2">
                    This local image path will be used as the public hero image for the auction page.
                  </p>
                </div>

                <div className="mb-5">
                  <label className="block text-[10px] font-medium mb-2 text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
                    Product Description <span className="text-[var(--color-accent-red)]">*</span>
                  </label>
                  <textarea
                    value={productDescription}
                    onChange={(event) => setProductDescription(event.target.value)}
                    rows={4}
                    placeholder="Materials, condition, standout features, provenance, dimensions..."
                    className="w-full px-5 py-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]/40 focus:outline-none focus:border-[var(--color-gold)]/30 transition-all text-sm resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-medium mb-2 text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
                    Product Story <span className="text-[var(--color-accent-red)]">*</span>
                  </label>
                  <textarea
                    value={productStory}
                    onChange={(event) => setProductStory(event.target.value)}
                    rows={6}
                    placeholder="Why does this piece matter? What is the story behind it? This is what powers the narration after purchase."
                    className="w-full px-5 py-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]/40 focus:outline-none focus:border-[var(--color-gold)]/30 transition-all text-sm resize-none"
                  />
                </div>

                {error && (
                  <p className="text-sm text-[var(--color-accent-red)] mt-5">{error}</p>
                )}

                <div className="pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <p className="text-[11px] text-[var(--color-text-muted)] tracking-wide">
                    The public auction page will show seller name, image, title, category, starting price, description, and story.
                  </p>
                  <button
                    onClick={handleSubmit}
                    disabled={!isFormComplete || isSaving}
                    className="btn-gold inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-sm tracking-wide disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span className="inline-flex items-center gap-2">
                      {isSaving ? "Saving..." : checkout.detailsCompleted ? "Update Listing Details" : "Save Listing Details"}
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>
                </div>
              </div>

              <aside className="space-y-6 lg:sticky lg:top-20">
                <div className="rounded-3xl border border-[var(--color-gold)]/20 bg-[var(--color-surface-card)]/35 p-7 backdrop-blur-sm">
                  <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--color-gold)]/70 mb-3">
                    Payment Summary
                  </p>
                  <h2 className="font-display text-3xl font-light mb-2">
                    {selectedPlan?.name ?? checkout.planName}
                  </h2>
                  <p className="text-sm text-[var(--color-text-secondary)]/65 mb-6">
                    {selectedPlan?.tagline ?? "Your Gavel plan is active."}
                  </p>
                  <div className="flex items-end justify-between gap-4 mb-6">
                    <div>
                      <p className="font-display text-5xl font-light">{amountLabel}</p>
                      <p className="text-[11px] text-[var(--color-text-muted)] mt-1">
                        paid via Stripe
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-[var(--color-gold)]/[0.08] border border-[var(--color-gold)]/15 flex items-center justify-center">
                      <Check className="w-5 h-5 text-[var(--color-gold)]" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                    <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-muted)] mb-1">
                        Payment Logged
                      </p>
                      <p className="text-sm font-medium text-[var(--color-text-primary)]">
                        {paymentDateLabel ?? "Confirmed"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-muted)] mb-1">
                        Estimated Sale
                      </p>
                      <p className="text-sm font-medium text-[var(--color-text-primary)]">
                        {estimatedSaleLabel ?? "Calculated after save"}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-3 text-xs text-[var(--color-text-secondary)]/75">
                    <span className="font-medium text-[var(--color-text-primary)]">
                      {successFeeLabel ?? "Plan rate"}
                    </span>{" "}
                    final sale fee. {checkout.customerEmail || "Checkout confirmed"}
                  </div>
                </div>

                <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/30 p-7 backdrop-blur-sm">
                  <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--color-gold)]/70 mb-5">
                    What Gavel Unlocks Next
                  </p>
                  <div className="space-y-5">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-[var(--color-gold)]/[0.08] border border-[var(--color-gold)]/15 flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4 text-[var(--color-gold)]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-1">Story Brief</p>
                        <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                          Your item details are turned into the narrative used across the auction experience.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-[var(--color-gold)]/[0.08] border border-[var(--color-gold)]/15 flex items-center justify-center shrink-0">
                        <Volume2 className="w-4 h-4 text-[var(--color-gold)]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-1">Narration Render</p>
                        <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                          ElevenLabs generates the voice performance only after the item brief is saved.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-[var(--color-gold)]/[0.08] border border-[var(--color-gold)]/15 flex items-center justify-center shrink-0">
                        <Zap className="w-4 h-4 text-[var(--color-gold)]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-1">Auction Setup</p>
                        <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                          Once the brief is in, the listing is ready for publishing and bidder activation.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-[var(--color-gold)]/[0.08] border border-[var(--color-gold)]/15 flex items-center justify-center shrink-0">
                        <CalendarDays className="w-4 h-4 text-[var(--color-gold)]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-1">Seller Record Locked</p>
                        <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                          Payment, item details, and the estimated sale date stay tied to the same saved listing record.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}