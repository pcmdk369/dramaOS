import { describe, expect, it } from "vitest";
import { buildStoryPackage } from "./engine";
import { toHtml, toMarkdown, toPlainText } from "./exporters";
import type { StoryProjectInput } from "./types";

const project: StoryProjectInput = {
  title: "A <script>alert(1)</script> Mystery",
  premise: "A night-shift archivist receives messages describing events before they happen, revealing a connection to a disappearance.",
  genre: "drama-mystery",
  format: "vertical-short-drama",
  episodeCount: 50,
  durationSeconds: 90,
  visualStyle: "cinematic-realistic",
  language: "English",
  audience: "Global audience",
  platform: "TikTok, Reels, Shorts"
};

describe("Story Architect exports", () => {
  const story = buildStoryPackage(project);

  it("exports the complete episode and character structure to Markdown", () => {
    const output = toMarkdown(story);
    expect(output).toContain("# A <script>alert(1)</script> Mystery");
    expect(output).toContain("## Character bible");
    expect(output).toContain("Episode 50");
    expect(output).toContain("Visual prompt");
  });

  it("exports readable plain text without Markdown heading markers", () => {
    const output = toPlainText(story);
    expect(output).toContain("Episode 01");
    expect(output).not.toMatch(/^#{1,6} /m);
  });

  it("escapes user-controlled content in HTML exports", () => {
    const output = toHtml(story);
    expect(output).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(output).not.toContain("<script>alert(1)</script>");
    expect(output).toContain("<!doctype html>");
  });

  it("allocates the full runtime for a 90-second episode", () => {
    expect(story.episodes.every(ep => ep.scenes.reduce((sum, scene) => sum + scene.durationSeconds, 0) === 90)).toBe(true);
  });
});
