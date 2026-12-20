import type { StoryPackage } from "./types";

export type StoryModuleId =
  | "concept-lab" | "story-bible" | "character-bible" | "world-builder"
  | "season-arc" | "episode-architect" | "scene-writer" | "dialogue-room"
  | "storyboard" | "production-prompts" | "continuity-guardian" | "quality-control";

export type StoryModule = {
  id: StoryModuleId;
  name: string;
  purpose: string;
  inputs: string[];
  outputs: string[];
  dependencies: StoryModuleId[];
};

export const STORY_MODULES: StoryModule[] = [
  { id: "concept-lab", name: "Concept Lab", purpose: "Shape premise, hook, audience promise and originality direction.", inputs: ["premise", "genre", "audience"], outputs: ["logline", "central question", "series hook"], dependencies: [] },
  { id: "story-bible", name: "Story Bible", purpose: "Define premise, themes, tone, rules, mystery and ending promise.", inputs: ["concept"], outputs: ["story bible"], dependencies: ["concept-lab"] },
  { id: "character-bible", name: "Character Bible", purpose: "Define goals, wounds, secrets, flaws, voice, arcs and relationships.", inputs: ["story bible"], outputs: ["character profiles", "relationship map"], dependencies: ["story-bible"] },
  { id: "world-builder", name: "World Builder", purpose: "Establish setting logic, locations, social rules and production constraints.", inputs: ["story bible", "budget constraints"], outputs: ["world rules", "location bible"], dependencies: ["story-bible"] },
  { id: "season-arc", name: "Season Arc", purpose: "Map escalation, reversals, clue planting and final payoff across the season.", inputs: ["story bible", "characters"], outputs: ["season outline", "reveal map"], dependencies: ["character-bible", "world-builder"] },
  { id: "episode-architect", name: "Episode Architect", purpose: "Create episode loglines, objectives, turns, reveals and cliffhangers.", inputs: ["season arc", "episode count", "runtime"], outputs: ["episode outlines"], dependencies: ["season-arc"] },
  { id: "scene-writer", name: "Scene Writer", purpose: "Break each episode into playable scenes with conflict and visual action.", inputs: ["episode outline"], outputs: ["scene breakdowns"], dependencies: ["episode-architect"] },
  { id: "dialogue-room", name: "Dialogue Room", purpose: "Write subtext-rich dialogue with distinct character voices and runtime discipline.", inputs: ["scenes", "character voices"], outputs: ["dialogue draft"], dependencies: ["scene-writer", "character-bible"] },
  { id: "storyboard", name: "Storyboard", purpose: "Translate scene action into vertical shot sequences and camera intent.", inputs: ["scenes", "dialogue"], outputs: ["shot list", "storyboard beats"], dependencies: ["scene-writer", "dialogue-room"] },
  { id: "production-prompts", name: "Production Prompts", purpose: "Generate consistent visual, motion, audio and negative prompts.", inputs: ["storyboard", "visual style", "character look bible"], outputs: ["production prompt pack"], dependencies: ["storyboard", "character-bible", "world-builder"] },
  { id: "continuity-guardian", name: "Continuity Guardian", purpose: "Track timeline, props, wardrobe, geography, knowledge, clues and unresolved threads.", inputs: ["all episode drafts"], outputs: ["continuity ledger", "contradiction report"], dependencies: ["episode-architect", "scene-writer"] },
  { id: "quality-control", name: "Quality Control", purpose: "Score narrative clarity, causality, character, pacing, visual storytelling and production readiness.", inputs: ["complete story package"], outputs: ["100-point scorecard", "revision actions"], dependencies: ["continuity-guardian", "production-prompts"] }
];

export function moduleCompletion(packageData: StoryPackage): Record<StoryModuleId, boolean> {
  const hasEpisodes = packageData.episodes.length === packageData.project.episodeCount;
  const hasScenes = packageData.episodes.every(e => e.scenes.length >= 3);
  return {
    "concept-lab": Boolean(packageData.bible.logline),
    "story-bible": Boolean(packageData.bible.centralMystery && packageData.bible.rules.length),
    "character-bible": packageData.characters.length >= 2,
    "world-builder": Boolean(packageData.bible.world),
    "season-arc": Boolean(packageData.bible.seasonArc),
    "episode-architect": hasEpisodes,
    "scene-writer": hasScenes,
    "dialogue-room": packageData.episodes.every(e => e.scenes.every(s => s.dialogue.length > 0)),
    "storyboard": packageData.episodes.every(e => e.scenes.every(s => Boolean(s.camera))),
    "production-prompts": packageData.episodes.every(e => e.scenes.every(s => Boolean(s.visualPrompt))),
    "continuity-guardian": packageData.continuityLedger.length > 0,
    "quality-control": packageData.quality.checks.length > 0
  };
}
