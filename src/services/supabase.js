import { createClient } from "@supabase/supabase-js";
import { url, clave, configurado } from "./proyecto.js";

export { configurado };
export const nombreSesion = "proxynet-" + new URL(url).hostname + "-auth";

// La sesión vive solo en la pestaña actual. Nunca se guardan contraseñas o formularios.
export const supabase = configurado ? createClient(url, clave, {
  auth: {
    storage: globalThis.sessionStorage,
    storageKey: nombreSesion,
    persistSession: typeof window !== "undefined",
    autoRefreshToken: typeof window !== "undefined",
    detectSessionInUrl: false,
  },
  global: {
    fetch: (input, init = {}) => {
      const limite = AbortSignal.timeout(20000);
      const signal = init.signal ? AbortSignal.any([init.signal, limite]) : limite;
      return fetch(input, { ...init, signal, cache: "no-store" });
    },
  },
}) : null;
