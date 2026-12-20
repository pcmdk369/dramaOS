-- Additive Story Architect schema. Review and apply after the existing database schema.
create table if not exists public.story_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  premise text not null check (char_length(premise) between 30 and 5000),
  settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings) = 'object'),
  story_package jsonb not null default '{}'::jsonb check (jsonb_typeof(story_package) = 'object'),
  status text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists story_projects_owner_updated_idx
  on public.story_projects(owner_id, updated_at desc);

alter table public.story_projects enable row level security;

-- Grants control table reachability; RLS policies below control row ownership.
grant usage on schema public to authenticated;
revoke all on table public.story_projects from anon;
grant select, insert, update, delete on table public.story_projects to authenticated;

drop policy if exists "Owners can read story projects" on public.story_projects;
create policy "Owners can read story projects"
  on public.story_projects for select to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Owners can create story projects" on public.story_projects;
create policy "Owners can create story projects"
  on public.story_projects for insert to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Owners can update story projects" on public.story_projects;
create policy "Owners can update story projects"
  on public.story_projects for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Owners can delete story projects" on public.story_projects;
create policy "Owners can delete story projects"
  on public.story_projects for delete to authenticated
  using ((select auth.uid()) = owner_id);

create or replace function public.story_projects_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists story_projects_updated_at on public.story_projects;
create trigger story_projects_updated_at
  before update on public.story_projects
  for each row execute function public.story_projects_set_updated_at();

-- Trigger function is invoked by the table trigger, not exposed as a client RPC.
revoke all on function public.story_projects_set_updated_at() from public, anon, authenticated;
