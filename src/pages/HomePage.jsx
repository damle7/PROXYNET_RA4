import { Link } from "react-router-dom";
import ContactForm from "../components/ContactForm";
import FAQSection from "../components/FAQSection";
import Catalogo from "../components/Catalogo";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import ServiceCard from "../components/ServiceCard";
import Ticker from "../components/Ticker";
import { services } from "../data/siteData";

const advantages = [
  { number: "01", title: "Elección sencilla", text: "Compara opciones según tu necesidad." },
  { number: "02", title: "Atención personalizada", text: "Resuelve dudas antes de contratar." },
  { number: "03", title: "Soluciones para cada espacio", text: "Evaluamos la tecnología apropiada para ti." },
];

export default function HomePage({ catalogo, selectedPlan, onSelectPlan, onClearPlan }) {
  return (
    <>
      <section className="hero" id="inicio">
        <div className="hero-image"></div>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="status"><span className="status-dot"></span>CONECTANDO CON EL FUTURO</div>
          <h1>El mundo<br />no espera.<br /><span>Conéctate.</span></h1>
          <p className="hero-description">Internet diseñado para seguirte el ritmo. Conecta tu hogar, impulsa tu negocio y descubre una nueva forma de estar en línea.</p>
          <div className="hero-actions">
            <Link to="/#planes" className="button button-green">Descubrir planes <span aria-hidden="true">↗</span></Link>
            <Link to="/#servicios" className="button button-ghost">Conoce PROXYNET</Link>
          </div>
          <div className="hero-caption"><span>01 / CONECTIVIDAD</span><span>UNA NUEVA FORMA DE CONECTAR</span></div>
        </div>
        <div className="hero-coordinate"><span className="coordinate-line"></span>CONEXIÓN ACTIVA · PROXYNET</div>
        <Link to="/#servicios" className="scroll-indicator"><span></span>DESLIZA PARA DESCUBRIR</Link>
      </section>

      <Ticker items={["INTERNET SIN COMPLICACIONES", "TECNOLOGÍA PARA TU DÍA A DÍA", "UNA CONEXIÓN A TU MEDIDA"]} />

      <section className="section services-section" id="servicios">
        <SectionHeading
          eyebrow="01 — NUESTRA PROPUESTA"
          title="Una conexión."
          mutedTitle="Más posibilidades."
          description="La tecnología debe adaptarse a ti. No al revés. Encuentra la solución que acompaña tu estilo de vida."
        />
        <div className="services-grid">
          {services.map((service) => <ServiceCard key={service.number} service={service} />)}
        </div>
      </section>

      <section className="plans-section" id="planes">
        <div className="section plans-inner">
          <SectionHeading
            eyebrow="02 — ENCUENTRA TU PLAN"
            title="Internet a tu"
            mutedTitle="manera."
            description="Elige un plan para solicitar la instalación. También puedes consultar la cobertura antes de decidir."
          />
          <div className="billing-note"><span className="status-dot"></span>PLANES DE DEMOSTRACIÓN · PRECIOS REFERENCIALES</div>
          <Catalogo catalogo={catalogo} onSelectPlan={onSelectPlan} />
          <p className="disclaimer">Precios y características ilustrativos para el prototipo académico. La disponibilidad debe confirmarse mediante una evaluación técnica.</p>
        </div>
      </section>

      <section className="section advantages-section" id="ventajas">
        <Reveal className="advantages-visual">
          <div className="visual-glow"></div>
          <div className="big-orbit orbit-a"></div>
          <div className="big-orbit orbit-b"></div>
          <div className="big-orbit orbit-c"></div>
          <div className="orbit-core"><span>P<span>.</span></span><small>PROXYNET</small></div>
          <div className="floating-label label-top"><span className="status-dot"></span>DISEÑADO PARA CONECTAR</div>
          <div className="floating-label label-bottom">CONEXIÓN · TECNOLOGÍA · PERSONAS</div>
        </Reveal>
        <Reveal className="advantages-content">
          <span className="eyebrow">03 — POR QUÉ PROXYNET</span>
          <h2>La tecnología<br /><span className="muted">trabaja para ti.</span></h2>
          <p className="advantages-intro">Queremos que elegir tu internet sea sencillo. Información clara, opciones transparentes y orientación para tomar una buena decisión.</p>
          {advantages.map((advantage) => (
            <div className="advantage-item" key={advantage.number}>
              <span className="advantage-number">{advantage.number}</span>
              <div><h3>{advantage.title}</h3><p>{advantage.text}</p></div>
              <span className="advantage-arrow" aria-hidden="true">↗</span>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="contact-section" id="contacto">
        <div className="contact-inner">
          <Reveal className="contact-copy">
            <span className="eyebrow">04 — EMPECEMOS</span>
            <h2>Tu próxima<br />conexión <span>empieza aquí.</span></h2>
            <p>Cuéntanos dónde necesitas internet. Te ayudaremos a identificar la solución que mejor se adapte a tus necesidades.</p>
            <div className="contact-detail">
              <span className="contact-detail-icon" aria-hidden="true">↗</span>
              <div>
                <strong>Solicita la instalación con o sin plan.</strong>
                <p><Link className="cliente-enlace" to="/cobertura#consulta-zona">Consultar cobertura por distrito</Link></p>
                <p><Link className="cliente-enlace" to="/hogar#educacion">Internet para estudiantes y escuelas rurales</Link></p>
              </div>
            </div>
          </Reveal>
          <ContactForm catalogo={catalogo} selectedPlan={selectedPlan} onClearPlan={onClearPlan} />
        </div>
      </section>

      <FAQSection />
    </>
  );
}
