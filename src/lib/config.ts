export const ELEVENLABS_CONFIG = {
  // Voices
  AUCTIONEER_VOICE_ID: process.env.NEXT_PUBLIC_ELEVENLABS_AUCTIONEER_VOICE_ID || "pNInz6obpgDQGcFmaJgB", // Adam
  STORYTELLER_VOICE_ID: process.env.NEXT_PUBLIC_ELEVENLABS_STORYTELLER_VOICE_ID || "ErXwobaYiN019PkySvjV", // Antoni

  // ConvAI Agent IDs
  SELLER_INTERVIEW_AGENT_ID: process.env.NEXT_PUBLIC_ELEVENLABS_SELLER_AGENT_ID || "",
  AUCTIONEER_AGENT_ID: process.env.NEXT_PUBLIC_ELEVENLABS_AUCTIONEER_AGENT_ID || "",

  // Models
  TTS_MODEL: process.env.ELEVENLABS_TTS_MODEL || "eleven_v3",
  STT_MODEL: "scribe_v1",
} as const;

export const STRIPE_CONFIG = {
  LISTING_FEE_AMOUNT: 2900, // $29.00 in cents
  LISTING_FEE_CURRENCY: "usd",
  BID_HOLD_PERCENTAGE: 1.0, // hold 100% of bid
  PLATFORM_FEE_PERCENTAGE: 0.05, // 5% platform commission
} as const;
