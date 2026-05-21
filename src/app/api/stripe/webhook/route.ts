import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { persistCompletedCheckout } from "@/lib/sell/storage";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeKey || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe not configured" },
      { status: 500 }
    );
  }

  const stripe = new Stripe(stripeKey);
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json(
      { error: "Webhook signature verification failed" },
      { status: 400 }
    );
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const checkout = persistCompletedCheckout(session);
      console.log(
        checkout
          ? `Checkout persisted for session: ${checkout.sessionId}`
          : `Checkout completed but could not be persisted: ${session.id}`
      );
      break;
    }
    case "payment_intent.amount_capturable_updated": {
      // Bid hold placed successfully
      const intent = event.data.object as Stripe.PaymentIntent;
      console.log(`Bid hold placed: ${intent.amount / 100} USD`);
      break;
    }
    case "payment_intent.succeeded": {
      // Bid captured - auction won
      const intent = event.data.object as Stripe.PaymentIntent;
      console.log(`Payment captured: ${intent.amount / 100} USD`);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
