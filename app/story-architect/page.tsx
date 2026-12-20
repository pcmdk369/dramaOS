"use client";
import { useState } from "react";
import type { StoryPackage } from "@/lib/story-architect/types";

const field = "w-full rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-violet-400";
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
  async function generate() {
    setLoading(true); setError(""); setResult(null);
    try {
      const response = await fetch("/api/story-architect", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, premise, genre: "drama-mystery", format: "vertical-short-drama", episodeCount, durationSeconds, visualStyle, language, audience: "Global audience", platform: "TikTok, Reels, Shorts" }) });
      const data = await response.json();
      if (!response.ok) throw new Error((data.details || [data.error]).join(" "));
      setResult(data);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to generate project."); }
    finally { setLoading(false); }
  }
  function download(format: "json" | "md") {
    if (!result) return;
    const content = format === "json" ? JSON.stringify(result, null, 2) : `# ${result.bible.title}\n\n## Story Bible\n\n${result.bible.logline}\n\n${result.bible.premise}\n\n## Characters\n\n${result.characters.map(c => `### ${c.name}\n- Role: ${c.role}\n- Objective: ${c.objective}\n- Secret: ${c.secret}\n- Arc: ${c.arc}`).join("\n\n")}\n\n## Episodes\n\n${result.episodes.map(e => `### ${e.title}\n**Logline:** ${e.logline}\n\n${e.summary}\n\n**Cliffhanger:** ${e.cliffhanger}\n\n${e.scenes.map(s => `#### Scene ${s.number}: ${s.heading} (${s.durationSeconds}s)\n${s.action}\n\n**Camera:** ${s.camera}\n\n**Prompt:** ${s.visualPrompt}\n\n${s.dialogue.map(d => `**${d.character}:** ${d.line}`).join("\n")}`).join("\n\n")}`).join("\n\n")}`;
    const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/markdown" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${result.project.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.${format}`; a.click(); URL.revokeObjectURL(url);
  }
  return <main className="mx-auto min-h-screen max-w-6xl px-5 py-10 text-white">
    <div className="mb-8"><p className="text-xs uppercase tracking-[.25em] text-violet-300">Drama OS / Production Suite</p><h1 className="mt-2 text-3xl font-semibold">Story Architect</h1><p className="mt-2 max-w-2xl text-sm text-zinc-400">Create a series bible, character framework, episode plan, scene breakdowns and production prompts.</p></div>
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <section className="h-fit space-y-4 rounded-2xl border border-white/10 bg-zinc-950 p-5">
        <h2 className="font-medium">New series</h2>
        <label className="block text-xs text-zinc-400">Series title<input className={field+" mt-1"} value={title} onChange={e=>setTitle(e.target.value)}/></label>
        <label className="block text-xs text-zinc-400">Premise<textarea className={field+" mt-1 min-h-28"} value={premise} onChange={e=>setPremise(e.target.value)}/></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-zinc-400">Episodes<input className={field+" mt-1"} type="number" min="1" max="100" value={episodeCount} onChange={e=>setEpisodeCount(Number(e.target.value))}/></label>
          <label className="text-xs text-zinc-400">Seconds / ep.<input className={field+" mt-1"} type="number" min="30" max="180" value={durationSeconds} onChange={e=>setDurationSeconds(Number(e.target.value))}/></label>
        </div>
        <label className="block text-xs text-zinc-400">Visual style<select className={field+" mt-1"} value={visualStyle} onChange={e=>setVisualStyle(e.target.value)}><option value="cinematic-realistic">Cinematic realistic</option><option value="stylized-3d">Stylized 3D</option><option value="anime">Anime</option><option value="documentary">Documentary</option></select></label>
        <label className="block text-xs text-zinc-400">Dialogue language<input className={field+" mt-1"} value={language} onChange={e=>setLanguage(e.target.value)}/></label>
        <button onClick={generate} disabled={loading} className="w-full rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-50">{loading ? "Building story package…" : "Generate story package"}</button>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      </section>
      <section className="rounded-2xl border border-white/10 bg-zinc-950 p-5">
        {!result ? <div className="flex min-h-72 flex-col items-center justify-center text-center"><div className="mb-3 text-4xl text-violet-300">✦</div><h2 className="font-medium">Your story workspace</h2><p className="mt-2 max-w-sm text-sm text-zinc-500">Set the series parameters and generate your first structured production plan.</p></div> : <div>
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-wider text-violet-300">{(result as any).mode || "draft"} mode</p><h2 className="mt-1 text-xl font-semibold">{result.bible.title}</h2><p className="mt-1 text-sm text-zinc-400">{result.bible.logline}</p></div><div className="flex gap-2"><button onClick={()=>download("md")} className="rounded-lg border border-white/15 px-3 py-2 text-xs">Export MD</button><button onClick={()=>download("json")} className="rounded-lg border border-white/15 px-3 py-2 text-xs">Export JSON</button></div></div>
          {(result as any).notice && <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">{(result as any).notice}</p>}
          <div className="mt-5 grid grid-cols-3 gap-2"><Metric label="Episodes" value={result.episodes.length}/><Metric label="Characters" value={result.characters.length}/><Metric label="QC score" value={result.quality.score+"%"}/></div>
          <div className="mt-6"><h3 className="font-medium">Story bible</h3><p className="mt-2 text-sm text-zinc-300">{result.bible.premise}</p><p className="mt-2 text-sm text-zinc-400">{result.bible.seasonArc}</p></div>
          <div className="mt-6"><h3 className="font-medium">Episode roadmap</h3><div className="mt-3 max-h-[520px] space-y-2 overflow-auto pr-1">{result.episodes.map(ep=><details key={ep.number} className="rounded-lg border border-white/10 p-3"><summary className="cursor-pointer text-sm"><span className="mr-2 text-violet-300">{String(ep.number).padStart(2,"0")}</span>{ep.title}</summary><p className="mt-3 text-sm text-zinc-300">{ep.logline}</p><p className="mt-2 text-xs text-zinc-500">Cliffhanger: {ep.cliffhanger}</p>{ep.scenes.map(s=><div key={s.number} className="mt-3 border-l border-violet-500/40 pl-3"><p className="text-xs font-semibold">{s.heading} · {s.durationSeconds}s</p><p className="mt-1 text-xs text-zinc-400">{s.action}</p><p className="mt-1 text-xs text-zinc-500">Prompt: {s.visualPrompt}</p></div>)}</details>)}</div></div>
        </div>}
      </section>
    </div>
  </main>;
}
function Metric({label,value}:{label:string;value:string|number}) { return <div className="rounded-lg bg-white/5 p-3"><p className="text-xs text-zinc-500">{label}</p><p className="mt-1 text-xl font-semibold">{value}</p></div>; }
