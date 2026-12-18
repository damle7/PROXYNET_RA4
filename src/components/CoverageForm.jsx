import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { validateField } from "../utils/validation";
import FormAlert from "./FormAlert";
import FormField from "./FormField";
import "../cliente.css";

const zonas = [
  { nombre: "Chiclayo Cercado", nivel: "Señal óptima", alias: "chiclayo" },
  { nombre: "Santa Victoria", nivel: "Señal óptima" },
  { nombre: "Pimentel urbano", nivel: "Señal óptima", alias: "pimentel" },
  { nombre: "José Leonardo Ortiz", nivel: "Señal óptima", alias: "jlo" },
  { nombre: "La Victoria", nivel: "Señal estable" },
  { nombre: "Lambayeque ciudad", nivel: "Señal estable", alias: "lambayeque" },
  { nombre: "Reque", nivel: "Señal estable" },
  { nombre: "Monsefú", nivel: "Señal estable" },
];

function normalizar(texto) {
  return texto.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ");
}

export default function CoverageForm() {
  const [distrito, setDistrito] = useState("");
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState(null);
  const formRef = useRef(null);

  function consultar(event) {
    event.preventDefault();
    const aviso = validateField("ubicacion", distrito);
    setError(aviso);
    if (aviso) {
      formRef.current.elements.distrito.focus();
      return;
    }
    const nombre = normalizar(distrito);
    const zona = zonas.find((item) => normalizar(item.nombre) === nombre || item.alias === nombre);
    setResultado(zona ?? { nivel: "Requiere evaluación" });
  }

  return (
    <form className="contact-form" id="consulta-zona" ref={formRef} onSubmit={consultar} aria-labelledby="titulo-zona" noValidate>
      <div className="form-heading">
        <span>VERIFICACIÓN DE ZONA</span>
        <span className="form-index">PN / COBERTURA</span>
      </div>
      <h3 className="summary-title" id="titulo-zona">¿Hay cobertura en tu zona?</h3>
      <p className="summary-text">Consulta orientativa con datos de ejemplo. Escribe solo la zona o el distrito, sin calle ni número.</p>
      <FormField
        id="distrito"
        name="distrito"
        label="Distrito o zona de Lambayeque"
        value={distrito}
        placeholder="Ej. Monsefú"
        maxLength={80}
        autoComplete="off"
        error={error}
        onChange={(event) => {
          setDistrito(event.target.value);
          setResultado(null);
          setError("");
        }}
        required
      />
      <button type="submit" className="button button-green form-submit">
        Consultar cobertura <span aria-hidden="true">↗</span>
      </button>
      <div className="cliente-resultado" aria-live="polite">
        {resultado && (
          <FormAlert title={resultado.nombre ? `${resultado.nombre} · ${resultado.nivel}` : resultado.nivel}>
            <p>{resultado.nombre
              ? "Resultado referencial. Solicita una evaluación antes de contratar."
              : "Esta zona queda fuera de la lista de ejemplo. Indica tu distrito en la solicitud para evaluar la disponibilidad."}</p>
            <Link className="cliente-enlace" to="/#contact-form" state={{ desdeCobertura: true, distrito: resultado.nombre }}>
              Solicitar evaluación de instalación
            </Link>
          </FormAlert>
        )}
      </div>
    </form>
  );
}
