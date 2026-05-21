import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getSellPlan } from "@/lib/sell/plans";
import {
  getSellerCheckout,
  persistCompletedCheckout,
  saveListingDetails,
} from "@/lib/sell/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function createStripeClient() {
  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeKey) {
    throw new Error("Stripe not configured. Add STRIPE_SECRET_KEY to .env.local");
  }

  return new Stripe(stripeKey);
}

async function ensureCheckoutRecord(sessionId: string) {
  const existingCheckout = getSellerCheckout(sessionId);
  if (existingCheckout?.paymentStatus === "paid") {
    return existingCheckout;
  }

  const stripe = createStripeClient();
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status !== "paid") {
    return existingCheckout;
  }

  return persistCompletedCheckout(session);
}

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id")?.trim();

  if (!sessionId) {
    return NextResponse.json(
      { error: "session_id is required" },
      { status: 400 }
    );
  }

  try {
    const checkout = await ensureCheckoutRecord(sessionId);

    if (!checkout) {
      return NextResponse.json(
        { error: "No paid checkout found for this session" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      checkout,
      plan: getSellPlan(checkout.planId) ?? null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load checkout";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let body: {
    sessionId?: string;
    itemTitle?: string;
    sellerDisplayName?: string;
    category?: string;
    startingPrice?: number;
    productDescription?: string;
    productStory?: string;
    coverImageUrl?: string;
    imageNames?: string[];
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const sessionId = body.sessionId?.trim();
  const itemTitle = body.itemTitle?.trim();
  const category = body.category?.trim();
  const productDescription = body.productDescription?.trim();
  const productStory = body.productStory?.trim();
  const startingPrice =
    typeof body.startingPrice === "number" &&
    Number.isFinite(body.startingPrice) &&
    body.startingPrice > 0
      ? body.startingPrice
      : null;

  if (!sessionId) {
    return NextResponse.json(
      { error: "sessionId is required" },
      { status: 400 }
    );
  }

  if (!itemTitle || !productDescription || !productStory) {
    return NextResponse.json(
      { error: "Item title, product description, and product story are required" },
      { status: 400 }
    );
  }

  if (!category || startingPrice === null) {
    return NextResponse.json(
      { error: "Category and starting price are required" },
      { status: 400 }
    );
  }

  try {
    const checkout = await ensureCheckoutRecord(sessionId);

    if (!checkout) {
      return NextResponse.json(
        { error: "No paid checkout found for this session" },
        { status: 404 }
      );
    }

    const updatedCheckout = saveListingDetails({
      sessionId,
      itemTitle,
      sellerDisplayName: body.sellerDisplayName,
      category,
      startingPrice,
      productDescription,
      productStory,
      coverImageUrl: body.coverImageUrl,
      imageNames: body.imageNames,
    });

    return NextResponse.json({
      checkout: updatedCheckout,
      plan: getSellPlan(checkout.planId) ?? null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save listing details";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}