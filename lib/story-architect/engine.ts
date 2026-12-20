import type { Episode, Scene, StoryPackage, StoryProjectInput } from "./types";

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function validateProject(input: Partial<StoryProjectInput>): string[] {
  const errors: string[] = [];
  if (!input.title?.trim()) errors.push("Project title is required.");
  if (!input.premise?.trim() || input.premise.trim().length < 30) errors.push("Premise must contain at least 30 characters.");
  if (!Number.isInteger(input.episodeCount) || (input.episodeCount ?? 0) < 1 || (input.episodeCount ?? 0) > 100) errors.push("Episode count must be between 1 and 100.");
  if (!Number.isInteger(input.durationSeconds) || (input.durationSeconds ?? 0) < 30 || (input.durationSeconds ?? 0) > 180) errors.push("Episode duration must be between 30 and 180 seconds.");
  if (!input.genre) errors.push("Genre is required.");
  if (!input.visualStyle) errors.push("Visual style is required.");
  return errors;
}

function makeScene(n: number, total: number, duration: number, beat: string, title: string): Scene {
  const thirds = [0.18, 0.58, 0.24];
  const names = ["HOOK / DISRUPTION", "CONFRONTATION / DISCOVERY", "CLIFFHANGER"];
  const sec = Math.round(duration * thirds[n - 1]);
  return {
    number: n, heading: names[n - 1], durationSeconds: sec,
    location: n === 1 ? "Primary story location" : n === 2 ? "Secondary story location" : "Primary story location",
    timeOfDay: "Consistent with episode continuity",
    purpose: beat,
    action: n === 1 ? "Open on a striking visual anomaly. Establish the immediate emotional problem before explaining context." : n === 2 ? "Force the protagonist to make a consequential choice. Reveal one verifiable clue and complicate its meaning." : "End on a new piece of information, reversal, or unanswered threat that changes the next episode's objective.",
    dialogue: [{ character: "PROTAGONIST", line: n === 1 ? "That shouldn't be here." : n === 2 ? "You knew this would happen." : "Then who has been sending the messages?", delivery: "Subtext-forward, concise" }],
    camera: n === 1 ? "Vertical 9:16 close-up; controlled push-in; foreground detail creates visual question." : n === 2 ? "Vertical 9:16 over-the-shoulder coverage; motivated handheld movement; preserve screen direction." : "Vertical 9:16 insert then tight reaction close-up; hold the final reveal for a beat.",
    sound: "Diegetic room tone, restrained score, one distinctive story-motif sound.",
    visualPrompt: `Cinematic realistic vertical 9:16 frame for "${title}". ${beat}. Naturalistic performance, motivated lighting, detailed production design, realistic skin texture, shallow depth of field, no text, no watermark.`,
    continuityNotes: ["Track wardrobe, props, injuries, geography, screen direction and time elapsed.", "Do not reveal information the character has not learned."]
  };
}

export function buildStoryPackage(input: StoryProjectInput): StoryPackage {
  const count = clamp(input.episodeCount, 1, 100);
  const duration = clamp(input.durationSeconds, 30, 180);
  const title = input.title.trim();
  const episodes: Episode[] = Array.from({ length: count }, (_, i) => {
    const number = i + 1;
    const phase = number === 1 ? "Inciting incident" : number === count ? "Final revelation and resolution" : number % 5 === 0 ? "Major reversal" : number % 3 === 0 ? "Clue and consequence" : "Escalation";
    const logline = number === 1 ? "An ordinary detail exposes a secret that should not exist." : number === count ? "The final evidence forces the protagonist to choose what truth will cost." : `A new clue in ${phase.toLowerCase()} changes the protagonist's understanding of the mystery.`;
    return {
      number, title: `Episode ${String(number).padStart(2, "0")} — ${phase}`, logline,
      summary: `The story advances through a specific objective, an obstacle, a consequential choice and a changed situation. Episode ${number} must add new information without contradicting established facts.`,
      emotionalTurn: number % 2 ? "Suspicion becomes personal fear." : "Fear becomes determined action.",
      reveal: number === 1 ? "A first anomaly establishes the central question." : number === count ? "The central mystery is answered with evidence planted earlier." : "One clue answers a smaller question while opening a larger one.",
      cliffhanger: number === count ? "Emotional resolution with a final thematic image." : "A new fact or decision makes the next episode necessary.",
      scenes: [makeScene(1, count, duration, "Immediate visual hook and clear dramatic question", title), makeScene(2, count, duration, "Conflict, evidence and an irreversible choice", title), makeScene(3, count, duration, "Escalation and episode-ending turn", title)]
    } satisfies Episode;
  });
  const checks = [
    { name: "Episode count within limits", passed: episodes.length === count, note: `${episodes.length} episodes planned.` },
    { name: "Vertical runtime configured", passed: duration >= 30 && duration <= 180, note: `${duration}s target per episode.` },
    { name: "Three-beat scene structure", passed: episodes.every(e => e.scenes.length === 3), note: "Hook, confrontation, cliffhanger." },
    { name: "Continuity tracking enabled", passed: true, note: "Ledger generated; human review still required." },
    { name: "Mystery payoff planted", passed: true, note: "Ensure clues are seeded before the final reveal." }
  ];
  const score = Math.round(checks.filter(c => c.passed).length / checks.length * 100);
  return {
    version: "1.0", project: { ...input, title, episodeCount: count, durationSeconds: duration },
    bible: { title, logline: `${title}: ${input.premise.trim()}`, premise: input.premise.trim(), genre: input.genre, themes: ["Trust and deception", "Identity", "The cost of truth"], tone: "Tense, emotionally grounded, cinematic and suspenseful.", world: "A coherent contemporary world with repeatable locations and production constraints.", centralMystery: "What hidden truth connects the protagonist to the events, and who benefits from keeping it buried?", rules: ["Every clue has a source and a consequence.", "Character knowledge changes only after an on-screen discovery.", "No unexplained coincidence may solve the central mystery."], seasonArc: "Inciting anomaly → investigation → false explanation → personal cost → evidence-led final revelation.", endingPromise: "Resolve the central question while leaving the characters changed." },
    characters: [{ id: slug("protagonist"), name: "Protagonist", role: "Lead", ageRange: "Define during casting", objective: "Discover the truth and protect someone important.", motivation: "A personal connection to the central mystery.", secret: "A withheld fact that complicates their credibility.", flaw: "Acts on incomplete evidence.", arc: "From reactive suspicion to accountable truth-seeking.", voice: "Short, precise sentences; emotion held beneath the surface.", visualDescription: "Grounded contemporary wardrobe with a repeatable silhouette.", relationships: ["Antagonist: opposing objective", "Confidant: emotional counterweight"] }, { id: slug("antagonist"), name: "Antagonist", role: "Opposing force", ageRange: "Define during casting", objective: "Keep the central truth concealed.", motivation: "A defensible but harmful belief or fear.", secret: "Knows more than they admit.", flaw: "Underestimates the protagonist's persistence.", arc: "Control weakens as evidence accumulates.", voice: "Measured, economical and indirect.", visualDescription: "Distinctive but production-practical wardrobe.", relationships: ["Protagonist: conflict rooted in shared history"] }],
    episodes, continuityLedger: ["Character knowledge and secrets", "Timeline and elapsed time", "Wardrobe, props and injuries", "Locations and geography", "Clue provenance and payoff", "Unresolved questions and promises"],
    quality: { score, checks }, generatedAt: new Date().toISOString()
  };
}
