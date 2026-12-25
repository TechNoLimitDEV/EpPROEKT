
begin;
create table public.ep_account_approvals(user_id uuid primary key references auth.users(id) on delete cascade, approved_at timestamptz not null default now(), approved_by uuid references auth.users(id) on delete set null);
alter table public.ep_account_approvals enable row level security;
revoke all on public.ep_account_approvals from public,anon,authenticated;
alter table public.ep_messages add column admin_read_at timestamptz, add column user_read_at timestamptz;
create index ep_messages_admin_unread on public.ep_messages(user_id,id) where not from_admin and admin_read_at is null;
create index ep_messages_user_unread on public.ep_messages(user_id,id) where from_admin and user_read_at is null;
create function public.ep_support_status() returns jsonb language sql stable security definer set search_path='' as $$
select jsonb_build_object('approved', public.ep_is_admin() or exists(select 1 from public.ep_account_approvals a where a.user_id=auth.uid()),'unread',(select count(*) from public.ep_messages m where m.user_id=auth.uid() and m.from_admin and m.user_read_at is null)) where public.ep_member()
$$;
create function public.ep_approve_account(p_user uuid,p_approved boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.ep_is_admin() or p_user is null or p_approved is null or p_user=auth.uid() then raise exception 'Forbidden'; end if;
 if p_approved then
   if not exists(select 1 from auth.users u where u.id=p_user and u.email_confirmed_at is not null) then raise exception 'Email not confirmed'; end if;
   insert into public.ep_account_approvals(user_id,approved_by) values(p_user,auth.uid()) on conflict(user_id) do nothing;
 else delete from public.ep_account_approvals where user_id=p_user;
 end if;
end $$;
create or replace function public.ep_send_message(p_body text,p_user uuid default null) returns void language plpgsql security definer set search_path='' as $$
declare target uuid; a boolean;
begin
 if not public.ep_member() then raise exception 'Forbidden'; end if;
 a:=public.ep_is_admin() and p_user is not null;
 if p_user is not null and not a then raise exception 'Forbidden'; end if;
 if not a and not public.ep_is_admin() and not exists(select 1 from public.ep_account_approvals v where v.user_id=auth.uid()) then raise exception 'Account awaiting administrator approval'; end if;
 target:=case when a then p_user else auth.uid() end;
 if not exists(select 1 from public.ep_profiles p where p.id=target) then raise exception 'Profile required'; end if;
 if p_body is null or char_length(trim(p_body)) not between 1 and 2000 then raise exception 'Invalid message'; end if;
 if (select count(*) from public.ep_messages where user_id=target and from_admin=a and created_at>now()-interval '1 minute')>=10 then raise exception 'Rate limited'; end if;
 insert into public.ep_messages(user_id,from_admin,body) values(target,a,trim(p_body));
end $$;
create function public.ep_support_read(p_seen bigint,p_user uuid default null) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.ep_member() or p_seen is null then raise exception 'Forbidden'; end if;
 if p_user is not null then
   if not public.ep_is_admin() then raise exception 'Forbidden'; end if;
   update public.ep_messages set admin_read_at=now() where user_id=p_user and not from_admin and admin_read_at is null and id<=p_seen;
 else
   update public.ep_messages set user_read_at=now() where user_id=auth.uid() and from_admin and user_read_at is null and id<=p_seen;
 end if;
end $$;
create function public.ep_admin_counts() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.ep_is_admin() then raise exception 'Forbidden'; end if;
 return jsonb_build_object('accounts',(select count(*) from auth.users),'pending',(select count(*) from auth.users u left join public.ep_account_approvals a on a.user_id=u.id where u.id<>auth.uid() and a.user_id is null),'unread',(select count(*) from public.ep_messages where not from_admin and admin_read_at is null));
end $$;
create function public.ep_admin_accounts(p_offset integer default 0,p_filter text default 'all') returns table(id uuid,email text,username text,role text,verified boolean,approved boolean,email_confirmed boolean,has_profile boolean,registered_at timestamptz,messages bigint,unread bigint) language plpgsql stable security definer set search_path='' as $$
begin
 if not public.ep_is_admin() then raise exception 'Forbidden'; end if;
 return query
 select u.id,u.email::text,p.username,p.role,coalesce(p.verified,false),(u.id=auth.uid() or a.user_id is not null),u.email_confirmed_at is not null,p.id is not null,u.created_at,coalesce(m.n,0::bigint),coalesce(m.n_unread,0::bigint)
 from auth.users u left join public.ep_profiles p on p.id=u.id left join public.ep_account_approvals a on a.user_id=u.id
 left join lateral(select count(*) n,count(*) filter(where not x.from_admin and x.admin_read_at is null) n_unread,max(x.created_at) latest from public.ep_messages x where x.user_id=u.id) m on true
 where p_filter='all' or (p_filter='pending' and u.id<>auth.uid() and a.user_id is null) or (p_filter='inbox' and m.n>0)
 order by case when p_filter='inbox' then m.n_unread else 0 end desc,case when p_filter='inbox' then m.latest else u.created_at end desc nulls last,u.id
 limit 50 offset greatest(coalesce(p_offset,0),0);
end $$;
revoke all on function public.ep_support_status(),public.ep_approve_account(uuid,boolean),public.ep_support_read(bigint,uuid),public.ep_admin_counts(),public.ep_admin_accounts(integer,text),public.ep_send_message(text,uuid) from public,anon,authenticated;
grant execute on function public.ep_support_status(),public.ep_approve_account(uuid,boolean),public.ep_support_read(bigint,uuid),public.ep_admin_counts(),public.ep_admin_accounts(integer,text),public.ep_send_message(text,uuid) to authenticated;
insert into public.ep_posts(title,body) values('EpPROEKT — меню и поддержка','Новая навигация в боковом меню. Администратор видит регистрации, может подтверждать аккаунты и отдельно статус преподавателя. Переписка с поддержкой доступна для отправки только после одобрения аккаунта администратором. Непрочитанные сообщения отображаются счётчиком в меню.');
commit;