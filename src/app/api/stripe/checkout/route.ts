import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { STRIPE_CONFIG } from "@/lib/config";
import { getSellPlan, type SellPlanId } from "@/lib/sell/plans";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return NextResponse.json(
      { error: "Stripe not configured. Add STRIPE_SECRET_KEY to .env.local" },
      { status: 500 }
    );
  }

  const stripe = new Stripe(stripeKey);

  let body: { sellerId?: string; plan?: SellPlanId };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { sellerId, plan } = body;
  const selectedPlan = getSellPlan(plan);

  if (!selectedPlan) {
    return NextResponse.json(
      { error: "A valid plan is required" },
      { status: 400 }
    );
  }

  const origin = request.headers.get("origin") || "http://localhost:3000";

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: STRIPE_CONFIG.LISTING_FEE_CURRENCY,
            product_data: {
              name: `Gavel ${selectedPlan.name} Auction Plan`,
              description: selectedPlan.description,
              metadata: {
                plan: selectedPlan.id,
                planName: selectedPlan.name,
              },
            },
            unit_amount: selectedPlan.price * 100,
          },
          quantity: 1,
        },
      ],
      metadata: {
        sellerId: sellerId || "demo-seller",
        plan: selectedPlan.id,
        planName: selectedPlan.name,
      },
      success_url: `${origin}/sell/complete?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/sell?cancelled=true`,
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Stripe session creation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
