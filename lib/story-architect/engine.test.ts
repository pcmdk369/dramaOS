import { describe, expect, it } from "vitest";
import { buildStoryPackage, validateProject } from "./engine";
import { moduleCompletion, STORY_MODULES } from "./modules";
import { buildModulePromptPack } from "./prompts";
import type { StoryProjectInput } from "./types";

const input: StoryProjectInput = {
  title: "The Unseen Message",
  premise: "A night-shift archivist receives messages describing events before they happen, revealing a connection to a disappearance.",
  genre: "drama-mystery",
  format: "vertical-short-drama",
  episodeCount: 50,
  durationSeconds: 75,
  visualStyle: "cinematic-realistic",
  language: "English",
  audience: "Global audience",
  platform: "TikTok, Reels, Shorts"
};

describe("Story Architect engine", () => {
  it("accepts the intended 50-episode vertical drama configuration", () => {
    expect(validateProject(input)).toEqual([]);
  });
  it("rejects invalid episode count, runtime and short premise", () => {
    expect(validateProject({ ...input, episodeCount: 0, durationSeconds: 10, premise: "too short" })).toContain("Premise must contain at least 30 characters.");
    expect(validateProject({ ...input, episodeCount: 0, durationSeconds: 10, premise: "A sufficiently long premise for the validator." })).toContain("Episode count must be between 1 and 100.");
  });
  it("creates exactly 50 episodes and allocates 75 seconds per episode", () => {
    const result = buildStoryPackage(input);
    expect(result.episodes).toHaveLength(50);
    expect(result.episodes.every(ep => ep.scenes.reduce((sum, scene) => sum + scene.durationSeconds, 0) === 75)).toBe(true);
    expect(result.episodes[0].number).toBe(1);
    expect(result.episodes[49].number).toBe(50);
  });
  it("creates all required story-package sections", () => {
    const result = buildStoryPackage(input);
    expect(result.bible.centralMystery.length).toBeGreaterThan(10);
    expect(result.characters.length).toBeGreaterThanOrEqual(2);
    expect(result.continuityLedger.length).toBeGreaterThan(0);
    expect(result.episodes.every(ep => ep.scenes.length === 3)).toBe(true);
  });
  it("exports a specialist prompt for every registered module", () => {
    const prompts = buildModulePromptPack(input, buildStoryPackage(input));
    expect(prompts).toHaveLength(12);
    expect(new Set(prompts.map(p => p.moduleId)).size).toBe(12);
    expect(prompts.every(p => p.systemPrompt.length > 100 && p.userPayload.project)).toBe(true);
  });
  it("registers twelve workflow modules", () => {
    expect(STORY_MODULES).toHaveLength(12);
    const completion = moduleCompletion(buildStoryPackage(input));
    expect(completion["episode-architect"]).toBe(true);
    expect(completion["production-prompts"]).toBe(true);
  });
});
