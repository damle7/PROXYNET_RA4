import PlanCard from "./PlanCard";

export default function Catalogo({ catalogo, onSelectPlan }) {
  const { planes, cargando, error, cargar } = catalogo;
  if (cargando) return <p role="status">Cargando planes…</p>;
  if (error) return <div role="alert">{error} <button className="text-button" onClick={cargar}>Reintentar</button></div>;
  if (!planes.length) return <p role="status">Todavía no hay planes disponibles.</p>;
  return (
    <div className="plans-grid">
      {planes.map(plan => <PlanCard key={plan.id} plan={plan} onSelect={onSelectPlan} />)}
    </div>
  );
}
