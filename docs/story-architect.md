# Drama OS — Story Architect

## Route
- UI: `/story-architect`
- API: `POST /api/story-architect`

## Current capabilities
- Validates series title, premise, genre, episode count and runtime.
- Produces a structured story bible, starter character bible, episode roadmap, three-beat scene breakdowns, visual prompts, continuity ledger and a transparent preliminary QC score.
- Supports JSON and Markdown exports in the browser.
- Supports an optional OpenAI-compatible chat-completions endpoint through server-only environment variables.

## Environment
Set these values in the server runtime only:
- `STORY_AI_BASE_URL`: OpenAI-compatible API base URL (without `/chat/completions`).
- `STORY_AI_API_KEY`: provider secret; never prefix with `NEXT_PUBLIC_`.
- `STORY_AI_MODEL`: model identifier.

If these values are absent or the provider fails, the API returns a deterministic planning scaffold and labels it as such. The scaffold is not represented as a finished screenplay.

## Persistence
Apply `supabase/story_architect.sql` after reviewing the existing database schema. The table is owner-scoped with RLS. This first iteration does not silently persist generated content; connect the authenticated save action only after the project’s session model is confirmed.

## Important limitations
The current scaffold uses reusable beat templates. Production-ready dialogue, detailed character arcs, mystery clue graphs, continuity validation, PDF/HTML/TXT exports, project CRUD, automated provider cost accounting, and human approval gates remain follow-on implementation work. QC is a preliminary structural checklist, not a quality guarantee.
