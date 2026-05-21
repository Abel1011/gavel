import { notFound } from "next/navigation";
import { AuctionRoomWithConversation } from "@/components/auction/AuctionRoomWithConversation";
import { getAuctionById } from "@/lib/auctions/server";

export const dynamic = "force-dynamic";

export default async function AuctionRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auction = getAuctionById(id);

  if (!auction) {
    notFound();
  }

  return <AuctionRoomWithConversation auction={auction} />;
}
