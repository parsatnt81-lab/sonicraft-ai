create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_locale text not null default 'fa' check (preferred_locale in ('fa','en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text,
  status text not null default 'active' check (status in ('active','archived','deleted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audio_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  storage_bucket text not null default 'audio-private',
  storage_key text not null,
  original_filename text,
  mime_type text not null,
  duration_seconds numeric(10,3),
  size_bytes bigint not null check (size_bytes >= 0),
  source text not null default 'upload' check (source in ('upload','generation','export')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(storage_bucket, storage_key)
);

create table if not exists public.generation_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  provider text not null,
  status text not null default 'queued' check (status in ('queued','processing','succeeded','failed','cancelled')),
  prompt text not null,
  request jsonb not null default '{}'::jsonb,
  result jsonb,
  error_code text,
  error_message text,
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, idempotency_key)
);

create table if not exists public.credit_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance bigint not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount bigint not null check (amount <> 0),
  reason text not null,
  reference_id uuid,
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  unique(user_id, idempotency_key)
);

create index if not exists projects_user_updated_idx on public.projects(user_id, updated_at desc);
create index if not exists assets_user_created_idx on public.audio_assets(user_id, created_at desc);
create index if not exists jobs_user_created_idx on public.generation_jobs(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.audio_assets enable row level security;
alter table public.generation_jobs enable row level security;
alter table public.credit_accounts enable row level security;
alter table public.credit_transactions enable row level security;

create policy "profiles_read_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "projects_all_own" on public.projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "assets_read_own" on public.audio_assets for select using (auth.uid() = user_id);
create policy "assets_insert_own" on public.audio_assets for insert with check (auth.uid() = user_id);
create policy "assets_delete_own" on public.audio_assets for delete using (auth.uid() = user_id);
create policy "jobs_read_own" on public.generation_jobs for select using (auth.uid() = user_id);
create policy "jobs_insert_own" on public.generation_jobs for insert with check (auth.uid() = user_id);
create policy "credits_read_own" on public.credit_accounts for select using (auth.uid() = user_id);
create policy "credit_transactions_read_own" on public.credit_transactions for select using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data->>'name','')) on conflict (id) do nothing;
  insert into public.credit_accounts (user_id, balance) values (new.id, 0) on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
