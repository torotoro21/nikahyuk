-- Run this once in your Supabase SQL Editor to enable Postgres + Storage persistence for NikahYuk.

create table if not exists public.nikahyuk_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.nikahyuk_state enable row level security;

-- Public storage bucket for prewedding gallery, QRIS, and custom invitation backgrounds.
insert into storage.buckets (id, name, public)
values ('nikahyuk-uploads', 'nikahyuk-uploads', true)
on conflict (id) do nothing;
