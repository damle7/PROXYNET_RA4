import { useRef, useState } from "react";
import FormAlert from "./FormAlert";
import FormField from "./FormField";
import { initialFormValues, serviceOptions, validateField, validateForm } from "../utils/validation";

const fieldOrder = ["nombre", "email", "telefono", "ubicacion", "servicio", "mensaje"];

export default function ContactForm({ selectedPlan, onClearPlan }) {
  const [values, setValues] = useState(() => ({
    ...initialFormValues,
    servicio: selectedPlan?.tipo ?? "",
  }));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [success, setSuccess] = useState(null);
  const formRef = useRef(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setSuccess(null);
    if (touched[name]) {
      setErrors((current) => ({ ...current, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors((current) => ({ ...current, [name]: validateField(name, value) }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    setTouched(Object.fromEntries(fieldOrder.map((name) => [name, true])));
    setSuccess(null);

    const firstInvalid = fieldOrder.find((name) => nextErrors[name]);
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setSuccess({
      nombre: values.nombre.trim(),
      ubicacion: values.ubicacion.trim(),
      servicio: values.servicio,
      plan: selectedPlan?.nombre,
    });
  };

  const clearPlan = () => {
    onClearPlan();
    setValues((current) => ({ ...current, servicio: "" }));
    setErrors((current) => ({ ...current, servicio: "" }));
    setSuccess(null);
  };

  return (
    <form className="contact-form" id="contact-form" ref={formRef} onSubmit={handleSubmit} noValidate>
      <div className="form-heading">
        <span>FORMULARIO DE CONSULTA</span>
        <span className="form-index">PN / RA4</span>
      </div>

      {selectedPlan && (
        <FormAlert tone="info" title={`Plan seleccionado: ${selectedPlan.nombre}`}>
          <p>Completa tus datos para preparar una consulta sobre este plan.</p>
          <button className="text-button" type="button" onClick={clearPlan}>Quitar plan seleccionado</button>
        </FormAlert>
      )}

      <FormField
        id="nombre"
        name="nombre"
        label="Nombre completo"
        value={values.nombre}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.nombre}
        placeholder="¿Cómo te llamas?"
        autoComplete="name"
        maxLength={80}
        required
      />

      <FormField
        id="email"
        name="email"
        label="Correo electrónico"
        type="email"
        value={values.email}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.email}
        placeholder="tu@correo.com"
        autoComplete="email"
        maxLength={254}
        required
      />

      <FormField
        id="telefono"
        name="telefono"
        label="Teléfono"
        type="tel"
        value={values.telefono}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.telefono}
        placeholder="Ej. +51 987 654 321"
        autoComplete="tel"
        inputMode="tel"
        maxLength={24}
      />

      <FormField
        id="ubicacion"
        name="ubicacion"
        label="Ciudad o distrito"
        value={values.ubicacion}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.ubicacion}
        placeholder="Ej. Chiclayo, Lambayeque"
        autoComplete="address-level2"
        maxLength={80}
        required
      />

      <FormField
        id="tipo-servicio"
        name="servicio"
        label="¿Qué necesitas?"
        as="select"
        disabled={Boolean(selectedPlan)}
        options={serviceOptions}
        value={values.servicio}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.servicio}
        required
      />

      <FormField
        id="mensaje"
        name="mensaje"
        label="Cuéntanos un poco más"
        as="textarea"
        value={values.mensaje}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.mensaje}
        placeholder="Escribe una consulta de hasta 500 caracteres."
        maxLength={500}
        hint={`${values.mensaje.length}/500 caracteres`}
      />

      <button className="button button-green form-submit" type="submit">
        Preparar solicitud <span>↗</span>
      </button>

      <p className="form-disclaimer">
        Este formulario prepara una consulta de demostración. No verifica cobertura ni envía datos a un servidor.
      </p>

      {success && (
        <FormAlert tone="success" title="Consulta preparada correctamente">
          <p>Gracias, {success.nombre}. Tu solicitud para {success.servicio.toLowerCase()} en {success.ubicacion} está lista.</p>
          {success.plan && <p>Plan consultado: <strong>{success.plan}</strong>.</p>}
          <p>Esta es una simulación académica; no se han enviado tus datos.</p>
        </FormAlert>
      )}
    </form>
  );
}
