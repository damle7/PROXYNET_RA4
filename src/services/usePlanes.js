import { useCallback, useEffect, useState } from "react";
import { listarPlanes, crearPlan, editarPlan, eliminarPlan } from "./api";

export default function usePlanes() {
  const [planes, setPlanes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      setPlanes(await listarPlanes());
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  async function guardar(datos, id) {
    const guardado = id ? await editarPlan(id, datos) : await crearPlan(datos);
    setPlanes(actual => id ? actual.map(p => p.id === id ? guardado : p) : [...actual, guardado]);
  }
  async function quitar(id) {
    await eliminarPlan(id);
    setPlanes(actual => actual.filter(p => p.id !== id));
  }
  return { planes, cargando, error, cargar, guardar, quitar };
}
