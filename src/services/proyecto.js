// Identificadores públicos del cliente web. Los permisos se deciden en PostgreSQL.
export const proyecto = {
  url: "https://dpkcgstinezixqweaksj.supabase.co",
  clave: "sb_publishable_OvMdK8vvoNsoGkeJ9mr3kg_JfazQrGF",
};

export const url = import.meta.env?.VITE_SUPABASE_URL || proyecto.url;
export const clave = import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY || proyecto.clave;
export const configurado = Boolean(url && clave);
