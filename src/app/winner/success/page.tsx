import Image from "next/image";
import Link from "next/link";
import Stripe from "stripe";
import { ArrowRight, Check, Package, Shield } from "lucide-react";
import { getAuctionById } from "@/lib/auctions/server";
import { formatCurrency } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function formatPaymentStatus(value: string | null | undefined) {
  if (!value) {
    return "Confirmed";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default async function WinnerSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const resolvedSearchParams = await searchParams;
  const sessionId =
    typeof resolvedSearchParams.session_id === "string"
      ? resolvedSearchParams.session_id
      : null;

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  let errorMessage: string | null = null;
  let session: Stripe.Checkout.Session | null = null;

  if (!sessionId) {
    errorMessage = "Missing Stripe checkout reference.";
  } else if (!stripeKey) {
    errorMessage = "Stripe not configured. Add STRIPE_SECRET_KEY to .env.local";
  } else {
    try {
      const stripe = new Stripe(stripeKey);
      session = await stripe.checkout.sessions.retrieve(sessionId);
    } catch (error) {
      errorMessage =
        error instanceof Error ? error.message : "Failed to load payment confirmation";
    }
  }

  const auctionId = session?.metadata?.auctionId ?? null;
  const auction = auctionId ? getAuctionById(auctionId) : null;
  const amountPaid = session?.amount_total ? session.amount_total / 100 : null;
  const customerEmail = session?.customer_details?.email ?? session?.customer_email ?? null;

  return (
    <div className="relative min-h-screen overflow-hidden px-6 py-16">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_15%,rgba(201,165,92,0.06),transparent_55%)]" />
      </div>

      <div className="mx-auto max-w-5xl">
        <div className="mx-auto mb-10 flex h-20 w-20 items-center justify-center rounded-full border border-[var(--color-accent-green)]/20 bg-[var(--color-accent-green)]/10">
          <Check className="h-8 w-8 text-[var(--color-accent-green)]" />
        </div>

        <div className="text-center">
          <h1 className="font-display text-4xl font-light tracking-tight md:text-6xl">
            Payment confirmed
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base font-light leading-relaxed text-[var(--color-text-secondary)]/70">
            The winning lot is now secured in Stripe and the post-auction flow can continue with fulfillment, delivery, and seller coordination.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_420px]">
          <section className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/35 p-8 backdrop-blur-sm md:p-10">
            {errorMessage ? (
              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 p-6 text-sm text-[var(--color-accent-red)]">
                {errorMessage}
              </div>
            ) : auction ? (
              <div className="overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/70">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={auction.imageUrl}
                    alt={auction.title}
                    fill
                    priority
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)]/80">
                      Winner Confirmation
                    </p>
                    <h2 className="mt-2 font-display text-3xl font-light text-white md:text-4xl">
                      {auction.title}
                    </h2>
                    <p className="mt-2 text-sm text-white/70">Sold by {auction.seller.name}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 p-6 text-sm text-[var(--color-text-secondary)]/75">
                The payment is confirmed, but the auction summary could not be loaded.
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href={auctionId ? `/auctions/${auctionId}` : "/auctions"}
                className="btn-gold inline-flex items-center gap-2 rounded-2xl px-7 py-4 text-sm tracking-[0.12em]"
              >
                Return to Auction
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/auctions"
                className="inline-flex items-center gap-2 rounded-2xl border border-[var(--color-border-subtle)] px-7 py-4 text-sm tracking-[0.12em] text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text-primary)]"
              >
                Browse More Lots
              </Link>
            </div>
          </section>

          <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-3xl border border-[var(--color-gold)]/20 bg-[var(--color-surface-card)]/35 p-7 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--color-gold)]/70">
                Receipt
              </p>
              <p className="mt-4 font-display text-5xl font-light">
                {amountPaid ? formatCurrency(amountPaid) : "Confirmed"}
              </p>
              <div className="mt-6 space-y-3 text-sm text-[var(--color-text-secondary)]/80">
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/65 px-4 py-4">
                  <span>Status</span>
                  <span className="font-medium text-[var(--color-text-primary)]">
                    {formatPaymentStatus(session?.payment_status)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/65 px-4 py-4">
                  <span>Email</span>
                  <span className="text-right font-medium text-[var(--color-text-primary)]">
                    {customerEmail || "Collected in Stripe Checkout"}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/30 p-7 backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--color-gold)]/15 bg-[var(--color-gold)]/[0.08]">
                  <Package className="h-5 w-5 text-[var(--color-gold)]" />
                </div>
                <div>
                  <p className="text-sm font-medium">Next operational step</p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    The buyer is confirmed, the seller can be notified, and delivery coordination can begin from the same auction record.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--color-gold)]/15 bg-[var(--color-gold)]/[0.08]">
                  <Shield className="h-5 w-5 text-[var(--color-gold)]" />
                </div>
                <div>
                  <p className="text-sm font-medium">Secure record</p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    Stripe keeps the receipt, while Gavel keeps the lot context and seller identity aligned to the purchase.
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