import { Link } from "react-router-dom";
import Reveal from "./Reveal";

export default function ServiceCard({ service }) {
  return (
    <Reveal as="article" className="service-card">
      <div className={`service-visual ${service.visual}`}>
        <span className="visual-number">{service.number}</span>
        {service.visual === "visual-business" ? (
          <span className="business-symbol">N<span>.</span></span>
        ) : (
          <span className={service.visual === "visual-remote" ? "remote-icon" : "visual-icon"}>{service.symbol}</span>
        )}
        {service.visual !== "visual-business" && <><div className="signal signal-one"></div><div className="signal signal-two"></div><div className="signal signal-three"></div></>}
        {service.visual === "visual-business" && <><div className="network-ring ring-one"></div><div className="network-ring ring-two"></div></>}
      </div>
      <div className="service-body">
        <span className="eyebrow">{service.eyebrow}</span>
        <h3>{service.title}</h3>
        <p>{service.description}</p>
        <Link to={service.href} className="text-link">{service.linkText} ↗</Link>
      </div>
    </Reveal>
  );
}
