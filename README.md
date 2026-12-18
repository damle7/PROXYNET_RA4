# PROXYNET RA4

Aplicación académica de React y Vite para comparar y administrar planes de internet. El catálogo de inicio, la comparativa y el formulario de consulta comparten los datos de MockAPI.

[Inicio](https://proxynet-ra4-damle7.netlify.app/) · [Planes](https://proxynet-ra4-damle7.netlify.app/#/planes) · [Administrar](https://proxynet-ra4-damle7.netlify.app/#/admin) · [API de planes](https://6b24afb311d19b4c387802fd.mockapi.io/planes)

**Uso académico.** El panel y la API de demostración son públicos. Cualquier visitante puede modificar los planes. Usar únicamente datos ficticios. El formulario de contacto valida y prepara la solicitud en el navegador. Los datos personales no se envían a MockAPI.

## Ejecutar en tu computadora

Instala Node.js 24. Abre una terminal en la carpeta que contiene `package.json` y ejecuta estos comandos.

```sh
npm ci
npm run dev
```

Abre la dirección que indica Vite. Por defecto se utiliza el mismo catálogo remoto que en producción. Para practicar sin modificarlo, copia `.env.example` como `.env.local` con `VITE_PLANES_URL=local` y reinicia Vite. La API local empieza con los tres planes de `server/planes.json` y guarda las modificaciones en `.local/planes.json`. Este modo funciona con los servidores de desarrollo y vista previa de Vite.

## Demostración para la sustentación

1. Abre Administrar y pulsa Actualizar. En las herramientas del navegador abre Red y filtra por `planes`.
2. Pulsa Nuevo plan. Prueba con Estudio, Hogar, 250 Mbps, S/ 95.90 y la descripción «Para clases virtuales». Guarda y recarga.
3. Edita Estudio, cambia el precio a S/ 105.50 y comprueba el nuevo importe en la tabla de Planes.
4. Pulsa Consultar plan. La consulta conserva la selección y el tipo de servicio. Prueba dejar el correo vacío para ver la validación del RA3.
5. Regresa a Administrar y elimina únicamente el plan de prueba. Recarga y confirma que los demás siguen disponibles.

| Acción | Método y ruta | Función en src/services/api.js |
| --- | --- | --- |
| Leer el catálogo | GET /planes | listarPlanes |
| Crear | POST /planes | crearPlan |
| Editar | PUT /planes/:id | editarPlan |
| Eliminar | DELETE /planes/:id | eliminarPlan |

MockAPI asigna el identificador. El nombre, la descripción y el tipo son textos. La velocidad se expresa en Mbps enteros y el precio mensual en soles con dos decimales como máximo. El tipo admite Hogar o Negocio. El recurso usa los campos `id`, `nombre`, `velocidad`, `precio`, `descripcion` y `tipo`.

El cliente usa fetch, comprueba response.ok, admite DELETE sin contenido y muestra errores de red, tiempo de espera o formato. El hook usePlanes actualiza la pantalla después de que la API confirme cada cambio. Actualizar permite ver cambios de otras personas.

## Pruebas y publicación

```sh
npm test
npm run build
npm run preview
```

Las pruebas usan un servidor temporal independiente. El flujo de GitHub Actions ejecuta las pruebas y la compilación. Netlify publica desde main con `npm run build` y la carpeta `dist`. El sitio usa HashRouter. Cada integrante del equipo debe hacer sus propias contribuciones desde su cuenta y revisar los cambios antes de integrarlos en main.

La portada original de 561 592 bytes se convirtió en dos archivos WebP de 194 714 y 64 420 bytes. El index.html original contenía la aplicación compilada en línea. Ahora Vite genera archivos de JavaScript y CSS separados. Lighthouse móvil en la vista previa local con los datos de ejemplo dio 97 en rendimiento y 100 en accesibilidad, buenas prácticas y SEO. Los resultados de producción pueden variar por la red y el servicio externo.

Para cambiar de API define VITE_PLANES_URL con la URL completa del recurso y recompila. Las variables VITE_ son públicas. No incluyas credenciales. Para un uso comercial se requerirían autenticación, permisos y validación en un servidor propio.
