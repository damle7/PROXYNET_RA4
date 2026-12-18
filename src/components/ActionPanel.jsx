import { Link } from "react-router-dom";
import Reveal from "./Reveal";

export default function ActionPanel({ eyebrow, index, title, description, features, primary, secondary }) {
  return (
    <Reveal className="contact-form">
      <div className="form-heading">
        <span>{eyebrow}</span>
        <span className="form-index">{index}</span>
      </div>
      <h3 className="summary-title">{title}</h3>
      <p className="summary-text">{description}</p>
      <ul className="plan-features action-features">
        {features.map((feature) => <li key={feature}>{feature}</li>)}
      </ul>
      <Link to={primary.to} className="button button-green form-submit">{primary.label} ↗</Link>
      <Link to={secondary.to} className="button button-ghost form-submit secondary-action">{secondary.label} ↗</Link>
    </Reveal>
  );
}
