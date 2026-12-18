import { useEffect, useState } from "react";
import { configurado, supabase, nombreSesion } from "./supabase.js";

const sinAcceso = "No se pudo iniciar sesión. Revisa los datos y el acceso de tu cuenta.";

async function cerrar() {
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    // Si la red falla, quitar el acceso de esta pestaña y descartar el panel en memoria.
    sessionStorage.removeItem(nombreSesion);
    window.location.reload();
  }
}

export function useAdmin() {
  const [admin, setAdmin] = useState(null);
  const [cargando, setCargando] = useState(configurado);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!configurado) return;
    let revision = 0;
    let temporizador;
    // El rol se comprueba en el servidor, incluso al recargar o renovar la sesión.
    async function verificar(session, turno) {
      if (!session) {
        setAdmin(null);
        setCargando(false);
        return;
      }
      try {
        const { data, error } = await supabase.rpc("es_admin");
        if (turno !== revision) return;
        if (error || data !== true) {
          setAdmin(null);
          setError(error ? "No se pudo verificar el acceso. Vuelve a iniciar sesión." : sinAcceso);
          await cerrar();
          return;
        }
        setAdmin({ id: session.user.id, email: session.user.email });
        setError("");
      } catch {
        if (turno === revision) {
          setAdmin(null);
          setError("No se pudo comprobar tu sesión. Revisa tu conexión.");
        }
      } finally {
        if (turno === revision) setCargando(false);
      }
    }
    const { data } = supabase.auth.onAuthStateChange((evento, session) => {
      const turno = ++revision;
      clearTimeout(temporizador);
      if (!session) {
        setAdmin(null);
        setCargando(false);
        return;
      }
      // Salir del callback de Auth antes de llamar a otra API del mismo cliente.
      temporizador = setTimeout(() => verificar(session, turno), 0);
    });
    const revisar = async () => {
      const turno = revision;
      const { data } = await supabase.auth.getSession();
      if (turno === revision) await verificar(data.session, turno);
    };
    window.addEventListener("focus", revisar);
    const intervalo = setInterval(revisar, 60000);
    return () => {
      revision++;
      clearTimeout(temporizador);
      clearInterval(intervalo);
      window.removeEventListener("focus", revisar);
      data.subscription.unsubscribe();
    };
  }, []);

  async function iniciar(email, password) {
    setError("");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) throw new Error(sinAcceso);
    setCargando(true);
  }

  return { admin, cargando, error, iniciar, cerrar, configurado };
}
