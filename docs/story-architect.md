# Drama OS — Story Architect

## Application
- UI: `/story-architect`
- Login: `/login` (Supabase email magic link)
- API: `POST /api/story-architect`
- Project library: `/api/story-projects` and `/api/story-projects/[id]`
- Feature branch: `feature/story-architect-v1`

## Current implementation
- Series setup for vertical short drama, 1–100 episodes and 30–180 seconds per episode.
- Story bible and starter character bible.
- Default 50-episode phase roadmap with three-scene beat sheets, dialogue placeholders, camera directions, sound notes and visual prompts.
- Twelve-module workflow registry and reusable specialist prompt pack.
- Continuity checklist and preliminary structural QC.
- Markdown, plain-text, HTML and JSON exports, plus JSON prompt-pack export.
- Supabase magic-link sign-in and owner-scoped project save/load/delete API.
- Unit tests for validation, runtime allocation, module registry and prompt pack.

## Scaffold vs production-ready story
The deterministic generator is a planning scaffold. It is not a fully authored screenplay, finished dialogue pass, verified clue graph or production-ready shot list. The 12-module registry and prompt pack define a specialist workflow, but independent in-app AI generation/revision for each module remains follow-up work. Editorial review remains necessary.

## Supabase setup
Set these values in the app environment:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (use the current publishable key, not a secret key)

The app uses `@supabase/ssr` cookie sessions. Sign-in uses email magic links; add the app's local and Vercel preview URLs to Supabase Auth's allowed redirect URLs. Never expose a Supabase secret/service-role key in a browser environment.

Apply `supabase/story_architect.sql` to the intended Supabase project after review. The schema enables RLS, grants table access only to authenticated users, and enforces owner checks in every policy. The API also uses the authenticated user and filters by owner ID. The migration has **not** been applied to a database; the connected Supabase project's intended use could not be confirmed because its SQL endpoint timed out. Project save/load therefore remains unavailable until the migration and environment variables are configured.

Supabase's current SSR documentation uses `@supabase/ssr` with cookie-based clients, a publishable key and a request-aware session refresh layer. The project uses `@supabase/ssr` 0.10.x. Supabase's changelog was checked for current breaking changes; no relevant SSR/Auth breaking change was found. See https://supabase.com/docs/guides/auth/server-side/creating-a-client and https://supabase.com/changelog.md.

## AI provider configuration
Set these values server-side only:
- `STORY_AI_BASE_URL`
- `STORY_AI_API_KEY`
- `STORY_AI_MODEL`
- `STORY_AI_GATEWAY_SECRET`
- `STORY_AI_ALLOW_GATEWAY_GENERATION=true` only after configuring a trusted gateway

Paid AI calls require a trusted gateway to inject the matching `x-story-architect-gateway` header. The gateway must enforce verified user authentication, per-user quotas and distributed rate limiting. The route itself has request-size limits and structural response checks, but does not yet authenticate the AI call or enforce a distributed quota. Without all gateway conditions, the API returns a labeled template and makes no provider request.

## Local development
```bash
npm install
npm run dev
```
Open `http://localhost:3000/story-architect`.

Validation:
```bash
npm run typecheck
npm test
npm run lint
npm run build
npm audit --audit-level=high
```

The original Next.js/Supabase starter archive remains preserved in the repository. Do not extract it over this branch's root files: the archive contains overlapping paths.

## Remaining production work
1. Apply the SQL schema to the confirmed Supabase project and configure Supabase URL/publishable key and Auth redirect URLs.
2. Verify magic-link callback and CRUD against the live database; add integration tests.
3. Implement the twelve modules as independent, editable AI generation/revision stages.
4. Add a premise-specific clue graph, red-herring tracking, timeline/knowledge-state validation and contradiction detection.
5. Replace generic dialogue placeholders with character-specific dialogue generation and runtime-aware dialogue editing.
6. Add provider retries, token/cost accounting, per-user quotas and distributed rate limiting at the trusted gateway.
7. Add approval/revision history, autosave, project versioning and collaboration permissions.
8. Add editorial QC with weighted 100-point rubric and evidence-based findings.
9. Add production shot/asset tracking, image reference management and PDF export.
10. Complete production smoke tests and release review. No production deployment has been made.
