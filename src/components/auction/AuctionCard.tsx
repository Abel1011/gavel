"use client";

import Link from "next/link";
import Image from "next/image";
import { Clock, Users, ArrowUpRight } from "lucide-react";
import type { AuctionItem } from "@/lib/types";
import { formatCurrency, formatTimeRemaining } from "@/lib/utils";
import { CountdownTimer } from "./CountdownTimer";

interface AuctionCardProps {
  auction: AuctionItem;
  featured?: boolean;
}

export function AuctionCard({ auction, featured }: AuctionCardProps) {
  const statusConfig = {
    live: { color: "bg-[var(--color-accent-red)]", label: "LIVE", pulse: true },
    upcoming: { color: "bg-[var(--color-electric)]", label: "UPCOMING", pulse: false },
    ended: { color: "bg-[var(--color-text-muted)]", label: "ENDED", pulse: false },
  };

  const status = statusConfig[auction.status];
  const countdownTarget = auction.status === "upcoming" ? auction.startTime : auction.endTime;

  if (featured) {
    return (
      <Link
        href={`/auctions/${auction.id}`}
        className="glass rounded-3xl overflow-hidden grid md:grid-cols-[1.2fr_1fr] gap-0 group hover:glow-gold-intense transition-all duration-700 card-hover rotating-border"
      >
        {/* Image Side */}
        <div className="relative aspect-[4/3] md:aspect-auto overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[var(--color-surface-card)]/80 z-10 hidden md:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface-card)] via-transparent to-transparent z-10" />
          
          {/* Status Badge */}
          <div className="absolute top-5 left-5 z-20 flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${status.color} ${status.pulse ? "pulse-live" : ""}`} />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded-full">
              {status.label}
            </span>
          </div>

          {/* Category */}
          <div className="absolute bottom-5 left-5 z-20">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold)] bg-[var(--color-gold)]/10 backdrop-blur-sm px-3 py-1 rounded-full border border-[var(--color-gold)]/20">
              {auction.category}
            </span>
          </div>

          <Image
            src={auction.imageUrl}
            alt={auction.title}
            fill
            className="object-cover image-zoom"
          />
        </div>

        {/* Info Side */}
        <div className="p-8 md:p-10 flex flex-col justify-between relative">
          {/* Arrow */}
          <div className="absolute top-8 right-8 w-10 h-10 rounded-full border border-[var(--color-border)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:border-[var(--color-gold)]/30">
            <ArrowUpRight className="w-4 h-4 text-[var(--color-gold)]" />
          </div>

          <div>
            <h3 className="font-display text-3xl md:text-4xl font-light mb-4 group-hover:text-[var(--color-gold-light)] transition-colors duration-300 tracking-wide leading-tight">
              {auction.title}
            </h3>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed line-clamp-3 font-light">
              {auction.description}
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[var(--color-border)]">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-[0.2em] mb-2">
                  Current Bid
                </p>
                <p className="font-display text-4xl md:text-5xl font-light text-gradient-gold-soft">
                  {formatCurrency(auction.currentBid)}
                </p>
              </div>
              <div className="text-right space-y-2">
                <div className="flex items-center gap-1.5 text-[var(--color-text-muted)] text-xs justify-end">
                  <Users className="w-3 h-3" />
                  <span>{auction.bidCount} bids</span>
                </div>
                {auction.status === "live" && (
                  <div className="text-sm font-mono text-[var(--color-text-secondary)]">
                    <CountdownTimer endTime={auction.endTime} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/auctions/${auction.id}`}
      className="glass rounded-2xl overflow-hidden group hover:glow-gold card-hover rotating-border flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface-card)] via-transparent to-transparent z-10" />
        <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${status.color} ${status.pulse ? "pulse-live" : ""}`} />
          <span className="text-[9px] font-medium uppercase tracking-[0.15em] bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full">
            {status.label}
          </span>
        </div>
        <Image
          src={auction.imageUrl}
          alt={auction.title}
          fill
          className="object-cover image-zoom"
        />
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[9px] uppercase tracking-[0.2em] text-[var(--color-gold)] mb-2 block">
            {auction.category}
          </span>
          <h3 className="font-display text-lg font-medium mb-1 group-hover:text-[var(--color-gold-light)] transition-colors duration-300 line-clamp-1 tracking-wide">
            {auction.title}
          </h3>
        </div>
        <div className="flex items-end justify-between mt-4 pt-4 border-t border-[var(--color-border-subtle)]">
          <div>
            <p className="text-[9px] text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
              {auction.status === "upcoming" ? "Starting at" : "Current Bid"}
            </p>
            <p className="font-display text-2xl font-light text-gradient-gold-soft mt-0.5">
              {formatCurrency(auction.currentBid || auction.startingPrice)}
            </p>
          </div>
          <div className="flex items-center gap-1 text-[var(--color-text-muted)] text-xs">
            <Clock className="w-3 h-3" />
            <span className="font-mono text-[11px]">{formatTimeRemaining(countdownTarget)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
