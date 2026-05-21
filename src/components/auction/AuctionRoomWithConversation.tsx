"use client";

import { ConversationProvider } from "@elevenlabs/react";
import { AuctionRoomClient } from "@/components/auction/AuctionRoomClient";
import type { AuctionItem } from "@/lib/types";

export function AuctionRoomWithConversation({ auction }: { auction: AuctionItem }) {
  return (
    <ConversationProvider>
      <AuctionRoomClient auction={auction} />
    </ConversationProvider>
  );
}