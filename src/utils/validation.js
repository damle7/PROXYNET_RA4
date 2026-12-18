export const serviceOptions = [
  { value: "Hogar", label: "Internet para el hogar" },
  { value: "Negocio", label: "Internet para negocio" },
  { value: "Rural", label: "Conectividad en zona rural" },
  { value: "Educación", label: "Internet para estudiantes o escuelas" },
  { value: "Otro", label: "Otra consulta" },
];

export const initialFormValues = {
  nombre: "",
  email: "",
  telefono: "",
  ubicacion: "",
  servicio: "",
  mensaje: "",
};

const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
const namePattern = /^[\p{L} .'-]+$/u;
const phonePattern = /^[+\d ().-]+$/;

export function validateField(name, rawValue) {
  const value = String(rawValue ?? "").trim();

  switch (name) {
    case "nombre":
      if (!value) return "Ingresa tu nombre completo.";
      if (value.length < 2) return "El nombre debe tener al menos 2 caracteres.";
      if (value.length > 80) return "El nombre no puede superar 80 caracteres.";
      if (!namePattern.test(value) || !/\p{L}/u.test(value)) return "Usa solo letras, espacios, puntos o guiones.";
      return "";

    case "email":
      if (!value) return "Ingresa tu correo electrónico.";
      if (value.length > 254) return "El correo es demasiado largo.";
      if (!emailPattern.test(value)) return "Ingresa un correo válido, como nombre@dominio.com.";
      return "";

    case "telefono":
      if (!value) return "";
      if (value.length > 24) return "El teléfono no puede superar 24 caracteres.";
      if (!phonePattern.test(value)) return "Usa números, espacios y los signos +, -, ( o ).";
      const digitos = value.replace(/\D/g, "");
      if (digitos.length < 7 || digitos.length > 15) return "El teléfono debe tener entre 7 y 15 dígitos.";
      return "";

    case "ubicacion":
      if (!value) return "Ingresa tu ciudad o distrito.";
      if (value.length < 2) return "La ubicación debe tener al menos 2 caracteres.";
      if (value.length > 80) return "La ubicación no puede superar 80 caracteres.";
      if (!/\p{L}/u.test(value) || /[<>\p{Cc}]/u.test(value)) return "Ingresa una ciudad o distrito válido.";
      return "";

    case "servicio":
      if (!value) return "Selecciona el servicio que necesitas.";
      if (!serviceOptions.some((option) => option.value === value)) return "Selecciona una opción válida.";
      return "";

    case "mensaje":
      if (value.length > 500) return "El mensaje no puede superar 500 caracteres.";
      return "";

    default:
      return "";
  }
}

export function validateForm(values) {
  return Object.keys(initialFormValues).reduce((errors, name) => {
    const message = validateField(name, values[name]);
    if (message) errors[name] = message;
    return errors;
  }, {});
}
