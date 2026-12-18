# PROXYNET · Fundamentos de Tecnología Web · RA4

Sitio React para comparar planes, consultar cobertura orientativa y registrar solicitudes de instalación. El acceso del personal usa Supabase Auth y PostgreSQL. La aplicación conserva el diseño y las rutas del proyecto original.

## Cómo abrirlo

Con Node.js 24 y npm, abre una terminal en la carpeta que contiene `package.json` y ejecuta lo siguiente.

```sh
npm ci
npm run dev
```

Abre la URL que muestra Vite. El catálogo y las solicitudes usan el proyecto configurado en [proyecto.js](src/services/proyecto.js). Incluso en la vista local, enviar el formulario crea un registro real en Supabase. Usa datos ficticios. No se requieren claves privadas ni ejecutar SQL para utilizar la base ya actualizada.

| Ruta | Uso |
| --- | --- |
| `/#/` | Servicios, preguntas y formulario |
| `/#/planes` | Comparar tarifas y elegir un plan |
| `/#/hogar` y `/#/negocios` | Hogares, educación y empresas |
| `/#/cobertura` | Buscar una zona de ejemplo y pedir evaluación |
| `/#/admin` | Acceso con correo y contraseña del personal |

## Dónde ver los datos

1. Elige un plan, completa el formulario y guarda el código de referencia. Solo aparece tras una respuesta válida del servidor.
2. En [Supabase → Table Editor](https://supabase.com/dashboard/project/dpkcgstinezixqweaksj/editor), abre `public.solicitudes`. Busca el código en la columna `id`. El estado inicial es **Pendiente**.
3. En **Administrar**, el personal puede buscar el código, desplegar el detalle, elegir un estado y pulsar **Guardar estado**. La tarjeta **Planes** permite crear, editar y eliminar planes. Las operaciones cambian la base compartida.

La primera cuenta del panel queda pendiente de alta. En **Authentication → Users**, el responsable debe crear y verificar una cuenta con el correo previamente autorizado en `privado.personal`. Consulta la [guía de permisos](supabase/README.md) para cambiar de correo, revocar acceso o preparar otro proyecto. No hay contraseña de demostración, registro público de administradores ni acceso especial de desarrollo.

## Cómo funciona

- [api.js](src/services/api.js) utiliza `fetch` para consultar los planes públicos y carga el cliente de Supabase cuando hace falta. La creación usa POST, las modificaciones parciales usan PATCH y la eliminación usa DELETE. Las escrituras solicitan la fila modificada para detectar si el servidor rechazó el cambio.
- [ContactForm.jsx](src/components/ContactForm.jsx) valida los datos. La función PostgreSQL `enviar_solicitud` recibe solo los campos permitidos, comprueba el plan, fija fecha y estado y devuelve un UUID. El límite compartido con la versión anterior es cinco solicitudes por correo en diez minutos.
- [auth.js](src/services/auth.js) recibe los cambios de sesión y consulta `es_admin()`. Las políticas RLS vuelven a comprobar los permisos en la base. El navegador guarda la sesión en la pestaña. Cierra sesión al terminar en un equipo compartido.
- [AdminPlanesPage.jsx](src/pages/AdminPlanesPage.jsx) calcula totales, aplica filtros y pagina la bandeja. Los textos libres se presentan como texto de React. El sitio incluye restricciones de carga de scripts en [netlify.toml](netlify.toml).
- En Supabase se conservan los tres planes originales. La aplicación ya no consulta MockAPI. Los cambios que se hagan en ese servicio quedan fuera de este catálogo.

## Verificar y publicar

```sh
npm test
npm run build
npm run preview
```

Las pruebas locales usan Node.js y PostgreSQL en PGlite con identidades simuladas. Se ejecutan sin modificar Supabase. El flujo de GitHub Actions reproduce la instalación, las pruebas y la compilación. Para verificar los permisos de la base instalada, ejecuta [verificar.sql](supabase/tests/verificar.sql) en el editor SQL como responsable del proyecto. Las nueve filas deben devolver `true`.

En Netlify se usa Node 24, el comando `npm run build` y el directorio `dist`. El paquete está listo para [el sitio de PROXYNET](https://proxynet-ra4-damle7.netlify.app/). La clave publicable identifica la aplicación. Las claves secretas y credenciales personales quedan fuera de Git. Para probar otro entorno, sustituye las dos variables de [la plantilla](.env.example) en `.env.local` y vuelve a compilar.

## Alcance académico

Las ocho zonas de cobertura son ilustrativas. La instalación requiere evaluación técnica. La opción Educación recoge necesidades de conectividad para el estudio (ODS 4). La cobertura y el seguimiento de solicitudes aportan información para planificar conectividad local (ODS 9). El sistema no factura, mide la velocidad real ni envía mensajes a WhatsApp.

Antes de tratar información de clientes reales, el responsable debe definir el aviso de privacidad y el plazo de conservación, completar las pruebas de acceso con una cuenta verificada y revisar la protección frente a envíos automatizados.
