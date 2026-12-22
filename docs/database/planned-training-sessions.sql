-- ATHLETIX PRO: scheduled sessions and atomic completion.
-- Applied to project hvwrclmmytxhgasypncx on 2026-12-22.
create table if not exists public.planned_training_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  program_id uuid not null references public.training_programs(id) on delete cascade,
  sport_id text not null,
  scheduled_for date not null,
  title text not null check (char_length(title) between 1 and 120),
  focus text,
  duration_minutes integer not null check (duration_minutes between 1 and 600),
  status text not null default 'planned' check (status in ('planned','completed','cancelled')),
  completed_at timestamptz,
  training_session_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint planned_training_sessions_program_date_unique unique (program_id, scheduled_for)
);
create index if not exists planned_training_sessions_user_date_idx on public.planned_training_sessions (user_id, scheduled_for, status);
alter table public.planned_training_sessions enable row level security;
create policy "Users can read their own planned sessions" on public.planned_training_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can create planned sessions for their own programs" on public.planned_training_sessions for insert to authenticated with check ((select auth.uid()) = user_id and exists (select 1 from public.training_programs p where p.id = program_id and p.user_id = (select auth.uid())));
create policy "Users can update their own planned sessions" on public.planned_training_sessions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and exists (select 1 from public.training_programs p where p.id = program_id and p.user_id = (select auth.uid())));
create policy "Users can delete their own planned sessions" on public.planned_training_sessions for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.planned_training_sessions to authenticated;
revoke all on public.planned_training_sessions from anon;

create or replace function public.complete_planned_training_session(p_planned_session_id uuid,p_notes text default null)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare v_plan public.planned_training_sessions%rowtype; v_session_id uuid;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  select * into v_plan from public.planned_training_sessions where id=p_planned_session_id and user_id=(select auth.uid()) for update;
  if not found then raise exception 'Planned session not found'; end if;
  if v_plan.status='completed' and v_plan.training_session_id is not null then return v_plan.training_session_id; end if;
  if v_plan.status<>'planned' then raise exception 'Only planned sessions can be completed'; end if;
  insert into public.training_sessions(user_id,sport_id,session_type,title,started_at,duration_seconds,notes,session_data)
  values(v_plan.user_id,v_plan.sport_id,'planned_program',v_plan.title,(v_plan.scheduled_for::timestamp + time '12:00') at time zone 'UTC',v_plan.duration_minutes*60,nullif(left(trim(coalesce(p_notes,'')),2000),''),jsonb_build_object('source','planned_program','planned_session_id',v_plan.id,'focus',coalesce(v_plan.focus,'')))
  returning id into v_session_id;
  update public.planned_training_sessions set status='completed',completed_at=now(),training_session_id=v_session_id,updated_at=now() where id=v_plan.id and user_id=(select auth.uid());
  return v_session_id;
end;
$$;
revoke all on function public.complete_planned_training_session(uuid,text) from public,anon;
grant execute on function public.complete_planned_training_session(uuid,text) to authenticated;
