-- Tabla para respaldar las apps de negocio. NO aplicada todavía (cfg nube=false en construir.py).
-- Es aparte de public.movs (app personal), que no se toca.
create table public.movs_negocio(
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  negocio text not null, id text not null, data jsonb not null,
  actualizado timestamptz not null, borrado boolean not null default false,
  servidor timestamptz not null default now(),
  primary key(user_id, negocio, id));
create index on public.movs_negocio(user_id, negocio, servidor);
alter table public.movs_negocio enable row level security;
create policy propios on public.movs_negocio for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.movs_negocio from anon;
grant select, insert, update on public.movs_negocio to authenticated;
create function public.movs_negocio_servidor() returns trigger language plpgsql set search_path = '' as
$$ begin new.servidor = now(); return new; end $$;
create trigger servidor before insert or update on public.movs_negocio
  for each row execute function public.movs_negocio_servidor();
