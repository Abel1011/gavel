import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CreditCard, Gavel, Shield } from "lucide-react";
import { getAuctionById } from "@/lib/auctions/server";
import { formatCurrency } from "@/lib/utils";
import { WinnerPayButton } from "@/components/checkout/WinnerPayButton";

function parseAmount(value: string | string[] | undefined, fallback: number) {
  if (typeof value !== "string") {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default async function WinnerCheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    amount?: string | string[];
    cancelled?: string | string[];
    error?: string | string[];
  }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const auction = getAuctionById(resolvedParams.id);

  if (!auction) {
    notFound();
  }

  const winningAmount = parseAmount(
    resolvedSearchParams.amount,
    auction.currentBid || auction.startingPrice
  );
  const cancelled = resolvedSearchParams.cancelled === "true";
  const errorMessage =
    typeof resolvedSearchParams.error === "string"
      ? resolvedSearchParams.error
      : null;

  return (
    <div className="relative min-h-screen overflow-hidden px-6 py-16">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_20%,rgba(201,165,92,0.06),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_15%,rgba(201,165,92,0.03),transparent_50%)]" />
      </div>

      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/auctions/${auction.id}`}
            className="inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-primary)]"
          >
            <Gavel className="h-4 w-4" />
            Back to Auction
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-gold)]/20 bg-[var(--color-gold)]/[0.05] px-4 py-2 text-[10px] uppercase tracking-[0.28em] text-[var(--color-gold)]">
            Winning Bidder Checkout
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_420px]">
          <section className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/35 p-8 backdrop-blur-sm md:p-10">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--color-gold)]/70">
              Final Hammer
            </p>
            <h1 className="mt-5 font-display text-4xl font-light leading-tight md:text-6xl">
              Continue with
              <span className="text-gradient-gold"> secure payment</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base font-light leading-relaxed text-[var(--color-text-secondary)]/70">
              The lot closed at {formatCurrency(winningAmount)}. This panel carries the experience straight into Stripe so the winning bidder can confirm payment without leaving the flow.
            </p>

            {(cancelled || errorMessage) && (
              <div className="mt-8 rounded-2xl border border-[var(--color-gold)]/20 bg-[var(--color-gold)]/[0.05] px-5 py-4 text-sm text-[var(--color-text-secondary)]/80">
                {errorMessage || "The previous checkout was cancelled. Your payment panel is still ready whenever you want to continue."}
              </div>
            )}

            <div className="mt-10 overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/70">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={auction.imageUrl}
                  alt={auction.title}
                  fill
                  priority
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--color-gold)]/80">
                    {auction.category}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-light text-white md:text-4xl">
                    {auction.title}
                  </h2>
                  <p className="mt-2 text-sm text-white/70">Sold by {auction.seller.name}</p>
                </div>
              </div>
            </div>
          </section>

          <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-3xl border border-[var(--color-gold)]/20 bg-[var(--color-surface-card)]/35 p-7 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--color-gold)]/70">
                Payment Summary
              </p>
              <p className="mt-4 font-display text-5xl font-light">
                {formatCurrency(winningAmount)}
              </p>
              <p className="mt-2 text-sm text-[var(--color-text-secondary)]/65">
                Secure settlement for the winning lot.
              </p>

              <div className="mt-6 grid gap-3">
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/65 px-4 py-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                    Seller
                  </p>
                  <p className="mt-1 text-sm font-medium text-[var(--color-text-primary)]">
                    {auction.seller.name}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/65 px-4 py-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                    Lot
                  </p>
                  <p className="mt-1 text-sm font-medium text-[var(--color-text-primary)]">
                    {auction.title}
                  </p>
                </div>
              </div>

              <WinnerPayButton auctionId={auction.id} amount={winningAmount} />
            </div>

            <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/30 p-7 backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--color-gold)]/15 bg-[var(--color-gold)]/[0.08]">
                  <Shield className="h-5 w-5 text-[var(--color-gold)]" />
                </div>
                <div>
                  <p className="text-sm font-medium">What happens next</p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    Stripe confirms the payment, the buyer receives confirmation, and the lot is ready to move into delivery coordination.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}