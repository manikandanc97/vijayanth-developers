-- Vijayanth Developers CMS — Supabase Schema, RLS & Storage Plan
-- Run this SQL in your Supabase project's SQL Editor before switching to live Supabase persistence.
-- Strictly non-financial: no pricing, cost, EMI, or payment columns exist anywhere in this schema.

-- 1. Extensions & Helpers -----------------------------------------------------
create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 2. Master CMS Document Store (active adapter table) -------------------------
-- Matches `SiteContent` in `src/types/content.ts` for atomic reads/writes with zero drift.
create table if not exists public.cms_documents (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_cms_documents_updated_at on public.cms_documents;
create trigger trg_cms_documents_updated_at
  before update on public.cms_documents
  for each row execute function public.set_updated_at();

-- 3. Normalized Relational Tables (for structured queries & future CMS growth) -
create table if not exists public.site_settings (
  id text primary key default 'default',
  brand_name text not null,
  tagline text not null,
  site_url text not null,
  email text not null,
  phone text not null,
  contact_verified boolean not null default false,
  region_label text,
  address text not null,
  business_hours text not null,
  whatsapp_number text,
  whatsapp_message text,
  header_call_label text not null,
  header_action jsonb not null,
  social_links jsonb not null default '[]'::jsonb,
  footer jsonb not null,
  seo jsonb not null,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create table if not exists public.services (
  id text primary key,
  slug text not null unique,
  title text not null,
  description text not null,
  status text,
  variant text not null,
  image jsonb not null,
  action jsonb not null,
  detail jsonb,
  display_order integer not null default 0,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

create table if not exists public.projects (
  id text primary key,
  slug text not null unique,
  title text not null,
  location text,
  category text check (category in ('residential', 'commercial', 'mixed-use', 'infrastructure')),
  status text check (status in ('completed', 'ongoing', 'upcoming')),
  project_type text,
  summary text,
  area_sq_ft text,
  completion_year text,
  featured boolean not null default false,
  display_order integer not null default 0,
  image jsonb not null,
  snapshot jsonb,
  overview jsonb,
  highlights jsonb,
  gallery jsonb,
  location_details jsonb,
  faqs jsonb,
  seo jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_projects_display_order on public.projects (display_order asc);
create index if not exists idx_projects_featured on public.projects (featured) where featured = true;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create table if not exists public.gallery_items (
  id text primary key,
  caption text not null,
  category text not null check (category in (
    'land-developments',
    'residential-construction',
    'development-progress',
    'project-photography'
  )),
  image jsonb not null,
  is_illustrative boolean not null default false,
  visual_note text,
  placement text not null default 'slot-5-mid-center',
  display_order integer not null default 0,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_gallery_items_display_order on public.gallery_items (display_order asc);

drop trigger if exists trg_gallery_items_updated_at on public.gallery_items;
create trigger trg_gallery_items_updated_at
  before update on public.gallery_items
  for each row execute function public.set_updated_at();

create table if not exists public.career_jobs (
  id text primary key,
  title text not null,
  department text not null,
  location text not null,
  employment_type text not null,
  experience_requirements text not null,
  description text not null,
  application_instructions text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  display_order integer not null default 0,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_career_jobs_status_order on public.career_jobs (status, display_order asc);

drop trigger if exists trg_career_jobs_updated_at on public.career_jobs;
create trigger trg_career_jobs_updated_at
  before update on public.career_jobs
  for each row execute function public.set_updated_at();

create table if not exists public.blog_categories (
  id text primary key,
  label text not null,
  display_order integer not null default 0
);

create table if not exists public.blog_articles (
  id text primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null,
  category text not null references public.blog_categories(id) on update cascade,
  publication_date date not null,
  reading_time_minutes integer not null check (reading_time_minutes > 0),
  image jsonb not null,
  author_name text,
  author_role text,
  intro_paragraph text,
  sections jsonb default '[]'::jsonb,
  key_takeaway jsonb,
  sidebar_cta jsonb,
  body jsonb not null default '[]'::jsonb,
  related_slugs jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  featured boolean not null default false,
  display_order integer not null default 0,
  seo jsonb not null,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_blog_articles_status_order on public.blog_articles (status, display_order asc);

drop trigger if exists trg_blog_articles_updated_at on public.blog_articles;
create trigger trg_blog_articles_updated_at
  before update on public.blog_articles
  for each row execute function public.set_updated_at();

create table if not exists public.cms_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  section text not null,
  action text not null,
  summary text,
  created_at timestamptz not null default timezone('utc', now())
);

-- Server-only admin credentials (scrypt salt:hash). NEVER expose to anon or public reads.
create table if not exists public.admin_credentials (
  id text primary key default 'default',
  username text not null,
  password_hash text not null,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_admin_credentials_updated_at on public.admin_credentials;
create trigger trg_admin_credentials_updated_at
  before update on public.admin_credentials
  for each row execute function public.set_updated_at();

-- Server-only admin login rate limiting table (serverless-safe). NEVER expose to anon/public.
create table if not exists public.admin_login_attempts (
  client_key text primary key,
  attempt_count integer not null default 1 check (attempt_count >= 0),
  reset_at timestamptz not null,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_admin_login_attempts_updated_at on public.admin_login_attempts;
create trigger trg_admin_login_attempts_updated_at
  before update on public.admin_login_attempts
  for each row execute function public.set_updated_at();

-- Server-only contact enquiries table. NEVER expose to anon/public SELECT.
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text not null,
  service text not null,
  project text,
  message text not null,
  client_ip text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_enquiries_created_at on public.enquiries (created_at desc);

-- 4. Row Level Security (RLS) -------------------------------------------------
alter table public.cms_documents enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.gallery_items enable row level security;
alter table public.career_jobs enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_articles enable row level security;
alter table public.cms_audit_log enable row level security;
alter table public.admin_credentials enable row level security;
alter table public.admin_login_attempts enable row level security;
alter table public.enquiries enable row level security;

-- NOTE: Intentionally ZERO public/anon policies on `public.admin_credentials`,
-- `public.admin_login_attempts`, and `public.enquiries`.
-- Accessible ONLY server-side via `SUPABASE_SERVICE_ROLE_KEY`.

-- Public read policies (anonymous visitors can read published content only)
create policy "Public read cms_documents"
  on public.cms_documents for select using (true);

create policy "Public read site_settings"
  on public.site_settings for select using (true);

create policy "Public read services"
  on public.services for select using (true);

create policy "Public read projects"
  on public.projects for select using (true);

create policy "Public read gallery_items"
  on public.gallery_items for select using (true);

create policy "Public read published career_jobs"
  on public.career_jobs for select using (status = 'published');

create policy "Public read blog_categories"
  on public.blog_categories for select using (true);

create policy "Public read published blog_articles"
  on public.blog_articles for select using (status = 'published');

-- Writes are performed server-side using the service role key (which bypasses RLS).
-- Direct client writes are denied by default because no insert/update/delete policies exist for anon.

-- 5. Storage Bucket Plan (Gallery & Project Images) ---------------------------
-- Create a public read bucket named `media` (or match SUPABASE_STORAGE_BUCKET in .env.local).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

-- Public read access for uploaded gallery & project photography
drop policy if exists "Public read media bucket" on storage.objects;
create policy "Public read media bucket"
  on storage.objects for select
  using (bucket_id = 'media');

-- Authenticated admin upload/update/delete access (or server-side service role)
drop policy if exists "Authenticated manage media bucket" on storage.objects;
create policy "Authenticated manage media bucket"
  on storage.objects for all
  using (bucket_id = 'media' and auth.role() = 'authenticated')
  with check (bucket_id = 'media' and auth.role() = 'authenticated');
