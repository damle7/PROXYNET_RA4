import Reveal from "./Reveal";

export default function PlanCard({ plan, onSelect }) {
  const negocio = plan.tipo === "Negocio";
  return (
    <Reveal as="article" className="plan-card">
      <div className="plan-top">
        <span className="plan-label">INTERNET · {plan.tipo.toUpperCase()}</span>
        <span className="plan-icon" aria-hidden="true">↗</span>
      </div>
      <h3>{plan.nombre}</h3>
      <p className="plan-description">{plan.descripcion}</p>
      <div className="plan-price">
        <span>S/</span><strong>{plan.precio.toFixed(2)}</strong><small>/ mes</small>
      </div>
      <div className="plan-divider"></div>
      <ul className="plan-features">
        <li>{plan.velocidad} Mbps de velocidad referencial</li>
        <li>{negocio ? "Evaluación técnica para empresas" : "Asesoría de cobertura para tu hogar"}</li>
      </ul>
      <button className="plan-button" type="button" onClick={() => onSelect(plan.id)}>
        <span>{negocio ? "Solicitar cotización" : "Consultar plan"}</span>
        <span aria-hidden="true">↗</span>
      </button>
    </Reveal>
  );
}
