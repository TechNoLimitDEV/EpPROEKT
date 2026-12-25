
-- Run once in a fresh Supabase project, SQL Editor. No service key in browser.
begin;
create table public.ep_profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 username text not null check(char_length(username) between 3 and 24 and username ~ '^[[:alnum:]_ -]+$'),
 survey text check(survey in ('learn','explore','review','play','skip')),
 created_at timestamptz not null default now()
);
create unique index ep_username_ci on public.ep_profiles(lower(username));
create table public.ep_questions(
 id integer primary key, prompt text not null, options text[] not null, correct integer not null check(correct between 0 and 2)
);
insert into public.ep_questions values
(1,'Как называется устройство для соединения вагонов?',array['Автосцепка','Токоприёмник','Компрессор'],0),
(2,'Для чего нужен токоприёмник?',array['Для охлаждения','Для съёма тока с контактного провода','Для закрытия дверей'],1),
(3,'Что поддерживает кузов вагона и направляет колёсные пары?',array['Пантограф','Межвагонный переход','Тележка'],2),
(4,'Как называется кабина, из которой управляют поездом?',array['Кабина машиниста','Тамбур','Салон'],0),
(5,'Какой элемент передаёт вращение от двигателя колёсной паре?',array['Фара','Редуктор','Дверь'],1),
(6,'Что смягчает удары от пути?',array['Подвеска','Автосцепка','Стеклопакет'],0),
(7,'Какое устройство создаёт запас сжатого воздуха?',array['Фара','Компрессор','Стеклоочиститель'],1),
(8,'Какой ток используют ЭП2Д и ЭД4М?',array['Переменный','Постоянный','Только аккумуляторный'],1);
create table public.ep_answers(
 user_id uuid references public.ep_profiles(id) on delete cascade,
 question_id integer references public.ep_questions(id),
 correct boolean not null, answered_at timestamptz not null default now(),
 primary key(user_id,question_id)
);
alter table public.ep_profiles enable row level security;
alter table public.ep_questions enable row level security;
alter table public.ep_answers enable row level security;
revoke all on public.ep_profiles,public.ep_questions,public.ep_answers from anon,authenticated;
grant select(username,survey,id) on public.ep_profiles to authenticated;
create policy ep_own_profile on public.ep_profiles for select to authenticated using(id=(select auth.uid()));

create function public.ep_create_profile(p_username text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null) then raise exception 'Unauthorized'; end if;
 insert into public.ep_profiles(id,username) values(auth.uid(),trim(p_username)) on conflict(id) do nothing;
end $$;
create function public.ep_save_survey(p_survey text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or p_survey is null or p_survey not in ('learn','explore','review','play','skip') then raise exception 'Invalid survey'; end if;
 update public.ep_profiles set survey=p_survey where id=auth.uid() and survey is null;
end $$;
create function public.ep_next_question() returns table(id integer,prompt text,options text[]) language sql security definer set search_path='' as $$
 select q.id,q.prompt,q.options from public.ep_questions q
 where exists(select 1 from public.ep_profiles p where p.id=auth.uid() and p.survey is not null)
 and not exists(select 1 from public.ep_answers a where a.user_id=auth.uid() and a.question_id=q.id)
 order by q.id limit 1;
$$;
create function public.ep_answer(p_question integer,p_choice integer) returns boolean language plpgsql security definer set search_path='' as $$
declare v_correct boolean; v_next integer;
begin
 if auth.uid() is null or p_choice is null or p_choice not between 0 and 2 then raise exception 'Invalid answer'; end if;
 perform 1 from public.ep_profiles where id=auth.uid() and survey is not null for update;
 if not found then raise exception 'Unauthorized'; end if;
 select q.id into v_next from public.ep_questions q where not exists(select 1 from public.ep_answers a where a.user_id=auth.uid() and a.question_id=q.id) order by q.id limit 1;
 if v_next is null or p_question is distinct from v_next then raise exception 'Invalid question'; end if;
 select correct=p_choice into v_correct from public.ep_questions where id=p_question;
 insert into public.ep_answers(user_id,question_id,correct) values(auth.uid(),p_question,v_correct);
 return v_correct;
end $$;
create function public.ep_leaderboard() returns table(username text,score bigint) language sql security definer set search_path='' as $$
 select p.username,count(*) filter(where a.correct) as score from public.ep_profiles p join public.ep_answers a on p.id=a.user_id
 where exists(select 1 from public.ep_profiles me where me.id=auth.uid() and me.survey is not null)
 group by p.id,p.username order by score desc,min(a.answered_at),p.username limit 50;
$$;
create function public.ep_is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users where id=auth.uid() and lower(email)='trainstepan@gmail.com' and email_confirmed_at is not null);
$$;
create function public.ep_admin_overview() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not public.ep_is_admin() then raise exception 'Forbidden'; end if;
 return jsonb_build_object('users',(select count(*) from auth.users),'profiles',(select count(*) from public.ep_profiles),'answers',(select count(*) from public.ep_answers),'survey',coalesce((select jsonb_object_agg(survey,n) from (select survey,count(*) n from public.ep_profiles where survey is not null group by survey) s),'{}'::jsonb));
end $$;
revoke all on function public.ep_create_profile(text),public.ep_save_survey(text),public.ep_next_question(),public.ep_answer(integer,integer),public.ep_leaderboard(),public.ep_is_admin(),public.ep_admin_overview() from public,anon,authenticated;
grant execute on function public.ep_create_profile(text),public.ep_save_survey(text),public.ep_next_question(),public.ep_answer(integer,integer),public.ep_leaderboard(),public.ep_is_admin(),public.ep_admin_overview() to authenticated;
commit;
