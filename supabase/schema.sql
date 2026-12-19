-- Fortnillion: planned Supabase schema (NOT applied yet).
-- Clients never write scores. They submit raw answers through an Edge Function,
-- which re-runs src/lib/validation.js + scoring server-side.

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 20),
  created_at timestamptz default now()
);

-- One row per player per question per day. Written only by the Edge Function (service role).
create table submissions (
  day date not null,                      -- UTC challenge day
  question_id text not null,              -- matches data/questions.js id
  user_id uuid not null references profiles(id) on delete cascade,
  answer_id text,                         -- null = skipped
  raw_input text,
  created_at timestamptz default now(),
  primary key (day, question_id, user_id)
);
create index on submissions (day, question_id, answer_id);

-- Live answer counts (drives rarity). Hide from clients until the day ends if desired.
create view answer_counts as
  select day, question_id, answer_id, count(*)::int as n
  from submissions where answer_id is not null
  group by 1, 2, 3;

-- Final per-day scores, computed by a scheduled function after 00:00 UTC.
create table daily_scores (
  day date not null,
  user_id uuid not null references profiles(id) on delete cascade,
  score int not null,
  rows jsonb not null,                    -- per-question tier/points for share grid + stats
  primary key (day, user_id)
);
create index on daily_scores (day, score desc);

alter table profiles enable row level security;
alter table submissions enable row level security;
alter table daily_scores enable row level security;
create policy "read profiles" on profiles for select using (true);
create policy "update own profile" on profiles for update using (auth.uid() = id);
create policy "read own submissions" on submissions for select using (auth.uid() = user_id);
create policy "read scores" on daily_scores for select using (true);
