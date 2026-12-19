-- Run AFTER supabase.sql: SQL Editor -> New query -> paste -> Run.
create function public.is_banned() returns boolean
language sql security definer set search_path = public stable as
$$ select coalesce((select banned from public.profiles where id = auth.uid()), true) $$;

create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 40),
  game text not null, format text not null check (char_length(format) <= 60),
  max_players int not null check (max_players between 2 and 256),
  status text not null default 'open',
  owner uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now());
create table public.tournament_entries (
  tournament_id uuid references public.tournaments(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (tournament_id, user_id));
create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 40),
  game text not null,
  owner uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now());
create unique index teams_name_key on public.teams (lower(name));
create table public.team_members (
  team_id uuid references public.teams(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (team_id, user_id));

alter table public.tournaments enable row level security;
alter table public.tournament_entries enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;

create policy "read" on public.tournaments for select using (true);
create policy "read" on public.tournament_entries for select using (true);
create policy "read" on public.teams for select using (true);
create policy "read" on public.team_members for select using (true);

create policy "create" on public.tournaments for insert with check (owner = auth.uid() and not public.is_banned());
create policy "delete" on public.tournaments for delete using (owner = auth.uid() or public.is_admin());
create policy "join" on public.tournament_entries for insert with check (
  user_id = auth.uid() and not public.is_banned()
  and (select count(*) from public.tournament_entries e where e.tournament_id = tournament_id)
      < (select max_players from public.tournaments t where t.id = tournament_id));
create policy "leave" on public.tournament_entries for delete using (user_id = auth.uid() or public.is_admin());
create policy "create" on public.teams for insert with check (owner = auth.uid() and not public.is_banned());
create policy "delete" on public.teams for delete using (owner = auth.uid() or public.is_admin());
create policy "join" on public.team_members for insert with check (user_id = auth.uid() and not public.is_banned());
create policy "leave" on public.team_members for delete using (user_id = auth.uid() or public.is_admin());
