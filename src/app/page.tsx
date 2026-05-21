import Link from "next/link";
import Image from "next/image";
import { Mic, Sparkles, CreditCard, Volume2, ArrowRight, Play, Zap, Radio, Shield, Headphones, Gavel } from "lucide-react";
import { AuctionCard } from "@/components/auction/AuctionCard";
import { BidTicker } from "@/components/ui/BidTicker";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { TiltCard } from "@/components/ui/TiltCard";
import { HeroSection } from "@/components/sections/HeroSection";
import { getAllAuctions } from "@/lib/auctions/server";

export const dynamic = "force-dynamic";

export default function Home() {
  const auctions = getAllAuctions();
  const liveAuction =
    auctions.find((auction) => auction.status === "live") ?? auctions[0];

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <HeroSection />

      {/* Live Bid Ticker */}
      <BidTicker />

      {/* Featured Auction */}
      {liveAuction && (
        <section className="px-6 py-28 max-w-7xl mx-auto w-full">
          <ScrollReveal direction="up">
            <div className="flex items-center gap-5 mb-12">
              <div className="w-8 h-8 rounded-xl bg-[var(--color-gold)]/[0.08] flex items-center justify-center border border-[var(--color-gold)]/15">
                <Sparkles className="w-3.5 h-3.5 text-[var(--color-gold)]" />
              </div>
              <h2 className="font-display text-3xl md:text-5xl font-light">Featured</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-[var(--color-border)] to-transparent ml-6" />
            </div>
          </ScrollReveal>
          <ScrollReveal direction="up" delay={200}>
            <AuctionCard auction={liveAuction} featured />
          </ScrollReveal>
        </section>
      )}

      {/* Social Proof Stats - Cinematic Break */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/auction-atmosphere.png"
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-[0.12]"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-surface)] via-transparent to-[var(--color-surface)]" />
          <div className="absolute inset-0 bg-[var(--color-surface)]/60" />
        </div>
        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <ScrollReveal direction="up">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
              <div className="text-center">
                <p className="font-display text-4xl md:text-6xl font-light text-[var(--color-gold)]">
                  $<AnimatedCounter end={2.4} decimals={1} duration={2000} />M
                </p>
                <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-[0.25em] mt-3">Total Volume</p>
              </div>
              <div className="text-center">
                <p className="font-display text-4xl md:text-6xl font-light text-[var(--color-gold)]">
                  <AnimatedCounter end={847} duration={2000} />
                </p>
                <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-[0.25em] mt-3">Items Sold</p>
              </div>
              <div className="text-center">
                <p className="font-display text-4xl md:text-6xl font-light text-[var(--color-gold)]">
                  <AnimatedCounter end={12} duration={1500} />k
                </p>
                <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-[0.25em] mt-3">Active Bidders</p>
              </div>
              <div className="text-center">
                <p className="font-display text-4xl md:text-6xl font-light text-[var(--color-gold)]">
                  <AnimatedCounter end={99} duration={1800} />%
                </p>
                <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-[0.25em] mt-3">Payout Rate</p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* How it Works - Asymmetric layout */}
      <section className="px-6 py-36 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(201,165,92,0.03)_0%,transparent_50%)]" />
        <div className="absolute top-0 left-0 right-0 section-divider" />
        
        <div className="max-w-7xl mx-auto relative">
          <ScrollReveal direction="left">
            <div className="md:flex md:items-end md:justify-between mb-20">
              <div>
                <p className="text-[10px] uppercase tracking-[0.4em] text-[var(--color-gold)]/70 mb-5">The Experience</p>
                <h2 className="font-display text-5xl md:text-7xl font-light leading-tight">
                  How <span className="text-gradient-gold">Gavel</span> Works
                </h2>
              </div>
              <p className="text-[var(--color-text-secondary)]/60 mt-6 md:mt-0 max-w-sm font-light text-base text-right">
                Three steps to transform your item into a cinematic auction experience
              </p>
            </div>
          </ScrollReveal>
          <div className="grid md:grid-cols-3 gap-8">
            <ScrollReveal direction="up" delay={0}>
              <TiltCard className="h-full">
                <FeatureCard
                  icon={<Mic className="w-5 h-5" />}
                  number="01"
                  title="AI Interviews Sellers"
                  description="Our conversational AI agent conducts a voice interview about your item's history, provenance, and significance to craft an authentic narrative."
                />
              </TiltCard>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={150}>
              <TiltCard className="h-full">
                <FeatureCard
                  icon={<Radio className="w-5 h-5" />}
                  number="02"
                  title="Storytelling Auction"
                  description="A professional AI narrator builds dramatic tension with your item's story, while adaptive music and sound effects respond to bidding energy."
                />
              </TiltCard>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={300}>
              <TiltCard className="h-full">
                <FeatureCard
                  icon={<CreditCard className="w-5 h-5" />}
                  number="03"
                  title="Instant Settlement"
                  description="Bids are held via Stripe in real-time. When the gavel drops, payment captures instantly. Sellers receive same-day payouts."
                />
              </TiltCard>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Cinematic Image Divider */}
      <section className="relative h-[40vh] min-h-[300px] overflow-hidden">
        <Image
          src="/images/hero-ferrari.png"
          alt="Classic collector car"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-surface)] via-transparent to-[var(--color-surface)]" />
        <div className="absolute inset-0 bg-[var(--color-surface)]/30" />
        <div className="absolute inset-0 flex items-center justify-center">
          <ScrollReveal direction="scale">
            <p className="font-display text-3xl md:text-5xl font-light text-center text-white/90 max-w-3xl px-6 drop-shadow-2xl">
              &ldquo;The story behind an item is worth more than the item itself&rdquo;
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* AI Features showcase */}
      <section className="px-6 py-32 relative">
        <div className="absolute top-0 left-0 right-0 section-divider" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(201,165,92,0.02),transparent_60%)]" />
        <div className="max-w-7xl mx-auto relative">
          {/* Section heading - centered dramatic */}
          <ScrollReveal direction="up">
            <div className="text-center mb-20">
              <p className="text-[10px] uppercase tracking-[0.4em] text-[var(--color-gold)]/70 mb-5">Powered by 6 ElevenLabs APIs</p>
              <h2 className="font-display text-5xl md:text-7xl font-light leading-tight mb-6">
                Every Sense,<br />
                <span className="text-gradient-gold">AI-Enhanced</span>
              </h2>
              <p className="text-[var(--color-text-secondary)]/60 max-w-lg mx-auto font-light text-base">
                From the moment a seller lists an item to the final gavel drop, AI orchestrates every sound.
              </p>
            </div>
          </ScrollReveal>

          {/* Two-column: Card hero + API grid */}
          <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 items-start">
            {/* LEFT: AI Auctioneer card (the beautiful one) */}
            <ScrollReveal direction="left">
              <div className="glass-gold rounded-3xl p-7 md:p-8 relative overflow-hidden sticky top-32">
                <Image
                  src="/images/ai-narration.png"
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover opacity-[0.12] pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-gold)]/[0.02] to-transparent" />
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-gold-dark)] flex items-center justify-center shadow-[0_0_30px_rgba(201,165,92,0.3)]">
                      <Volume2 className="w-4 h-4 text-[var(--color-surface)]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">AI Auctioneer</p>
                      <p className="text-[10px] text-[var(--color-accent-green)] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent-green)] animate-pulse" />
                        Live Narrating
                      </p>
                    </div>
                    <div className="ml-auto text-[10px] text-[var(--color-text-muted)] bg-[var(--color-surface)]/50 px-2.5 py-1 rounded-full">
                      00:34
                    </div>
                  </div>
                  {/* Waveform bars */}
                  <div className="flex items-center gap-[2px] h-20 px-2">
                    {Array.from({ length: 48 }).map((_, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-full animate-float"
                        style={{
                          height: `${25 + Math.sin(i * 0.4) * 35 + (i % 3) * 10}%`,
                          background: `linear-gradient(to top, rgba(201,165,92,0.15), rgba(201,165,92,0.6))`,
                          animationDelay: `${i * 0.08}s`,
                          animationDuration: `${2 + (i % 3)}s`,
                        }}
                      />
                    ))}
                  </div>
                  {/* Transcript */}
                  <div className="mt-6 space-y-3">
                    <div className="p-4 rounded-xl bg-[var(--color-surface)]/40 border border-[var(--color-border-subtle)]">
                      <p className="text-sm text-[var(--color-text-secondary)] italic font-light">
                        &ldquo;This 1965 Rolex Submariner was worn by a deep-sea explorer who charted the Mariana Trench...&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-[var(--color-text-muted)] flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-[var(--color-gold)]/10 text-[var(--color-gold)]">TTS</span>
                      <span className="px-2 py-0.5 rounded bg-[var(--color-electric)]/10 text-[var(--color-electric)]">SFX: Tension Rise</span>
                      <span className="px-2 py-0.5 rounded bg-[var(--color-accent-green)]/10 text-[var(--color-accent-green)]">Music: Suspense</span>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* RIGHT: API capabilities as mini-cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: <Headphones className="w-4 h-4" />, label: "Conversational AI", desc: "Voice agent interviews sellers to extract the story, provenance, and emotional significance of each item.", color: "gold" },
                { icon: <Volume2 className="w-4 h-4" />, label: "Text-to-Speech", desc: "A professional AI voice narrates each auction with natural pacing, emphasis, and dramatic timing.", color: "gold" },
                { icon: <Mic className="w-4 h-4" />, label: "Speech-to-Text", desc: "Bidders place bids by speaking naturally — no buttons, no typing, just your voice.", color: "gold" },
                { icon: <Sparkles className="w-4 h-4" />, label: "Sound Effects", desc: "Contextual sound design responds to bidding activity — heartbeats quicken, tension rises with each bid.", color: "electric" },
                { icon: <Radio className="w-4 h-4" />, label: "Music Generation", desc: "AI-composed background scores that dynamically shift from calm to intense as the auction heats up.", color: "electric" },
                { icon: <Shield className="w-4 h-4" />, label: "Voice Cloning", desc: "A consistent, recognizable auctioneer voice that becomes the brand signature across all auctions.", color: "electric" },
              ].map((item, i) => (
                <ScrollReveal key={i} direction="up" delay={i * 100}>
                  <div className="group p-5 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/30 hover:bg-[var(--color-gold)]/[0.03] hover:border-[var(--color-gold)]/20 transition-all duration-400 h-full">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 ${
                      item.color === "gold" 
                        ? "bg-[var(--color-gold)]/[0.08] text-[var(--color-gold)] border border-[var(--color-gold)]/10 group-hover:bg-[var(--color-gold)]/[0.15] group-hover:shadow-[0_0_20px_rgba(201,165,92,0.1)]"
                        : "bg-[var(--color-electric)]/[0.08] text-[var(--color-electric)] border border-[var(--color-electric)]/10 group-hover:bg-[var(--color-electric)]/[0.15] group-hover:shadow-[0_0_20px_rgba(99,102,241,0.1)]"
                    }`}>
                      {item.icon}
                    </div>
                    <h3 className="text-sm font-medium mb-2 group-hover:text-[var(--color-gold)] transition-colors">{item.label}</h3>
                    <p className="text-[12px] text-[var(--color-text-muted)] leading-relaxed font-light">{item.desc}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-6 py-40 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 section-divider" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_70%,rgba(201,165,92,0.05),transparent_50%)]" />
        {/* Decorative orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[var(--color-gold)]/[0.02] blur-[120px]" />
        
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <ScrollReveal direction="up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--color-gold)]/10 bg-[var(--color-gold)]/[0.03] text-[var(--color-gold)] text-[9px] tracking-[0.3em] uppercase mb-10">
              <Mic className="w-3 h-3" />
              Your item is waiting
            </div>
            <h2 className="font-display text-6xl md:text-8xl font-light mb-6 leading-[0.9]">
              Ready to<br />
              <span className="text-gradient-shine-slow">Sell?</span>
            </h2>
            <p className="text-[var(--color-text-secondary)]/70 text-lg mb-14 font-light max-w-md mx-auto leading-relaxed">
              Our AI will interview you about your item, craft its story, and run the auction — all you do is ship it.
            </p>
            <Link
              href="/sell"
              className="btn-gold px-14 py-5 rounded-2xl text-sm tracking-[0.08em] glow-gold-intense inline-flex items-center gap-3 group relative overflow-hidden"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <span className="flex items-center gap-3 relative z-10">
                <Sparkles className="w-4 h-4" />
                List Your Item
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
              </span>
            </Link>
            <p className="mt-8 text-[11px] text-[var(--color-text-muted)]/50 font-light">
              Free to list · AI narration included · Instant Stripe payouts
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border-subtle)] py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
            <div className="w-5 h-5 rounded-md bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-gold-dark)] flex items-center justify-center">
              <Gavel className="w-2.5 h-2.5 text-[var(--color-surface)]" />
            </div>
            <span className="text-[11px] font-display tracking-wide">Gavel</span>
          </div>
          <p className="text-[11px] text-[var(--color-text-muted)]/50 font-light">
            © 2026 Gavel. AI-powered auctions.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  number,
  title,
  description,
  accentColor: _accentColor,
}: {
  icon: React.ReactNode;
  number: string;
  title: string;
  description: string;
  accentColor?: string;
}) {
  return (
    <div className="glass-gold rounded-3xl p-9 flex flex-col gap-6 group hover:glow-gold card-hover rotating-border relative overflow-hidden">
      {/* Background shimmer */}
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-gold)]/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-gold)]/[0.06] flex items-center justify-center text-[var(--color-gold)] group-hover:bg-[var(--color-gold)]/[0.12] group-hover:shadow-[0_0_30px_rgba(201,165,92,0.1)] transition-all duration-500 border border-[var(--color-gold)]/10">
            {icon}
          </div>
          <span className="font-display text-4xl font-light text-[var(--color-border)] group-hover:text-[var(--color-gold)]/20 transition-colors duration-500">{number}</span>
        </div>
        <h3 className="font-display text-2xl font-medium tracking-wide mt-4">{title}</h3>
        <p className="text-[var(--color-text-secondary)]/80 text-sm leading-relaxed font-light mt-3">{description}</p>
      </div>
    </div>
  );
}
