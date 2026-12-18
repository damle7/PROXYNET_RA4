import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { apiLocal } from "../server/local.js";
import { crearCliente } from "./clienteLocal.js";
import { normalizarPlan } from "../src/utils/plan.js";

const ejemplo = { nombre: "Estudio", velocidad: 200, precio: 89.9, tipo: "Hogar", descripcion: "Para videollamadas" };

async function entorno(t) {
  const dir = mkdtempSync(join(tmpdir(), "proxynet-"));
  const api = apiLocal(join(dir, "planes.json"));
  const servidor = createServer((req, res) => api(req, res, () => res.end("html")));
  await new Promise(ok => servidor.listen(0, "127.0.0.1", ok));
  t.after(() => {
    servidor.close();
    rmSync(dir, { force: true, recursive: true });
  });
  const url = "http://127.0.0.1:" + servidor.address().port + "/api/planes";
  return { url, cliente: crearCliente(url + "/") };
}

test("GET, POST, PUT y DELETE persisten los cambios y conservan los demás planes", async t => {
  const {cliente} = await entorno(t);
  const inicial = await cliente.listarPlanes();
  assert.equal(inicial.length, 3);
  const plan = await cliente.crearPlan(ejemplo);
  assert.deepEqual((await cliente.listarPlanes()).at(-1), { ...ejemplo, id: plan.id });
  await cliente.editarPlan(plan.id, { ...ejemplo, precio: 95 });
  assert.equal((await cliente.listarPlanes()).at(-1).precio, 95);
  await cliente.eliminarPlan(plan.id);
  assert.deepEqual(await cliente.listarPlanes(), inicial);
});
test("un plan ausente genera HTTP 404 y una respuesta HTML se detecta", async t => {
  const {url, cliente} = await entorno(t);
  await assert.rejects(cliente.eliminarPlan("ausente"), /HTTP 404/);
  await assert.rejects(crearCliente(url + "-error").listarPlanes(), /JSON/);
});
test("un catálogo vacío se conserva al volver a leer", async t => {
  const { cliente } = await entorno(t);
  for (const p of await cliente.listarPlanes()) await cliente.eliminarPlan(p.id);
  assert.deepEqual(await cliente.listarPlanes(), []);
});
test("el servidor local rechaza planes inválidos", async t => {
  const {url} = await entorno(t);
  const r = await fetch(url, { method:"POST", headers:{"Content-Type":"application/json"}, body:"{}" });
  assert.equal(r.status, 400);
});
test("se validan precios, velocidades, descripciones y nombres", () => {
  for (const campos of [{precio:0}, {precio:"8.125"}, {velocidad:1.2}, {velocidad:-10}, {nombre:"  "}, {descripcion:""}])
    assert.throws(() => normalizarPlan({...ejemplo,...campos}));
  assert.equal(normalizarPlan({...ejemplo,precio:"79.90"}).precio,79.9);
});
