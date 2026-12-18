import { test, before, after } from "node:test";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { prepararSolicitud } from "../src/services/solicitudes.js";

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
    create schema auth;
    create table auth.users(id uuid, email text, email_confirmed_at timestamptz, banned_until timestamptz, deleted_at timestamptz);
    create table auth.sessions(id uuid, user_id uuid, not_after timestamptz);
    create function auth.uid() returns uuid language sql as $$ select '${usuario}'::uuid $$;
    create function auth.jwt() returns jsonb language sql as $$ select '{"session_id":"${sid}"}'::jsonb $$;
    insert into auth.users(id,email,email_confirmed_at) values ('${usuario}','equipo@example.org',now());
    insert into auth.sessions values ('${sid}','${usuario}',null);
  `);
  for (const file of ["001_proxynet"])
    await bd.exec(await readFile("supabase/migrations/" + file + ".sql","utf8"));
});
after(async () => { await bd?.close(); });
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
test("cerrar la sesión revoca acceso incluso si queda un token",async () => {
  await bd.exec("delete from auth.sessions; set role authenticated");
  assert.equal((await lista("select public.es_admin() as ok"))[0].ok,false);
  assert.deepEqual(await lista("select * from public.solicitudes"),[]);
  await bd.exec("reset role");
});
test("el formulario omite campos que no puede decidir el cliente", () => {
  const s = prepararSolicitud({ nombre:"Ana",email:"Ana@example.org",telefono:"",ubicacion:"Lima",servicio:"Hogar",mensaje:"",estado:"Atendida" }, "Consulta");
  assert.equal(s.p_email,"ana@example.org");
  assert.equal(s.p_plan,null);
  assert.ok(!("p_estado" in s));
});
