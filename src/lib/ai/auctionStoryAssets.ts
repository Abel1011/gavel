import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { ElevenLabsClient } from "elevenlabs";
import {
  buildGeneratedAuctionAudioUrl,
  getGeneratedAuctionAudioDir,
} from "@/lib/ai/generatedAudio";
import { generateGeminiTextFast, isGeminiConfigured } from "@/lib/ai/gemini";
import { ELEVENLABS_CONFIG } from "@/lib/config";
import type { SellerCheckoutRecord } from "@/lib/sell/storage";

type VoiceProfileResult = {
  voiceName: string;
  voiceDescription: string;
  emotionMarkers: string[];
};

type NarrationScriptResult = {
  narrationScript: string;
};

export interface AuctionStoryAssetsResult {
  storyScript: string;
  storyEmotions: string[];
  voiceDesignPrompt: string;
  voiceId: string;
  voiceName: string;
  audioStoryUrl: string;
  assetsGeneratedAt: string;
}

function requireElevenLabsApiKey() {
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Missing ELEVENLABS_API_KEY. Add it to .env.local to generate narration audio."
    );
  }

  return apiKey;
}

function createElevenLabsClient() {
  return new ElevenLabsClient({ apiKey: requireElevenLabsApiKey() });
}

function buildListingContext(checkout: SellerCheckoutRecord) {
  return [
    `Item title: ${checkout.itemTitle ?? "Untitled lot"}`,
    `Category: ${checkout.category ?? "General collectible"}`,
    `Seller display name: ${checkout.sellerDisplayName ?? checkout.customerEmail ?? "Anonymous consignor"}`,
    `Starting price: ${checkout.startingPrice ?? 0}`,
    `Product description: ${checkout.productDescription ?? "Not provided"}`,
    `Product story: ${checkout.productStory ?? "Not provided"}`,
  ].join("\n");
}

function normalizeVoiceName(value: string, sessionId: string) {
  const base = value.replace(/[^a-zA-Z0-9 -]/g, " ").replace(/\s+/g, " ").trim();
  const trimmed = (base || "Gavel Narrator").slice(0, 30).trim();
  return `${trimmed} ${sessionId.slice(-6)}`.trim();
}

function normalizeEmotionMarker(value: string) {
  const core = value
    .trim()
    .replace(/^\[/, "")
    .replace(/\]$/, "")
    .replace(/[^a-zA-Z0-9 -]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  return core ? `[${core}]` : null;
}

function normalizeEmotionMarkers(values: string[]) {
  const unique = new Set<string>();

  for (const value of values) {
    const marker = normalizeEmotionMarker(value);

    if (marker) {
      unique.add(marker);
    }
  }

  const normalized = [...unique].slice(0, 6);
  return normalized.length > 0
    ? normalized
    : ["[reverent]", "[warm]", "[cinematic]"];
}

function stripMarkdownFences(value: string) {
  return value
    .replace(/^```(?:json|text)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function parseVoiceProfileText(
  text: string,
  sessionId: string
): VoiceProfileResult {
  const cleaned = stripMarkdownFences(text);
  const voiceName =
    cleaned.match(/^VOICE_NAME:\s*(.+)$/im)?.[1]?.trim() ?? "Gavel Narrator";
  const voiceDescription =
    cleaned.match(/^VOICE_DESCRIPTION:\s*([\s\S]+?)(?:\n[A-Z_]+:|$)/im)?.[1]?.trim() ??
    "A refined, warm, cinematic auction narrator with measured pacing and elegant authority.";
  const emotionMarkersLine =
    cleaned.match(/^EMOTION_MARKERS:\s*(.+)$/im)?.[1]?.trim() ?? "";

  return {
    voiceName: normalizeVoiceName(voiceName, sessionId),
    voiceDescription,
    emotionMarkers: normalizeEmotionMarkers(
      emotionMarkersLine
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean)
    ),
  };
}

function extractNarrationScript(text: string) {
  const cleaned = stripMarkdownFences(text).replace(
    /^NARRATION_SCRIPT:\s*/i,
    ""
  );

  return cleaned.trim();
}

function sanitizeNarrationForTts(script: string) {
  return script
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\(([^)]+)\)/g, " ")
    .replace(/^[\-•]\s+/gm, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

async function readAudioStream(stream: Readable) {
  const chunks: Buffer[] = [];

  for await (const chunk of stream) {
    if (typeof chunk === "string") {
      chunks.push(Buffer.from(chunk));
      continue;
    }

    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  return Buffer.concat(chunks);
}

async function generateVoiceProfile(checkout: SellerCheckoutRecord) {
  const response = await generateGeminiTextFast({
    temperature: 0.4,
    maxOutputTokens: 220,
    systemInstruction:
      "You create premium auction voice concepts for narrated product stories.",
    prompt: [
      "Create an ElevenLabs-compatible voice profile for this auction lot.",
      "Keep the output in English.",
      "voiceDescription must focus only on how the narrator should sound: age impression, accent, timbre, pace, emotional color, and delivery style.",
      "Return exactly 3 lines and nothing else.",
      "Line 1: VOICE_NAME: <short premium name under 30 characters>",
      "Line 2: VOICE_DESCRIPTION: <one concise sentence, max 35 words>",
      "Line 3: EMOTION_MARKERS: [marker one], [marker two], [marker three]",
      "Make the voice feel premium, cinematic, and suitable for a live auction reveal.",
      "",
      buildListingContext(checkout),
    ].join("\n"),
  });

  return parseVoiceProfileText(response, checkout.sessionId);
}

async function generateNarrationScript(
  checkout: SellerCheckoutRecord,
  voiceProfile: VoiceProfileResult
) {
  const response = await generateGeminiTextFast({
    temperature: 0.7,
    maxOutputTokens: 700,
    systemInstruction:
      "You write short premium auctioneer scripts.",
    prompt: [
      "Write the final narrated story script for this auction lot.",
      "Write in polished English for an AI auctioneer speaking to a live audience.",
      "Length target: 120 to 180 words.",
      "Use the emotion markers naturally inside the script. Keep the exact bracket format.",
      "Do not use bullet points. Do not use stage directions in parentheses. Do not mention being an AI.",
      "Return only the final script text. No JSON. No markdown fences. No title.",
      `Voice design reference: ${voiceProfile.voiceDescription}`,
      `Allowed emotion markers: ${voiceProfile.emotionMarkers.join(", ")}`,
      "",
      buildListingContext(checkout),
    ].join("\n"),
  });

  const sanitized = sanitizeNarrationForTts(extractNarrationScript(response));

  if (voiceProfile.emotionMarkers.some((marker) => sanitized.includes(marker))) {
    return sanitized;
  }

  return `${voiceProfile.emotionMarkers[0]} ${sanitized}`;
}

async function createDesignedVoiceOrFallback(
  client: ElevenLabsClient,
  voiceProfile: VoiceProfileResult
) {
  try {
    const previewResponse = await client.textToVoice.createPreviews({
      voice_description: voiceProfile.voiceDescription,
      auto_generate_text: true,
      output_format: "mp3_44100_128",
      guidance_scale: 5,
      quality: 0.8,
    });

    const selectedPreview = previewResponse.previews[0];

    if (!selectedPreview) {
      throw new Error("ElevenLabs returned no designed voice previews.");
    }

    const createdVoice = await client.textToVoice.createVoiceFromPreview({
      voice_name: voiceProfile.voiceName,
      voice_description: voiceProfile.voiceDescription,
      generated_voice_id: selectedPreview.generated_voice_id,
      played_not_selected_voice_ids: previewResponse.previews
        .slice(1)
        .map((preview) => preview.generated_voice_id),
      labels: {
        app: "gavel",
        origin: "seller-story",
      },
    });

    return {
      voiceId: createdVoice.voice_id,
      voiceName: createdVoice.name ?? voiceProfile.voiceName,
    };
  } catch {
    return {
      voiceId: ELEVENLABS_CONFIG.STORYTELLER_VOICE_ID,
      voiceName: "Gavel Storyteller",
    };
  }
}

async function synthesizeStoryAudio(
  client: ElevenLabsClient,
  voiceId: string,
  script: string
) {
  const audioStream = await client.textToSpeech.convert(voiceId, {
    text: script,
    model_id: ELEVENLABS_CONFIG.TTS_MODEL,
    output_format: "mp3_44100_128",
  });

  return readAudioStream(audioStream);
}

async function saveStoryAudioFile(
  checkout: SellerCheckoutRecord,
  buffer: Buffer,
  assetsGeneratedAt: string
) {
  const lotId = checkout.auctionId ?? checkout.sessionId;
  const outputDir = getGeneratedAuctionAudioDir(lotId);
  const outputFileName = `story-${assetsGeneratedAt.replace(/[:.]/g, "-")}.mp3`;
  const absolutePath = join(outputDir, outputFileName);

  await mkdir(outputDir, { recursive: true });
  await writeFile(absolutePath, buffer);

  return buildGeneratedAuctionAudioUrl(lotId, outputFileName);
}

export async function generateAuctionStoryAssets(
  checkout: SellerCheckoutRecord
): Promise<AuctionStoryAssetsResult> {
  if (!isGeminiConfigured()) {
    throw new Error(
      "Gemini is not configured. Add GEMINI_API_KEY, GOOGLE_CLOUD_API_KEY, or GOOGLE_API_KEY to generate narration assets."
    );
  }

  const client = createElevenLabsClient();
  const voiceProfile = await generateVoiceProfile(checkout);
  const storyScript = await generateNarrationScript(checkout, voiceProfile);
  const designedVoice = await createDesignedVoiceOrFallback(client, voiceProfile);
  const audioBuffer = await synthesizeStoryAudio(
    client,
    designedVoice.voiceId,
    storyScript
  );
  const assetsGeneratedAt = new Date().toISOString();
  const audioStoryUrl = await saveStoryAudioFile(
    checkout,
    audioBuffer,
    assetsGeneratedAt
  );

  return {
    storyScript,
    storyEmotions: voiceProfile.emotionMarkers,
    voiceDesignPrompt: voiceProfile.voiceDescription,
    voiceId: designedVoice.voiceId,
    voiceName: designedVoice.voiceName,
    audioStoryUrl,
    assetsGeneratedAt,
  };
}