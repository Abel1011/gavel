"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Zap, Volume2, Mic } from "lucide-react";

const TYPING_TEXT = "Going once... going twice... SOLD for $47,000!";

function useTypingEffect(text: string, speed = 60, startDelay = 1500) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setStarted(true), startDelay);
    return () => clearTimeout(timeout);
  }, [startDelay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [started, text, speed]);

  return { displayed, started, done: displayed.length === text.length };
}

function MiniWaveform() {
  return (
    <div className="flex items-end gap-[2px] h-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="w-[2px] rounded-full bg-[var(--color-gold)] animate-float"
          style={{
            height: `${40 + Math.sin(i * 0.8) * 40}%`,
            animationDelay: `${i * 0.12}s`,
            animationDuration: `${1.5 + (i % 3) * 0.5}s`,
            opacity: 0.5 + (i % 3) * 0.2,
          }}
        />
      ))}
    </div>
  );
}

function LiveAuctionMini() {
  const [bid, setBid] = useState(45200);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setBid((prev) => prev + Math.floor(Math.random() * 800 + 200));
      setFlash(true);
      setTimeout(() => setFlash(false), 600);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-gold rounded-2xl p-5 w-72 relative overflow-hidden group hover:scale-[1.02] transition-transform duration-500">
      {/* Shimmer */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--color-gold)]/[0.03] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <div className="relative">
            <div className="w-2 h-2 rounded-full bg-[var(--color-accent-red)]" />
            <div className="absolute inset-0 w-2 h-2 rounded-full bg-[var(--color-accent-red)] animate-ping" />
          </div>
          <span className="text-[9px] uppercase tracking-[0.2em] text-[var(--color-accent-red)] font-medium">Live Now</span>
          <span className="text-[9px] text-[var(--color-text-muted)] ml-auto">12 bidders</span>
        </div>
        
        <div className="flex gap-3 items-center mb-3">
          <div className="w-12 h-12 rounded-xl overflow-hidden relative flex-shrink-0 border border-[var(--color-border-subtle)]">
            <Image
              src="/images/hero-rolex.png"
              alt="Rolex"
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">1965 Submariner</p>
            <p className="text-[10px] text-[var(--color-text-muted)]">Vintage Rolex</p>
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.15em] text-[var(--color-text-muted)] mb-0.5">Current Bid</p>
            <p className={`font-display text-2xl font-medium transition-colors duration-300 ${flash ? "text-[var(--color-accent-green)]" : "text-[var(--color-gold)]"}`}>
              ${bid.toLocaleString()}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-[var(--color-accent-green)]">
            <div className="w-1 h-1 rounded-full bg-[var(--color-accent-green)] animate-pulse" />
            +$200
          </div>
        </div>
      </div>
    </div>
  );
}

function FloatingBids() {
  const bids = [
    { user: "A***n", amount: "$44,800", time: "2s ago" },
    { user: "M***a", amount: "$45,000", time: "5s ago" },
    { user: "J***k", amount: "$45,200", time: "8s ago" },
  ];

  return (
    <div className="space-y-2 w-56">
      {bids.map((bid, i) => (
        <div
          key={i}
          className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[var(--color-surface)]/40 border border-[var(--color-border-subtle)] backdrop-blur-sm"
          style={{ opacity: 1 - i * 0.25, animationDelay: `${i * 0.2}s` }}
        >
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[var(--color-gold)]/20 to-[var(--color-electric)]/20 flex items-center justify-center text-[8px] font-medium">
            {bid.user[0]}
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-medium">{bid.user}</span>
            <span className="text-[11px] text-[var(--color-gold)] ml-2">{bid.amount}</span>
          </div>
          <span className="text-[9px] text-[var(--color-text-muted)]">{bid.time}</span>
        </div>
      ))}
    </div>
  );
}

export function HeroSection() {
  const [mounted, setMounted] = useState(false);
  const typing = useTypingEffect(TYPING_TEXT);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="relative min-h-[100vh] overflow-hidden -mt-24">
      {/* === BACKGROUND LAYERS === */}
      <Image
        src="/images/auction-atmosphere.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-[0.15] pointer-events-none"
        priority
        unoptimized
      />
      
      {/* Gradient overlays */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_130%_70%_at_30%_-20%,rgba(201,165,92,0.08),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_90%_80%,rgba(99,102,241,0.04),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_10%_70%,rgba(201,165,92,0.03),transparent)]" />
      </div>

      {/* Animated orbs */}
      <div className="absolute top-[15%] left-[10%] w-[600px] h-[600px] rounded-full bg-[var(--color-gold)]/[0.015] blur-[150px] animate-hero-glow" />
      <div className="absolute bottom-[10%] right-[5%] w-[500px] h-[500px] rounded-full bg-[var(--color-electric)]/[0.025] blur-[120px] animate-hero-glow" style={{ animationDelay: "-5s" }} />

      {/* Subtle grid */}
      <div className="absolute inset-0 opacity-[0.015]" style={{
        backgroundImage: `linear-gradient(rgba(201,165,92,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(201,165,92,0.6) 1px, transparent 1px)`,
        backgroundSize: "100px 100px",
      }} />

      {/* Radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,var(--color-surface)_75%)]" />

      {/* === CONTENT === */}
      <div className="relative z-10 min-h-[100vh] flex items-center">
        <div className="w-full max-w-7xl mx-auto px-6 py-32">
          <div className="grid lg:grid-cols-[1fr_auto] gap-12 lg:gap-20 items-center">
            
            {/* LEFT: Main content */}
            <div className={`transition-all duration-1000 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
              {/* Badge */}
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-[var(--color-gold)]/15 bg-[var(--color-gold)]/[0.03] text-[var(--color-gold)] text-[10px] tracking-[0.25em] uppercase mb-10 backdrop-blur-sm">
                <div className="relative">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-gold)]" />
                  <div className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-[var(--color-gold)] animate-ping opacity-75" />
                </div>
                AI-Powered Live Auctions
                <Zap className="w-3 h-3 opacity-60" />
              </div>

              {/* Headline */}
              <h1 className="font-display text-[clamp(3rem,8vw,7.5rem)] font-light leading-[0.88] tracking-tight mb-8">
                <span
                  className={`block transition-all duration-700 delay-200 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
                >
                  Every Item
                </span>
                <span
                  className={`block mt-1 transition-all duration-700 delay-500 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
                >
                  Deserves{" "}
                  <span className="relative inline-block">
                    <span className="font-medium text-gradient-shine-slow">a Voice</span>
                    {/* Underline accent */}
                    <span className={`absolute -bottom-2 left-0 h-[2px] bg-gradient-to-r from-[var(--color-gold)] to-[var(--color-gold)]/0 transition-all duration-1000 delay-1000 ${mounted ? "w-full" : "w-0"}`} />
                  </span>
                </span>
              </h1>

              {/* Subtitle */}
              <p className={`text-lg md:text-xl text-[var(--color-text-secondary)]/80 max-w-xl leading-relaxed font-light tracking-wide mb-10 transition-all duration-700 delay-700 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
                Our AI auctioneer narrates the story behind each piece, builds
                dramatic tension with live soundscapes, and takes your bid by voice.
              </p>

              {/* Audio narration preview */}
              <div className={`flex items-center gap-4 mb-12 transition-all duration-700 delay-900 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[var(--color-surface)]/50 border border-[var(--color-border-subtle)] backdrop-blur-sm">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-gold-dark)] flex items-center justify-center shadow-[0_0_20px_rgba(201,165,92,0.2)]">
                    <Volume2 className="w-3.5 h-3.5 text-[var(--color-surface)]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider">AI Narrating</span>
                    <span className="text-sm font-light text-[var(--color-text-secondary)] italic min-w-[200px]">
                      &ldquo;{typing.displayed}<span className={`inline-block w-[2px] h-4 bg-[var(--color-gold)] ml-0.5 align-middle ${typing.done ? "opacity-0" : "animate-pulse"}`} />&rdquo;
                    </span>
                  </div>
                  <MiniWaveform />
                </div>
              </div>

              {/* CTA */}
              <div className={`transition-all duration-700 delay-[1100ms] ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
                <Link
                  href="/auctions"
                  className="btn-gold px-9 py-4 rounded-2xl text-sm tracking-[0.05em] glow-gold group inline-flex items-center justify-center gap-3"
                >
                  <Mic className="w-4 h-4" />
                  <span>Enter Live Auction</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
              </div>

              {/* Powered by */}
              <div className={`mt-14 flex items-center gap-5 transition-all duration-700 delay-[1300ms] ${mounted ? "opacity-100" : "opacity-0"}`}>
                <span className="text-[9px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]">Powered by</span>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-surface)]/40 border border-[var(--color-border-subtle)]">
                  <div className="w-3 h-3 rounded bg-gradient-to-br from-violet-400 to-blue-500" />
                  <span className="text-[11px] font-medium tracking-wide">ElevenLabs</span>
                </div>
                <span className="text-[var(--color-text-muted)] text-xs">×</span>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-surface)]/40 border border-[var(--color-border-subtle)]">
                  <div className="w-3 h-3 rounded bg-gradient-to-br from-indigo-400 to-purple-600" />
                  <span className="text-[11px] font-medium tracking-wide">Stripe</span>
                </div>
              </div>
            </div>

            {/* RIGHT: Floating preview cards (desktop only) */}
            <div className={`hidden lg:flex flex-col items-end gap-4 transition-all duration-1000 delay-500 ${mounted ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12"}`}>
              <LiveAuctionMini />
              <FloatingBids />
            </div>
          </div>
        </div>
      </div>

      {/* === BOTTOM MARQUEE === */}
      <div className="absolute bottom-20 left-0 right-0 overflow-hidden z-10">
        <div className="flex animate-marquee-slow">
          {[...Array(2)].map((_, setIdx) => (
            <div key={setIdx} className="flex items-center gap-8 px-4 shrink-0">
              {["Fine Art", "Vintage Watches", "Classic Cars", "Rare Wine", "Jewelry", "Collectibles", "Photography", "Antiques"].map((cat) => (
                <span
                  key={`${setIdx}-${cat}`}
                  className="text-[11px] uppercase tracking-[0.3em] text-[var(--color-text-muted)]/40 whitespace-nowrap flex items-center gap-3"
                >
                  <span className="w-1 h-1 rounded-full bg-[var(--color-gold)]/30" />
                  {cat}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10">
        <div className={`w-5 h-8 rounded-full border border-[var(--color-border)] flex items-start justify-center p-1.5 transition-all duration-1000 delay-[2000ms] ${mounted ? "opacity-60" : "opacity-0"}`}>
          <div className="w-1 h-2 rounded-full bg-[var(--color-gold)]/60 animate-bounce-slow" />
        </div>
      </div>
    </section>
  );
}
