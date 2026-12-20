import { NextRequest, NextResponse } from "next/server";
import { buildStoryPackage, validateProject } from "@/lib/story-architect/engine";
import type { StoryProjectInput } from "@/lib/story-architect/types";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  let body: Partial<StoryProjectInput>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const errors = validateProject(body);
  if (errors.length) return NextResponse.json({ error: "Project validation failed.", details: errors }, { status: 422 });
  const draft = buildStoryPackage(body as StoryProjectInput);
  const endpoint = process.env.STORY_AI_BASE_URL;
  const key = process.env.STORY_AI_API_KEY;
  const model = process.env.STORY_AI_MODEL;
  if (!endpoint || !key || !model) {
    return NextResponse.json({ ...draft, mode: "template", notice: "AI provider is not configured. This is a structured planning draft, not a finished AI-written screenplay." });
  }
  try {
    const response = await fetch(endpoint.replace(/\/$/, "") + "/chat/completions", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, temperature: 0.7, response_format: { type: "json_object" }, messages: [
        { role: "system", content: "You are a professional vertical-drama story architect. Return valid JSON matching the StoryPackage shape. Preserve project settings, create original causal story beats, character motivations, clue provenance, scene dialogue, camera directions and production prompts. Do not invent production capabilities. Keep each episode within the requested runtime." },
        { role: "user", content: JSON.stringify({ project: draft.project, requiredShape: draft, instructions: "Expand this planning scaffold into a coherent production-ready story package. Preserve exact episode count and scene structure." }) }
      ] })
    });
    if (!response.ok) throw new Error(`Provider returned HTTP ${response.status}`);
    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error("Provider returned an empty completion.");
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.episodes) || parsed.episodes.length !== draft.project.episodeCount) throw new Error("Provider response failed episode-count validation.");
    return NextResponse.json({ ...parsed, mode: "ai", generatedAt: new Date().toISOString() });
  } catch (error) {
    return NextResponse.json({ ...draft, mode: "template-fallback", notice: error instanceof Error ? error.message : "AI provider failed. Returned a safe planning scaffold." });
  }
}
