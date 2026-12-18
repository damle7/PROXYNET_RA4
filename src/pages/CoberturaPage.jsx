import ActionPanel from "../components/ActionPanel";
import InfoCard from "../components/InfoCard";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import SubpageHero from "../components/SubpageHero";
import Ticker from "../components/Ticker";

const criteria = [
  ["01", "Proximidad al nodo principal", "Medimos la distancia al punto de distribución más cercano."],
  ["02", "Estabilidad en horas de alta demanda", "Verificamos la carga del sector entre las 19:00 y 23:00 h."],
  ["03", "Condiciones de acceso e infraestructura", "Revisamos permisos y condiciones para una instalación segura."],
  ["04", "Tecnología alternativa", "Evaluamos enlaces inalámbricos o cobertura satelital cuando es necesario."],
];

export default function CoberturaPage() {
  return (
    <>
      <SubpageHero
        backTo="/#servicios"
        backText="VOLVER A SERVICIOS"
        eyebrow="03 / ZONAS POR EVALUAR"
        title="Más lugares."
        accent="Más oportunidades."
        description="Identifica qué zonas cuentan con señal estable y dónde realizamos una evaluación técnica previa."
        actions={[
          { to: "/#contacto", label: "Evaluar mi dirección" },
          { to: "/#planes", label: "Ver planes disponibles", variant: "ghost" },
        ]}
        visual={{ kind: "orbit", className: "visual-remote", number: "MAPA DE SEÑAL · 03", label: "EXPANSIÓN DE RED ACTIVA" }}
      />
      <Ticker items={["ZONAS URBANAS DE ALTA ESTABILIDAD", "RED EN EXPANSIÓN CONTINUA", "EVALUACIÓN TÉCNICA POR UBICACIÓN", "SOLUCIONES HÍBRIDAS Y SATELITALES"]} />

      <section className="section">
        <SectionHeading eyebrow="01 — ESTADO DE INFRAESTRUCTURA" title="Intensidad y estabilidad" mutedTitle="por sector." description="Clasificamos las zonas según densidad de red, latencia promedio y facilidad de despliegue." />
        <div className="info-grid">
          <InfoCard eyebrow="● SEÑAL ÓPTIMA · ZONA FUERTE" title="Núcleos urbanos y ejes comerciales">Chiclayo Cercado, Santa Victoria, Pimentel urbano y José Leonardo Ortiz presentan mayor capacidad instalada.</InfoCard>
          <InfoCard eyebrow="● SEÑAL ESTABLE · ZONA CONSOLIDADA" title="Urbanizaciones y distritos conectados">La Victoria, Lambayeque ciudad, Reque y Monsefú cuentan con cobertura continua y rendimiento estable.</InfoCard>
          <InfoCard eyebrow="● EN EVALUACIÓN · EXPANSIÓN" title="Zonas periurbanas y rurales">Evaluamos línea de vista, distancia al nodo y alternativa satelital antes de confirmar una instalación.</InfoCard>
        </div>
      </section>

      <section className="section plans-section">
        <div className="advantages-section subpage-benefits">
          <Reveal className="advantages-content">
            <span className="eyebrow">02 — DIAGNÓSTICO PREVIO</span>
            <h2>¿Qué revisamos en <span className="green-text">tu ubicación?</span></h2>
            <p className="advantages-intro">Antes de confirmar el servicio en una zona por evaluar, verificamos cuatro factores clave.</p>
            {criteria.map(([number, title, text]) => (
              <div className="advantage-item" key={number}>
                <span className="advantage-number">{number}</span>
                <div><h3>{title}</h3><p>{text}</p></div>
                <span className="advantage-arrow" aria-hidden="true">↗</span>
              </div>
            ))}
          </Reveal>
          <ActionPanel
            eyebrow="VERIFICACIÓN DE ZONA"
            index="PN / COBERTURA"
            title="¿Tu distrito no aparece en la lista?"
            description="Déjanos tu distrito o referencia de ubicación para priorizar la revisión técnica de tu zona."
            features={["Respuesta referencial de disponibilidad", "Opciones para hogar, negocio y zona rural", "Sin compromiso previo de contratación"]}
            primary={{ to: "/#contacto", label: "Consultar mi ubicación" }}
            secondary={{ to: "/#servicios", label: "Ver todos los servicios" }}
          />
        </div>
      </section>
    </>
  );
}
