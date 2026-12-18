import { useCallback, useEffect, useRef, useState } from "react";
import { configurado } from "./proyecto.js";
import { listarPlanes, crearPlan, editarPlan, eliminarPlan } from "./api";

export default function usePlanes() {
  const [planes, setPlanes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const version = useRef(0);
  const cargar = useCallback(async () => {
    const turno = ++version.current;
    setCargando(true);
    setError("");
    try {
      const lista = await listarPlanes();
      if (turno === version.current) setPlanes(lista);
    } catch (e) {
      if (turno === version.current) setError(e.message);
    } finally {
      if (turno === version.current) setCargando(false);
    }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  async function guardar(datos, id) {
    const guardado = id ? await editarPlan(id, datos) : await crearPlan(datos);
    setPlanes(actual => [...actual.filter(p => p.id !== guardado.id), guardado].sort((a, b) => a.velocidad - b.velocidad));
  }
  async function quitar(id) {
    await eliminarPlan(id);
    setPlanes(actual => actual.filter(p => p.id !== id));
  }
  return { configurado, planes, cargando, error, cargar, guardar, quitar };
}
