-- ============================================================
-- Migration: 013_add_og_image_url.sql
-- Description: Add og_image_url column for Telegram / social link previews
-- ============================================================

alter table public.wedding_settings
  add column if not exists og_image_url text default '';
