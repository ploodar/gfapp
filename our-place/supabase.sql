-- Our place: shared storage for to-dos, chores, groceries, notes and settings.
-- Paste this whole file into Supabase > SQL Editor > New query, then Run.

create table if not exists public.items (
  id          text primary key,
  kind        text not null,          -- todo | chore | chorelog | grocery | note | event | settings
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

alter table public.items enable row level security;

-- Only signed-in users can read or write. Turn OFF "Allow new users to sign up"
-- (Authentication > Sign In / Providers) after you create your two accounts, so
-- "signed in" means "Derek or Irene".
drop policy if exists "household members" on public.items;
create policy "household members" on public.items
  for all to authenticated
  using (true) with check (true);

-- Optional, stricter: limit to your two emails instead of any signed-in user.
-- drop policy "household members" on public.items;
-- create policy "household members" on public.items for all to authenticated
--   using ((auth.jwt() ->> 'email') in ('you@example.com', 'irene@example.com'))
--   with check ((auth.jwt() ->> 'email') in ('you@example.com', 'irene@example.com'));

-- Realtime: push changes to every open device instantly.
alter publication supabase_realtime add table public.items;
alter table public.items replica identity full;
