begin;
alter table public.ep_profiles add constraint ep_username_english_20 check(username ~ '^[A-Za-z0-9_]{3,20}$');
create or replace function public.ep_create_profile(p_username text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null) then raise exception 'Forbidden'; end if;
 if p_username is null or p_username !~ '^[A-Za-z0-9_]{3,20}$' then raise exception 'Invalid username'; end if;
 insert into public.ep_profiles(id,username) values(auth.uid(),p_username) on conflict(id) do nothing;
end $$;
create function public.ep_change_username(p_username text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.ep_member() then raise exception 'Forbidden'; end if;
 if p_username is null or p_username !~ '^[A-Za-z0-9_]{3,20}$' then raise exception 'Invalid username'; end if;
 update public.ep_profiles set username=p_username where id=auth.uid();
end $$;
revoke all on function public.ep_create_profile(text),public.ep_change_username(text) from public,anon,authenticated;
grant execute on function public.ep_create_profile(text),public.ep_change_username(text) to authenticated;
update public.ep_posts set body=replace(body,'25 студентов','29 студентов') where title='EpPROEKT 2.0 — большое обновление';
commit;