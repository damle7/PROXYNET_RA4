-- Diagnóstico de solo lectura para el SQL Editor, después de aplicar 001 y 002.
-- Todas las filas deben mostrar true. No consulta datos de clientes ni de cuentas.
select prueba, correcto
from (values
  ('RLS activo en las tres tablas', (
    select count(*) = 3 from pg_class
      where oid in ('public.planes'::regclass, 'public.solicitudes'::regclass, 'privado.personal'::regclass)
      and relrowsecurity
  )),
  ('Catálogo abierto para lectura', has_table_privilege('anon', 'public.planes', 'SELECT')
    and not has_table_privilege('anon', 'public.planes', 'INSERT, UPDATE, DELETE, TRUNCATE')
    and not has_any_column_privilege('anon', 'public.planes', 'INSERT, UPDATE')),
  ('Datos de clientes inaccesibles para visitantes',
    not has_table_privilege('anon', 'public.solicitudes', 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE')
    and not has_any_column_privilege('anon', 'public.solicitudes', 'SELECT, INSERT, UPDATE')),
  ('La sesión permite solicitar solo el cambio de estado, sujeto a RLS',
    has_column_privilege('authenticated', 'public.solicitudes', 'estado', 'UPDATE')
    and not has_table_privilege('authenticated', 'public.solicitudes', 'INSERT, UPDATE, DELETE, TRUNCATE')
    and not has_any_column_privilege('authenticated', 'public.solicitudes', 'INSERT')
    and not exists (
      select 1 from pg_attribute
        where attrelid = 'public.solicitudes'::regclass and attnum > 0 and not attisdropped
          and attname <> 'estado' and has_column_privilege('authenticated', attrelid, attnum, 'UPDATE')
    )),
  ('Lista de personal privada',
    not has_table_privilege('anon', 'privado.personal', 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE')
    and not has_table_privilege('authenticated', 'privado.personal', 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE')),
  ('Las tres funciones públicas se ejecutan con los permisos del cliente', (
    select count(*) = 3 and bool_and(not prosecdef) from pg_proc
      where oid in (
        'public.es_admin()'::regprocedure,
        'public.registrar_solicitud(text,text,text,text,text,text,text,text)'::regprocedure,
        'public.enviar_solicitud(text,text,text,text,text,text,text,text)'::regprocedure
      )
  )),
  ('Verificación de administrador reservada a cuentas autenticadas',
    not has_function_privilege('anon', 'public.es_admin()', 'EXECUTE')
    and not has_function_privilege('anon', 'privado.es_admin()', 'EXECUTE')
    and has_function_privilege('authenticated', 'public.es_admin()', 'EXECUTE')
    and has_function_privilege('authenticated', 'privado.es_admin()', 'EXECUTE')),
  ('Registro de solicitudes público y respuesta UUID', (
    select prorettype = 'uuid'::regtype
      and has_function_privilege('anon', oid, 'EXECUTE')
      and has_function_privilege('authenticated', oid, 'EXECUTE')
    from pg_proc
    where oid = 'public.enviar_solicitud(text,text,text,text,text,text,text,text)'::regprocedure
  )),
  ('Educación admitida como servicio', exists (
    select 1 from pg_constraint where conrelid = 'public.solicitudes'::regclass
      and conname = 'solicitudes_servicio_check' and pg_get_constraintdef(oid) like '%Educación%'
  ))
) as resultado(prueba, correcto);
