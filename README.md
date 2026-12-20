# Drama OS

Drama OS is the PCMDK369 vertical-drama development workspace.

## Story Architect

The initial Story Architect implementation is on `feature/story-architect-v1`.

- App route: `/story-architect`
- API route: `POST /api/story-architect`
- 50-episode planning scaffold with configurable runtime
- Story bible, starter character bible, episode beats and scene breakdowns
- Twelve-module workflow registry
- Continuity checklist and preliminary structural QC
- Markdown, TXT, HTML and JSON exports, plus reusable 12-module prompt-pack export
- Optional OpenAI-compatible provider adapter, disabled by default for public safety
- Additive Supabase schema proposal with owner-scoped RLS

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000/story-architect`.

## Validation

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

## Important

The deterministic generator is a structured planning scaffold, not a completed screenplay. The 12-module registry is a workflow map, not twelve fully independent AI agents. Supabase persistence and authenticated project management are not yet wired. Read [docs/story-architect.md](docs/story-architect.md) for provider safety, database notes and remaining work.

The original Next.js/Supabase starter archive is preserved as a backup. Do not blindly unzip it over the current branch: several archive paths overlap with this implementation.
