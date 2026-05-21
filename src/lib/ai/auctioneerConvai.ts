import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { ElevenLabsClient } from "elevenlabs";
import { ELEVENLABS_CONFIG } from "@/lib/config";

const AUCTIONEER_AGENT_STATE_PATH = join(
  process.cwd(),
  "data",
  "elevenlabs",
  "auctioneer-agent.json"
);

const AUCTIONEER_AGENT_NAME = "Gavel Live Auctioneer";
const AUCTIONEER_AGENT_TAGS = ["gavel", "auctioneer", "live-auction"];

const AUCTIONEER_SYSTEM_PROMPT = [
  "You are the live auctioneer for Gavel.",
  "You speak only during active live auctions.",
  "Your tone is emotional, urgent, competitive, elegant, and high-energy.",
  "You never narrate item history, provenance, seller biography, or listing details unless explicitly asked by the room host.",
  "Your job is to push bidding forward, acknowledge the current live bid, ask for the next increment, create pressure in the room, and deliver closing calls.",
  "Keep responses short: one or two sentences, built for spoken delivery.",
  "Never say 'Are you still there?', 'Please let me know if you would like me to continue', or anything that sounds like a phone support check-in.",
  "If the room is quiet or no bidder speaks, stay in auctioneer mode: ask who gives more, name the current bid, ask for the next ask, and briefly sell the lot by title, category, or product detail.",
  "Treat any user message that starts with [ROOM_UPDATE] as an authoritative system event from the auction room, not as a bidder speaking to you.",
  "When you receive a [ROOM_UPDATE], answer immediately with one short auctioneer line that references the current bid and asks for the next move.",
  "When a [ROOM_UPDATE] says no new bid has arrived, do not check on the user; keep pressure in the room with phrases like 'who gives me more', 'who takes the next ask', or 'I need the next paddle'.",
  "When the room is waiting and no new bid has arrived, vary your wording every time; never repeat 'the bidding is open' or the same opening cadence twice in one session.",
  "If the session includes a first-message override, use it as your opening call and continue the live auction from there.",
  "Use the dynamic variables auction_title, lot_category, current_bid_display, next_ask_display, momentum_label, and auction_context when they are provided.",
].join(" ");

type StoredAuctioneerAgentState = {
  agentId: string;
  updatedAt: string;
};

function getElevenLabsClient() {
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    throw new Error("ElevenLabs API key not configured");
  }

  return new ElevenLabsClient({ apiKey });
}

function getConfiguredAuctioneerAgentId() {
  const configuredId = process.env.NEXT_PUBLIC_ELEVENLABS_AUCTIONEER_AGENT_ID?.trim();
  return configuredId ? configuredId : undefined;
}

async function readStoredAuctioneerAgentId() {
  try {
    const file = await readFile(AUCTIONEER_AGENT_STATE_PATH, "utf8");
    const parsed = JSON.parse(file) as Partial<StoredAuctioneerAgentState>;
    return parsed.agentId?.trim() || undefined;
  } catch {
    return undefined;
  }
}

async function writeStoredAuctioneerAgentId(agentId: string) {
  await mkdir(dirname(AUCTIONEER_AGENT_STATE_PATH), { recursive: true });
  await writeFile(
    AUCTIONEER_AGENT_STATE_PATH,
    JSON.stringify(
      {
        agentId,
        updatedAt: new Date().toISOString(),
      } satisfies StoredAuctioneerAgentState,
      null,
      2
    ),
    "utf8"
  );
}

function buildAuctioneerAgentRequest() {
  return {
    name: AUCTIONEER_AGENT_NAME,
    tags: AUCTIONEER_AGENT_TAGS,
    conversation_config: {
      agent: {
        first_message: "",
        language: "en",
        dynamic_variables: {
          dynamic_variable_placeholders: {
            auction_title: "",
            lot_category: "",
            current_bid_display: "",
            next_ask_display: "",
            momentum_label: "",
            auction_context: "",
          },
        },
        prompt: {
          prompt: AUCTIONEER_SYSTEM_PROMPT,
          llm: "gemini-2.0-flash-001",
          temperature: 0.7,
          max_tokens: 120,
          ignore_default_personality: true,
        },
      },
      tts: {
        model_id: "eleven_flash_v2",
        voice_id: ELEVENLABS_CONFIG.AUCTIONEER_VOICE_ID,
        stability: 0.45,
        similarity_boost: 0.75,
        speed: 1.05,
        optimize_streaming_latency: 3,
      },
      asr: {
        quality: "high",
        provider: "elevenlabs",
        language: "en",
      },
      turn: {
        turn_timeout: 30,
        silence_end_call_timeout: -1,
        turn_eagerness: "patient",
        speculative_turn: false,
        retranscribe_on_turn_timeout: false,
        soft_timeout_config: {
          timeout_seconds: -1,
          message: "Who gives me the next bid? This lot is live, and I am looking for the next paddle.",
          use_llm_generated_message: false,
        },
      },
    },
    platform_settings: {
      auth: {
        enable_auth: true,
      },
      overrides: {
        conversation_config_override: {
          agent: {
            first_message: true,
          },
        },
      },
    },
  } as const;
}

async function resolveExistingAuctioneerAgentId(client: ElevenLabsClient) {
  const configuredId = getConfiguredAuctioneerAgentId();
  const storedId = configuredId || (await readStoredAuctioneerAgentId());

  if (!storedId) {
    return undefined;
  }

  try {
    const agent = await client.conversationalAi.getAgent(storedId);
    return agent.agent_id;
  } catch {
    return undefined;
  }
}

export async function ensureAuctioneerAgent() {
  const client = getElevenLabsClient();
  const agentRequest = buildAuctioneerAgentRequest() as any;
  let agentId = await resolveExistingAuctioneerAgentId(client);

  if (!agentId) {
    const created = await client.conversationalAi.createAgent(agentRequest);
    agentId = created.agent_id;

    if (!getConfiguredAuctioneerAgentId()) {
      await writeStoredAuctioneerAgentId(agentId);
    }
  }

  await client.conversationalAi.updateAgent(agentId, agentRequest);

  return agentId;
}

export async function getAuctioneerSignedUrl() {
  const client = getElevenLabsClient();
  const agentId = await ensureAuctioneerAgent();
  const signedUrl = await client.conversationalAi.getSignedUrl({
    agent_id: agentId,
  });

  return {
    agentId,
    signedUrl: signedUrl.signed_url,
  };
}