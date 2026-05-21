# Gavel

Gavel is an AI-powered auction marketplace built for the Stripe x ElevenLabs hackathon.

It turns a normal listing into a premium, cinematic auction experience: sellers pay to launch an auction package, ElevenLabs gives the item a voice, and Stripe handles both the seller-side listing payment and the winner-side checkout when the hammer drops.

## Overview

Most online auctions are flat: a photo, a price, and a timer. Gavel adds the missing layer of emotion and presentation by turning the sale into a voice-driven experience.

The business model is simple:

- Sellers pay through Stripe to launch a premium auction package.
- Winners pay through Stripe when the lot closes.
- ElevenLabs powers the voice layer that makes the auction feel differentiated, premium, and worth paying for.

## Product Flow

1. A seller chooses a paid plan through Stripe.
2. Gavel collects item details and prepares voice-driven auction assets.
3. ElevenLabs powers narration, voice design, and the live auctioneer experience.
4. The buyer experiences the auction as a story, not just a listing.
5. When the lot closes, Stripe moves the winner into checkout immediately.

## Technical Overview

### Stripe

Stripe is used in two monetized parts of the product:

- Seller checkout: paid listing plans on `/sell`
- Winner checkout: post-auction payment flow on `/winner/[id]`

The demo also uses Stripe test mode so judges can see the entire flow end to end.

### ElevenLabs

ElevenLabs powers the voice layer across the product:

- Conversational seller interview setup
- Voice design for item-specific narration
- Text-to-speech narration for listing stories
- Live AI auctioneer experience in the auction room

## Demo Flow For Judges

If you want the shortest path to the core demo, show this sequence:

1. Seller opens `/sell` and chooses a paid plan.
2. Stripe Checkout shows the paid seller flow.
3. Open `/auctions/vintage-rolex-1965` for the live auction demo.
4. Let the AI auctioneer run through the bidding sequence.
5. End on the winner payment flow and Stripe checkout.

Test card for Stripe sandbox:

- Card number: `4242 4242 4242 4242`
- Any future expiry date
- Any CVC

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Stripe
- ElevenLabs
- SQLite for local runtime storage

## Local Setup

Install dependencies:

```bash
pnpm install
```

Create `.env.local` with the keys you need:

```bash
STRIPE_SECRET_KEY=sk_test_...
ELEVENLABS_API_KEY=...
NEXT_PUBLIC_DEMO=true

# Optional ElevenLabs public config
NEXT_PUBLIC_ELEVENLABS_SELLER_AGENT_ID=
NEXT_PUBLIC_ELEVENLABS_AUCTIONEER_AGENT_ID=
NEXT_PUBLIC_ELEVENLABS_AUCTIONEER_VOICE_ID=
NEXT_PUBLIC_ELEVENLABS_STORYTELLER_VOICE_ID=
ELEVENLABS_TTS_MODEL=eleven_v3

# Optional Gemini story generation config
GEMINI_API_KEY=
# or GOOGLE_CLOUD_API_KEY=
# or GOOGLE_API_KEY=
GEMINI_TEXT_MODEL=gemini-2.5-pro
GEMINI_TEXT_FAST_MODEL=gemini-2.5-flash
```

Start the app:

```bash
pnpm dev
```

Production build check:

```bash
pnpm build
pnpm start -- --port 3110
```

## Useful Routes

- `/` - landing page
- `/sell` - seller listing and plan checkout
- `/sell/success` - seller post-payment flow
- `/auctions` - auction index
- `/auctions/vintage-rolex-1965` - main demo auction
- `/winner/vintage-rolex-1965?amount=85000` - winner checkout demo

## Repo Notes

- Local database state is stored in `data/gavel.sqlite`.
- Generated narration/audio files may be written to `data/generated-audio` and `public/generated-audio` during development.
- Demo assets under `public/demo/audio` and `src/data/demo-assets.json` are part of the experience and should remain versioned.
