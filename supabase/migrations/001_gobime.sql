-- Gobime v0.1: single-owner aggregate with optimistic concurrency.
-- Run once in the Supabase SQL editor. Never use a service role key in the browser.
create table if not exists public.gobime_workspaces (
 owner_id uuid primary key references auth.users(id),
 revision bigint not null default 0 check(revision >= 0),
 state jsonb not null check(jsonb_typeof(state)='object' and state->>'schemaVersion'='1'),
 updated_at timestamptz not null default now()
);
create table if not exists public.gobime_commands(
 owner_id uuid not null references auth.users(id),
 command_id uuid not null,
 revision bigint not null,
 created_at timestamptz not null default now(),
 primary key(owner_id,command_id)
);
alter table public.gobime_workspaces enable row level security;
alter table public.gobime_commands enable row level security;
revoke all on public.gobime_workspaces, public.gobime_commands from anon;
grant select,insert,update on public.gobime_workspaces to authenticated;
grant select,insert on public.gobime_commands to authenticated;
create policy workspace_owner_select on public.gobime_workspaces for select to authenticated using(owner_id=(select auth.uid()));
create policy workspace_owner_insert on public.gobime_workspaces for insert to authenticated with check(owner_id=(select auth.uid()));
create policy workspace_owner_update on public.gobime_workspaces for update to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
create policy command_owner_select on public.gobime_commands for select to authenticated using(owner_id=(select auth.uid()));
create policy command_owner_insert on public.gobime_commands for insert to authenticated with check(owner_id=(select auth.uid()));
create or replace function public.gobime_commit(expected_revision bigint,next_state jsonb,command_key uuid)
returns bigint language plpgsql security invoker set search_path=public as $$
declare actual bigint;
begin
 if auth.uid() is null then raise exception 'unauthorized'; end if;
 select revision into actual from gobime_workspaces where owner_id=auth.uid() for update;
 if exists(select 1 from gobime_commands where owner_id=auth.uid() and command_id=command_key) then return actual; end if;
 if actual is null or actual<>expected_revision then raise exception 'revision_conflict'; end if;
 if next_state->>'schemaVersion'<>'1' then raise exception 'invalid_schema'; end if;
 update gobime_workspaces set state=next_state,revision=actual+1,updated_at=now() where owner_id=auth.uid();
 insert into gobime_commands(owner_id,command_id,revision) values(auth.uid(),command_key,actual+1);
 return actual+1;
end; $$;
revoke all on function public.gobime_commit(bigint,jsonb,uuid) from public;
grant execute on function public.gobime_commit(bigint,jsonb,uuid) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('gobime-files','gobime-files',false,10485760,array['application/pdf','image/png','image/jpeg'])
on conflict(id) do nothing;
create policy gobime_file_read on storage.objects for select to authenticated using(bucket_id='gobime-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy gobime_file_insert on storage.objects for insert to authenticated with check(bucket_id='gobime-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy gobime_file_delete on storage.objects for delete to authenticated using(bucket_id='gobime-files' and (storage.foldername(name))[1]=(select auth.uid())::text);

