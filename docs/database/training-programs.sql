-- ATHLETIX PRO: user-owned sport training plans.
-- Applied to Supabase project hvwrclmmytxhgasypncx on 2026-12-22.
create table if not exists public.training_programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sport_id text not null,
  title text not null check (char_length(title) between 1 and 120),
  goal text,
  level text not null default 'beginner' check (level in ('beginner','intermediate','advanced','returning')),
  schedule jsonb not null default '[]'::jsonb check (jsonb_typeof(schedule) = 'array'),
  program_data jsonb not null default '{}'::jsonb check (jsonb_typeof(program_data) = 'object'),
  status text not null default 'active' check (status in ('active','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists training_programs_user_sport_idx on public.training_programs (user_id, sport_id, updated_at desc);
create unique index if not exists training_programs_one_active_per_sport on public.training_programs (user_id, sport_id) where status = 'active';
alter table public.training_programs enable row level security;
create policy "Users can read their own training programs" on public.training_programs for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can create their own training programs" on public.training_programs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can update their own training programs" on public.training_programs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users can delete their own training programs" on public.training_programs for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.training_programs to authenticated;
revoke all on public.training_programs from anon;
