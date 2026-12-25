begin;
alter table public.ep_model_submissions add constraint ep_model_max_50mb check(bytes <= 50000000);
alter table public.ep_model_parts add constraint ep_model_max_10_parts check(part_no <= 9);
create or replace function public.ep_model_begin(p_title text,p_description text,p_filename text,p_bytes integer,p_rights boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_id uuid; v_user uuid:=auth.uid(); i integer; n integer;
begin
 if not public.ep_member() or public.ep_is_admin() then raise exception 'Forbidden'; end if;
 if p_rights is distinct from true or p_bytes is null or p_bytes not between 1 and 50000000 or p_filename is null or lower(p_filename) !~ '\.(glb|obj|stl|fbx)$' then raise exception 'Invalid file'; end if;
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
update public.ep_posts set body=replace(body,'100 МБ','50 МБ') where title='Предложите свою 3D-модель' and body like '%100 МБ%';
commit;