import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";

const links = [
  { to: "/#servicios", label: "Servicios" },
  { to: "/planes", label: "Planes" },
  { to: "/#ventajas", label: "Ventajas" },
  { to: "/#preguntas", label: "FAQ" },
  { to: "/admin", label: "Administrar" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  return (
    <header className="navbar">
      <Link to="/" className="brand" aria-label="PROXYNET, ir al inicio">
        <span className="brand-symbol">P<span>.</span></span>
        <span>PROXYNET</span>
      </Link>

      <button
        className="menu-toggle"
        type="button"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={open}
        aria-controls="nav-links"
        onClick={() => setOpen((current) => !current)}
      >
        <span></span>
        <span></span>
      </button>

      <nav className={`nav-links ${open ? "open" : ""}`} id="nav-links" aria-label="Navegación principal">
        {links.map((link) =>
          link.to.startsWith("/#") ? (
            <Link key={link.to} to={link.to} onClick={() => setOpen(false)}>{link.label}</Link>
          ) : (
            <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)}>{link.label}</NavLink>
          ),
        )}
        <Link to="/#contacto" className="nav-cta" onClick={() => setOpen(false)}>Solicitar información ↗</Link>
      </nav>
    </header>
  );
}
