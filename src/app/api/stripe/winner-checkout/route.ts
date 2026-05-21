import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getAuctionById } from "@/lib/auctions/server";

export const runtime = "nodejs";

async function readRequestBody(request: NextRequest) {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const payload = (await request.json()) as {
      auctionId?: string;
      amount?: number | string;
    };

    return {
      body: payload,
      shouldRedirect: false,
    };
  }

  const formData = await request.formData();

  return {
    body: {
      auctionId: String(formData.get("auctionId") || ""),
      amount: String(formData.get("amount") || ""),
    },
    shouldRedirect: true,
  };
}

function buildErrorResponse(message: string, shouldRedirect: boolean, request: NextRequest, auctionId?: string, amount?: number) {
  if (!shouldRedirect) {
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const origin = request.headers.get("origin") || new URL(request.url).origin;
  const fallbackUrl = new URL(`/winner/${auctionId || ""}`, origin);

  if (amount && Number.isFinite(amount)) {
    fallbackUrl.searchParams.set("amount", String(Math.round(amount)));
  }

  fallbackUrl.searchParams.set("cancelled", "true");
  fallbackUrl.searchParams.set("error", message);
  return NextResponse.redirect(fallbackUrl, 303);
}

export async function POST(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeKey) {
    return NextResponse.json(
      { error: "Stripe not configured. Add STRIPE_SECRET_KEY to .env.local" },
      { status: 500 }
    );
  }

  const { body, shouldRedirect } = await readRequestBody(request);
  const auctionId = typeof body.auctionId === "string" ? body.auctionId.trim() : "";
  const requestedAmount = Number(body.amount);

  if (!auctionId) {
    return buildErrorResponse("auctionId is required", shouldRedirect, request);
  }

  if (!Number.isFinite(requestedAmount) || requestedAmount <= 0) {
    return buildErrorResponse(
      "A valid winning amount is required",
      shouldRedirect,
      request,
      auctionId
    );
  }

  const auction = getAuctionById(auctionId);

  if (!auction) {
    return buildErrorResponse(
      "Auction not found",
      shouldRedirect,
      request,
      auctionId,
      requestedAmount
    );
  }

  const origin = request.headers.get("origin") || new URL(request.url).origin;
  const stripe = new Stripe(stripeKey);
  const normalizedAmount = Math.round(requestedAmount * 100);
  const cancelUrl = new URL(`/winner/${auction.id}`, origin);
  cancelUrl.searchParams.set("cancelled", "true");
  cancelUrl.searchParams.set("amount", String(Math.round(requestedAmount)));

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      submit_type: "pay",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${auction.title} Winning Bid`,
              description: `Secure payment for ${auction.title} from ${auction.seller.name}`,
            },
            unit_amount: normalizedAmount,
          },
          quantity: 1,
        },
      ],
      metadata: {
        flow: "winner-checkout",
        auctionId: auction.id,
        auctionTitle: auction.title,
        sellerName: auction.seller.name,
      },
      success_url: `${origin}/winner/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl.toString(),
    });

    if (!session.url) {
      throw new Error("Stripe session creation failed");
    }

    if (shouldRedirect) {
      return NextResponse.redirect(session.url, 303);
    }

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Stripe session creation failed";

    if (!shouldRedirect) {
      return NextResponse.json({ error: message }, { status: 500 });
    }

    return buildErrorResponse(message, true, request, auctionId, requestedAmount);
  }
}