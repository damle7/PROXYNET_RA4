import Catalogo from "../components/Catalogo";
import SectionHeading from "../components/SectionHeading";
import SubpageHero from "../components/SubpageHero";

export default function PlanesPage({ catalogo, onSelectPlan }) {
  const { planes, cargando, error } = catalogo;
  return (
    <>
      <SubpageHero
        backTo="/"
        backText="VOLVER AL INICIO"
        eyebrow="CATÁLOGO DE CONECTIVIDAD"
        title="Planes claros."
        accent="Rendimiento real."
        description="Compara velocidades y precios mensuales. Elige un plan para solicitar la instalación."
        actions={[
          { to: "#comparativa", label: "Comparar planes" },
          { to: "/admin", label: "Administrar planes", variant: "ghost" },
        ]}
        visual={{ kind: "signal", className: "", number: "TARIFAS Y VELOCIDADES", label: "INTERNET PARA HOGARES Y NEGOCIOS" }}
      />
      <section className="section plans-section">
        <SectionHeading eyebrow="01 — CATÁLOGO" title="Elige tu" mutedTitle="plan." description="Precios mensuales referenciales sujetos a evaluación de cobertura." />
        <Catalogo catalogo={catalogo} onSelectPlan={onSelectPlan} />
      </section>
      <section className="section" id="comparativa">
        <SectionHeading eyebrow="02 — ESPECIFICACIONES" title="Comparativa" mutedTitle="técnica." description="Revisa la velocidad y el costo de cada opción." />
        {planes.length > 0 && !cargando && !error ? (
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Comparativa desplazable">
            <table className="specs-table" aria-label="Comparación de planes">
              <thead><tr><th scope="col">Plan</th><th scope="col">Servicio</th><th scope="col">Velocidad</th><th scope="col">Precio mensual</th></tr></thead>
              <tbody>
                {planes.map(p => (
                  <tr key={p.id}>
                    <th scope="row">{p.nombre}</th><td>{p.tipo}</td><td>{p.velocidad} Mbps</td><td className="highlight-col">S/ {p.precio.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p>La comparación se mostrará cuando haya planes disponibles.</p>}
      </section>
    </>
  );
}
