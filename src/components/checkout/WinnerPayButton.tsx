"use client";

import { useRef, useState } from "react";
import { CreditCard, X } from "lucide-react";

interface WinnerPayButtonProps {
  auctionId: string;
  amount: number;
}

export function WinnerPayButton({ auctionId, amount }: WinnerPayButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowDemoModal(true);
  };

  const handleContinue = () => {
    setShowDemoModal(false);
    setIsLoading(true);
    formRef.current?.submit();
  };

  return (
    <>
      <form
        ref={formRef}
        action="/api/stripe/winner-checkout"
        method="POST"
        className="mt-6 space-y-4"
      >
        <input type="hidden" name="auctionId" value={auctionId} />
        <input type="hidden" name="amount" value={String(Math.round(amount))} />
        <button
          type="button"
          onClick={handleClick}
          disabled={isLoading}
          className={`btn-gold inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm tracking-[0.12em] ${
            isLoading ? "opacity-70 cursor-wait" : ""
          }`}
        >
          {isLoading ? (
            <>
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Processing...
            </>
          ) : (
            <>
              <CreditCard className="h-4 w-4" />
              Continue to Secure Payment
            </>
          )}
        </button>
        <p className="text-center text-[11px] tracking-wide text-[var(--color-text-muted)]/75">
          Protected by Stripe Checkout.
        </p>
      </form>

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
                This is a live demo using Stripe&apos;s test environment. No real charges will be made. You can use the test card <span className="font-mono text-[var(--color-gold)]">4242 4242 4242 4242</span> with any future expiration date.
              </p>
            </div>

            <button
              onClick={handleContinue}
              className="btn-gold mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm tracking-[0.12em]"
            >
              <CreditCard className="h-4 w-4" />
              Continue to Stripe Checkout
            </button>
          </div>
        </div>
      )}
    </>
  );
}
