import { Link } from "react-router-dom";

export default function SubpageHero({ backTo, backText, eyebrow, title, accent, description, actions, visual }) {
  return (
    <section className="subpage-hero">
      <div className="subpage-hero-grid">
        <div className="subpage-copy">
          <Link to={backTo} className="back-link">← {backText}</Link>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}<br /><span>{accent}</span></h1>
          <p className="hero-description">{description}</p>
          <div className="hero-actions">
            {actions.map((action) => (
              <Link key={action.to} to={action.to} className={`button ${action.variant === "ghost" ? "button-ghost" : "button-green"}`}>
                {action.label} <span aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </div>
        <div className={`subpage-visual ${visual.className}`}>
          <span className="visual-number">{visual.number}</span>
          {visual.kind === "business" ? (
            <>
              <div className="network-ring ring-one"></div>
              <div className="network-ring ring-two"></div>
              <span className="business-symbol" aria-hidden="true">N<span>.</span></span>
            </>
          ) : visual.kind === "orbit" ? (
            <>
              <div className="orbit orbit-one"></div>
              <div className="orbit orbit-two"></div>
              <span className="remote-icon" aria-hidden="true">⌁</span>
            </>
          ) : (
            <>
              <div className="signal"></div>
              <div className="signal signal-two"></div>
              <div className="signal signal-three"></div>
              <span className="visual-icon" aria-hidden="true">⚡</span>
            </>
          )}
          <div className="floating-label label-bottom">
            <span className="status-dot"></span>
            {visual.label}
          </div>
        </div>
      </div>
    </section>
  );
}
