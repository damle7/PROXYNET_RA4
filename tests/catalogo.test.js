import { test } from "node:test";
import assert from "node:assert/strict";
import { listarPlanes } from "../src/services/api.js";

test("el catálogo público pide otra página si el servidor devuelve un lote parcial", async t => {
  const paginas = [];
  t.mock.method(globalThis, "fetch", async (destino, init) => {
    const url = new URL(destino);
    const offset = Number(url.searchParams.get("offset"));
    paginas.push(offset);
    assert.equal(url.pathname, "/rest/v1/planes");
    assert.equal(init.headers.Authorization, undefined);
    assert.ok(init.headers.apikey.startsWith("sb_publishable_"));
    return Response.json([{ id: String(offset + 1) }], {
      headers: { "content-range": offset + "-" + offset + "/2" },
    });
  });
  assert.deepEqual(await listarPlanes(), [{ id: "1" }, { id: "2" }]);
  assert.deepEqual(paginas, [0, 1]);
});

test("el catálogo devuelve un error legible sin imprimir la respuesta interna", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("Error interno", { status: 503 }));
  await assert.rejects(listarPlanes(), /Revisa la conexión/);
});
