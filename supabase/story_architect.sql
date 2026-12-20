-- Additive Story Architect schema. Apply after the existing Drama OS schema.
create table if not exists public.story_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  premise text not null,
  settings jsonb not null default '{}'::jsonb,
  story_package jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists story_projects_owner_updated_idx on public.story_projects(owner_id, updated_at desc);
alter table public.story_projects enable row level security;
drop policy if exists "Owners can read story projects" on public.story_projects;
create policy "Owners can read story projects" on public.story_projects for select to authenticated using ((select auth.uid()) = owner_id);
drop policy if exists "Owners can create story projects" on public.story_projects;
create policy "Owners can create story projects" on public.story_projects for insert to authenticated with check ((select auth.uid()) = owner_id);
drop policy if exists "Owners can update story projects" on public.story_projects;
create policy "Owners can update story projects" on public.story_projects for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
drop policy if exists "Owners can delete story projects" on public.story_projects;
create policy "Owners can delete story projects" on public.story_projects for delete to authenticated using ((select auth.uid()) = owner_id);
