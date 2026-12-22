-- ATHLETIX PRO: supporting indexes for training_session_entries foreign keys.
-- Applied to Supabase project hvwrclmmytxhgasypncx on 2026-12-22.
-- These indexes cover the composite ownership FK and the user FK.
-- Keep training_session_entries_session_idx: it serves session history ordering.
create index if not exists training_session_entries_session_owner_idx
  on public.training_session_entries (session_id, user_id);

create index if not exists training_session_entries_user_id_idx
  on public.training_session_entries (user_id);
