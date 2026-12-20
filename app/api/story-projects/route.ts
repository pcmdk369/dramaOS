import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateProject } from "@/lib/story-architect/engine";
import type { StoryProjectInput, StoryPackage } from "@/lib/story-architect/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const { data, error } = await supabase.from("story_projects")
      .select("id,title,premise,settings,status,created_at,updated_at")
      .eq("owner_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    return NextResponse.json({ projects: data ?? [] }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load projects." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  let body: { project?: Partial<StoryProjectInput>; storyPackage?: StoryPackage };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 }); }
  const errors = validateProject(body.project ?? {});
  if (errors.length) return NextResponse.json({ error: "Project validation failed.", details: errors }, { status: 422 });
  if (!body.storyPackage || body.storyPackage.project.title !== body.project?.title) {
    return NextResponse.json({ error: "A matching generated story package is required." }, { status: 422 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const { data, error } = await supabase.from("story_projects").insert({
      owner_id: user.id,
      title: body.project!.title,
      premise: body.project!.premise,
      settings: body.project,
      story_package: body.storyPackage,
      status: "draft"
    }).select("id,title,premise,status,created_at,updated_at").single();
    if (error) throw error;
    return NextResponse.json({ project: data }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save project." }, { status: 503 });
  }
}
