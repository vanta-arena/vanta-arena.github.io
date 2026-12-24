-- Spaces. Run AFTER supabase-v6.sql (SQL Editor -> New query -> paste -> Run).
create table public.spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 3 and 40),
  description text check (char_length(description) <= 300),
  games text[] not null check (cardinality(games) between 1 and 20 and games <@ array['Fortnite','Rocket League','Valorant','Counter-Strike 2','League of Legends','Dota 2','Apex Legends','Overwatch 2','Rainbow Six Siege','Call of Duty: Warzone','EA Sports FC 26','Tekken 8','Street Fighter 6','Marvel Rivals','Teamfight Tactics','Brawl Stars','Clash Royale','Mobile Legends: Bang Bang','Garena Free Fire','PUBG: Battlegrounds']),
  avatar_url text check (avatar_url like 'https://%'),
  banner_url text check (banner_url like 'https://%'),
  owner uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now());
create table public.space_members (
  space_id uuid references public.spaces(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (space_id, user_id));
create table public.space_posts (
  id bigint generated always as identity primary key,
  space_id uuid not null references public.spaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 500),
  created_at timestamptz not null default now());
alter table public.spaces enable row level security;
alter table public.space_members enable row level security;
alter table public.space_posts enable row level security;
create policy "read" on public.spaces for select using (true);
create policy "create" on public.spaces for insert with check (owner = auth.uid() and not public.is_banned());
create policy "edit" on public.spaces for update using ((owner = auth.uid() and not public.is_banned()) or public.is_admin()) with check (owner = auth.uid() or public.is_admin());
create policy "delete" on public.spaces for delete using (owner = auth.uid() or public.is_admin());
create policy "read" on public.space_members for select using (true);
create policy "join" on public.space_members for insert with check (user_id = auth.uid() and not public.is_banned());
create policy "leave" on public.space_members for delete using (user_id = auth.uid() or public.is_admin());
create policy "read" on public.space_posts for select using (public.is_admin() or exists (select 1 from public.space_members m where m.space_id = space_posts.space_id and m.user_id = auth.uid()));
create policy "write" on public.space_posts for insert with check (user_id = auth.uid() and not public.is_banned() and exists (select 1 from public.space_members m where m.space_id = space_posts.space_id and m.user_id = auth.uid()));
create policy "delete" on public.space_posts for delete using (user_id = auth.uid() or public.is_admin() or exists (select 1 from public.spaces s where s.id = space_posts.space_id and s.owner = auth.uid()));
create function public.space_owner_joins() returns trigger language plpgsql security definer set search_path = public as
$$ begin insert into space_members values (new.id, new.owner); return new; end $$;
create trigger space_owner_joins after insert on public.spaces for each row execute function public.space_owner_joins();
