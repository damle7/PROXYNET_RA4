import { test, before, after } from "node:test";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { prepararSolicitud } from "../src/services/api.js";

let bd;
const usuario = "00000000-0000-4000-b000-000000000001";
const sid = "00000000-0000-4000-b000-000000000002";
const enviar = "select public.registrar_solicitud('Ana Pérez','ana@example.org','','Lima','Hogar','Prueba','Instalación','1')";
const lista = async sql => (await bd.query(sql)).rows;
before(async () => {
  bd = new PGlite();
  // Doble de las funciones de identidad de Supabase para ejecutar las políticas reales sin red.
  await bd.exec(`
    create role anon;
    create role authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
    create schema auth;
    create table auth.users(id uuid, email text, email_confirmed_at timestamptz, banned_until timestamptz, deleted_at timestamptz);
    create table auth.sessions(id uuid, user_id uuid, not_after timestamptz);
    create function auth.uid() returns uuid language sql as $$ select '${usuario}'::uuid $$;
    create function auth.jwt() returns jsonb language sql as $$ select '{"session_id":"${sid}"}'::jsonb $$;
    create function public.rls_auto_enable() returns event_trigger language plpgsql
      security definer set search_path = '' as $$ begin return; end; $$;
    insert into auth.users(id,email,email_confirmed_at) values ('${usuario}','equipo@example.org',now());
    insert into auth.sessions values ('${sid}','${usuario}',null);
  `);
  for (const file of ["001_proxynet", "002_solicitudes", "003_permisos_trigger"])
    await bd.exec(await readFile(new URL("../supabase/migrations/" + file + ".sql", import.meta.url), "utf8"));
});
after(async () => { await bd?.close(); });
test("el disparador automático de RLS conserva su función y queda fuera del acceso web", async () => {
  for (const rol of ["anon", "authenticated"]) {
    const { rows } = await bd.query(
      "select has_function_privilege($1::name, 'public.rls_auto_enable()', 'EXECUTE') as permitido", [rol]);
    assert.equal(rows[0].permitido, false);
  }
});
test("el diagnóstico de solo lectura valida la configuración de la base", async () => {
  const sql = await readFile(new URL("../supabase/tests/verificar.sql", import.meta.url), "utf8");
  const controles = await lista(sql);
  assert.ok(controles.length > 0);
  for (const { prueba, correcto } of controles) assert.equal(correcto, true, prueba);
});
test("el visitante puede comparar planes y crear solicitudes, sin leer información privada",async () => {
  await bd.exec("set role anon");
  assert.equal((await lista("select * from public.planes")).length,3);
  await bd.exec(enviar);
  for (const sql of ["select * from public.solicitudes","select * from privado.personal","delete from public.planes","update public.planes set precio=1","insert into public.planes default values","update public.solicitudes set estado='Atendida'"])
    await assert.rejects(bd.exec(sql), /permission denied/);
  await bd.exec("reset role");
});
test("el servidor rechaza solicitudes y planes inválidos",async () => {
  await assert.rejects(bd.exec(enviar.replace("ana@example.org","correo")),/check constraint/);
  await assert.rejects(bd.exec(enviar.replace("'Hogar'","'Negocio'")),/no rows/);
  await assert.rejects(bd.exec("update public.planes set precio=-5"),/check constraint/);
});
test("tener sesión sin ser parte del personal no concede privilegios",async () => {
  await assert.rejects(bd.exec("insert into auth.users(email) values ('otro@example.org')"),/Registro restringido/);
  await bd.exec("set role authenticated");
  assert.deepEqual(await lista("select * from public.solicitudes"),[]);
  assert.deepEqual(await lista("delete from public.planes returning id"),[]);
  await assert.rejects(bd.exec("insert into public.planes select * from public.planes"),/row-level security/);
  await bd.exec("reset role");
});
test("el correo autorizado sin verificar no habilita el panel",async () => {
  await bd.exec("insert into privado.personal values ('equipo@example.org'); update auth.users set email_confirmed_at=null;set role authenticated");
  assert.equal((await lista("select public.es_admin() as ok"))[0].ok,false);
  await bd.exec("reset role");
});
test("el administrador opera sobre los planes y solo actualiza el estado de la solicitud",async () => {
  await bd.exec("update auth.users set email_confirmed_at=now(); set role authenticated");
  assert.equal((await lista("select public.es_admin() as ok"))[0].ok,true);
  assert.deepEqual(await lista("select plan, estado from public.solicitudes"),[{plan:"Essential",estado:"Pendiente"}]);
  await bd.exec("insert into public.planes values ('4','Estudio',200,95,'Clases','Hogar')");
  assert.equal((await lista("update public.planes set precio=105 where id='4' returning precio"))[0].precio, "105");
  assert.equal((await lista("delete from public.planes where id='4' returning id")).length,1);
  for (const estado of ["Atendida","Rechazada","Pendiente"])
    assert.equal((await lista("update public.solicitudes set estado='"+estado+"' returning estado"))[0].estado,estado);
  await assert.rejects(bd.exec("update public.solicitudes set email='otro@example.org'"),/permission denied/);
  await assert.rejects(bd.exec("update public.solicitudes set estado='Otra'"),/check constraint/);
  await bd.exec("reset role");
});
test("las funciones públicas usan los permisos del cliente y el esquema privado protege al personal", async () => {
  const funciones = await lista(`select proname, prosecdef from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and proname in ('es_admin','registrar_solicitud','enviar_solicitud')`);
  assert.equal(funciones.length, 3);
  assert.ok(funciones.every(f => !f.prosecdef));
  await bd.exec("set role anon");
  await assert.rejects(bd.exec("select public.es_admin()"), /permission denied/);
  await assert.rejects(bd.exec("select privado.es_admin()"), /permission denied/);
  await bd.exec("set role authenticated");
  await assert.rejects(bd.exec("select * from privado.personal"), /permission denied/);
  await assert.rejects(bd.exec("insert into privado.personal values ('otro@example.org')"), /permission denied/);
  await bd.exec("reset role");
});
test("la nueva RPC admite Educación y Cobertura y solo devuelve un UUID", async () => {
  await bd.exec("set role anon");
  const { codigo } = (await lista(`select public.enviar_solicitud(
    'Ana Pérez', ' ESCUELA@example.org ', null, 'Monsefú', 'Educación', null,
    p_motivo => 'Cobertura') as codigo`))[0];
  assert.match(codigo, /^[a-f0-9-]{36}$/);
  await assert.rejects(bd.exec("select * from public.solicitudes"), /permission denied/);
  await assert.rejects(bd.exec("insert into public.solicitudes default values"), /permission denied/);
  await bd.exec("set role authenticated");
  const { rows } = await bd.query(
    "select email, estado, servicio, motivo, plan from public.solicitudes where id = $1", [codigo]);
  assert.deepEqual(rows, [{
    email: "escuela@example.org", estado: "Pendiente", servicio: "Educación", motivo: "Cobertura", plan: null
  }]);
  await bd.exec("reset role");
});
test("una solicitud conserva el nombre del plan aunque se edite y se elimine del catálogo", async () => {
  await bd.exec(`set role authenticated;
    insert into public.planes values ('demo','Clases',200,85,'Estudio en casa','Hogar');
    set role anon`);
  const { codigo } = (await lista(`select public.enviar_solicitud(
    'José Pérez','contacto@example.org','','Chiclayo','Hogar','Quiero el plan','demo') as codigo`))[0];
  await bd.exec(`set role authenticated;
    update public.planes set nombre = 'Otro' where id = 'demo';
    delete from public.planes where id = 'demo'`);
  const { rows } = await bd.query("select motivo, plan from public.solicitudes where id = $1", [codigo]);
  assert.deepEqual(rows, [{ motivo: "Instalación", plan: "Clases" }]);
  await bd.exec("reset role");
});
test("la RPC rechaza datos inválidos y servicios que no corresponden al plan", async () => {
  await bd.exec("set role anon");
  const solicitud = "select public.enviar_solicitud('Ana Pérez','prueba@example.org','','Reque','Hogar','Prueba','1','Instalación')";
  for (const sql of [
    solicitud.replace("prueba@example.org", "correo"), solicitud.replace("'1'", "'inexistente'"),
    solicitud.replace("Hogar", "Negocio"), solicitud.replace("Instalación", "Venta"),
    solicitud.replace("Prueba", "a".repeat(501)), solicitud.replace("Ana Pérez", "<script>")
  ]) await assert.rejects(bd.exec(sql), { code: "22023" });
  await bd.exec("reset role");
});
test("las dos RPC comparten el límite de cinco solicitudes por correo en diez minutos", async () => {
  await bd.exec("set role anon");
  const anterior = enviar.replace("ana@example.org", " LIMITE@example.org ");
  const nueva = "select public.enviar_solicitud('Ana Pérez','limite@example.org','','Lima','Rural','Consulta')";
  for (const sql of [anterior, nueva, anterior, nueva, nueva]) await bd.exec(sql);
  for (const sql of [anterior, nueva]) await assert.rejects(bd.exec(sql), { code: "PT429" });
  await bd.exec("reset role");
  await bd.exec("update public.solicitudes set creado=now()-interval '11 minutes' where email='limite@example.org'; set role anon");
  await bd.exec(nueva);
  await bd.exec("reset role");
});
test("una cuenta bloqueada o eliminada, una sesión vencida y una baja del personal impiden el acceso", async () => {
  for (const cambio of [
    "update auth.users set banned_until=now()+interval '1 day'",
    "update auth.users set deleted_at=now()",
    "update auth.sessions set not_after=now()-interval '1 hour'",
    "update auth.sessions set user_id=gen_random_uuid()",
    "delete from privado.personal"
  ]) {
    await bd.exec(`begin; ${cambio}; set local role authenticated`);
    assert.equal((await lista("select public.es_admin() as ok"))[0].ok, false);
    assert.deepEqual(await lista("select * from public.solicitudes"), []);
    assert.deepEqual(await lista("delete from public.planes returning id"), []);
    await bd.exec("rollback");
  }
});
test("cerrar la sesión revoca acceso incluso si queda un token",async () => {
  await bd.exec("delete from auth.sessions; set role authenticated");
  assert.equal((await lista("select public.es_admin() as ok"))[0].ok,false);
  assert.deepEqual(await lista("select * from public.solicitudes"),[]);
  await bd.exec("reset role");
});
test("el formulario omite campos que no puede decidir el cliente", () => {
  const s = prepararSolicitud({
    nombre: "Ana", email: "Ana@example.org", telefono: "", ubicacion: "Lima",
    servicio: "Hogar", mensaje: "", estado: "Atendida", id: "elegido", plan: "Falso"
  }, null, "Consulta");
  assert.equal(s.p_email, "ana@example.org");
  assert.equal(s.p_plan_id, null);
  assert.equal(s.p_motivo, "Consulta");
  assert.ok(!("p_estado" in s || "p_id" in s || "p_plan" in s));
});
