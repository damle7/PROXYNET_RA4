import { endpointPlanes } from "./endpoint.js";
import { normalizarPlan } from "../utils/plan.js";

const endpoint = endpointPlanes(import.meta.env?.VITE_PLANES_URL);
export const modoLocal = endpoint === "/api/planes";

export function crearCliente(url) {
  const base = url.replace(/\/+$/, "");
  async function solicitar(method, id, datos) {
    const ruta = id == null ? base : base + "/" + encodeURIComponent(id);
    const body = datos === undefined ? undefined : JSON.stringify(normalizarPlan(datos));
    let respuesta;
    try {
      respuesta = await fetch(ruta, {
        method, body, cache: "no-store",
        headers: body ? { "Content-Type": "application/json" } : {},
        signal: AbortSignal.timeout(12000),
      });
    } catch (error) {
      throw new Error(error.name === "TimeoutError" ? "El servidor tardó demasiado." : "No se pudo conectar con el servidor. Revisa tu conexión.");
    }
    if (!respuesta.ok) {
      throw new Error(method + " · HTTP " + respuesta.status + ". Actualiza el catálogo y revisa la dirección de la API.");
    }
    if (method === "DELETE") return;
    const json = await respuesta.json().catch(() => {
      throw new Error("La API no devolvió JSON. Comprueba la URL del recurso planes.");
    });
    if (method === "GET" && !Array.isArray(json)) throw new Error("Se esperaba una lista de planes.");
    function leerPlan(item) {
      if (!item?.id || !/^[\w-]+$/.test(String(item.id))) throw new Error("La API devolvió un ID de plan inválido.");
      return { ...normalizarPlan(item), id: String(item.id) };
    }
    return method === "GET" ? json.map(leerPlan) : leerPlan(json);
  }

  function comprobarId(id) {
    if (!id || !/^[\w-]+$/.test(String(id))) throw new Error("ID de plan inválido.");
    return id;
  }
  return {
    listarPlanes: () => solicitar("GET"),
    crearPlan: (datos) => solicitar("POST", null, datos),
    editarPlan: (id, datos) => solicitar("PUT", comprobarId(id), datos),
    eliminarPlan: (id) => solicitar("DELETE", comprobarId(id)),
  };
}

export const { listarPlanes, crearPlan, editarPlan, eliminarPlan } = crearCliente(endpoint);
