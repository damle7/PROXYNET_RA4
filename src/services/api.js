import { url, clave } from "./proyecto.js";
import { normalizarPlan } from "../utils/plan.js";
import { validateForm } from "../utils/validation.js";

const camposPlan = "id,nombre,velocidad,precio,descripcion,tipo";
const camposSolicitud = "id,creado,estado,nombre,email,telefono,ubicacion,servicio,mensaje,motivo,plan";
const estados = new Map([["pendiente","Pendiente"],["atendida","Atendida"],["rechazada","Rechazada"]]);

function comprobarId(id) {
  if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
    throw new Error("El identificador no es válido.");
  }
  return id;
}

function resultado({ data, error, status }) {
  if (!error && data != null) return data;
  if (status === 429 || error?.code === "PT429") throw new Error("Espera unos minutos antes de volver a enviar la solicitud.");
  if ([401, 403].includes(status)) throw new Error("Acceso denegado. Comprueba tu sesión y tus permisos.");
  if (error?.code === "23505") throw new Error("Ya existe un plan con ese nombre.");
  if (status === 406) throw new Error("No se pudo modificar ese registro. Actualiza los datos y comprueba tus permisos.");
  if (status === 400 || status === 409) throw new Error("Revisa los datos y comprueba que el plan siga disponible.");
  throw new Error("No se pudo confirmar la operación. Revisa la conexión e inténtalo de nuevo.");
}

// Pide páginas para no perder registros cuando la API limita el tamaño de una respuesta.
async function listar(pedirPagina) {
  const filas = [];
  do {
    const desde = filas.length;
    const respuesta = await pedirPagina(desde, 200);
    const pagina = resultado(respuesta);
    if (!Array.isArray(pagina)) throw new Error("No se pudo interpretar el listado.");
    filas.push(...pagina);
    if (!pagina.length || (respuesta.count == null ? pagina.length < 200 : filas.length >= respuesta.count)) break;
  } while (true);
  return filas;
}

// La página pública descarga el catálogo con fetch. Auth se carga al entrar al panel
// o al registrar una solicitud, sin retrasar el primer renderizado.
export function listarPlanes() {
  return listar(async (offset, limit) => {
    const endpoint = new URL("/rest/v1/planes", url);
    endpoint.search = new URLSearchParams({ select: camposPlan, order: "velocidad.asc,id.asc", limit, offset });
    try {
      const res = await fetch(endpoint, {
        headers: { apikey: clave, Prefer: "count=exact" },
        cache: "no-store", signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) return { status: res.status, error: true };
      const total = res.headers.get("content-range")?.split("/")[1];
      return { data: await res.json(), count: total && total !== "*" ? Number(total) : null };
    } catch {
      throw new Error("No se pudo cargar el catálogo. Revisa la conexión e inténtalo de nuevo.");
    }
  });
}

export async function crearPlan(datos) {
  const { supabase } = await import("./supabase.js");
  return resultado(await supabase.from("planes").insert(normalizarPlan(datos)).select(camposPlan).single());
}

export async function editarPlan(id, datos) {
  const { supabase } = await import("./supabase.js");
  return resultado(await supabase.from("planes").update(normalizarPlan(datos))
    .eq("id", comprobarId(id)).select(camposPlan).single());
}

export async function eliminarPlan(id) {
  const { supabase } = await import("./supabase.js");
  return resultado(await supabase.from("planes").delete().eq("id", comprobarId(id)).select("id").single());
}

export function prepararSolicitud(datos, planId, motivo) {
  const errores = validateForm(datos);
  if (Object.keys(errores).length) throw new Error(Object.values(errores)[0]);
  if (!["Instalación", "Consulta", "Cobertura"].includes(motivo)) throw new Error("Elige un motivo válido.");
  return {
    p_nombre: datos.nombre.trim(), p_email: datos.email.trim().toLowerCase(),
    p_telefono: (datos.telefono || "").trim(), p_ubicacion: datos.ubicacion.trim(),
    p_servicio: datos.servicio, p_mensaje: (datos.mensaje || "").trim(),
    p_plan_id: planId == null ? null : comprobarId(planId), p_motivo: motivo,
  };
}

export async function registrarSolicitud(datos, planId, motivo) {
  const { supabase } = await import("./supabase.js");
  const parametros = prepararSolicitud(datos, planId, motivo);
  const id = resultado(await supabase.rpc("enviar_solicitud", parametros));
  if (typeof id !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error("No se recibió un código de registro válido.");
  }
  return id;
}

const leerSolicitud = fila => ({ ...fila, estado: fila.estado.toLowerCase() });

export async function listarSolicitudes() {
  const { supabase } = await import("./supabase.js");
  const filas = await listar((desde, cantidad) =>
    supabase.from("solicitudes").select(camposSolicitud, { count: "exact" })
      .order("creado", { ascending: false }).order("id").range(desde, desde + cantidad - 1)
  );
  return filas.map(leerSolicitud);
}

export async function actualizarEstado(id, estado) {
  const { supabase } = await import("./supabase.js");
  if (!estados.has(estado)) throw new Error("Estado no válido.");
  const fila = resultado(await supabase.from("solicitudes").update({ estado: estados.get(estado) })
    .eq("id", comprobarId(id)).select(camposSolicitud).single());
  return leerSolicitud(fila);
}
