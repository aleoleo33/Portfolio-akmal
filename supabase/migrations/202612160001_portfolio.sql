begin;

create schema if not exists private;
create table private.portfolio_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null references auth.users(id) on delete cascade
);
revoke all on private.portfolio_owner from public, anon, authenticated;
alter table private.portfolio_owner enable row level security;
grant usage on schema private to authenticated;
grant select (user_id) on private.portfolio_owner to authenticated;
create policy "Owner can check their membership" on private.portfolio_owner
  for select to authenticated using ((select auth.uid()) = user_id);

create function public.is_portfolio_owner() returns boolean
language sql stable security invoker set search_path = ''
as $$
  select exists (
    select user_id from private.portfolio_owner where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_portfolio_owner() from public, anon;
grant execute on function public.is_portfolio_owner() to authenticated;

create table public.portfolio_posts (
  category text not null check (category in ('web', 'design', 'data')),
  slug text not null check (length(slug) <= 64 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) between 1 and 90),
  caption text not null check (length(trim(caption)) between 1 and 100),
  role text not null check (length(trim(role)) between 1 and 140),
  summary text not null check (length(trim(summary)) between 1 and 450),
  body text not null check (length(trim(body)) between 1 and 12000),
  tools text not null default '' check (length(tools) <= 320),
  cover_url text check (length(cover_url) <= 2048 and cover_url ~ '^https://[^[:space:]]+$'),
  live_url text check (length(live_url) <= 2048 and live_url ~ '^https://[^[:space:]]+$'),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (category, slug)
);

alter table public.portfolio_posts enable row level security;
revoke all on public.portfolio_posts from public, anon, authenticated;
grant select on public.portfolio_posts to anon, authenticated;
grant insert, update on public.portfolio_posts to authenticated;

create policy "Read published projects" on public.portfolio_posts
  for select to anon, authenticated using (published);
create policy "Owner can read drafts" on public.portfolio_posts
  for select to authenticated using ((select public.is_portfolio_owner()));
create policy "Owner can create projects" on public.portfolio_posts
  for insert to authenticated with check ((select public.is_portfolio_owner()));
create policy "Owner can edit projects" on public.portfolio_posts
  for update to authenticated using ((select public.is_portfolio_owner()))
  with check ((select public.is_portfolio_owner()));

commit;
