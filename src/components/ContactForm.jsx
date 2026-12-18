import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import FormAlert from "./FormAlert";
import FormField from "./FormField";
import { registrarSolicitud } from "../services/api.js";
import { initialFormValues, serviceOptions, validateField, validateForm } from "../utils/validation";
import "../cliente.css";

const fieldOrder = Object.keys(initialFormValues);
const motivos = ["Instalación", "Consulta", "Cobertura"];

export default function ContactForm({ catalogo, selectedPlan, onClearPlan }) {
  const { search, state } = useLocation();
  const params = new URLSearchParams(search);
  const requestedPlan = params.get("plan");
  const missingPlan = Boolean(requestedPlan && !selectedPlan);
  const [motivo, setMotivo] = useState(() => {
    if (state?.desdeCobertura) return "Cobertura";
    return params.get("motivo") === "instalacion" ? "Instalación" : "Consulta";
  });
  const motivoActual = selectedPlan ? "Instalación" : motivo;
  const [draft, setDraft] = useState(() => ({
    ...initialFormValues,
    ubicacion: typeof state?.distrito === "string" ? state.distrito.slice(0, 80) : "",
    servicio: serviceOptions.find(({ value }) => value === params.get("servicio"))?.value ?? "",
  }));
  const values = { ...draft, servicio: selectedPlan?.tipo ?? draft.servicio };
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [receipt, setReceipt] = useState(null);
  const [failure, setFailure] = useState("");
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const formRef = useRef(null);
  const resultRef = useRef(null);
  const canSubmit = catalogo.configurado && !missingPlan && !sending;

  useEffect(() => {
    if (receipt || failure) resultRef.current?.focus();
  }, [receipt, failure]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
    setReceipt(null);
    setFailure("");
    if (touched[name]) {
      setErrors((current) => ({ ...current, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors((current) => ({ ...current, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit || sendingRef.current) return;
    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    setTouched(Object.fromEntries(fieldOrder.map((name) => [name, true])));
    setReceipt(null);
    setFailure("");

    const firstInvalid = fieldOrder.find((name) => nextErrors[name]);
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    sendingRef.current = true;
    setSending(true);
    try {
      const id = await registrarSolicitud(values, selectedPlan?.id ?? null, motivoActual);
      if (!id) throw new Error("El servidor no devolvió un código de solicitud.");
      setReceipt({ id, servicio: values.servicio, plan: selectedPlan?.nombre, motivo: motivoActual });
      setDraft(initialFormValues);
      setTouched({});
      setErrors({});
    } catch (error) {
      setFailure(error?.message || "Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  const clearPlan = () => {
    onClearPlan();
    setErrors((current) => ({ ...current, servicio: "" }));
    setFailure("");
    setReceipt(null);
  };

  function fieldProps(name) {
    return {
      id: name === "servicio" ? "tipo-servicio" : name,
      name,
      value: values[name],
      onChange: handleChange,
      onBlur: handleBlur,
      error: name === "servicio" && selectedPlan ? "" : errors[name],
    };
  }

  return (
    <form className="contact-form" id="contact-form" aria-label="Solicitud de instalación o consulta" ref={formRef} onSubmit={handleSubmit} noValidate>
      <div className="form-heading">
        <span>INSTALACIÓN O CONSULTA</span>
        <span className="form-index">PN / RA4</span>
      </div>

      {!catalogo.configurado && (
        <FormAlert title="Modo de demostración">
          El envío está desactivado hasta conectar Supabase. Puedes explorar el formulario con datos ficticios.
        </FormAlert>
      )}
      {missingPlan && (
        <FormAlert tone={catalogo.cargando ? "info" : "error"} title={catalogo.cargando ? "Buscando el plan…" : "No se pudo cargar el plan elegido."}>
          <button type="button" className="text-button" onClick={clearPlan}>Continuar sin plan</button>
        </FormAlert>
      )}
      {selectedPlan && (
        <FormAlert tone="info" title={`Plan seleccionado: ${selectedPlan.nombre}`}>
          <p>Solicitarás la instalación de este plan. Quítalo para cambiar el servicio o el motivo.</p>
          <button className="text-button" type="button" onClick={clearPlan} disabled={sending}>Quitar plan seleccionado</button>
        </FormAlert>
      )}

      <fieldset disabled={sending} aria-busy={sending} aria-label="Datos de la solicitud">
        <div className="form-field">
          <label htmlFor="motivo">Motivo de la solicitud</label>
          <select
            id="motivo"
            name="motivo"
            value={motivoActual}
            disabled={Boolean(selectedPlan)}
            onChange={(event) => {
              setMotivo(event.target.value);
              setReceipt(null);
              setFailure("");
            }}
          >
            {motivos.map((opcion) => <option key={opcion}>{opcion}</option>)}
          </select>
        </div>
        <FormField
          {...fieldProps("nombre")}
          label="Nombre completo"
          placeholder="¿Cómo te llamas?"
          autoComplete="name"
          maxLength={80}
          required
        />
        <FormField
          {...fieldProps("email")}
          label="Correo electrónico"
          type="email"
          placeholder="tu@correo.com"
          autoComplete="email"
          maxLength={254}
          required
        />
        <FormField
          {...fieldProps("telefono")}
          label="Teléfono"
          type="tel"
          placeholder="Ej. +51 987 654 321"
          autoComplete="tel"
          inputMode="tel"
          maxLength={24}
        />
        <FormField
          {...fieldProps("ubicacion")}
          label="Ciudad o distrito"
          placeholder="Ej. Chiclayo, Lambayeque"
          autoComplete="address-level2"
          maxLength={80}
          required
        />
        <FormField
          {...fieldProps("servicio")}
          label="¿Qué necesitas?"
          as="select"
          disabled={Boolean(selectedPlan)}
          options={serviceOptions}
          required
        />
        <FormField
          {...fieldProps("mensaje")}
          label="Cuéntanos un poco más"
          as="textarea"
          placeholder="Ej. Necesito internet para clases virtuales en una escuela rural."
          maxLength={500}
          hint={`${values.mensaje.length}/500 caracteres`}
        />
        {catalogo.configurado && (
          <p className="form-disclaimer" id="aviso-solicitud">
            Proyecto académico. Usa datos ficticios y evita incluir datos de menores. El equipo administrador podrá consultar la solicitud para evaluar la instalación.
          </p>
        )}
        <button className="button button-green form-submit" type="submit" disabled={!canSubmit} aria-describedby={catalogo.configurado ? "aviso-solicitud" : undefined}>
          {sending ? "Enviando…" : "Enviar solicitud"} <span aria-hidden="true">↗</span>
        </button>
      </fieldset>

      {(failure || receipt) && (
        <div ref={resultRef} className="cliente-resultado" tabIndex={-1}>
          {failure ? (
            <FormAlert tone="error" title="No pudimos confirmar el registro">{failure}</FormAlert>
          ) : (
            <FormAlert tone="success" title="Solicitud registrada">
              <p>{receipt.motivo} · {receipt.plan ?? receipt.servicio} · Pendiente de evaluación</p>
              <p>Guarda tu código de referencia <code>{receipt.id}</code></p>
            </FormAlert>
          )}
        </div>
      )}
    </form>
  );
}
