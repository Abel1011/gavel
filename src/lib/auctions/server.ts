import "server-only";

import { demoAuctions } from "@/data/auctions";
import { getAuctionRecord, listAuctions } from "@/lib/sell/storage";
import { IS_DEMO_MODE } from "@/lib/demo/config";
import type { AuctionItem, AuctionStatus } from "@/lib/types";

function sortAuctions(auctions: AuctionItem[]) {
  const statusRank: Record<AuctionStatus, number> = {
    live: 0,
    upcoming: 1,
    ended: 2,
  };

  return [...auctions].sort((left, right) => {
    const statusDiff = statusRank[left.status] - statusRank[right.status];

    if (statusDiff !== 0) {
      return statusDiff;
    }

    if (left.status === "ended") {
      return right.endTime.getTime() - left.endTime.getTime();
    }

    const leftTime =
      left.status === "live" ? left.endTime.getTime() : left.startTime.getTime();
    const rightTime =
      right.status === "live"
        ? right.endTime.getTime()
        : right.startTime.getTime();

    return leftTime - rightTime;
  });
}

export function getAllAuctions() {
  if (IS_DEMO_MODE) {
    return sortAuctions(demoAuctions);
  }

  return sortAuctions(listAuctions());
}

export function getAuctionById(id: string) {
  if (IS_DEMO_MODE) {
    return demoAuctions.find((auction) => auction.id === id);
  }

  return getAuctionRecord(id);
}