import { Link } from "react-router-dom";
import ActionPanel from "../components/ActionPanel";
import InfoCard from "../components/InfoCard";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import SubpageHero from "../components/SubpageHero";
import Ticker from "../components/Ticker";

const benefits = [
  ["01", "Teletrabajo y clases en línea sin interrupciones", "Audio nítido, cámara en HD y compartición de pantalla fluida."],
  ["02", "Entretenimiento en ultra alta definición", "Reproducción continua de series, películas y transmisiones deportivas."],
  ["03", "Juegos en línea y descargas rápidas", "Estabilidad de conexión para partidas multijugador y actualización de equipos."],
  ["04", "Hogar inteligente conectado 24/7", "Capacidad para mantener cámaras, televisores y asistentes de voz en línea."],
];

export default function HogarPage() {
  return (
    <>
      <SubpageHero
        backTo="/#servicios"
        backText="VOLVER A SERVICIOS"
        eyebrow="01 / PARA TU HOGAR"
        title="Tu espacio."
        accent="Siempre conectado."
        description="Diseñamos una conectividad residencial estable, pensada para hogares donde varias personas trabajan, estudian y consumen contenido al mismo tiempo."
        actions={[
          { to: "/#planes", label: "Ver planes hogar" },
          { to: "/cobertura#consulta-zona", label: "Consultar cobertura", variant: "ghost" },
        ]}
        visual={{ kind: "signal", className: "visual-home", number: "MODO RESIDENCIAL · 01", label: "ESTABILIDAD MULTI-DISPOSITIVO" }}
      />
      <Ticker items={["BAJA LATENCIA PARA VIDEOLLAMADAS", "STREAMING 4K FLUIDO", "COBERTURA INTERIOR OPTIMIZADA", "SOPORTE ORIENTADO AL USUARIO"]} />

      <section className="section">
        <SectionHeading eyebrow="01 — ENFOQUE DEL SERVICIO" title="Visión y alcance" mutedTitle="técnico." description="Transparencia sobre lo que busca lograr el servicio residencial y sus parámetros operativos." />
        <div className="info-grid">
          <InfoCard eyebrow="NUESTRA VISIÓN" title="Conectividad invisible pero constante">Una red doméstica donde no tengas que desconectar un equipo para que otro funcione bien.</InfoCard>
          <InfoCard eyebrow="OBJETIVO DEL PLAN" title="Equilibrio entre velocidad y latencia">Respuesta rápida y subida estable para reuniones, clases virtuales y servicios en la nube.</InfoCard>
          <InfoCard eyebrow="VELOCIDAD Y COBERTURA" title="Límites reales y alcance en casa">Planes referenciales para 3 a 12 dispositivos. Los muros gruesos o pisos adicionales pueden requerir repetidores.</InfoCard>
        </div>
      </section>

      <section className="section plans-section">
        <div className="advantages-section subpage-benefits">
          <Reveal className="advantages-content">
            <span className="eyebrow">02 — BENEFICIOS CLAVE</span>
            <h2>¿Para qué sirve <span className="green-text">este servicio?</span></h2>
            <p className="advantages-intro">Cada característica está pensada para resolver las actividades cotidianas más exigentes dentro del hogar.</p>
            {benefits.map(([number, title, text]) => (
              <div className="advantage-item" key={number}>
                <span className="advantage-number">{number}</span>
                <div><h3>{title}</h3><p>{text}</p></div>
                <span className="advantage-arrow" aria-hidden="true">↗</span>
              </div>
            ))}
          </Reveal>
          <ActionPanel
            eyebrow="RESUMEN RESIDENCIAL"
            index="PN / HOGAR"
            title="¿Listo para conectar tu hogar?"
            description="Revisa las tarifas referenciales o envíanos tu distrito para identificar la mejor tecnología disponible."
            features={["Tarifas mensuales según el plan", "Asesoría según tamaño de vivienda", "Evaluación de cobertura sin compromiso"]}
            primary={{ to: "/#planes", label: "Comparar planes hogar" }}
            secondary={{ to: "/?servicio=Hogar&motivo=instalacion#contact-form", label: "Solicitar instalación" }}
          />
        </div>
      </section>

      <section className="section" id="educacion">
        <SectionHeading
          eyebrow="03 — CONECTIVIDAD PARA LA EDUCACIÓN"
          title="Estudiar en casa"
          mutedTitle="o en la escuela."
          description="Si representas a una familia o a una escuela rural, indica el distrito y cuántas personas se conectarían a la vez. Omite los nombres de los estudiantes."
        />
        <div className="info-grid">
          <InfoCard eyebrow="ODS 4 · EDUCACIÓN DE CALIDAD" title="Acceso a clases">
            Para estudiar desde casa, considera cuántas videollamadas coinciden y si necesitas descargar materiales o enviar tareas.
          </InfoCard>
          <InfoCard eyebrow="ODS 9 · INFRAESTRUCTURA" title="Escuelas rurales">
            Una evaluación del acceso a la red permite comparar la fibra con enlaces inalámbricos para conectar las aulas.
          </InfoCard>
          <InfoCard eyebrow="SOLICITUD EDUCATIVA" title="Cuéntanos tu caso">
            Elige la opción educativa para que el equipo identifique tu solicitud.
            <Link className="cliente-enlace" to="/?servicio=Educaci%C3%B3n#contact-form">Solicitar internet para educación</Link>
          </InfoCard>
        </div>
      </section>
    </>
  );
}
