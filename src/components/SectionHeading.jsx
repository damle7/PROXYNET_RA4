import Reveal from "./Reveal";

export default function SectionHeading({ eyebrow, title, mutedTitle = "", description }) {
  return (
    <Reveal className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title} {mutedTitle && <span className="muted">{mutedTitle}</span>}</h2>
      </div>
      {description && <p>{description}</p>}
    </Reveal>
  );
}
