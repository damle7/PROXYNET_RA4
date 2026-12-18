import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";

const titulos = {
  "/": "Internet para tu hogar y negocio", "/planes": "Planes de internet",
  "/hogar": "Hogar y educación", "/negocios": "Negocios",
  "/cobertura": "Cobertura", "/admin": "Administración",
};

function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    document.title = (titulos[pathname] ?? "Inicio") + " · PROXYNET";
    const timeout = window.setTimeout(() => {
      const destino = document.getElementById(hash.slice(1)) || document.getElementById("contenido");
      if (destino && (hash || key !== "default")) {
        if (!destino.hasAttribute("tabindex")) destino.tabIndex = -1;
        destino.focus({ preventScroll: true });
      }
      if (hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [pathname, hash, key]);

  return null;
}

export default function Layout() {
  const location = useLocation();

  const skipToContent = (event) => {
    event.preventDefault();
    const main = document.getElementById("contenido");
    main?.focus();
    main?.scrollIntoView({ behavior: "instant" });
  };

  return (
    <>
      <ScrollManager />
      <a className="skip-link" href="#contenido" onClick={skipToContent}>Saltar al contenido</a>
      <Navbar key={location.pathname} />
      <main id="contenido" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
