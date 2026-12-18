// URL pública de demostración. No guardar tokens ni contraseñas en el cliente.
export const demoURL = "https://6b24afb311d19b4c387802fd.mockapi.io/planes";
export function endpointPlanes(valor) {
  return valor?.trim() === "local" ? "/api/planes" : valor?.trim() || demoURL;
}
