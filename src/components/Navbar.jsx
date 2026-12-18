import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";

const links = [
  { to: "/#servicios", label: "Servicios" },
  { to: "/planes", label: "Planes" },
  { to: "/#ventajas", label: "Ventajas" },
  { to: "/#preguntas", label: "FAQ" },
  { to: "/admin", label: "Administrar" },
];

export default function Navbar() {
  const toggle = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (open && event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <header className="navbar">
      <Link to="/" className="brand" title="Ir al inicio">
        <span className="brand-symbol" aria-hidden="true">P<span>.</span></span>
        <span>PROXYNET</span>
      </Link>

      <button
        ref={toggle}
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
