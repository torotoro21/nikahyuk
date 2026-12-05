-- Normalized PostgreSQL Schema for NikahYuk
-- Auto-executed on startup by lib/postgres.ts when DATABASE_URL is configured,
-- or run manually in psql / Supabase SQL Editor.

create table if not exists public.workspaces (
  couple_code text primary key,
  groom_name text not null default '',
  groom_parents text not null default '',
  bride_name text not null default '',
  bride_parents text not null default '',
  theme text not null default 'minimalist-glass',
  savings_target bigint not null default 0,
  savings_current bigint not null default 0,
  qris_image_url text not null default '',
  invitation_config jsonb not null default '{}'::jsonb,
  events jsonb not null default '[]'::jsonb,
  bank_accounts jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.users (
  id text primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  salt text not null,
  couple_code text not null,
  role text not null default 'USER',
  created_at timestamptz not null default now()
);

create index if not exists idx_users_couple_code on public.users (couple_code);

create table if not exists public.prewedding_photos (
  id text primary key,
  couple_code text not null references public.workspaces (couple_code) on delete cascade,
  url text not null,
  caption text,
  is_cover boolean not null default false,
  uploaded_at timestamptz not null default now(),
  sort_order int not null default 0
);

create table if not exists public.budgets (
  id text primary key,
  couple_code text not null references public.workspaces (couple_code) on delete cascade,
  category text not null,
  title text not null,
  total_cost bigint not null default 0,
  dp_paid bigint not null default 0,
  status text not null default 'Belum Bayar',
  funding_source text not null default 'Bersama',
  due_date text not null default '',
  sort_order int not null default 0
);

create table if not exists public.vendors (
  id text primary key,
  couple_code text not null references public.workspaces (couple_code) on delete cascade,
  category text not null,
  name text not null,
  phone text not null default '',
  portfolio_url text not null default '',
  price_quote bigint not null default 0,
  status text not null default 'Shortlist',
  notes text not null default '',
  sort_order int not null default 0
);

create table if not exists public.rundowns (
  id text primary key,
  couple_code text not null references public.workspaces (couple_code) on delete cascade,
  time text not null default '',
  activity text not null,
  pic text not null default '',
  emergency_contact text not null default '',
  sort_order int not null default 0
);

create table if not exists public.guests (
  id text primary key,
  couple_code text not null references public.workspaces (couple_code) on delete cascade,
  name text not null,
  category text not null default 'Teman',
  pax int not null default 1,
  checked_in boolean not null default false,
  checked_in_at text,
  sort_order int not null default 0
);

create table if not exists public.seserahan (
  id text primary key,
  couple_code text not null references public.workspaces (couple_code) on delete cascade,
  item text not null,
  category text not null default 'Mahar',
  status text not null default 'Belum',
  carrier text not null default '',
  sort_order int not null default 0
);

create table if not exists public.kua_checklist (
  id text primary key,
  couple_code text not null references public.workspaces (couple_code) on delete cascade,
  title text not null,
  completed boolean not null default false,
  notes text,
  sort_order int not null default 0
);

create table if not exists public.wishlist (
  id text primary key,
  couple_code text not null references public.workspaces (couple_code) on delete cascade,
  item text not null,
  notes text not null default '',
  claimed boolean not null default false,
  claimed_by text not null default '',
  sort_order int not null default 0
);

create table if not exists public.activity_logs (
  id text primary key,
  timestamp timestamptz not null default now(),
  actor_name text not null,
  couple_code text not null,
  module text not null,
  action text not null,
  summary text not null
);

create index if not exists idx_activity_logs_couple_ts
  on public.activity_logs (couple_code, timestamp desc);
