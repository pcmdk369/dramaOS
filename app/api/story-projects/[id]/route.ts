import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: Context) {
  return withOwnedProject(context, async (supabase, id, ownerId) => {
    const { data, error } = await supabase.from("story_projects").select("*").eq("id", id).eq("owner_id", ownerId).single();
    if (error) throw error;
    return NextResponse.json({ project: data }, { headers: { "Cache-Control": "private, no-store" } });
  });
}

export async function PATCH(request: NextRequest, context: Context) {
  let body: { title?: string; premise?: string; settings?: unknown; storyPackage?: unknown; status?: "draft" | "in_review" | "approved" | "archived" };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 }); }
  const update: Record<string, unknown> = {};
  if (typeof body.title === "string") update.title = body.title.slice(0, 120);
  if (typeof body.premise === "string") update.premise = body.premise.slice(0, 5000);
  if (body.settings !== undefined) update.settings = body.settings;
  if (body.storyPackage !== undefined) update.story_package = body.storyPackage;
  if (body.status && ["draft","in_review","approved","archived"].includes(body.status)) update.status = body.status;
  if (!Object.keys(update).length) return NextResponse.json({ error: "No valid update fields supplied." }, { status: 400 });
  return withOwnedProject(context, async (supabase, id, ownerId) => {
    const { data, error } = await supabase.from("story_projects").update(update).eq("id", id).eq("owner_id", ownerId).select("id,title,premise,status,updated_at").single();
    if (error) throw error;
    return NextResponse.json({ project: data }, { headers: { "Cache-Control": "private, no-store" } });
  });
}

export async function DELETE(_request: NextRequest, context: Context) {
  return withOwnedProject(context, async (supabase, id, ownerId) => {
    const { error } = await supabase.from("story_projects").delete().eq("id", id).eq("owner_id", ownerId);
    if (error) throw error;
    return NextResponse.json({ deleted: true });
  });
}

async function withOwnedProject(context: Context, action: (supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>, id: string, ownerId: string) => Promise<NextResponse>) {
  try {
    const { id } = await context.params;
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    return await action(supabase, id, user.id);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Project operation failed." }, { status: 503 });
  }
}
