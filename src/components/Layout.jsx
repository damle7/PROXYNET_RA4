import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";

function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const timeout = window.setTimeout(() => {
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
