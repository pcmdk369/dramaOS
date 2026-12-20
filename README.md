# Drama OS

Drama OS is the PCMDK369 vertical-drama development workspace.

## Story Architect

The initial Story Architect implementation is on `feature/story-architect-v1`.

- App route: `/story-architect`
- Magic-link login: `/login`
- Project API: `/api/story-projects`
- 50-episode planning scaffold with configurable runtime
- Story and character bible, episode beats and scene breakdowns
- Twelve-module workflow registry and specialist prompt pack
- Continuity checklist and preliminary structural QC
- Markdown, TXT, HTML, JSON and prompt-pack exports
- Supabase owner-scoped save/load/delete API (requires Supabase configuration and SQL migration)
- Optional OpenAI-compatible provider adapter, protected by a server-side gateway secret
- GitHub Actions CI and a protected Vercel preview deployment

## Run locally

```bash
cp .env.example .env.local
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
npm audit --audit-level=high
```

## Important

The deterministic generator is a structured planning scaffold, not a completed screenplay. The 12-module prompt pack provides specialist instructions, but the modules are not yet twelve independent in-app AI generation agents. Supabase project persistence requires the SQL migration and environment configuration. Read [docs/story-architect.md](docs/story-architect.md) for setup and remaining work.

The original Next.js/Supabase starter archive is preserved as a backup. Do not blindly unzip it over the current branch: several archive paths overlap with this implementation.
