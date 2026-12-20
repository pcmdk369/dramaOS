"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { StoryPackage } from "@/lib/story-architect/types";
import { moduleCompletion, STORY_MODULES } from "@/lib/story-architect/modules";
import { toHtml, toMarkdown, toPlainText } from "@/lib/story-architect/exporters";
import { buildModulePromptPack } from "@/lib/story-architect/prompts";

const field = "w-full rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-violet-400";
type SavedProject = { id: string; title: string; updated_at: string };
export default function StoryArchitectPage() {
  const [title, setTitle] = useState("The Unseen Message");
  const [premise, setPremise] = useState("A night-shift archivist receives messages describing events before they happen, each message revealing a connection to a disappearance.");
  const [episodeCount, setEpisodeCount] = useState(50);
  const [durationSeconds, setDurationSeconds] = useState(75);
  const [visualStyle, setVisualStyle] = useState("cinematic-realistic");
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<StoryPackage | null>(null);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/story-projects").then(async response => {
      if (!response.ok) return null;
      return response.json();
    }).then(data => { if (active && data?.projects) setSavedProjects(data.projects); }).catch(() => {});
    return () => { active = false; };
  }, []);

  async function generate() {
    setLoading(true); setError(""); setResult(null);
    try {
      const response = await fetch("/api/story-architect", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, premise, genre: "drama-mystery", format: "vertical-short-drama", episodeCount, durationSeconds, visualStyle, language, audience: "Global audience", platform: "TikTok, Reels, Shorts" })
      });
      const data = await response.json();
      if (!response.ok) throw new Error((data.details || [data.error]).join(" "));
      setResult(data);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to generate project."); }
    finally { setLoading(false); }
  }

  function download(format: "json" | "md" | "txt" | "html") {
    if (!result) return;
    const content = format === "json" ? JSON.stringify(result, null, 2)
      : format === "md" ? toMarkdown(result)
      : format === "txt" ? toPlainText(result)
      : toHtml(result);
    const mime = format === "json" ? "application/json" : format === "html" ? "text/html" : "text/plain";
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${result.project.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "story-package"}.${format}`;
    a.click(); URL.revokeObjectURL(url);
  }

  async function saveProject() {
    if (!result) return;
    setSaveBusy(true); setSaveMessage("");
    try {
      const response = await fetch("/api/story-projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ project: result.project, storyPackage: result }) });
      const data = await response.json();
      if (response.status === 401) throw new Error("Sign in first to save projects.");
      if (!response.ok) throw new Error(data.error || "Project could not be saved.");
      setSaveMessage("Project saved to your account.");
      const list = await fetch("/api/story-projects");
      if (list.ok) setSavedProjects((await list.json()).projects ?? []);
    } catch (error) { setSaveMessage(error instanceof Error ? error.message : "Save failed."); }
    finally { setSaveBusy(false); }
  }

  async function loadSavedProject(id: string) {
    setSaveMessage("");
    try {
      const response = await fetch(`/api/story-projects/${id}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load project.");
      setResult(data.project.story_package as StoryPackage);
      setSaveMessage("Saved project loaded.");
    } catch (error) { setSaveMessage(error instanceof Error ? error.message : "Load failed."); }
  }

  async function deleteSavedProject(id: string) {
    if (!window.confirm("Delete this saved project?")) return;
    const response = await fetch(`/api/story-projects/${id}`, { method: "DELETE" });
    if (response.ok) setSavedProjects(items => items.filter(item => item.id !== id));
    else setSaveMessage("Could not delete this project.");
  }

  function downloadPromptPack() {
    if (!result) return;
    const pack = buildModulePromptPack(result.project, result);
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${result.project.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "story"}-12-module-prompts.json`;
    a.click(); URL.revokeObjectURL(url);
  }

  const completion = result ? moduleCompletion(result) : null;
  const completeCount = completion ? Object.values(completion).filter(Boolean).length : 0;

  return <main className="mx-auto min-h-screen max-w-6xl px-5 py-10 text-white">
    <div className="mb-8"><p className="text-xs uppercase tracking-[.25em] text-violet-300">Drama OS / Production Suite</p><h1 className="mt-2 text-3xl font-semibold">Story Architect</h1><p className="mt-2 max-w-2xl text-sm text-zinc-400">Create a series bible, character framework, episode plan, scene breakdowns and production prompts.</p></div>
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <section className="h-fit space-y-4 rounded-2xl border border-white/10 bg-zinc-950 p-5">
        <div className="flex items-center justify-between"><h2 className="font-medium">New series</h2><Link className="text-xs text-violet-300" href="/login">Sign in</Link></div>
        <label className="block text-xs text-zinc-400">Series title<input className={field+" mt-1"} value={title} maxLength={120} onChange={e=>setTitle(e.target.value)}/></label>
        <label className="block text-xs text-zinc-400">Premise<textarea className={field+" mt-1 min-h-28"} value={premise} maxLength={5000} onChange={e=>setPremise(e.target.value)}/></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-zinc-400">Episodes<input className={field+" mt-1"} type="number" min="1" max="100" value={episodeCount} onChange={e=>setEpisodeCount(Number(e.target.value))}/></label>
          <label className="text-xs text-zinc-400">Seconds / ep.<input className={field+" mt-1"} type="number" min="30" max="180" value={durationSeconds} onChange={e=>setDurationSeconds(Number(e.target.value))}/></label>
        </div>
        <label className="block text-xs text-zinc-400">Visual style<select className={field+" mt-1"} value={visualStyle} onChange={e=>setVisualStyle(e.target.value)}><option value="cinematic-realistic">Cinematic realistic</option><option value="stylized-3d">Stylized 3D</option><option value="anime">Anime</option><option value="documentary">Documentary</option></select></label>
        <label className="block text-xs text-zinc-400">Dialogue language<input className={field+" mt-1"} value={language} onChange={e=>setLanguage(e.target.value)}/></label>
        <button onClick={generate} disabled={loading} className="w-full rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-50">{loading ? "Building story package…" : "Generate story package"}</button>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <p className="text-xs text-zinc-500">AI generation requires a trusted gateway. Template mode is available without paid API usage.</p>
        <div className="border-t border-white/10 pt-4">
          <h3 className="text-sm font-medium">Saved projects</h3>
          {savedProjects.length ? (
            <div className="mt-2 space-y-2">
              {savedProjects.map(item=><div key={item.id} className="flex items-center gap-2 rounded-lg border border-white/10 p-2"><button onClick={()=>loadSavedProject(item.id)} className="min-w-0 flex-1 truncate text-left text-xs text-zinc-300">{item.title}</button><button onClick={()=>deleteSavedProject(item.id)} className="text-xs text-red-300">Delete</button></div>)}
            </div>
          ) : (
            <>
              <p className="mt-2 text-xs text-zinc-500">Sign in and save a generated story to build your library.</p>
              {(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) && <p className="mt-2 text-xs text-amber-300">Supabase setup is pending: add URL/key and apply the SQL schema.</p>}
            </>
          )}
        </div>
        <form action="/auth/signout" method="post"><button className="text-xs text-zinc-500 underline">Sign out</button></form>
      </section>
      <section className="rounded-2xl border border-white/10 bg-zinc-950 p-5">
        {!result ? <div className="flex min-h-72 flex-col items-center justify-center text-center"><div className="mb-3 text-4xl text-violet-300">✦</div><h2 className="font-medium">Your story workspace</h2><p className="mt-2 max-w-sm text-sm text-zinc-500">Set the series parameters and generate your first structured production plan.</p></div> : <div>
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-wider text-violet-300">{(result as StoryPackage & {mode?:string}).mode || "draft"} mode</p><h2 className="mt-1 text-xl font-semibold">{result.bible.title}</h2><p className="mt-1 text-sm text-zinc-400">{result.bible.logline}</p></div><div className="flex flex-wrap gap-2"><button onClick={saveProject} disabled={saveBusy} className="rounded-lg border border-violet-400/40 px-3 py-2 text-xs disabled:opacity-50">{saveBusy ? "Saving…" : "Save project"}</button>{(["md","txt","html","json"] as const).map(fmt=><button key={fmt} onClick={()=>download(fmt)} className="rounded-lg border border-white/15 px-3 py-2 text-xs uppercase">Export {fmt}</button>)}<button onClick={downloadPromptPack} className="rounded-lg border border-violet-400/40 px-3 py-2 text-xs">Export 12 prompts</button></div></div>
          {saveMessage && <p role="status" className="mt-3 text-xs text-zinc-300">{saveMessage}</p>}
          {(result as StoryPackage & {notice?:string}).notice && <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">{(result as StoryPackage & {notice?:string}).notice}</p>}
          <div className="mt-5 grid grid-cols-3 gap-2"><Metric label="Episodes" value={result.episodes.length}/><Metric label="Characters" value={result.characters.length}/><Metric label="Structural QC" value={result.quality.score+"%"}/></div>
          <div className="mt-6"><div className="flex items-center justify-between gap-2"><h3 className="font-medium">12-module workflow</h3><span className="text-xs text-zinc-500">{completeCount}/12 structurally present</span></div><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{STORY_MODULES.map(mod=>{const done=completion?.[mod.id] ?? false;return <div key={mod.id} className="rounded-lg border border-white/10 p-2"><p className="text-xs font-medium">{mod.name}</p><p className={done?"mt-1 text-[11px] text-emerald-300":"mt-1 text-[11px] text-zinc-500"}>{done?"Structure present":"Needs content / review"}</p></div>;})}</div></div>
          <div className="mt-6"><h3 className="font-medium">Story bible</h3><p className="mt-2 text-sm text-zinc-300">{result.bible.premise}</p><p className="mt-2 text-sm text-zinc-400">{result.bible.seasonArc}</p><p className="mt-2 text-xs text-zinc-500">Central mystery: {result.bible.centralMystery}</p></div>
          <div className="mt-6"><h3 className="font-medium">Character bible</h3><div className="mt-2 grid gap-2 sm:grid-cols-2">{result.characters.map(c=><div key={c.id} className="rounded-lg border border-white/10 p-3"><p className="text-sm font-medium">{c.name} · {c.role}</p><p className="mt-1 text-xs text-zinc-400">Objective: {c.objective}</p><p className="mt-1 text-xs text-zinc-500">Arc: {c.arc}</p></div>)}</div></div>
          <div className="mt-6"><h3 className="font-medium">Episode roadmap</h3><div className="mt-3 max-h-[520px] space-y-2 overflow-auto pr-1">{result.episodes.map(ep=><details key={ep.number} className="rounded-lg border border-white/10 p-3"><summary className="cursor-pointer text-sm"><span className="mr-2 text-violet-300">{String(ep.number).padStart(2,"0")}</span>{ep.title}</summary><p className="mt-3 text-sm text-zinc-300">{ep.logline}</p><p className="mt-2 text-xs text-zinc-400">{ep.summary}</p><p className="mt-2 text-xs text-zinc-500">Cliffhanger: {ep.cliffhanger}</p>{ep.scenes.map(s=><div key={s.number} className="mt-3 border-l border-violet-500/40 pl-3"><p className="text-xs font-semibold">{s.heading} · {s.durationSeconds}s</p><p className="mt-1 text-xs text-zinc-400">{s.action}</p><p className="mt-1 text-xs text-zinc-500">Camera: {s.camera}</p><p className="mt-1 text-xs text-zinc-500">Prompt: {s.visualPrompt}</p>{s.dialogue.map((d,i)=><p key={i} className="mt-1 text-xs text-zinc-300">{d.character}: {d.line}</p>)}</div>)}</details>)}</div></div>
          <div className="mt-6"><h3 className="font-medium">Continuity ledger</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-zinc-400">{result.continuityLedger.map(item=><li key={item}>{item}</li>)}</ul></div>
        </div>}
      </section>
    </div>
  </main>;
}
function Metric({label,value}:{label:string;value:string|number}) { return <div className="rounded-lg bg-white/5 p-3"><p className="text-xs text-zinc-500">{label}</p><p className="mt-1 text-xl font-semibold">{value}</p></div>; }
