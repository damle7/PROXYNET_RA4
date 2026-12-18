import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { listarSolicitudes, actualizarEstado } from "../services/api.js";
import { useAdmin } from "../services/auth.js";
import AdminAccess from "./AdminAccess";
import AdminCatalog from "./AdminCatalog";
import "../admin.css";

const estados = [
  { clave: "pendiente", nombre: "Pendiente", plural: "Pendientes" },
  { clave: "atendida", nombre: "Atendida", plural: "Atendidas" },
  { clave: "rechazada", nombre: "Rechazada", plural: "Rechazadas" },
];
const fecha = new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", dateStyle: "medium", timeStyle: "short" });
const porPagina = 8;
const normalizar = texto => texto.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
const filtrar = (texto, busqueda) => normalizar(texto).includes(normalizar(busqueda));

function Solicitud({ fila, cambiar, ocupado }) {
  const [estado, setEstado] = useState(fila.estado);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const detalle = [
    ["Correo electrónico", fila.email], ["Teléfono", fila.telefono],
    ["Servicio", fila.servicio], ["Plan solicitado", fila.plan],
    ["Motivo", fila.motivo], ["Referencia", fila.id],
    ["Mensaje", fila.mensaje],
  ];
  async function guardar(e) {
    e.preventDefault();
    if (ocupado || guardando || estado === fila.estado) return;
    setGuardando(true);
    setError("");
    try { await cambiar(fila, estado); }
    catch { setError("No se pudo cambiar el estado. Actualiza las solicitudes y vuelve a intentarlo."); }
    finally { setGuardando(false); }
  }
  return (
    <li>
      <details className="pn-ticket">
        <summary>
          <span className="pn-ticket-title">
            <strong>{fila.nombre}</strong>
            <span>{fila.ubicacion}</span>
          </span>
          <span className="pn-ticket-title">
            <strong>{fila.plan || fila.servicio}</strong>
            <time dateTime={fila.creado}>{fecha.format(new Date(fila.creado))}</time>
          </span>
          <span className={"pn-status " + fila.estado}>{estados.find(s => s.clave === fila.estado)?.nombre}</span>
          <span className="pn-chevron" aria-hidden="true">⌄</span>
        </summary>
        <div className="pn-detail">
          <dl>
            {detalle.map(([titulo, texto]) => <div key={titulo}>
              <dt>{titulo}</dt><dd>{texto || "Sin indicar"}</dd>
            </div>)}
          </dl>
          <form onSubmit={guardar}>
            <label>Estado de la solicitud
              <select value={estado} onChange={e => setEstado(e.target.value)} disabled={ocupado}>
                {estados.map(s => <option value={s.clave} key={s.clave}>{s.nombre}</option>)}
              </select>
            </label>
            <button type="submit" className="button-green" disabled={ocupado || estado === fila.estado}>
              {guardando ? "Guardando…" : "Guardar estado"}
            </button>
            {error && <p role="alert">{error}</p>}
          </form>
        </div>
      </details>
    </li>
  );
}

function Panel({ sesion, catalogo }) {
  const [lista, setLista] = useState(null);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(0);
  const [aviso, setAviso] = useState("");
  const [errorSalida, setErrorSalida] = useState("");
  const titulo = useRef(null);

  useEffect(() => {
    let activo = true;
    setError("");
    setLista(null);
    listarSolicitudes().then(datos => {
      if (activo) setLista(datos);
    }).catch(() => {
      if (activo) setError("No se pudieron cargar las solicitudes. Revisa tu conexión y los permisos de tu cuenta.");
    });
    return () => { activo = false; };
  }, [intento]);

  async function salir() {
    setOcupado(true);
    setErrorSalida("");
    try { await sesion.cerrar(); }
    catch { setErrorSalida("No se pudo confirmar el cierre. Vuelve a intentarlo."); }
    finally { setOcupado(false); }
  }

  async function cambiar(fila, estado) {
    setOcupado(true);
    setAviso("");
    try {
      const actualizada = await actualizarEstado(fila.id, estado);
      if (actualizada?.id !== fila.id || actualizada.estado !== estado) throw new Error();
      setLista(actual => actual.map(s => s.id === fila.id ? actualizada : s));
      setAviso("Solicitud de " + fila.nombre + " marcada como " + estado + ".");
      if (filtro) titulo.current?.focus();
    } finally { setOcupado(false); }
  }

  const enPlanes = filtro === "planes";
  const seleccion = estados.find(s => s.clave === filtro);
  const filtradas = (lista || []).filter(s =>
    (!filtro || s.estado === filtro) &&
    filtrar([s.nombre, s.ubicacion, s.email, s.telefono, s.plan, s.servicio, s.motivo, s.id].join(" "), busqueda));
  const paginas = Math.ceil(filtradas.length / porPagina);
  const indice = Math.max(0, Math.min(pagina, paginas - 1));
  const resumen = [
    { clave:"", plural:"Solicitudes", total:lista?.length },
    ...estados.map(s => ({ ...s, total:lista?.filter(row => row.estado === s.clave).length })),
    { clave:"planes", plural:"Planes", total:catalogo.cargando || catalogo.error ? null : catalogo.planes.length },
  ];

  return (
    <section className="admin pn-panel" aria-labelledby="titulo-panel">
      <div className="pn-top">
        <Link className="back-link" to="/planes">← VOLVER AL CATÁLOGO</Link>
        <div><span>{sesion.admin.email}</span>
          <button type="button" onClick={salir} disabled={ocupado}>Cerrar sesión</button>
        </div>
      </div>
      {errorSalida && <p role="alert">{errorSalida}</p>}
      <span className="eyebrow">PROXYNET / ADMINISTRACIÓN</span>
      <h1 id="titulo-panel">Panel de <span>control.</span></h1>
      <div className="pn-metrics" role="group" aria-label="Filtrar por estado o gestionar planes">
        {resumen.map(s =>
          <button type="button" key={s.clave} disabled={ocupado}
            aria-pressed={s.clave === filtro}
            onClick={() => { setFiltro(s.clave); setBusqueda(""); setPagina(0); setAviso(""); }}>
            <span>{s.plural}</span>
            <strong>{s.total ?? "—"}</strong>
            <span className="pn-mark" aria-hidden="true">↘</span>
          </button>)}
      </div>
      {enPlanes ? (
        <AdminCatalog catalogo={catalogo} ocupado={ocupado} setOcupado={setOcupado} filtrar={filtrar} />
      ) : (
        <section aria-labelledby="titulo-solicitudes">
          <div className="admin-tools pn-tools">
            <h2 id="titulo-solicitudes" ref={titulo} tabIndex={-1}>
              {seleccion ? seleccion.plural : "Todas las solicitudes"}
            </h2>
            <input type="search" aria-label="Buscar solicitudes" placeholder="Buscar por cliente, motivo o zona"
              value={busqueda} disabled={ocupado} onChange={e => { setBusqueda(e.target.value); setPagina(0); }} />
            <button disabled={ocupado || (!lista && !error)} onClick={() => {
              setAviso(""); setIntento(n => n + 1); setPagina(0);
            }}>Actualizar</button>
          </div>
          {aviso && <p className="admin-ok" role="status">{aviso}</p>}
          {error ? <p role="alert">{error}</p> : !lista ? <p role="status">Cargando solicitudes…</p> :
            !filtradas.length ? <p className="pn-empty" role="status">
              {!lista.length ? "Aún no se han registrado solicitudes." : "No hay solicitudes que coincidan con el filtro."}
            </p> : (
            <>
              <ul className="pn-tickets">
                {filtradas.slice(indice * porPagina, (indice + 1) * porPagina).map(fila =>
                  <Solicitud key={fila.id} fila={fila} cambiar={cambiar} ocupado={ocupado} />)}
              </ul>
              {paginas > 1 && <div className="pn-pages">
                <button disabled={ocupado || indice < 1} onClick={() => { setPagina(indice - 1); titulo.current?.focus(); }}>Anterior</button>
                <span role="status">{indice + 1} / {paginas}</span>
                <button disabled={ocupado || indice + 1 >= paginas} onClick={() => { setPagina(indice + 1); titulo.current?.focus(); }}>Siguiente</button>
              </div>}
            </>
          )}
        </section>
      )}
    </section>
  );
}

export default function AdminPlanesPage({ catalogo }) {
  const sesion = useAdmin();
  if (sesion.cargando) return <div className="admin"><p role="status">Verificando acceso…</p></div>;
  return sesion.configurado && sesion.admin
    ? <Panel key={sesion.admin.id} sesion={sesion} catalogo={catalogo} />
    : <AdminAccess sesion={sesion} />;
}
