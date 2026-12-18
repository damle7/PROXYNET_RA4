-- El correo autorizado se carga aparte. No forma parte del repositorio.
create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;
create table privado.personal (
  correo text primary key check (correo = lower(btrim(correo)))
);
revoke all on privado.personal from public, anon, authenticated;
alter table privado.personal enable row level security;

-- Solo cuentas verificadas y sesiones vigentes. No se confía en metadatos del navegador.
create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    join privado.personal p on lower(u.email) = p.correo
    join auth.sessions s on s.user_id = u.id
    where u.id = auth.uid() and u.email_confirmed_at is not null
      and s.id::text = auth.jwt() ->> 'session_id'
      and (s.not_after is null or s.not_after > now())
      and (u.banned_until is null or u.banned_until <= now())
      and u.deleted_at is null
  )
$$;
revoke all on function public.es_admin() from public, anon;
grant execute on function public.es_admin() to authenticated;

-- Proyecto independiente, sin registro general de clientes.
create function privado.solo_personal() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from privado.personal where correo = lower(new.email)) then
    raise exception 'Registro restringido';
  end if;
  return new;
end;
$$;
revoke all on function privado.solo_personal() from public, anon, authenticated;
create trigger validar_alta_personal before insert on auth.users
  for each row execute function privado.solo_personal();

create table public.planes (
  id text primary key default gen_random_uuid()::text check (id ~ '^[a-zA-Z0-9_-]{1,64}$'),
  nombre text not null check (length(btrim(nombre)) between 2 and 50 and nombre ~ '[[:alpha:]]'),
  velocidad integer not null check (velocidad between 1 and 100000),
  precio numeric not null check (precio > 0 and precio <= 99999.99 and precio = round(precio,2)),
  descripcion text not null check (length(btrim(descripcion)) between 1 and 250),
  tipo text not null check (tipo in ('Hogar','Negocio'))
);
alter table public.planes enable row level security;
revoke all on public.planes from public, anon, authenticated;
grant select on public.planes to anon, authenticated;
grant insert, update, delete on public.planes to authenticated;
create policy lectura_catalogo on public.planes for select to anon,authenticated using (true);
create policy crear_plan on public.planes for insert to authenticated with check ((select public.es_admin()));
create policy modificar_plan on public.planes for update to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));
create policy borrar_plan on public.planes for delete to authenticated using ((select public.es_admin()));

create table public.solicitudes (
  id uuid primary key default gen_random_uuid(),
  creado timestamptz not null default now(),
  nombre text not null check (length(nombre) between 2 and 80 and nombre ~ '[[:alpha:]]' and nombre !~ '[<>[:cntrl:]]'),
  email text not null check (length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]{2,}$'),
  telefono text not null check (telefono = '' or (telefono ~ '^[0-9+ ().-]{7,24}$' and length(regexp_replace(telefono,'[^0-9]','','g')) between 7 and 15)),
  ubicacion text not null check (length(ubicacion) between 2 and 80 and ubicacion ~ '[[:alpha:]]' and ubicacion !~ '[<>[:cntrl:]]'),
  servicio text not null check (servicio in ('Hogar','Negocio','Rural','Otro')),
  mensaje text not null check (length(mensaje) <= 500),
  motivo text not null check (motivo in ('Instalación','Consulta','Cobertura')),
  plan text,
  estado text not null default 'Pendiente' check (estado in ('Pendiente','Atendida','Rechazada'))
);
create index solicitudes_por_fecha on public.solicitudes(creado desc);
alter table public.solicitudes enable row level security;
revoke all on public.solicitudes from public, anon, authenticated;
grant select, update(estado) on public.solicitudes to authenticated;
create policy leer_bandeja on public.solicitudes for select to authenticated using ((select public.es_admin()));
create policy gestionar_estado on public.solicitudes for update to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));

-- Esta función solo permite registrar, nunca listar, cambiar el estado inicial ni devolver datos.
create function public.registrar_solicitud(
  p_nombre text, p_email text, p_telefono text, p_ubicacion text,
  p_servicio text, p_mensaje text, p_motivo text, p_plan text
) returns void language plpgsql security definer set search_path = '' as $$
declare
  elegido text;
  correo text := lower(btrim(p_email));
begin
  if p_plan is not null then
    select nombre into strict elegido from public.planes where id = p_plan and tipo = p_servicio;
  end if;
  perform pg_advisory_xact_lock(hashtext(correo));
  if (select count(*) from public.solicitudes where email = correo and creado > now() - interval '10 minutes') >= 5 then
    raise exception 'Espera unos minutos antes de enviar otra solicitud' using errcode='PT429';
  end if;
  insert into public.solicitudes(nombre,email,telefono,ubicacion,servicio,mensaje,motivo,plan)
    values (btrim(p_nombre), correo, btrim(p_telefono), btrim(p_ubicacion), p_servicio, btrim(p_mensaje), p_motivo, elegido);
end;
$$;
revoke all on function public.registrar_solicitud(text,text,text,text,text,text,text,text) from public;
grant execute on function public.registrar_solicitud(text,text,text,text,text,text,text,text) to anon, authenticated;
insert into public.planes (id,nombre,velocidad,precio,descripcion,tipo) values
('1','Essential',150,79.9,'Para clases, series en HD y navegación diaria en 3 a 5 dispositivos.','Hogar'),
('2','Advanced',350,119.9,'Para teletrabajo, videojuegos y streaming en 4K en 6 a 12 dispositivos.','Hogar'),
('3','Business',600,199.9,'Para oficinas y comercios que usan servicios en la nube, cámaras y puntos de venta.','Negocio');
