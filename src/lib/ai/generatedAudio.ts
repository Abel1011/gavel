import "server-only";

import { join } from "node:path";

export const GENERATED_AUDIO_ROOT = join(
  process.cwd(),
  "data",
  "generated-audio"
);

export function getGeneratedAuctionAudioDir(lotId: string) {
  return join(GENERATED_AUDIO_ROOT, "auctions", lotId);
}

export function buildGeneratedAuctionAudioUrl(
  lotId: string,
  fileName: string
) {
  return `/generated-audio/auctions/${lotId}/${fileName}`;
}