import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { GENERATED_AUDIO_ROOT } from "@/lib/ai/generatedAudio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function hasInvalidSegments(segments: string[]) {
  return segments.some(
    (segment) =>
      !segment ||
      segment === "." ||
      segment === ".." ||
      segment.includes("\\") ||
      segment.includes(":")
  );
}

async function readFirstAvailable(paths: string[]) {
  for (const filePath of paths) {
    try {
      return await readFile(filePath);
    } catch {
      continue;
    }
  }

  return null;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ segments: string[] }> }
) {
  const { segments } = await params;

  if (!segments || segments.length === 0 || hasInvalidSegments(segments)) {
    return NextResponse.json({ error: "Invalid audio path" }, { status: 400 });
  }

  const relativePath = join(...segments);
  const audioBuffer = await readFirstAvailable([
    join(GENERATED_AUDIO_ROOT, relativePath),
    join(process.cwd(), "public", "generated-audio", relativePath),
  ]);

  if (!audioBuffer) {
    return NextResponse.json({ error: "Audio file not found" }, { status: 404 });
  }

  return new NextResponse(audioBuffer, {
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "public, max-age=3600",
    },
  });
}