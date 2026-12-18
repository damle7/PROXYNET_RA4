import ActionPanel from "../components/ActionPanel";
import InfoCard from "../components/InfoCard";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import SubpageHero from "../components/SubpageHero";
import Ticker from "../components/Ticker";

const benefits = [
  ["01", "Facturación electrónica y sistemas en la nube", "Operación continua de plataformas ERP, CRM y pasarelas de pago."],
  ["02", "Videoconferencias y trabajo colaborativo", "Subida de archivos y reuniones con clientes o proveedores."],
  ["03", "Videovigilancia y monitoreo remoto 24/7", "Transmisión estable para cámaras de seguridad y control de acceso."],
  ["04", "Atención técnica con prioridad comercial", "Seguimiento personalizado para resolver incidencias y mantener las ventas."],
];

export default function NegociosPage() {
  return (
    <>
      <SubpageHero
        backTo="/#servicios"
        backText="VOLVER A SERVICIOS"
        eyebrow="02 / PARA TU NEGOCIO"
        title="Tu negocio."
        accent="Siempre avanzando."
        description="Infraestructura de conectividad para oficinas, comercios y equipos de trabajo que no pueden detener sus operaciones."
        actions={[
          { to: "/?servicio=Negocio&motivo=instalacion#contact-form", label: "Solicitar instalación" },
          { to: "/planes", label: "Ver catálogo de planes", variant: "ghost" },
        ]}
        visual={{ kind: "business", className: "visual-business", number: "MODO EMPRESARIAL · 02", label: "CONTINUIDAD OPERATIVA · SLA" }}
      />
      <Ticker items={["CONECTIVIDAD PARA OFICINAS", "VELOCIDAD DE SUBIDA OPTIMIZADA", "INSTALACIÓN PLANIFICADA", "SOPORTE PRIORITARIO PARA EMPRESAS"]} />

      <section className="section">
        <SectionHeading eyebrow="01 — DESPLIEGUE E INSTALACIÓN" title="Implementación" mutedTitle="sin fricciones." description="Planificamos cada etapa técnica para que tu empresa quede operativa desde el primer día." />
        <div className="info-grid">
          <InfoCard eyebrow="PASO 01 · EVALUACIÓN" title="Relevamiento técnico del local">Analizamos ubicación, puestos de trabajo y zonas donde se requiere cobertura.</InfoCard>
          <InfoCard eyebrow="PASO 02 · INSTALACIÓN" title="Cableado y configuración limpia">Tendido del enlace, ubicación del router y pruebas de estabilidad coordinadas.</InfoCard>
          <InfoCard eyebrow="PASO 03 · CAPACIDAD" title="Escalabilidad y soporte dedicado">Redes separadas para equipo e invitados, y ampliación de ancho de banda.</InfoCard>
        </div>
      </section>

      <section className="section plans-section">
        <div className="advantages-section subpage-benefits">
          <Reveal className="advantages-content">
            <span className="eyebrow">02 — VENTAJAS OPERATIVAS</span>
            <h2>Beneficios para <span className="green-text">tu empresa.</span></h2>
            <p className="advantages-intro">Una red estable impacta en la productividad de tu equipo y en la experiencia de tus clientes.</p>
            {benefits.map(([number, title, text]) => (
              <div className="advantage-item" key={number}>
                <span className="advantage-number">{number}</span>
                <div><h3>{title}</h3><p>{text}</p></div>
                <span className="advantage-arrow" aria-hidden="true">↗</span>
              </div>
            ))}
          </Reveal>
          <ActionPanel
            eyebrow="SOLUCIÓN CORPORATIVA"
            index="PN / BUSINESS"
            title="Impulsa la red de tu empresa"
            description="Cada negocio tiene requerimientos distintos según su rubro y número de colaboradores."
            features={["Cotización según los equipos de tu negocio", "Visita técnica y evaluación previa", "Configuración para múltiples equipos"]}
            primary={{ to: "/?servicio=Negocio#contact-form", label: "Cotizar para mi negocio" }}
            secondary={{ to: "/planes", label: "Ver comparativa de planes" }}
          />
        </div>
      </section>
    </>
  );
}
