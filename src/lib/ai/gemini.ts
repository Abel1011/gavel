import "server-only";

import { GoogleGenAI, type Schema } from "@google/genai";

const DEFAULT_TEXT_MODEL = process.env.GEMINI_TEXT_MODEL ?? "gemini-2.5-pro";
const FAST_TEXT_MODEL =
  process.env.GEMINI_TEXT_FAST_MODEL ?? "gemini-2.5-flash";

export const GEMINI_MODELS = {
  default: DEFAULT_TEXT_MODEL,
  fast: FAST_TEXT_MODEL,
} as const;

export type GeminiModelName = keyof typeof GEMINI_MODELS | string;

export interface GenerateGeminiTextOptions {
  prompt: string;
  systemInstruction?: string;
  model?: GeminiModelName;
  temperature?: number;
  maxOutputTokens?: number;
  topP?: number;
  topK?: number;
}

export interface GenerateGeminiJsonOptions<T>
  extends GenerateGeminiTextOptions {
  schema?: Schema;
}

interface GeminiRequestConfig extends GenerateGeminiTextOptions {
  responseMimeType?: "application/json";
  responseSchema?: Schema;
}

let geminiClient: GoogleGenAI | null = null;

export function getGeminiApiKey() {
  return (
    process.env.GEMINI_API_KEY ??
    process.env.GOOGLE_CLOUD_API_KEY ??
    process.env.GOOGLE_API_KEY ??
    null
  );
}

export function isGeminiConfigured() {
  return Boolean(getGeminiApiKey());
}

export function getGeminiClient() {
  if (!geminiClient) {
    const apiKey = getGeminiApiKey();

    if (!apiKey) {
      throw new Error(
        "Missing GEMINI_API_KEY, GOOGLE_CLOUD_API_KEY, or GOOGLE_API_KEY for Gemini Vertex AI access."
      );
    }

    geminiClient = new GoogleGenAI({
      vertexai: true,
      apiKey,
    });
  }

  return geminiClient;
}

function resolveGeminiModel(model?: GeminiModelName) {
  if (!model || model === "default") {
    return GEMINI_MODELS.default;
  }

  if (model === "fast") {
    return GEMINI_MODELS.fast;
  }

  return model;
}

function buildGeminiConfig(options: GeminiRequestConfig) {
  const config: {
    systemInstruction?: string;
    temperature?: number;
    maxOutputTokens?: number;
    topP?: number;
    topK?: number;
    responseMimeType?: "application/json";
    responseSchema?: Schema;
  } = {};

  if (options.systemInstruction) {
    config.systemInstruction = options.systemInstruction;
  }

  if (options.temperature !== undefined) {
    config.temperature = options.temperature;
  }

  if (options.maxOutputTokens !== undefined) {
    config.maxOutputTokens = options.maxOutputTokens;
  }

  if (options.topP !== undefined) {
    config.topP = options.topP;
  }

  if (options.topK !== undefined) {
    config.topK = options.topK;
  }

  if (options.responseMimeType) {
    config.responseMimeType = options.responseMimeType;
  }

  if (options.responseSchema) {
    config.responseSchema = options.responseSchema;
  }

  return Object.keys(config).length > 0 ? config : undefined;
}

async function requestGeminiText(options: GeminiRequestConfig) {
  const model = resolveGeminiModel(options.model);
  const response = await getGeminiClient().models.generateContent({
    model,
    contents: options.prompt,
    config: buildGeminiConfig(options),
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error(`Gemini returned no text for model ${model}.`);
  }

  return text;
}

function stripJsonCodeFences(value: string) {
  return value
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function extractJsonBlock(value: string) {
  const objectStart = value.indexOf("{");
  const objectEnd = value.lastIndexOf("}");

  if (objectStart !== -1 && objectEnd > objectStart) {
    return value.slice(objectStart, objectEnd + 1);
  }

  const arrayStart = value.indexOf("[");
  const arrayEnd = value.lastIndexOf("]");

  if (arrayStart !== -1 && arrayEnd > arrayStart) {
    return value.slice(arrayStart, arrayEnd + 1);
  }

  return value;
}

function repairCommonJsonIssues(value: string) {
  return value
    .replace(/^\uFEFF/, "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/,\s*([}\]])/g, "$1")
    .replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_-]*)(\s*:)/g, '$1"$2"$3')
    .trim();
}

function parseGeminiJsonResponse<T>(text: string) {
  const attempts = [
    text,
    stripJsonCodeFences(text),
    extractJsonBlock(stripJsonCodeFences(text)),
    repairCommonJsonIssues(extractJsonBlock(stripJsonCodeFences(text))),
  ];

  let lastError: Error | null = null;

  for (const candidate of attempts) {
    try {
      return JSON.parse(candidate) as T;
    } catch (error) {
      lastError = error as Error;
    }
  }

  throw new Error(
    `Gemini returned invalid JSON: ${lastError?.message ?? "unknown parse error"}`
  );
}

export async function generateGeminiText(
  options: GenerateGeminiTextOptions
) {
  return requestGeminiText(options);
}

export async function generateGeminiTextFast(
  options: Omit<GenerateGeminiTextOptions, "model">
) {
  return requestGeminiText({
    ...options,
    model: "fast",
  });
}

export async function generateGeminiJson<T>(
  options: GenerateGeminiJsonOptions<T>
) {
  const text = await requestGeminiText({
    ...options,
    responseMimeType: "application/json",
    responseSchema: options.schema,
  });

  return parseGeminiJsonResponse<T>(text);
}

export type { Schema as GeminiSchema };