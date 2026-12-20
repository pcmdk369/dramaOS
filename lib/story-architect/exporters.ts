import type { StoryPackage } from "./types";

const esc = (value: string) => value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

export function toMarkdown(data: StoryPackage): string {
  const characters = data.characters.map(c => [
    `### ${c.name}`, `- Role: ${c.role}`, `- Objective: ${c.objective}`, `- Motivation: ${c.motivation}`,
    `- Secret: ${c.secret}`, `- Flaw: ${c.flaw}`, `- Arc: ${c.arc}`, `- Voice: ${c.voice}`, `- Visual: ${c.visualDescription}`
  ].join("\n")).join("\n\n");
  const episodes = data.episodes.map(ep => [
    `### ${ep.title}`, `**Logline:** ${ep.logline}`, ep.summary,
    `**Emotional turn:** ${ep.emotionalTurn}`, `**Reveal:** ${ep.reveal}`, `**Cliffhanger:** ${ep.cliffhanger}`,
    ...ep.scenes.map(s => [
      `#### Scene ${s.number}: ${s.heading} (${s.durationSeconds}s)`,
      `**Location:** ${s.location} · **Time:** ${s.timeOfDay}`, s.purpose, s.action,
      `**Camera:** ${s.camera}`, `**Sound:** ${s.sound}`,
      `**Visual prompt:** ${s.visualPrompt}`,
      ...s.dialogue.map(d => `**${d.character}:** ${d.line} (${d.delivery ?? "naturalistic"})`),
      `**Continuity:** ${s.continuityNotes.join("; ")}`
    ].join("\n\n"))
  ].join("\n\n")).join("\n\n");
  return [
    `# ${data.bible.title}`, `**Logline:** ${data.bible.logline}`, "",
    "## Project settings", `- Genre: ${data.project.genre}`, `- Format: ${data.project.format}`,
    `- Episodes: ${data.project.episodeCount}`, `- Runtime: ${data.project.durationSeconds} seconds`,
    `- Visual style: ${data.project.visualStyle}`, `- Language: ${data.project.language}`, "",
    "## Story bible", data.bible.premise, `**Tone:** ${data.bible.tone}`, `**World:** ${data.bible.world}`,
    `**Central mystery:** ${data.bible.centralMystery}`, `**Season arc:** ${data.bible.seasonArc}`,
    `**Ending promise:** ${data.bible.endingPromise}`, "### Story rules", ...data.bible.rules.map(x => `- ${x}`), "",
    "## Character bible", characters, "", "## Episode outlines and scene breakdowns", episodes, "",
    "## Continuity ledger", ...data.continuityLedger.map(x => `- ${x}`), "",
    "## Preliminary quality checks", `Score: ${data.quality.score}/100 (structural checklist only)`,
    ...data.quality.checks.map(x => `- [${x.passed ? "x" : " "}] ${x.name}: ${x.note}`),
    "", `Generated: ${data.generatedAt}`
  ].join("\n");
}

export function toPlainText(data: StoryPackage): string {
  return toMarkdown(data).replace(/^#{1,6} /gm, "").replace(/\*\*(.*?)\*\*/g, "$1").replace(/^- /gm, "• ");
}

export function toHtml(data: StoryPackage): string {
  const body = toMarkdown(data).split("\n").map(line => {
    if (line.startsWith("### ")) return `<h3>${esc(line.slice(4))}</h3>`;
    if (line.startsWith("## ")) return `<h2>${esc(line.slice(3))}</h2>`;
    if (line.startsWith("# ")) return `<h1>${esc(line.slice(2))}</h1>`;
    if (line.startsWith("- ")) return `<p>• ${esc(line.slice(2))}</p>`;
    if (!line.trim()) return "";
    return `<p>${esc(line).replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")}</p>`;
  }).join("\n");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(data.bible.title)}</title><style>body{max-width:900px;margin:40px auto;padding:0 24px;font:16px/1.65 system-ui;color:#222}h1,h2,h3{line-height:1.25;margin-top:2em}h1{margin-top:0}p{margin:.55em 0}@media print{body{margin:0;max-width:none}}</style></head><body>${body}</body></html>`;
}
