import { NextRequest, NextResponse } from "next/server";
import { generateAuctionStoryAssets } from "@/lib/ai/auctionStoryAssets";
import {
  getSellerCheckout,
  markStoryAssetsFailed,
  markStoryAssetsGenerating,
  saveGeneratedStoryAssets,
} from "@/lib/sell/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: { sessionId?: string };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const sessionId = body.sessionId?.trim();

  if (!sessionId) {
    return NextResponse.json(
      { error: "sessionId is required" },
      { status: 400 }
    );
  }

  const checkout = getSellerCheckout(sessionId);

  if (!checkout || checkout.paymentStatus !== "paid") {
    return NextResponse.json(
      { error: "No paid checkout found for this session" },
      { status: 404 }
    );
  }

  if (!checkout.detailsCompleted) {
    return NextResponse.json(
      { error: "Listing details must be completed before generating assets" },
      { status: 400 }
    );
  }

  if (checkout.storyAssetStatus === "ready" && checkout.audioStoryUrl) {
    return NextResponse.json({ checkout });
  }

  const generatingCheckout = markStoryAssetsGenerating(sessionId);

  if (!generatingCheckout) {
    return NextResponse.json(
      { error: "Unable to mark checkout as generating" },
      { status: 404 }
    );
  }

  try {
    const assets = await generateAuctionStoryAssets(generatingCheckout);
    const updatedCheckout = saveGeneratedStoryAssets({
      sessionId,
      ...assets,
    });

    return NextResponse.json({ checkout: updatedCheckout });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to generate narration assets";
    const failedCheckout = markStoryAssetsFailed(sessionId, message);

    return NextResponse.json(
      {
        error: message,
        checkout: failedCheckout,
      },
      { status: 500 }
    );
  }
}