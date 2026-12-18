export function normalizarPlan(datos) {
  const { nombre, velocidad, precio, descripcion, tipo } = datos ?? {};
  if (/[<>]/.test(String(nombre) + String(descripcion))) throw new Error("Escribe el plan en texto simple, sin etiquetas.");
  if (typeof nombre !== "string" || !/\p{L}/u.test(nombre) || nombre.trim().length < 2 || nombre.trim().length > 50)
    throw new Error("Usa de 2 a 50 caracteres e incluye letras en el nombre.");
  if (!/^\d+$/.test(String(velocidad)) || Number(velocidad) < 1 || Number(velocidad) > 100000)
    throw new Error("La velocidad debe ser un número entero de 1 a 100 000 Mbps.");
  if (!/^\d+(\.\d{1,2})?$/.test(String(precio)) || Number(precio) <= 0 || Number(precio) > 99999.99)
    throw new Error("Ingresa un precio positivo de hasta S/ 99 999.99 con un máximo de dos decimales.");
  if (typeof descripcion !== "string" || !descripcion.trim() || descripcion.trim().length > 250)
    throw new Error("Escribe una descripción de hasta 250 caracteres.");
  if (tipo && !["Hogar", "Negocio"].includes(tipo)) throw new Error("Elige Hogar o Negocio.");
  return {
    nombre: nombre.trim(), velocidad: Number(velocidad), precio: Number(precio),
    descripcion: descripcion.trim(), tipo: tipo || (nombre.trim() === "Business" ? "Negocio" : "Hogar"),
  };
}
