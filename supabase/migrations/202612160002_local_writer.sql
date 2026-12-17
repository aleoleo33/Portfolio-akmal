begin;

revoke insert, update, delete, truncate on public.portfolio_posts from public, anon;
grant select on public.portfolio_posts to anon, authenticated;
grant insert, update on public.portfolio_posts to authenticated;

commit;
