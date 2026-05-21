"use client";

import { formatCurrency } from "@/lib/utils";

const fakeBids = [
  { bidder: "Collector_Paris", amount: 34500, item: "Patek Philippe 5711" },
  { bidder: "ArtDealer_NYC", amount: 128000, item: "Banksy Original" },
  { bidder: "VintageKing", amount: 67800, item: "1965 Rolex Submariner" },
  { bidder: "Euro_Watches", amount: 45200, item: "Cartier Tank Francaise" },
  { bidder: "Tokyo_Gallery", amount: 89000, item: "Yayoi Kusama Print" },
  { bidder: "Swiss_Heritage", amount: 156000, item: "Ferrari 250 Model" },
  { bidder: "Anonymous_7", amount: 23400, item: "Hermes Birkin 35" },
  { bidder: "Maison_London", amount: 72000, item: "McQueen Archive Piece" },
];

export function BidTicker() {
  return (
    <div className="relative overflow-hidden border-y border-[var(--color-border-subtle)] bg-[var(--color-surface)]/80 backdrop-blur-sm">
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[var(--color-surface)] to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[var(--color-surface)] to-transparent z-10" />
      <div className="flex animate-marquee">
        {[...fakeBids, ...fakeBids].map((bid, i) => (
          <div
            key={i}
            className="flex items-center gap-3 px-6 py-3 whitespace-nowrap"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent-green)] animate-pulse" />
            <span className="text-[11px] text-[var(--color-text-muted)]">
              {bid.bidder}
            </span>
            <span className="text-[11px] font-medium text-[var(--color-gold)]">
              {formatCurrency(bid.amount)}
            </span>
            <span className="text-[11px] text-[var(--color-text-muted)]/60">
              on {bid.item}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
