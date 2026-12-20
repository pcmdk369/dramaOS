# Drama OS

Drama OS is the PCMDK369 vertical-drama development workspace.

## Story Architect (feature branch)

The Story Architect workspace is being developed on `feature/story-architect-v1`. It currently includes:
- Series setup for drama + mystery vertical shorts (30–180 seconds, 1–100 episodes).
- A structured story-package model: story bible, starter character bible, episode outlines, scene beats, visual prompts and continuity checklist.
- A 12-module workflow registry.
- Optional OpenAI-compatible provider integration using server-only environment variables.
- Preliminary structural QC and browser exports to Markdown and JSON.
- An additive owner-scoped Supabase table definition.

## Restore the starter application

The repository's original Next.js/Supabase starter is preserved in `pcmdk369-drama-studio-starter.zip`. Before running the app locally, extract it into the repository root:

```bash
unzip -o pcmdk369-drama-studio-starter.zip -d .
npm install
npm run dev
```

Then open `/story-architect`.

## AI provider configuration

Set these variables in the server environment only:
- `STORY_AI_BASE_URL`
- `STORY_AI_API_KEY`
- `STORY_AI_MODEL`

Do not expose provider secrets through `NEXT_PUBLIC_*` variables. Without a configured provider, the API deliberately labels its output as a planning template rather than claiming it is a finished screenplay.

## Current implementation status

This is an initial feature foundation, not a completed production release. Project persistence, full clue-graph continuity, all 12 operational AI modules, robust provider response validation, detailed 100-point editorial QC, PDF/HTML/TXT exports, automated tests and deployment verification remain outstanding. The original starter archive has not been altered.
