begin;
alter table public.ep_likes drop constraint ep_likes_model_check;
alter table public.ep_likes add constraint ep_likes_model_check check(model in ('ep2d','ed4m','vl80k'));
create or replace function public.ep_model_likes() returns table(model text,total bigint,liked boolean) language sql stable security definer set search_path='' as $$
select m.name,count(l.user_id),coalesce(bool_or(l.user_id=auth.uid()),false) from (values('ep2d'),('ed4m'),('vl80k')) m(name) left join public.ep_likes l on l.model=m.name where public.ep_member() group by m.name
$$;
create or replace function public.ep_like(p_model text,p_liked boolean) returns void language plpgsql security definer set search_path='' as $$
begin
if not public.ep_member() or p_model is null or p_model not in ('ep2d','ed4m','vl80k') then raise exception 'Forbidden'; end if;
if p_liked then insert into public.ep_likes values(auth.uid(),p_model) on conflict do nothing; else delete from public.ep_likes where user_id=auth.uid() and model=p_model; end if;
end $$;
revoke all on function public.ep_model_likes(),public.ep_like(text,boolean) from public,anon,authenticated;
grant execute on function public.ep_model_likes(),public.ep_like(text,boolean) to authenticated;
commit;