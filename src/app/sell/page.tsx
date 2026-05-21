"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  CreditCard,
  Mic,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Volume2,
  Zap,
} from "lucide-react";
import { SELL_PLANS, type SellPlanId } from "@/lib/sell/plans";

function formatPercentage(value: number) {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
}

export default function SellPage() {
  const [selectedPlan, setSelectedPlan] = useState<SellPlanId>("pro");
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const activePlan =
    SELL_PLANS.find((plan) => plan.id === selectedPlan) ?? SELL_PLANS[1];

  const handleStripeCheckout = async () => {
    setIsPaymentLoading(true);
    setPaymentError(null);

    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selectedPlan }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create checkout session");
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      setPaymentError(
        error instanceof Error ? error.message : "Payment initialization failed"
      );
      setIsPaymentLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* HERO */}
      <section className="relative min-h-[70vh] overflow-hidden flex items-center -mt-24 pt-24">
        {/* Background image */}
        <Image
          src="/images/auction-atmosphere.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-[0.12] pointer-events-none"
          priority
          unoptimized
        />

        {/* Gradient layers */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_130%_70%_at_30%_-10%,rgba(201,165,92,0.08),transparent_55%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_85%_90%,rgba(99,102,241,0.04),transparent)]" />
        </div>

        {/* Animated orbs */}
        <div className="absolute top-[20%] left-[8%] w-[500px] h-[500px] rounded-full bg-[var(--color-gold)]/[0.02] blur-[120px] animate-hero-glow" />
        <div className="absolute bottom-[10%] right-[10%] w-[400px] h-[400px] rounded-full bg-[var(--color-electric)]/[0.02] blur-[100px] animate-hero-glow" style={{ animationDelay: "-4s" }} />

        {/* Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--color-surface)_80%)]" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[var(--color-surface)] to-transparent" />

        {/* Content */}
        <div className={`relative z-10 w-full max-w-7xl mx-auto px-6 py-24 md:py-32 transition-all duration-1000 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          {/* Badge */}
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-[var(--color-gold)]/15 bg-[var(--color-gold)]/[0.03] text-[var(--color-gold)] text-[10px] tracking-[0.25em] uppercase mb-8 backdrop-blur-sm">
            <div className="relative">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-gold)]" />
              <div className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-[var(--color-gold)] animate-ping opacity-75" />
            </div>
            Sell on Gavel
            <Mic className="w-3 h-3 opacity-60" />
          </div>

          <h1 className="font-display text-6xl md:text-8xl lg:text-9xl font-light leading-[0.9] tracking-tight mb-8 max-w-5xl">
            Your item deserves a{" "}
            <span className="text-gradient-gold">story</span>
          </h1>

          <p className="text-lg md:text-xl text-[var(--color-text-secondary)]/70 font-light max-w-2xl leading-relaxed mb-12">
            Choose a plan, pay with Stripe, and then tell us what you're selling.
            Gavel's AI auctioneer transforms your story into a live voice performance that drives bids higher.
          </p>

          {/* Social proof row */}
          <div className="flex flex-wrap items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {[
                  { src: "/images/hero-rolex.png", alt: "Rolex" },
                  { src: "/images/hero-ferrari.png", alt: "Ferrari" },
                  { src: "/images/hero-art.png", alt: "Art" },
                ].map((item) => (
                  <div
                    key={item.alt}
                    className="w-9 h-9 rounded-full border-2 border-[var(--color-surface)] overflow-hidden relative"
                  >
                    <Image src={item.src} alt={item.alt} fill sizes="36px" className="object-cover" />
                  </div>
                ))}
              </div>
              <p className="text-xs text-[var(--color-text-muted)]">
                <span className="text-[var(--color-text-primary)] font-medium">847</span> items sold
              </p>
            </div>
            <div className="h-4 w-px bg-[var(--color-border)]" />
            <div className="flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-[var(--color-accent-green)]" />
              <p className="text-xs text-[var(--color-text-muted)]">
                <span className="text-[var(--color-accent-green)] font-medium">+40%</span> avg final price vs. silent auctions
              </p>
            </div>
            <div className="h-4 w-px bg-[var(--color-border)]" />
            <div className="flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-[var(--color-gold)]" />
              <p className="text-xs text-[var(--color-text-muted)]">
                Stripe-secured payments
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative px-6 py-28 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--color-border)] to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(201,165,92,0.02),transparent_60%)]" />

        <div className="max-w-7xl mx-auto relative">
          <div className="md:flex md:items-end md:justify-between mb-16">
            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] text-[var(--color-gold)]/70 mb-5">The Process</p>
              <h2 className="font-display text-4xl md:text-6xl font-light leading-tight">
                Three steps to{" "}
                <span className="text-gradient-gold">sell</span>
              </h2>
            </div>
            <p className="text-[var(--color-text-secondary)]/60 mt-4 md:mt-0 max-w-sm font-light text-base md:text-right">
              Pay first. Brief second. No tokens wasted on uncommitted sellers.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                number: "01",
                icon: CreditCard,
                title: "Choose & Pay",
                description: "Pick the plan that matches your item's value. Stripe secures the payment instantly.",
              },
              {
                number: "02",
                icon: Sparkles,
                title: "Brief Your Item",
                description: "After payment, fill in the title, story, photos, and starting price. Gavel saves everything.",
              },
              {
                number: "03",
                icon: Volume2,
                title: "AI Goes Live",
                description: "ElevenLabs renders the voice narration and the auction is published with full storytelling.",
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="group relative">
                  <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/30 p-8 md:p-10 h-full backdrop-blur-sm hover:border-[var(--color-gold)]/20 transition-all duration-500 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,165,92,0.04),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative">
                      <div className="flex items-center justify-between mb-8">
                        <span className="font-display text-5xl font-light text-[var(--color-gold)]/15">{step.number}</span>
                        <div className="w-12 h-12 rounded-2xl bg-[var(--color-gold)]/[0.06] border border-[var(--color-gold)]/10 flex items-center justify-center text-[var(--color-gold)] group-hover:shadow-[0_0_25px_rgba(201,165,92,0.12)] transition-all duration-500">
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>
                      <h3 className="text-lg font-medium tracking-wide mb-3">{step.title}</h3>
                      <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING PLANS */}
      <section className="relative px-6 py-28 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--color-border)] to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(201,165,92,0.03),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_80%,rgba(201,165,92,0.02),transparent_50%)]" />

        <div className="max-w-7xl mx-auto relative">
          {/* Section heading */}
          <div className="text-center max-w-3xl mx-auto mb-20">
            <p className="text-[10px] uppercase tracking-[0.4em] text-[var(--color-gold)]/70 mb-5">Pricing</p>
            <h2 className="font-display text-5xl md:text-7xl font-light leading-tight mb-6">
              Pick your{" "}
              <span className="text-gradient-gold">auction tier</span>
            </h2>
            <p className="text-lg text-[var(--color-text-secondary)]/60 font-light max-w-xl mx-auto">
              Every tier includes AI storytelling. Upgrade for lower sale fees, stronger placement, and a faster projected sell-through.
            </p>
          </div>

          {/* Plans */}
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-start">
            {SELL_PLANS.map((plan) => {
              const isSelected = selectedPlan === plan.id;

              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => {
                    setSelectedPlan(plan.id);
                  }}
                  className={`text-left group relative rounded-3xl border transition-all duration-500 overflow-hidden ${
                    isSelected
                      ? "border-[var(--color-gold)]/40 shadow-[0_0_80px_rgba(201,165,92,0.1)] scale-[1.02] z-10"
                      : "border-[var(--color-border-subtle)] hover:border-[var(--color-border)] hover:shadow-[0_0_40px_rgba(0,0,0,0.2)]"
                  } ${plan.highlighted ? "md:-mt-6 md:mb-6" : ""}`}
                >
                  {/* Card inner glow */}
                  {isSelected && (
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,165,92,0.06),transparent_60%)]" />
                  )}

                  {/* Badge */}
                  {plan.highlighted && (
                    <div className="absolute -top-px left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[var(--color-gold)] to-transparent" />
                  )}

                  <div className="relative p-8 lg:p-10">
                    {plan.highlighted && (
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-gold)]/[0.08] border border-[var(--color-gold)]/15 text-[var(--color-gold)] text-[9px] font-semibold uppercase tracking-[0.2em] mb-6">
                        <Star className="w-3 h-3" />
                        Most Popular
                      </div>
                    )}

                    {/* Plan name & tagline */}
                    <div className="mb-8">
                      <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--color-gold)]/60 mb-3">
                        {plan.tagline}
                      </p>
                      <h3 className="font-display text-3xl md:text-4xl font-light tracking-tight">{plan.name}</h3>
                    </div>

                    {/* Price block */}
                    <div className="mb-8 pb-8 border-b border-[var(--color-border-subtle)]">
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl text-[var(--color-text-muted)] font-light">$</span>
                        <span className="font-display text-6xl lg:text-7xl font-light tracking-tight">{plan.price}</span>
                      </div>
                      <p className="text-xs text-[var(--color-text-muted)] mt-2">
                        One-time per listing
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-8">
                      <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-4">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-muted)] mb-1">
                          Sale Fee
                        </p>
                        <p className="text-lg font-medium text-[var(--color-text-primary)]">
                          {formatPercentage(plan.successFeePercentage)}%
                        </p>
                        <p className="text-[11px] text-[var(--color-text-muted)] mt-1">
                          of final sale
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 px-4 py-4">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-muted)] mb-1">
                          Estimated Sale
                        </p>
                        <p className="text-lg font-medium text-[var(--color-text-primary)]">
                          ~{plan.estimatedSaleDays} days
                        </p>
                        <p className="text-[11px] text-[var(--color-text-muted)] mt-1">
                          after brief approval
                        </p>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-[var(--color-text-secondary)]/70 leading-relaxed mb-8">
                      {plan.description}
                    </p>

                    {/* Features */}
                    <div className="space-y-4">
                      {plan.features.map((feature) => (
                        <div key={feature} className="flex items-start gap-3">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected
                              ? "bg-[var(--color-gold)]/15"
                              : "bg-[var(--color-surface-overlay)]"
                          }`}>
                            <Check className={`w-3 h-3 ${isSelected ? "text-[var(--color-gold)]" : "text-[var(--color-text-muted)]"}`} />
                          </div>
                          <p className="text-[13px] text-[var(--color-text-secondary)]/80 leading-snug">{feature}</p>
                        </div>
                      ))}
                    </div>

                    {/* Selection indicator */}
                    <div className={`mt-10 py-3 px-5 rounded-xl text-center text-sm tracking-wide transition-all duration-300 ${
                      isSelected
                        ? "bg-[var(--color-gold)]/10 border border-[var(--color-gold)]/25 text-[var(--color-gold)] font-medium"
                        : "bg-[var(--color-surface-overlay)] border border-[var(--color-border-subtle)] text-[var(--color-text-muted)]"
                    }`}>
                      {isSelected ? "Selected" : "Select this plan"}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* TRUST / BENEFITS */}
      <section className="relative px-6 py-24 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--color-border)] to-transparent" />

        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-[1fr_1.2fr] gap-16 items-center">
            {/* Left quote */}
            <div>
              <p className="font-display text-3xl md:text-5xl font-light leading-snug mb-8 text-[var(--color-text-primary)]/90">
                &ldquo;Items with voice narration sell for{" "}
                <span className="text-gradient-gold">2.4x</span> more than silent listings&rdquo;
              </p>
              <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-[0.2em]">
                Based on Gavel platform data
              </p>
            </div>

            {/* Right benefit grid */}
            <div className="grid sm:grid-cols-2 gap-5">
              {[
                { icon: Mic, title: "AI Narration", desc: "ElevenLabs renders a cinematic voice performance from your story" },
                { icon: Users, title: "Bidder Engagement", desc: "Live narration keeps bidders competing 3x longer on average" },
                { icon: TrendingUp, title: "Higher Outcomes", desc: "Storytelling creates emotional value that drives final prices up" },
                { icon: Zap, title: "Instant Setup", desc: "Pay, brief, and publish. Your auction can be live in under 5 minutes" },
              ].map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="group rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/30 p-6 hover:border-[var(--color-gold)]/15 transition-all duration-300"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[var(--color-gold)]/[0.06] border border-[var(--color-gold)]/10 flex items-center justify-center text-[var(--color-gold)] mb-4 group-hover:shadow-[0_0_15px_rgba(201,165,92,0.1)] transition-shadow">
                      <Icon className="w-4 h-4" />
                    </div>
                    <p className="text-sm font-medium mb-1.5">{benefit.title}</p>
                    <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">{benefit.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* STICKY CHECKOUT BAR */}
      <div className="sticky bottom-0 z-50">
        <div className="mx-auto max-w-7xl px-6 pb-6">
          <div className="rounded-2xl overflow-hidden border border-[var(--color-gold)]/20 bg-[var(--color-surface)]/95 backdrop-blur-2xl shadow-[0_-8px_50px_rgba(0,0,0,0.5)]">
            <div className="px-6 md:px-10 py-5 md:py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              {/* Left info */}
              <div className="flex items-center gap-5">
                <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-[var(--color-gold)]/[0.06] border border-[var(--color-gold)]/15 items-center justify-center">
                  <Volume2 className="w-5 h-5 text-[var(--color-gold)]" />
                </div>
                <div>
                  <p className="text-base font-medium text-[var(--color-text-primary)]">
                    {activePlan.name}
                    <span className="text-[var(--color-gold)] ml-2 font-display text-xl">${activePlan.price}</span>
                  </p>
                  <p className="text-[11px] text-[var(--color-text-muted)]/70 mt-0.5">
                    {activePlan.tagline} - {formatPercentage(activePlan.successFeePercentage)}% sale fee when sold - Item brief opens after Stripe confirms payment
                  </p>
                </div>
              </div>

              {/* Right CTA */}
              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-1.5 text-[10px] text-[var(--color-text-muted)]">
                  <Shield className="w-3 h-3" />
                  Stripe-secured
                </div>
                <button
                  onClick={handleStripeCheckout}
                  disabled={isPaymentLoading}
                  className="group relative py-4 px-8 md:px-10 rounded-xl bg-[#635bff] text-white font-medium hover:bg-[#7a73ff] transition-all hover:shadow-[0_0_40px_rgba(99,91,255,0.35)] flex items-center justify-center gap-2.5 text-sm tracking-wide disabled:opacity-60 disabled:cursor-not-allowed overflow-hidden"
                >
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <span className="relative flex items-center gap-2.5">
                    {isPaymentLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Redirecting...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        Continue to Checkout
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </>
                    )}
                  </span>
                </button>
              </div>
            </div>

            {paymentError && (
              <div className="px-6 md:px-10 pb-4">
                <p className="text-[11px] text-[var(--color-accent-red)] text-center">{paymentError}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
