-- Enable UUID generation helpers
create extension if not exists "pgcrypto";

create type public.profile_role as enum ('admin', 'client');
create type public.review_status as enum ('pending', 'approved', 'rejected');

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text unique,
  full_name text,
  role profile_role not null default 'client',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users on delete set null,
  title text not null,
  category text not null,
  summary text not null,
  description text,
  image_url text not null,
  live_url text,
  dribbble_url text,
  case_study_url text,
  tags text[],
  featured boolean not null default false,
  published boolean not null default true,
  sort_order bigint not null default extract(epoch from now())::bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  project_id uuid references public.projects on delete set null,
  author_name text not null,
  author_role text,
  author_avatar_url text,
  company text,
  headline text,
  body text not null,
  rating int not null check (rating between 1 and 5),
  status review_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger handle_profiles_updated
before update on public.profiles
for each row execute procedure public.handle_updated_at();

create trigger handle_projects_updated
before update on public.projects
for each row execute procedure public.handle_updated_at();

create trigger handle_reviews_updated
before update on public.reviews
for each row execute procedure public.handle_updated_at();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own"
  on public.profiles for update
  using (auth.uid() = id);

drop policy if exists "projects public read" on public.projects;
create policy "projects public read"
  on public.projects for select
  using (published = true);

drop policy if exists "projects owner read" on public.projects;
create policy "projects owner read"
  on public.projects for select
  using (auth.uid() = owner_id);

drop policy if exists "projects owner mutate" on public.projects;
create policy "projects owner mutate"
  on public.projects for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "reviews public read" on public.reviews;
create policy "reviews public read"
  on public.reviews for select
  using (
    status = 'approved'
    or auth.uid() = user_id
    or exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

drop policy if exists "reviews client create" on public.reviews;
create policy "reviews client create"
  on public.reviews for insert
  with check (auth.uid() = user_id);

drop policy if exists "reviews owner moderate" on public.reviews;
create policy "reviews owner moderate"
  on public.reviews for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

drop policy if exists "reviews owner delete" on public.reviews;
create policy "reviews owner delete"
  on public.reviews for delete
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

