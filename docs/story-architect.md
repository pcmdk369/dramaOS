# Drama OS — Story Architect

## Application
- UI: `/story-architect`
- API: `POST /api/story-architect`
- Home: `/`
- Feature branch: `feature/story-architect-v1`

## Current implementation
- Series setup for vertical short drama, 1–100 episodes and 30–180 seconds per episode.
- Story bible: premise, logline, tone, world, central mystery, rules, season arc and ending promise.
- Starter character bible with objectives, motivations, secrets, flaws, arcs, voices and visual descriptions.
- Episode roadmap with distinct phase labels for the default 50-episode season.
- Three-scene beat sheet per episode, exact runtime allocation, dialogue placeholders, camera directions, sound notes and visual prompts.
- Twelve-module workflow registry and structural completion indicators.
- Continuity ledger checklist.
- Preliminary structural checklist score.
- Markdown, plain-text, HTML and JSON exports, plus a JSON prompt pack containing twelve specialist module briefs.
- Unit tests for input validation, 50-episode count, exact runtime allocation and module registration.

## Scaffold vs production-ready story
The deterministic fallback is a planning scaffold. It is not a fully authored screenplay, finished dialogue pass, verified clue graph or production-ready shot list. The 12-module registry describes the intended workflow and checks structural presence; each module is not yet an independent AI generation/editor workflow. Editorial review remains necessary.

## Dependency security\nThe project pins the Next.js 15 maintenance line at 15.5.31, the December 2026 security patch. A scoped npm override forces the transitive PostCSS dependency used by Next.js to 8.5.35, and Vitest is set to 5.1.2 to address its test-runner advisories. The GitHub Actions workflow prints npm audit findings on each run. The npm audit database can report the Next.js/PostCSS transitive advisory against the parent package range; verify the resolved package versions and advisory ranges rather than applying `npm audit fix --force` blindly. Official Next.js security release: https://nextjs.org/blog/december-2026-security-release\n\n## AI provider configuration
Set these variables in the server environment only:
- `STORY_AI_BASE_URL`: OpenAI-compatible API base URL, without `/chat/completions`.
- `STORY_AI_API_KEY`: provider secret. Never use a `NEXT_PUBLIC_` prefix.
- `STORY_AI_MODEL`: provider model identifier.

Paid generation is deliberately disabled unless `STORY_AI_ALLOW_GATEWAY_GENERATION=true`, `STORY_AI_GATEWAY_SECRET` is set, and a trusted gateway injects the matching `x-story-architect-gateway` header. Keep the secret server-side; never send it from the browser. The gateway must enforce verified user authentication, per-user quotas and distributed rate limiting. The route itself has request-size limits and structural response checks, but does not yet authenticate users or enforce a distributed quota. Without all three gateway conditions, the API returns a labeled template and makes no provider request.

Provider compatibility is not guaranteed for every OpenAI-compatible endpoint; the provider must support the chat-completions route and JSON response mode.

## Database
`supabase/story_architect.sql` is an additive owner-scoped schema proposal. It enables RLS and defines owner policies. It has not been applied to a Supabase project, and the current UI does not yet save/load projects. Review and apply it only after confirming the target Supabase project and integrating the authenticated server client.

Supabase's current API security guidance emphasizes both explicit database grants and RLS policies. RLS alone does not grant table privileges. Review the project grants and policies before exposing this table through the Data API: https://supabase.com/docs/guides/api/securing-your-api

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
```

The original Next.js/Supabase starter archive remains preserved in the repository. Do not extract it over this branch's root files: the archive contains overlapping paths, and a blanket overwrite would replace the current Story Architect app shell. Merge required auth/database starter files selectively.

## Remaining production work
1. Restore and integrate the original authentication flow without overwriting Story Architect routes.
2. Add authenticated project CRUD and apply the SQL migration to the intended Supabase project.
3. Implement the twelve modules as independent, editable generation/revision stages.
4. Add a mystery clue graph, red-herring tracking, timeline/knowledge-state validation and contradiction detection.
5. Replace generic dialogue placeholders with character-specific dialogue generation and runtime-aware dialogue editing.
6. Add robust provider schema validation, retries, token/cost accounting, per-user quotas and distributed rate limiting.
7. Add approval/revision history, autosave, project versioning and collaboration permissions.
8. Add editorial QC with weighted 100-point rubric and evidence-based findings.
9. Add production shot/asset tracking, image reference management and export templates.
10. Complete build/test execution, security review, staging deployment and production smoke tests.
