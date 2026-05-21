import { NextResponse } from "next/server";
import { getAuctioneerSignedUrl } from "@/lib/ai/auctioneerConvai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getAuctioneerSignedUrl();

    return NextResponse.json(session, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to start auctioneer session";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}