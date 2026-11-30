-- ============================================================
-- Migration: 014_create_wedding_wishes.sql
-- Description: Create wedding_wishes table for guest blessings wall
-- ============================================================

create table if not exists public.wedding_wishes (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid references public.invitations(id) on delete set null,
  guest_name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists wedding_wishes_created_at_idx on public.wedding_wishes (created_at desc);

alter table public.wedding_wishes enable row level security;

create policy "Allow public read wishes"
  on public.wedding_wishes for select
  using (true);

create policy "Allow public insert wishes"
  on public.wedding_wishes for insert
  with check (true);
