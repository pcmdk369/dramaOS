import type { Episode, Scene, StoryPackage, StoryProjectInput } from "./types";

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const PHASES = [
  "Inciting incident", "First investigation", "The unreliable witness", "A clue goes missing",
  "Personal stakes", "False explanation", "The hidden connection", "A dangerous test",
  "Betrayal", "Major reversal", "The cost of silence", "A pattern emerges",
  "The wrong suspect", "A secret alliance", "Mid-season revelation", "The counter-investigation",
  "An impossible alibi", "The evidence changes hands", "A past event resurfaces", "The trap",
  "A truth withheld", "The ally becomes suspect", "A second motive", "The protagonist is exposed",
  "The midpoint consequence", "A new victim", "The missing hour", "The antagonist's weakness",
  "A clue in plain sight", "The evidence is challenged", "The false confession", "A relationship fractures",
  "The timeline is rebuilt", "A witness recants", "The real pattern", "A costly choice",
  "The secret is public", "The final deception", "The plan fails", "The last missing clue",
  "The truth has a price", "The final approach", "The antagonist's account", "The evidence converges",
  "The final test", "The reveal begins", "The last reversal", "The truth is proven",
  "The confrontation", "Final revelation and resolution"
];

export function validateProject(input: Partial<StoryProjectInput>): string[] {
  const errors: string[] = [];
  if (!input.title?.trim()) errors.push("Project title is required.");
  if (!input.premise?.trim() || input.premise.trim().length < 30) errors.push("Premise must contain at least 30 characters.");
  if (!Number.isInteger(input.episodeCount) || (input.episodeCount ?? 0) < 1 || (input.episodeCount ?? 0) > 100) errors.push("Episode count must be between 1 and 100.");
  if (!Number.isInteger(input.durationSeconds) || (input.durationSeconds ?? 0) < 30 || (input.durationSeconds ?? 0) > 180) errors.push("Episode duration must be between 30 and 180 seconds.");
  if (!["drama-mystery", "drama", "mystery", "thriller", "romance", "comedy", "fantasy", "science-fiction"].includes(input.genre ?? "")) errors.push("Choose a supported genre.");
  if (!["cinematic-realistic", "stylized-3d", "anime", "documentary"].includes(input.visualStyle ?? "")) errors.push("Choose a supported visual style.");
  if (input.format !== "vertical-short-drama") errors.push("Format must be vertical-short-drama.");
  if (input.title && input.title.length > 120) errors.push("Title must be 120 characters or fewer.");
  if (input.premise && input.premise.length > 5000) errors.push("Premise must be 5,000 characters or fewer.");
  return errors;
}

function allocateRuntime(total: number): number[] {
  const first = Math.round(total * 0.18);
  const middle = Math.round(total * 0.58);
  return [first, middle, total - first - middle];
}

function makeScene(n: number, duration: number, beat: string, title: string, episode: number): Scene {
  const names = ["HOOK / DISRUPTION", "CONFRONTATION / DISCOVERY", "CLIFFHANGER"];
  const locations = ["Primary story location", "Secondary story location", "Primary story location"];
  const actions = [
    "Begin with a concrete visual disturbance tied to the episode's dramatic question. Establish who wants what before explaining the backstory.",
    "Put two objectives in direct conflict. The protagonist tests a clue, meets resistance, and makes a choice that changes the available options.",
    "Deliver a consequence or reversal that grows logically from the choice. End on a specific unanswered question that creates the next episode's objective."
  ];
  const prompts = [
    "Open on a readable visual question; compose the key evidence in the central vertical safe area.",
    "Stage opposing characters at different depths; maintain screen direction and readable eyelines.",
    "Use a motivated reveal insert followed by a restrained reaction close-up; reserve the final frame for the cliffhanger."
  ];
  return {
    number: n, heading: names[n - 1], durationSeconds: duration,
    location: locations[n - 1], timeOfDay: "Set in the episode timeline; record exact elapsed time in continuity notes.",
    purpose: beat,
    action: actions[n - 1],
    dialogue: [{ character: n === 2 ? "PROTAGONIST" : n === 3 ? "OPPOSING CHARACTER" : "PROTAGONIST", line: n === 1 ? "I know what I saw." : n === 2 ? "Then show me the part that doesn't fit." : "You were never supposed to find this.", delivery: "Naturalistic, concise, subtext-forward; rewrite to match the character voice bible." }],
    camera: `Vertical 9:16. ${prompts[n - 1]} Use motivated camera movement, clean eyelines and close-up coverage designed for mobile viewing.`,
    sound: "Preserve intelligible dialogue; layer location-specific ambience, a restrained score and a recurring sonic motif only when story-motivated.",
    visualPrompt: `Cinematic realistic vertical 9:16 frame for "${title}", episode ${episode}. ${beat}. ${prompts[n - 1]} Naturalistic performance, practical motivated lighting, grounded production design, consistent character appearance, realistic skin and fabric texture, no captions, no logos, no watermark.`,
    continuityNotes: ["Record prop state, wardrobe, injuries, weather, location geography and exact elapsed time.", "Track what each character knows at this point; no character may act on undiscovered information.", "Keep character appearance and visual reference details consistent across generated shots."]
  };
}

function makeEpisode(number: number, count: number, duration: number, title: string): Episode {
  const phase = count === 50 ? PHASES[number - 1] : number === 1 ? "Inciting incident" : number === count ? "Final revelation and resolution" : number % 10 === 0 ? "Major reversal" : number % 3 === 0 ? "Clue and consequence" : "Escalation";
  const opening = number === 1 ? "A seemingly ordinary event contains an impossible detail." : number % 4 === 0 ? "A previously trusted explanation fails under a new piece of evidence." : "A small inconsistency points toward a larger hidden connection.";
  const choice = number % 5 === 0 ? "The protagonist chooses to expose a truth despite a personal cost." : number % 2 === 0 ? "The protagonist risks a relationship to verify the clue." : "The protagonist follows the evidence instead of the most comfortable explanation.";
  const clue = number === count ? "Earlier clues converge; the answer must be supported by evidence planted before this episode." : number === 1 ? "Plant one observable clue and one plausible misinterpretation." : `Clue ${number}: add one traceable piece of evidence; show its source, interpretation and consequence.`;
  return {
    number,
    title: `Episode ${String(number).padStart(2, "0")} — ${phase}`,
    logline: `${opening} The protagonist must act before the new information disappears.`,
    summary: `${phase}. ${opening} ${choice} ${clue} The episode changes the protagonist's next objective and leaves a consequence that carries forward.`,
    emotionalTurn: number % 2 ? "Suspicion becomes personal urgency." : "Fear becomes deliberate action.",
    reveal: clue,
    cliffhanger: number === count ? "The central mystery is answered; the final image shows the lasting emotional consequence." : number % 3 === 0 ? "A piece of evidence implicates someone the protagonist trusts." : "A new message or discovery contradicts the working theory.",
    scenes: [
      makeScene(1, allocateRuntime(duration)[0], "Immediate hook and dramatic question", title, number),
      makeScene(2, allocateRuntime(duration)[1], "Conflict, clue test and consequential choice", title, number),
      makeScene(3, allocateRuntime(duration)[2], "Escalation, reveal and cliffhanger", title, number)
    ]
  };
}

export function buildStoryPackage(input: StoryProjectInput): StoryPackage {
  const count = clamp(input.episodeCount, 1, 100);
  const duration = clamp(input.durationSeconds, 30, 180);
  const title = input.title.trim();
  const episodes = Array.from({ length: count }, (_, i) => makeEpisode(i + 1, count, duration, title));
  const checks = [
    { name: "Episode count", passed: episodes.length === count, note: `${episodes.length} of ${count} planned.` },
    { name: "Runtime allocation", passed: episodes.every(e => e.scenes.reduce((sum, scene) => sum + scene.durationSeconds, 0) === duration), note: "Scene durations add up exactly to the target episode runtime." },
    { name: "Scene structure", passed: episodes.every(e => e.scenes.length === 3), note: "Every episode has a hook, confrontation and cliffhanger beat." },
    { name: "Dialogue and visual coverage", passed: episodes.every(e => e.scenes.every(s => s.dialogue.length > 0 && Boolean(s.camera) && Boolean(s.visualPrompt))), note: "Every scene has a dialogue placeholder, camera direction and visual prompt." },
    { name: "Continuity controls", passed: true, note: "A continuity ledger is included; cross-episode contradictions still require editorial review." }
  ];
  const score = Math.round(checks.filter(c => c.passed).length / checks.length * 100);
  return {
    version: "1.0",
    project: { ...input, title, episodeCount: count, durationSeconds: duration },
    bible: {
      title,
      logline: `${title}: ${input.premise.trim()}`,
      premise: input.premise.trim(),
      genre: input.genre,
      themes: ["Trust and deception", "Identity and memory", "The cost of truth"],
      tone: "Tense, emotionally grounded, cinematic and suspenseful.",
      world: "A coherent contemporary world. Lock geography, technology, institutions and repeatable locations in the production bible before scripting.",
      centralMystery: "What hidden truth connects the protagonist to the events, what evidence proves it, and who benefits from keeping it concealed?",
      rules: ["Every clue must have an identifiable source.", "Every major reveal must be planted before it pays off.", "Character knowledge changes only after an on-screen discovery.", "Coincidence may complicate a problem but cannot solve the central mystery.", "Every episode must change the situation."],
      seasonArc: "Inciting anomaly → investigation → competing explanations → personal cost → false resolution → evidence-led final revelation.",
      endingPromise: "Resolve the central question with previously planted evidence and leave the characters changed."
    },
    characters: [
      { id: slug("protagonist"), name: "Protagonist", role: "Lead", ageRange: "Define during casting", objective: "Discover the truth and protect someone important.", motivation: "A personal connection to the central mystery.", secret: "A withheld fact that complicates their credibility.", flaw: "Acts on incomplete evidence and mistakes certainty for truth.", arc: "Moves from reactive suspicion to accountable truth-seeking.", voice: "Short, precise sentences; emotion held beneath the surface.", visualDescription: "Grounded contemporary wardrobe with a repeatable silhouette; finalize face, hair, costume palette and reference images before production.", relationships: ["Antagonist: opposing objective", "Confidant: emotional counterweight"] },
      { id: slug("antagonist"), name: "Antagonist", role: "Opposing force", ageRange: "Define during casting", objective: "Keep the central truth concealed.", motivation: "A defensible but harmful belief, fear or self-preservation need.", secret: "Knows more than they admit; the exact fact and when it is revealed must be outlined.", flaw: "Underestimates the protagonist's persistence.", arc: "Control weakens as evidence accumulates.", voice: "Measured, economical and indirect; avoids direct answers.", visualDescription: "Distinctive but production-practical wardrobe; finalize visual references before production.", relationships: ["Protagonist: conflict rooted in shared history"] }
    ],
    episodes,
    continuityLedger: ["Master timeline and elapsed time", "Character knowledge state per episode", "Secrets revealed and secrets still concealed", "Wardrobe, props, injuries and recurring visual identifiers", "Location geography, entrances and screen direction", "Clue provenance, interpretation, red herrings and payoff episode", "Relationship changes and unresolved promises", "Production reference images and prompt version history"],
    quality: { score, checks },
    generatedAt: new Date().toISOString()
  };
}
