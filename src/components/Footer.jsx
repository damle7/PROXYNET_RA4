import { Link } from "react-router-dom";

const currentYear = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <Link to="/" className="brand">
        <span className="brand-symbol" aria-hidden="true">P<span>.</span></span>
        <span>PROXYNET</span>
      </Link>
      <p>Conectividad pensada para avanzar.</p>
      <Link to="/#inicio" className="back-top">VOLVER ARRIBA ↑</Link>
      <div className="footer-bottom">
        <span>© {currentYear} PROXYNET</span>
        <span>TECNOLOGÍA QUE NOS ACERCA.</span>
      </div>
    </footer>
  );
}
