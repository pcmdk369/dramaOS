import { NextRequest, NextResponse } from "next/server";
import { buildStoryPackage, validateProject } from "@/lib/story-architect/engine";
import type { StoryProjectInput } from "@/lib/story-architect/types";

export const runtime = "nodejs";
const MAX_BODY_BYTES = 32 * 1024;

export async function POST(request: NextRequest) {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  let rawBody: string;
  try { rawBody = await request.text(); } catch {
    return NextResponse.json({ error: "Unable to read request body." }, { status: 400 });
  }
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  let body: Partial<StoryProjectInput>;
  try {
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
    }
    body = parsed as Partial<StoryProjectInput>;
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const errors = validateProject(body);
  if (errors.length) return NextResponse.json({ error: "Project validation failed.", details: errors }, { status: 422 });

  const draft = buildStoryPackage(body as StoryProjectInput);
  const endpoint = process.env.STORY_AI_BASE_URL;
  const key = process.env.STORY_AI_API_KEY;
  const model = process.env.STORY_AI_MODEL;
  const gatewaySecret = process.env.STORY_AI_GATEWAY_SECRET;
  const gatewayToken = request.headers.get("x-story-architect-gateway");

  // Prevent an unauthenticated public endpoint from consuming paid model credits.
  // Enable only behind a verified authenticated/rate-limited gateway.
  if (!endpoint || !key || !model || !gatewaySecret || gatewayToken !== gatewaySecret || process.env.STORY_AI_ALLOW_GATEWAY_GENERATION !== "true") {
    const notice = endpoint && key && model
      ? "AI provider is configured but generation requires a trusted gateway secret and authenticated, rate-limited gateway. Returned a planning template."
      : "AI provider is not configured. This is a structured planning template, not a finished AI-written screenplay.";
    return NextResponse.json({ ...draft, mode: "template", notice });
  }

  try {
    const response = await fetch(endpoint.replace(/\/$/, "") + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(45_000),
      body: JSON.stringify({
        model,
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You are a professional vertical-drama story architect. Return valid JSON matching the StoryPackage shape. Preserve the project settings and exact episode count. Write original causal story beats, character motivations, clue provenance, playable scene action, dialogue, camera directions and production prompts. Do not claim continuity has been verified unless you provide evidence." },
          { role: "user", content: JSON.stringify({ project: draft.project, requiredShape: draft, instructions: "Expand the planning scaffold into a coherent, detailed story package. Keep all episode and scene counts and preserve runtime allocation." }) }
        ]
      })
    });
    if (!response.ok) throw new Error(`Provider returned HTTP ${response.status}`);
    const payload: unknown = await response.json();
    const content = (payload as { choices?: { message?: { content?: string } }[] })?.choices?.[0]?.message?.content;
    if (!content || content.length > 2_000_000) throw new Error("Provider response was empty or exceeded the output limit.");
    const generated: unknown = JSON.parse(content);
    if (!generated || typeof generated !== "object") throw new Error("Provider response was not a JSON object.");
    const result = generated as Partial<typeof draft>;
    if (!result.project || result.project.episodeCount !== draft.project.episodeCount ||
        !Array.isArray(result.episodes) || result.episodes.length !== draft.project.episodeCount ||
        !result.bible || !Array.isArray(result.characters) ||
        !result.episodes.every(ep => Array.isArray(ep.scenes) && ep.scenes.length >= 1)) {
      throw new Error("Provider response failed story-package structure validation.");
    }
    return NextResponse.json({ ...result, mode: "ai", generatedAt: new Date().toISOString() });
  } catch (error) {
    return NextResponse.json({
      ...draft,
      mode: "template-fallback",
      notice: error instanceof Error ? error.message : "Provider failed. Returned a safe planning template."
    });
  }
}
