
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('ep-model-submissions','ep-model-submissions',false,5000000,array['application/octet-stream']);
create table public.ep_model_submissions(
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.ep_profiles(id) on delete restrict,
 title text not null check(char_length(title) between 1 and 100), description text not null check(char_length(description)<=2000),
 filename text not null check(char_length(filename) between 1 and 180 and lower(filename) ~ '\.(glb|obj|stl|fbx)$'),
 bytes integer not null check(bytes between 1 and 100000000), rights_confirmed boolean not null check(rights_confirmed),
 state text not null default 'draft' check(state in ('draft','pending','accepted','rejected')), review_note text not null default '' check(char_length(review_note)<=1000),
 created_at timestamptz not null default now(), submitted_at timestamptz, reviewed_at timestamptz
);
create table public.ep_model_parts(
 submission_id uuid not null references public.ep_model_submissions(id) on delete cascade, part_no integer not null check(part_no between 0 and 19),
 path text not null unique, bytes integer not null check(bytes between 1 and 5000000), primary key(submission_id,part_no)
);
alter table public.ep_model_submissions enable row level security;
alter table public.ep_model_parts enable row level security;
revoke all on public.ep_model_submissions,public.ep_model_parts from public,anon,authenticated;
grant select on public.ep_model_submissions,public.ep_model_parts to authenticated;
create policy ep_models_read on public.ep_model_submissions for select to authenticated using(user_id=(select auth.uid()) or (select public.ep_is_admin()));
create policy ep_parts_read on public.ep_model_parts for select to authenticated using(exists(select 1 from public.ep_model_submissions s where s.id=submission_id));
create policy ep_model_objects_insert on storage.objects for insert to authenticated with check(
 bucket_id='ep-model-submissions' and exists(select 1 from public.ep_model_parts p join public.ep_model_submissions s on s.id=p.submission_id where p.path=storage.objects.name and s.user_id=(select auth.uid()) and s.state='draft')
);
create policy ep_model_objects_select on storage.objects for select to authenticated using(
 bucket_id='ep-model-submissions' and exists(select 1 from public.ep_model_parts p join public.ep_model_submissions s on s.id=p.submission_id where p.path=storage.objects.name and (s.user_id=(select auth.uid()) or (select public.ep_is_admin())))
);
create policy ep_model_objects_delete on storage.objects for delete to authenticated using(
 bucket_id='ep-model-submissions' and exists(select 1 from public.ep_model_parts p join public.ep_model_submissions s on s.id=p.submission_id where p.path=storage.objects.name and s.state in ('draft','rejected') and (s.user_id=(select auth.uid()) or (select public.ep_is_admin())))
);
create function public.ep_model_begin(p_title text,p_description text,p_filename text,p_bytes integer,p_rights boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_id uuid; v_user uuid:=auth.uid(); i integer; n integer;
begin
 if not public.ep_member() or public.ep_is_admin() then raise exception 'Forbidden'; end if;
 if p_rights is distinct from true or p_bytes is null or p_bytes not between 1 and 100000000 or p_filename is null or lower(p_filename) !~ '\.(glb|obj|stl|fbx)$' then raise exception 'Invalid file'; end if;
 perform pg_advisory_xact_lock(81130125);
 if (select count(*) from public.ep_model_submissions where user_id=v_user and state in ('draft','pending'))>=3 then raise exception 'Too many active submissions'; end if;
 if coalesce((select sum(ceil(bytes/5000000.0)*5000000) from public.ep_model_submissions),0)+ceil(p_bytes/5000000.0)*5000000>800000000 then raise exception 'Storage quota reached'; end if;
 insert into public.ep_model_submissions(user_id,title,description,filename,bytes,rights_confirmed) values(v_user,trim(p_title),coalesce(trim(p_description),''),p_filename,p_bytes,true) returning id into v_id;
 n:=ceil(p_bytes/5000000.0)::integer;
 for i in 0..n-1 loop
  insert into public.ep_model_parts values(v_id,i,v_user::text||'/'||v_id::text||'/'||lpad(i::text,2,'0')||'.part',least(5000000,p_bytes-i*5000000));
 end loop;
 return jsonb_build_object('id',v_id,'parts',(select jsonb_agg(jsonb_build_object('path',path,'bytes',bytes,'part_no',part_no) order by part_no) from public.ep_model_parts where submission_id=v_id));
end $$;
create function public.ep_model_submit(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.ep_member() then raise exception 'Forbidden'; end if;
 perform 1 from public.ep_model_submissions where id=p_id and user_id=auth.uid() and state='draft' for update;
 if not found then raise exception 'Draft not found'; end if;
 if exists(select 1 from public.ep_model_parts p left join storage.objects o on o.bucket_id='ep-model-submissions' and o.name=p.path where p.submission_id=p_id and (o.id is null or coalesce(o.metadata->>'size','') !~ '^[0-9]+$' or case when coalesce(o.metadata->>'size','') ~ '^[0-9]+$' then (o.metadata->>'size')::bigint<>p.bytes else true end)) then raise exception 'Missing or invalid upload parts'; end if;
 update public.ep_model_submissions set state='pending',submitted_at=now() where id=p_id;
end $$;
create function public.ep_model_review(p_id uuid,p_state text,p_note text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.ep_is_admin() or p_state is null or p_state not in ('accepted','rejected') then raise exception 'Forbidden'; end if;
 update public.ep_model_submissions set state=p_state,review_note=coalesce(trim(p_note),''),reviewed_at=now() where id=p_id and state='pending';
 if not found then raise exception 'Pending submission not found'; end if;
end $$;
create function public.ep_model_remove(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.ep_member() then raise exception 'Forbidden'; end if;
 perform 1 from public.ep_model_submissions where id=p_id and state in ('draft','rejected') and (user_id=auth.uid() or public.ep_is_admin()) for update;
 if not found then raise exception 'Cannot remove submission'; end if;
 if exists(select 1 from public.ep_model_parts p join storage.objects o on o.bucket_id='ep-model-submissions' and o.name=p.path where p.submission_id=p_id) then raise exception 'Remove file parts first'; end if;
 delete from public.ep_model_submissions where id=p_id;
end $$;
create function public.ep_model_list(p_offset integer default 0,p_filter text default 'all') returns table(id uuid,username text,title text,description text,filename text,bytes integer,state text,review_note text,created_at timestamptz,submitted_at timestamptz,reviewed_at timestamptz) language sql stable security definer set search_path='' as $$
 select s.id,p.username,s.title,s.description,s.filename,s.bytes,s.state,s.review_note,s.created_at,s.submitted_at,s.reviewed_at from public.ep_model_submissions s join public.ep_profiles p on p.id=s.user_id
 where public.ep_member() and (s.user_id=auth.uid() or public.ep_is_admin()) and (p_filter='all' or s.state=p_filter)
 order by case when s.state='pending' then 0 else 1 end,s.created_at desc,s.id limit 30 offset greatest(coalesce(p_offset,0),0)
$$;
create or replace function public.ep_admin_counts() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.ep_is_admin() then raise exception 'Forbidden'; end if;
 return jsonb_build_object('accounts',(select count(*) from auth.users),'pending',(select count(*) from auth.users u left join public.ep_account_approvals a on a.user_id=u.id where u.id<>auth.uid() and a.user_id is null),'unread',(select count(*) from public.ep_messages where not from_admin and admin_read_at is null),'models',(select count(*) from public.ep_model_submissions where state='pending'));
end $$;
revoke all on function public.ep_model_begin(text,text,text,integer,boolean),public.ep_model_submit(uuid),public.ep_model_review(uuid,text,text),public.ep_model_remove(uuid),public.ep_model_list(integer,text) from public,anon,authenticated;
grant execute on function public.ep_model_begin(text,text,text,integer,boolean),public.ep_model_submit(uuid),public.ep_model_review(uuid,text,text),public.ep_model_remove(uuid),public.ep_model_list(integer,text) to authenticated;
insert into public.ep_posts(title,body) values('Предложите свою 3D-модель','Пользователи могут отправлять модели GLB, OBJ, STL и FBX до 100 МБ на рассмотрение администратору. В меню появился раздел «Предложить модель». Администратор проверяет файл, права на публикацию и принимает или отклоняет заявку; принятые модели не публикуются автоматически.');
commit;