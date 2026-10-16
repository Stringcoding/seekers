
-- ============================================================
-- AI Seeker — SEO Management Center (Sprint 1)
-- ============================================================
--
-- Creates 5 tables, all guarded by RLS using the existing
-- public.is_admin_safe() function.
--
-- Idempotent: safe to run multiple times.
--
-- Run in Supabase SQL Editor.

-- ------------------------------------------------------------
-- HELPER: updated_at trigger (shared across tables)
-- ------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------
-- 1. seo_settings (single row)
-- ------------------------------------------------------------
-- Global fallback values. Only one row allowed (enforced by a
-- unique constraint on a constant column).

create table if not exists public.seo_settings (
  id uuid primary key default gen_random_uuid(),
  singleton_key text not null default 'global' unique,
  site_title text,
  title_template text default '%s | AI Seeker',
  site_description text,
  canonical_domain text,
  default_og_image text,
  twitter_handle text,
  organization_name text,
  organization_logo text,
  default_robots text default 'index,follow',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

drop trigger if exists trg_seo_settings_updated_at on public.seo_settings;
create trigger trg_seo_settings_updated_at
  before update on public.seo_settings
  for each row execute function public.touch_updated_at();

alter table public.seo_settings enable row level security;

drop policy if exists seo_settings_admin_all on public.seo_settings;
create policy seo_settings_admin_all
  on public.seo_settings
  for all
  to authenticated
  using (public.is_admin_safe())
  with check (public.is_admin_safe());

-- Seed the single row so reads never fail
insert into public.seo_settings (singleton_key)
values ('global')
on conflict (singleton_key) do nothing;

-- ------------------------------------------------------------
-- 2. seo_page_overrides
-- ------------------------------------------------------------
-- Per-path metadata overrides applied on top of content-derived
-- metadata.

create table if not exists public.seo_page_overrides (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  page_type text not null default 'static',
  title text,
  description text,
  canonical text,
  robots_index boolean not null default true,
  robots_follow boolean not null default true,
  og_title text,
  og_description text,
  og_image text,
  primary_keyword text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  deleted_at timestamptz
);

-- Only one non-deleted override per path
create unique index if not exists seo_page_overrides_path_unique
  on public.seo_page_overrides (path)
  where deleted_at is null;

create index if not exists seo_page_overrides_type_idx
  on public.seo_page_overrides (page_type)
  where deleted_at is null;

drop trigger if exists trg_seo_page_overrides_updated_at on public.seo_page_overrides;
create trigger trg_seo_page_overrides_updated_at
  before update on public.seo_page_overrides
  for each row execute function public.touch_updated_at();

alter table public.seo_page_overrides enable row level security;

drop policy if exists seo_page_overrides_admin_all on public.seo_page_overrides;
create policy seo_page_overrides_admin_all
  on public.seo_page_overrides
  for all
  to authenticated
  using (public.is_admin_safe())
  with check (public.is_admin_safe());

-- ------------------------------------------------------------
-- 3. seo_redirects
-- ------------------------------------------------------------

create table if not exists public.seo_redirects (
  id uuid primary key default gen_random_uuid(),
  source_path text not null,
  destination_path text not null,
  status_code integer not null default 308,
  is_active boolean not null default true,
  hits integer not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  deleted_at timestamptz,
  constraint seo_redirects_status_code_check
    check (status_code in (301, 302, 307, 308))
);

create unique index if not exists seo_redirects_source_unique
  on public.seo_redirects (source_path)
  where deleted_at is null;

drop trigger if exists trg_seo_redirects_updated_at on public.seo_redirects;
create trigger trg_seo_redirects_updated_at
  before update on public.seo_redirects
  for each row execute function public.touch_updated_at();

alter table public.seo_redirects enable row level security;

drop policy if exists seo_redirects_admin_all on public.seo_redirects;
create policy seo_redirects_admin_all
  on public.seo_redirects
  for all
  to authenticated
  using (public.is_admin_safe())
  with check (public.is_admin_safe());

-- ------------------------------------------------------------
-- 4. seo_change_log
-- ------------------------------------------------------------
-- Audit trail. Admin-readable only. No public read.

create table if not exists public.seo_change_log (
  id uuid primary key default gen_random_uuid(),
  entity text not null,
  entity_id uuid,
  action text not null,
  summary text,
  previous_values jsonb,
  new_values jsonb,
  changed_by uuid references auth.users(id) on delete set null,
  changed_at timestamptz not null default now(),
  constraint seo_change_log_entity_check
    check (entity in ('settings', 'page_override', 'redirect', 'audit')),
  constraint seo_change_log_action_check
    check (action in ('create', 'update', 'delete', 'restore', 'run'))
);

create index if not exists seo_change_log_changed_at_idx
  on public.seo_change_log (changed_at desc);

alter table public.seo_change_log enable row level security;

drop policy if exists seo_change_log_admin_read on public.seo_change_log;
create policy seo_change_log_admin_read
  on public.seo_change_log
  for select
  to authenticated
  using (public.is_admin_safe());

drop policy if exists seo_change_log_admin_insert on public.seo_change_log;
create policy seo_change_log_admin_insert
  on public.seo_change_log
  for insert
  to authenticated
  with check (public.is_admin_safe());

-- ------------------------------------------------------------
-- 5. seo_audit_results
-- ------------------------------------------------------------

create table if not exists public.seo_audit_results (
  id uuid primary key default gen_random_uuid(),
  run_at timestamptz not null default now(),
  category text not null,
  severity text not null,
  issue text not null,
  path text,
  details jsonb,
  resolved boolean not null default false,
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id) on delete set null,
  constraint seo_audit_results_category_check
    check (category in ('metadata', 'technical', 'content')),
  constraint seo_audit_results_severity_check
    check (severity in ('critical', 'high', 'medium', 'low'))
);

create index if not exists seo_audit_results_open_idx
  on public.seo_audit_results (resolved, severity, run_at desc);

alter table public.seo_audit_results enable row level security;

drop policy if exists seo_audit_results_admin_all on public.seo_audit_results;
create policy seo_audit_results_admin_all
  on public.seo_audit_results
  for all
  to authenticated
  using (public.is_admin_safe())
  with check (public.is_admin_safe());

-- ------------------------------------------------------------
-- DONE
-- ------------------------------------------------------------
-- Verify:
--   select tablename from pg_tables
--   where schemaname = 'public' and tablename like 'seo_%';
--   -- expect 5 rows
