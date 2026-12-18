import { useState } from "react";
import { Link } from "react-router-dom";

export default function AdminAccess({ sesion }) {
  const { iniciar, configurado, error, cargando } = sesion;
  const [pendiente, setPendiente] = useState(false);
  const [fallo, setFallo] = useState("");
  const [visible, setVisible] = useState(false);
  const ocupado = pendiente || cargando;

  async function entrar(e) {
    e.preventDefault();
    if (ocupado || !configurado) return;
    const formulario = e.currentTarget;
    const { correo, clave } = formulario.elements;
    setPendiente(true);
    setFallo("");
    try {
      await iniciar(correo.value.trim(), clave.value);
    } catch {
      setFallo("No se pudo iniciar sesión. Revisa los datos y el acceso de tu cuenta.");
      clave.value = "";
    } finally {
      setPendiente(false);
    }
  }

  return (
    <section className="admin pn-access" aria-labelledby="admin-title">
      <div className="pn-cover">
        <div className="pn-lockup" aria-hidden="true"><b>P<span>.</span></b></div>
        <span className="eyebrow">PROXYNET / ADMINISTRACIÓN</span>
        <h1 id="admin-title">Acceso al <span>panel.</span></h1>
        <p>Gestiona los planes de internet y da seguimiento a las consultas y solicitudes de instalación.</p>
      </div>
      <div className="pn-login">
        <h2>Iniciar sesión</h2>
        <p className="admin-info">Solo para administradores de PROXYNET.</p>
        {!configurado ? (
          <p className="pn-notice" role="alert">El acceso está deshabilitado. Falta configurar Supabase en este entorno.</p>
        ) : (
          <form onSubmit={entrar} aria-busy={ocupado} aria-label="Acceso de administradores">
            <fieldset disabled={ocupado}>
              <label htmlFor="admin-email">Correo electrónico</label>
              <input id="admin-email" name="correo" type="email" autoComplete="username" required maxLength={254} />
              <div className="pn-password">
                <label htmlFor="admin-password">Contraseña</label>
                <button type="button" onClick={() => setVisible(!visible)}
                  aria-controls="admin-password" aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}>
                  {visible ? "Ocultar" : "Mostrar"}
                </button>
              </div>
              <input id="admin-password" type={visible ? "text" : "password"}
                autoComplete="current-password" required name="clave" />
              {(error || fallo) && <p role="alert" className="pn-notice">{error || fallo}</p>}
              <button type="submit" className="button-green">
                {ocupado ? "Verificando acceso…" : "Iniciar sesión"} <span aria-hidden="true">↗</span>
              </button>
            </fieldset>
          </form>
        )}
        <Link to="/planes" className="back-link">← VOLVER AL CATÁLOGO</Link>
      </div>
    </section>
  );
}
