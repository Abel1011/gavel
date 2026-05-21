import { AuctionCard } from "@/components/auction/AuctionCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Radio, Clock, Zap } from "lucide-react";
import { getAllAuctions } from "@/lib/auctions/server";

export const dynamic = "force-dynamic";

export default function AuctionsPage() {
  const auctions = getAllAuctions();
  const live = auctions.filter((a) => a.status === "live");
  const upcoming = auctions.filter((a) => a.status === "upcoming");
  const ended = auctions.filter((a) => a.status === "ended");

  return (
    <div className="relative min-h-screen">
      {/* Background ambiance */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(201,165,92,0.03),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(99,102,241,0.02),transparent_50%)]" />
      </div>

      {/* Page Header */}
      <header className="relative overflow-hidden border-b border-[var(--color-border-subtle)]">
        <div className="max-w-7xl mx-auto px-6 pt-8 pb-12">
          <ScrollReveal direction="up">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-8 rounded-xl bg-[var(--color-gold)]/[0.08] flex items-center justify-center border border-[var(--color-gold)]/15">
                    <Radio className="w-3.5 h-3.5 text-[var(--color-gold)]" />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.4em] text-[var(--color-gold)]/70">Auction House</p>
                </div>
                <h1 className="font-display text-5xl md:text-7xl font-light tracking-tight">Live Auctions</h1>
                <p className="text-[var(--color-text-secondary)]/60 mt-4 font-light text-base max-w-lg">
                  AI-narrated auctions with real-time voice bidding. Each item has a story — listen as it unfolds.
                </p>
              </div>
              
              {/* Stats pills */}
              <div className="flex items-center gap-3">
                {live.length > 0 && (
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-accent-red)]/[0.08] border border-[var(--color-accent-red)]/20">
                    <div className="relative">
                      <div className="w-2 h-2 rounded-full bg-[var(--color-accent-red)]" />
                      <div className="absolute inset-0 w-2 h-2 rounded-full bg-[var(--color-accent-red)] animate-ping" />
                    </div>
                    <span className="text-[11px] font-medium text-[var(--color-accent-red)]">{live.length} Live</span>
                  </div>
                )}
                {upcoming.length > 0 && (
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-electric)]/[0.06] border border-[var(--color-electric)]/15">
                    <Clock className="w-3 h-3 text-[var(--color-electric)]" />
                    <span className="text-[11px] font-medium text-[var(--color-electric)]">{upcoming.length} Upcoming</span>
                  </div>
                )}
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-surface)]/50 border border-[var(--color-border-subtle)]">
                  <Zap className="w-3 h-3 text-[var(--color-text-muted)]" />
                  <span className="text-[11px] font-medium text-[var(--color-text-muted)]">{auctions.length} Total</span>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Live Section - Featured treatment */}
        {live.length > 0 && (
          <section className="mb-20">
            <ScrollReveal direction="up">
              <div className="flex items-center gap-4 mb-10">
                <div className="relative">
                  <div className="w-3 h-3 rounded-full bg-[var(--color-accent-red)]" />
                  <div className="absolute inset-0 w-3 h-3 rounded-full bg-[var(--color-accent-red)] pulse-live" />
                </div>
                <h2 className="font-display text-2xl md:text-3xl font-light tracking-wide">Happening Now</h2>
                <div className="flex-1 h-px bg-gradient-to-r from-[var(--color-accent-red)]/20 to-transparent ml-4" />
              </div>
            </ScrollReveal>
            
            {/* First live auction gets featured treatment */}
            {live.length > 0 && (
              <ScrollReveal direction="up" delay={100}>
                <div className="mb-8">
                  <AuctionCard auction={live[0]} featured />
                </div>
              </ScrollReveal>
            )}
            
            {/* Additional live auctions in grid */}
            {live.length > 1 && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {live.slice(1).map((auction, i) => (
                  <ScrollReveal key={auction.id} direction="up" delay={150 + i * 100}>
                    <AuctionCard auction={auction} />
                  </ScrollReveal>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Upcoming Section */}
        {upcoming.length > 0 && (
          <section className="mb-20">
            <ScrollReveal direction="up">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-3 h-3 rounded-full bg-[var(--color-electric)]" />
                <h2 className="font-display text-2xl md:text-3xl font-light tracking-wide">Coming Soon</h2>
                <div className="flex-1 h-px bg-gradient-to-r from-[var(--color-electric)]/20 to-transparent ml-4" />
              </div>
            </ScrollReveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcoming.map((auction, i) => (
                <ScrollReveal key={auction.id} direction="up" delay={i * 100}>
                  <AuctionCard auction={auction} />
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}

        {/* Ended Section */}
        {ended.length > 0 && (
          <section className="mb-16">
            <ScrollReveal direction="up">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-3 h-3 rounded-full bg-[var(--color-text-muted)]/40" />
                <h2 className="font-display text-2xl md:text-3xl font-light tracking-wide text-[var(--color-text-muted)]">Recently Sold</h2>
                <div className="flex-1 h-px bg-gradient-to-r from-[var(--color-border)] to-transparent ml-4" />
              </div>
            </ScrollReveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {ended.map((auction, i) => (
                <ScrollReveal key={auction.id} direction="up" delay={i * 100}>
                  <div className="opacity-60 hover:opacity-100 transition-opacity duration-300">
                    <AuctionCard auction={auction} />
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
