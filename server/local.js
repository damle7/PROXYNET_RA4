import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { normalizarPlan } from "../src/utils/plan.js";

// Solo para desarrollo y demostraciones en la computadora del equipo.
export function apiLocal(archivo = resolve(".local/planes.json")) {
  const inicial = resolve("server/planes.json");
  return async (req, res, next) => {
    const ruta = req.url.split("?")[0].match(/^\/api\/planes(?:\/([\w-]+))?\/?$/);
    if (!ruta) return next();
    const id = ruta[1];
    function enviar(estado, valor) {
      res.writeHead(estado, {"Content-Type": "application/json", "Cache-Control": "no-store"});
      res.end(JSON.stringify(valor));
    }
    const metodo = req.method;
    if (!(id ? ["PUT","DELETE"] : ["GET","POST"]).includes(metodo)) return enviar(405, "Método no permitido");
    let datos;
    if (metodo === "POST" || metodo === "PUT") {
      try {
        if (!req.headers["content-type"]?.startsWith("application/json")) return enviar(415, "Se requiere JSON");
        let body = "";
        req.setEncoding("utf8");
        for await (const parte of req) {
          body += parte;
          if (body.length > 8192) return enviar(413, "Datos demasiado largos");
        }
        datos = normalizarPlan(JSON.parse(body));
      } catch {
        return enviar(400, "Plan inválido");
      }
    }
    try {
      const planes = JSON.parse(readFileSync(existsSync(archivo) ? archivo : inicial, "utf8"));
      if (metodo === "GET") return enviar(200, planes);
      const indice = planes.findIndex(p => p.id === id);
      if (id && indice < 0) return enviar(404, "Plan inexistente");
      const plan = { ...datos, id: id || randomUUID() };
      if (metodo === "POST") planes.push(plan);
      if (metodo === "PUT") planes[indice] = plan;
      if (metodo === "DELETE") planes.splice(indice, 1);
      mkdirSync(dirname(archivo), { recursive: true });
      writeFileSync(archivo + ".tmp", JSON.stringify(planes, null, 2));
      renameSync(archivo + ".tmp", archivo);
      enviar(metodo === "POST" ? 201 : metodo === "DELETE" ? 204 : 200, plan);
    } catch {
      enviar(500, "No se pudo leer o escribir el catálogo local");
    }
  };
}
