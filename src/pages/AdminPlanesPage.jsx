import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { modoLocal } from "../services/api";

function Editor({ accion, cerrar, confirmar, ocupado, error }) {
  const dialogo = useRef(null);
  const { plan, eliminar } = accion;
  useEffect(() => {
    const modal = dialogo.current;
    modal.showModal();
    return () => modal.close();
  }, []);

  function enviar(event) {
    event.preventDefault();
    confirmar(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <dialog ref={dialogo} aria-labelledby="titulo-editor" onCancel={e => { e.preventDefault(); if (!ocupado) cerrar(); }}>
      <form onSubmit={enviar}>
        <span className="eyebrow">PROXYNET / CATÁLOGO</span>
        <h2 id="titulo-editor">{eliminar ? "Eliminar plan" : plan ? "Editar plan" : "Nuevo plan"}</h2>
        {eliminar ? (
          <p>¿Eliminar <strong>{plan.nombre}</strong> del catálogo? Esta acción no se puede deshacer.</p>
        ) : (
          <fieldset disabled={ocupado}>
            <label>Nombre<input name="nombre" required minLength={2} maxLength={50} defaultValue={plan?.nombre} placeholder="Ej. Fibra Plus" /></label>
            <label>Servicio<select name="tipo" defaultValue={plan?.tipo ?? "Hogar"}><option>Hogar</option><option>Negocio</option></select></label>
            <div className="plan-numeros">
              <label>Velocidad (Mbps)<input name="velocidad" required type="number" min="1" max="100000" defaultValue={plan?.velocidad} placeholder="300" /></label>
              <label>Precio mensual (S/)<input name="precio" required type="number" min="0.01" max="99999.99" step="0.01" defaultValue={plan?.precio} placeholder="99.90" /></label>
            </div>
            <label>Descripción<textarea name="descripcion" required maxLength={250} rows="3" defaultValue={plan?.descripcion} placeholder="¿Para quién es este plan?" /></label>
          </fieldset>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="admin-actions">
          <button type="button" disabled={ocupado} onClick={cerrar}>Cancelar</button>
          <button type="submit" className={eliminar ? "danger" : "button-green"} disabled={ocupado}>
            {ocupado ? "Procesando…" : eliminar ? "Confirmar eliminación" : plan ? "Guardar cambios" : "Crear plan"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default function AdminPlanesPage({ catalogo }) {
  const { planes, cargando, error, cargar, guardar, quitar } = catalogo;
  const [accion, setAccion] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState("");
  const [fallo, setFallo] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const resultados = planes.filter(p => p.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()));

  function abrir(plan, eliminar = false) {
    setAviso("");
    setFallo("");
    setAccion({ plan, eliminar });
  }
  async function confirmar(datos) {
    if (ocupado) return;
    setOcupado(true);
    try {
      const { plan, eliminar } = accion;
      if (eliminar) await quitar(plan.id);
      else await guardar(datos, plan?.id);
      setAviso((eliminar ? plan.nombre : datos.nombre.trim()) + (eliminar ? " se eliminó." : plan ? " se actualizó." : " se creó."));
      setBusqueda("");
      setAccion(null);
    } catch (e) {
      setFallo(e.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="admin">
      <Link className="back-link" to="/planes">← VOLVER AL CATÁLOGO</Link>
      <div className="admin-heading">
        <div>
          <span className="eyebrow">ADMINISTRACIÓN / RA4</span>
          <h1>Gestionar planes<span>.</span></h1>
        </div>
        <button className="button-green" onClick={() => abrir(null)} disabled={cargando || Boolean(error)}>＋ Nuevo plan</button>
      </div>
      <p className="admin-info">{modoLocal ? "API local · Los cambios se guardan en esta computadora." : "MockAPI · Catálogo público de demostración. Usa solo datos ficticios."}</p>
      <div className="admin-tools">
        <input type="search" aria-label="Buscar por nombre" placeholder="Buscar por nombre" value={busqueda} onChange={e => setBusqueda(e.target.value)} />
        <button onClick={() => { setAviso(""); cargar(); }} disabled={cargando}>↻ Actualizar</button>
      </div>
      {aviso && <p className="admin-ok" role="status">{aviso}</p>}
      {cargando ? <p role="status">Cargando planes…</p> : error ? <p role="alert">{error}</p> :
        !resultados.length ? <p>{planes.length ? "No se encontraron coincidencias." : "Aún no hay planes. Crea el primero con Nuevo plan."}</p> : (
          <ul className="admin-list">
            {resultados.map(p => (
              <li key={p.id}>
                <div><span className="eyebrow">{p.tipo.toUpperCase()}</span><h2>{p.nombre}</h2><p>{p.descripcion}</p></div>
                <div className="admin-price"><strong>S/ {p.precio.toFixed(2)}</strong><p>{p.velocidad} Mbps</p></div>
                <div className="admin-actions">
                  <button aria-label={"Editar " + p.nombre} onClick={() => abrir(p)}>Editar</button>
                  <button className="danger" aria-label={"Eliminar " + p.nombre} onClick={() => abrir(p, true)}>Eliminar</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      {accion && <Editor accion={accion} cerrar={() => setAccion(null)} confirmar={confirmar} ocupado={ocupado} error={fallo} />}
    </section>
  );
}
