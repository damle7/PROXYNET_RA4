-- Aplicar después de 001_proxynet.sql. Conserva el catálogo, el personal y la bandeja.
-- El esquema privado debe permanecer fuera de los esquemas expuestos por la Data API.
alter table public.solicitudes
  drop constraint solicitudes_servicio_check,
  add constraint solicitudes_servicio_check
    check (servicio in ('Hogar', 'Negocio', 'Rural', 'Educación', 'Otro'));

create index solicitudes_por_correo_y_fecha on public.solicitudes (email, creado desc);

-- La función original mantiene su identidad y las políticas RLS que la referencian.
-- Las funciones expuestas se ejecutan con los permisos del cliente.
alter function public.es_admin() set schema privado;
revoke all on function privado.es_admin() from public, anon, authenticated;
grant usage on schema privado to anon, authenticated;
grant execute on function privado.es_admin() to authenticated;

create function public.es_admin() returns boolean
language sql stable security invoker set search_path = '' as $$
  select privado.es_admin();
$$;
revoke all on function public.es_admin() from public, anon, authenticated;
grant execute on function public.es_admin() to authenticated;

-- Ambas versiones de la API usan la misma validación, el mismo bloqueo y el mismo límite.
-- La base fija la fecha y el estado y conserva el nombre del plan aunque se edite o se borre.
create function privado.enviar_solicitud(
  p_nombre text, p_email text, p_telefono text, p_ubicacion text,
  p_servicio text, p_mensaje text, p_plan_id text, p_motivo text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  elegido text;
  correo text := lower(btrim(p_email));
  codigo uuid;
begin
  if p_plan_id is not null then
    select nombre into strict elegido from public.planes
      where id = p_plan_id and tipo = p_servicio for share;
  end if;

  perform pg_advisory_xact_lock(hashtext(correo));
  if (select count(*) from public.solicitudes
      where email = correo and creado > now() - interval '10 minutes') >= 5 then
    raise exception 'Espera unos minutos antes de enviar otra solicitud' using errcode = 'PT429';
  end if;

  insert into public.solicitudes (nombre, email, telefono, ubicacion, servicio, mensaje, motivo, plan)
    values (btrim(p_nombre), correo, btrim(coalesce(p_telefono, '')), btrim(p_ubicacion),
            p_servicio, btrim(coalesce(p_mensaje, '')), p_motivo, elegido)
    returning id into codigo;
  return codigo;
end;
$$;
revoke all on function privado.enviar_solicitud(text,text,text,text,text,text,text,text)
  from public, anon, authenticated;
grant execute on function privado.enviar_solicitud(text,text,text,text,text,text,text,text)
  to anon, authenticated;

-- Mantiene la firma previa y su respuesta vacía para clientes ya publicados.
create or replace function public.registrar_solicitud(
  p_nombre text, p_email text, p_telefono text, p_ubicacion text,
  p_servicio text, p_mensaje text, p_motivo text, p_plan text
) returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform privado.enviar_solicitud(p_nombre, p_email, p_telefono, p_ubicacion,
                                   p_servicio, p_mensaje, p_plan, p_motivo);
end;
$$;
revoke all on function public.registrar_solicitud(text,text,text,text,text,text,text,text)
  from public, anon, authenticated;
grant execute on function public.registrar_solicitud(text,text,text,text,text,text,text,text)
  to anon, authenticated;

-- La nueva firma devuelve únicamente el UUID que sirve de constancia al cliente.
create function public.enviar_solicitud(
  p_nombre text, p_email text, p_telefono text, p_ubicacion text,
  p_servicio text, p_mensaje text, p_plan_id text default null, p_motivo text default null
) returns uuid language plpgsql security invoker set search_path = '' as $$
begin
  return privado.enviar_solicitud(
    p_nombre, p_email, p_telefono, p_ubicacion, p_servicio, p_mensaje, p_plan_id,
    coalesce(p_motivo, case when p_plan_id is null then 'Consulta' else 'Instalación' end)
  );
exception
  when no_data_found then
    raise exception 'El plan elegido no está disponible para ese servicio.' using errcode = '22023';
  when check_violation or not_null_violation then
    raise exception 'Revisa los datos de la solicitud.' using errcode = '22023';
end;
$$;
revoke all on function public.enviar_solicitud(text,text,text,text,text,text,text,text)
  from public, anon, authenticated;
grant execute on function public.enviar_solicitud(text,text,text,text,text,text,text,text)
  to anon, authenticated;

notify pgrst, 'reload schema';
