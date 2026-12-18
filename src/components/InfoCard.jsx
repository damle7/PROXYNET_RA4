import Reveal from "./Reveal";

export default function InfoCard({ eyebrow, title, children }) {
  return (
    <Reveal as="article" className="info-card">
      <span className="eyebrow">{eyebrow}</span>
      <h3>{title}</h3>
      <p>{children}</p>
    </Reveal>
  );
}
