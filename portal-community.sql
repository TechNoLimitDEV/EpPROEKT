
begin;
alter table public.ep_profiles add column role text not null default 'enthusiast' check(role in ('teacher','student','enthusiast')), add column verified boolean not null default false, add constraint ep_verified_teacher check(not verified or role='teacher');
grant select(role,verified) on public.ep_profiles to authenticated;
create table public.ep_likes(user_id uuid references public.ep_profiles(id) on delete cascade,model text check(model in ('ep2d','ed4m')),primary key(user_id,model));
create table public.ep_messages(id bigint generated always as identity primary key,user_id uuid not null references public.ep_profiles(id) on delete cascade,from_admin boolean not null default false,body text not null check(char_length(body) between 1 and 2000),created_at timestamptz not null default now());
create table public.ep_posts(id bigint generated always as identity primary key,title text not null check(char_length(title) between 1 and 150),body text not null check(char_length(body) between 1 and 6000),created_at timestamptz not null default now());
create table public.ep_read_posts(user_id uuid references public.ep_profiles(id) on delete cascade,post_id bigint references public.ep_posts(id) on delete cascade,primary key(user_id,post_id));
alter table public.ep_likes enable row level security;
alter table public.ep_messages enable row level security;
alter table public.ep_posts enable row level security;
alter table public.ep_read_posts enable row level security;
revoke all on public.ep_likes,public.ep_messages,public.ep_posts,public.ep_read_posts from public,anon,authenticated;
create function public.ep_member() returns boolean language sql stable security definer set search_path='' as $$
select exists(select 1 from public.ep_profiles p join auth.users u on u.id=p.id where p.id=auth.uid() and p.survey is not null and u.email_confirmed_at is not null)
$$;
create function public.ep_set_role(p_role text) returns void language plpgsql security definer set search_path='' as $$
begin
if auth.uid() is null or p_role is null or p_role not in ('teacher','student','enthusiast') then raise exception 'Invalid role'; end if;
update public.ep_profiles set verified=case when role=p_role then verified else false end,role=p_role where id=auth.uid();
end $$;
create function public.ep_verify_teacher(p_user uuid,p_verified boolean) returns void language plpgsql security definer set search_path='' as $$
begin
if not public.ep_is_admin() then raise exception 'Forbidden'; end if;
update public.ep_profiles set verified=p_verified where id=p_user and role='teacher';
end $$;
create function public.ep_model_likes() returns table(model text,total bigint,liked boolean) language sql stable security definer set search_path='' as $$
select m.name,count(l.user_id),coalesce(bool_or(l.user_id=auth.uid()),false) from (values('ep2d'),('ed4m')) m(name) left join public.ep_likes l on l.model=m.name where public.ep_member() group by m.name
$$;
create function public.ep_like(p_model text,p_liked boolean) returns void language plpgsql security definer set search_path='' as $$
begin
if not public.ep_member() or p_model is null or p_model not in ('ep2d','ed4m') then raise exception 'Forbidden'; end if;
if p_liked then insert into public.ep_likes values(auth.uid(),p_model) on conflict do nothing; else delete from public.ep_likes where user_id=auth.uid() and model=p_model; end if;
end $$;
create function public.ep_send_message(p_body text,p_user uuid default null) returns void language plpgsql security definer set search_path='' as $$
declare target uuid; a boolean;
begin
if not public.ep_member() then raise exception 'Forbidden'; end if;
a:=public.ep_is_admin() and p_user is not null;
target:=case when a then p_user else auth.uid() end;
if p_body is null or char_length(trim(p_body)) not between 1 and 2000 then raise exception 'Invalid message'; end if;
if (select count(*) from public.ep_messages where user_id=target and from_admin=a and created_at>now()-interval '1 minute')>=10 then raise exception 'Rate limited'; end if;
insert into public.ep_messages(user_id,from_admin,body) values(target,a,trim(p_body));
end $$;
create function public.ep_inbox(p_user uuid default null) returns table(id bigint,from_admin boolean,body text,created_at timestamptz) language sql stable security definer set search_path='' as $$
select m.id,m.from_admin,m.body,m.created_at from public.ep_messages m where public.ep_member() and m.user_id=case when public.ep_is_admin() and p_user is not null then p_user else auth.uid() end order by m.id desc limit 100
$$;
create function public.ep_admin_users() returns table(id uuid,username text,role text,verified boolean,messages bigint) language plpgsql stable security definer set search_path='' as $$
begin
if not public.ep_is_admin() then raise exception 'Forbidden'; end if;
return query select p.id,p.username,p.role,p.verified,count(m.id) from public.ep_profiles p left join public.ep_messages m on m.user_id=p.id group by p.id order by max(m.created_at) desc nulls last,p.username limit 500;
end $$;
create function public.ep_publish(p_title text,p_body text) returns void language plpgsql security definer set search_path='' as $$
begin
if not public.ep_is_admin() then raise exception 'Forbidden'; end if;
insert into public.ep_posts(title,body) values(trim(p_title),trim(p_body));
end $$;
create function public.ep_news() returns table(id bigint,title text,body text,created_at timestamptz,unread boolean) language sql stable security definer set search_path='' as $$
select p.id,p.title,p.body,p.created_at,r.post_id is null from public.ep_posts p left join public.ep_read_posts r on r.post_id=p.id and r.user_id=auth.uid() where public.ep_member() order by p.id desc limit 50
$$;
create function public.ep_mark_news(p_post bigint) returns void language plpgsql security definer set search_path='' as $$
begin
if not public.ep_member() then raise exception 'Forbidden'; end if;
insert into public.ep_read_posts values(auth.uid(),p_post) on conflict do nothing;
end $$;
revoke all on function public.ep_member(),public.ep_set_role(text),public.ep_verify_teacher(uuid,boolean),public.ep_model_likes(),public.ep_like(text,boolean),public.ep_send_message(text,uuid),public.ep_inbox(uuid),public.ep_admin_users(),public.ep_publish(text,text),public.ep_news(),public.ep_mark_news(bigint) from public,anon,authenticated;
grant execute on function public.ep_member(),public.ep_set_role(text),public.ep_verify_teacher(uuid,boolean),public.ep_model_likes(),public.ep_like(text,boolean),public.ep_send_message(text,uuid),public.ep_inbox(uuid),public.ep_admin_users(),public.ep_publish(text,text),public.ep_news(),public.ep_mark_news(bigint) to authenticated;
insert into public.ep_posts(title,body) values('EpPROEKT 2.0 — большое обновление','Новая заставка с поездом и пять цветовых тем. Обязательная регистрация с подтверждением почты, уникальный профиль и одноразовый опрос. Выбор роли: студент, энтузиаст или преподаватель. Преподаватели подтверждают статус через личную переписку с администратором; до этого видна предупреждающая плашка. Лайки ЭП2Д и ЭД4М, викторина «Маршрут машиниста», общий рейтинг, раздел преимуществ и интерактивная история трёх месяцев. В группе из примерно 25 студентов выделены два автора проекта (по сведениям авторов). Поддержка, публикации администратора и уведомления внутри сайта. EpPROEKT можно добавить на главный экран как приложение с собственной иконкой через меню браузера, если эта функция поддерживается.');
commit;
