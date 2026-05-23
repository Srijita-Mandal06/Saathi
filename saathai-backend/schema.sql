-- SaathiAI — Supabase Database Schema
-- Run this in the Supabase SQL editor to set up your database

-- ─── Enable UUID extension ───────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── Elders ──────────────────────────────────────────────────────────────────
create table if not exists elders (
  id              uuid primary key default uuid_generate_v4(),
  name            text not null,
  phone           text not null unique,
  language        text not null default 'Hindi',   -- 'Bengali' | 'Hindi' | 'English'
  age             integer,
  address         text,
  call_time       text not null default '09:30',   -- HH:MM in IST
  timezone        text not null default 'Asia/Kolkata',
  status          text not null default 'active',  -- 'active' | 'inactive' | 'paused'
  streak          integer default 0,
  last_call_date  date,
  last_mood_score integer,
  created_at      timestamptz default now()
);

-- ─── Family Members (Emergency Contacts) ─────────────────────────────────────
create table if not exists family_members (
  id                uuid primary key default uuid_generate_v4(),
  elder_id          uuid not null references elders(id) on delete cascade,
  name              text not null,
  relation          text,                           -- 'Son' | 'Daughter' | 'Spouse' etc.
  phone             text not null,
  whatsapp_enabled  boolean default true,
  sms_enabled       boolean default true,
  created_at        timestamptz default now()
);

-- ─── Medications ─────────────────────────────────────────────────────────────
create table if not exists medications (
  id          uuid primary key default uuid_generate_v4(),
  elder_id    uuid not null references elders(id) on delete cascade,
  name        text not null,                        -- e.g. 'Amlodipine 5mg'
  purpose     text,                                 -- e.g. 'Blood Pressure'
  schedule    text[] not null,                      -- ['Morning', 'Evening']
  active      boolean default true,
  created_at  timestamptz default now()
);

-- ─── Call Sessions ───────────────────────────────────────────────────────────
create table if not exists call_sessions (
  id                  uuid primary key default uuid_generate_v4(),
  elder_id            uuid not null references elders(id) on delete cascade,
  twilio_call_sid     text,
  call_date           date not null,
  status              text default 'initiated',     -- 'initiated'|'ringing'|'in_progress'|'completed'|'failed'
  started_at          timestamptz,
  elder_answered_at   timestamptz,
  ended_at            timestamptz,
  duration_minutes    integer default 0,
  full_transcription  text,
  error               text,
  created_at          timestamptz default now()
);

-- ─── Call Transcripts (turn-by-turn) ─────────────────────────────────────────
create table if not exists call_transcripts (
  id          uuid primary key default uuid_generate_v4(),
  session_id  uuid not null references call_sessions(id) on delete cascade,
  speaker     text not null,                        -- 'ai' | 'elder'
  content     text not null,
  turn        integer not null,
  created_at  timestamptz default now()
);

-- ─── Call Summaries (AI-generated daily reports) ─────────────────────────────
create table if not exists call_summaries (
  id                    uuid primary key default uuid_generate_v4(),
  elder_id              uuid not null references elders(id) on delete cascade,
  session_id            uuid references call_sessions(id),
  call_date             date not null,
  call_time             text,
  duration_minutes      integer default 0,
  transcript            text,
  overall_status        text not null default 'good',  -- 'good' | 'warn' | 'alert'
  mood_score            integer,                        -- 1-10
  medication_adherence  boolean,
  flags                 text[],
  summary               text,
  summary_brief         text,
  ai_note               text,
  created_at            timestamptz default now()
);

-- ─── Alerts ──────────────────────────────────────────────────────────────────
create table if not exists alerts (
  id           uuid primary key default uuid_generate_v4(),
  elder_id     uuid not null references elders(id) on delete cascade,
  session_id   uuid references call_sessions(id),
  alert_level  text not null,                          -- 'warn' | 'alert'
  title        text not null,
  message      text not null,
  flags        text[],
  sent_to      text[],                                 -- array of family member names
  resolved     boolean default false,
  resolved_at  timestamptz,
  created_at   timestamptz default now()
);

-- ─── Indexes for performance ─────────────────────────────────────────────────
create index if not exists idx_call_sessions_elder_date on call_sessions(elder_id, call_date);
create index if not exists idx_call_summaries_elder_date on call_summaries(elder_id, call_date desc);
create index if not exists idx_alerts_elder_resolved on alerts(elder_id, resolved);
create index if not exists idx_family_members_elder on family_members(elder_id);

-- ─── Row Level Security (RLS) ─────────────────────────────────────────────────
-- Enable RLS — in production, add proper auth policies
alter table elders          enable row level security;
alter table family_members  enable row level security;
alter table medications     enable row level security;
alter table call_sessions   enable row level security;
alter table call_transcripts enable row level security;
alter table call_summaries  enable row level security;
alter table alerts          enable row level security;

-- For development: allow all (replace with proper user policies in prod)
create policy "dev_allow_all_elders"           on elders           for all using (true);
create policy "dev_allow_all_family_members"   on family_members   for all using (true);
create policy "dev_allow_all_medications"      on medications      for all using (true);
create policy "dev_allow_all_call_sessions"    on call_sessions    for all using (true);
create policy "dev_allow_all_call_transcripts" on call_transcripts for all using (true);
create policy "dev_allow_all_call_summaries"   on call_summaries   for all using (true);
create policy "dev_allow_all_alerts"           on alerts           for all using (true);
