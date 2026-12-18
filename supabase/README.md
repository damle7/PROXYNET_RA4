# PROXYNET • Supabase

El catálogo se consulta sin cuenta. Una persona puede enviar una solicitud y recibir un código. Para abrir la bandeja, entra en `/#/admin` con una cuenta de personal verificada. En Supabase, las solicitudes están en **Table Editor → public → solicitudes**. Prueba el flujo con datos ficticios.

## 1. Comprobar la instalación

El proyecto usa [PostgreSQL con seguridad por filas (RLS)](https://supabase.com/docs/guides/database/postgres/row-level-security). Revisa qué migraciones se aplicaron antes de ejecutar SQL. Los archivos están pensados para ejecutarse una sola vez, en orden y completos.

| Situación | Acción en el SQL Editor del proyecto |
| --- | --- |
| La actualización ya está aplicada | Ejecuta [verificar.sql](tests/verificar.sql). Los nueve controles deben mostrar `true`. |
| La base ya tiene la versión 002 de PROXYNET | Aplica [003_permisos_trigger.sql](migrations/003_permisos_trigger.sql) y ejecuta el diagnóstico. |
| La base ya tiene la versión 001 de PROXYNET | Aplica [002_solicitudes.sql](migrations/002_solicitudes.sql), después la 003 y ejecuta el diagnóstico. |
| Es una base vacía dedicada a PROXYNET | Aplica [001_proxynet.sql](migrations/001_proxynet.sql), después la 002 y la 003, y ejecuta el diagnóstico. |

La primera migración crea el catálogo de tres planes, la bandeja, las políticas y el filtro para autorizar nuevas cuentas. La segunda conserva los registros y la función anterior, admite Educación y agrega una función que devuelve el código de solicitud. La tercera quita a los clientes web el permiso de ejecutar directamente la función de activación automática de RLS, si existe. Los cambios de catálogo posteriores en MockAPI se gestionan por separado.

Mantén disponible `public` en la Data API y deja **`privado` fuera de los esquemas expuestos**. Las [funciones públicas](https://supabase.com/docs/guides/database/functions) usan los permisos de quien hace la petición. Solo las operaciones acotadas en el esquema privado ejecutan lógica con permisos del propietario. El diagnóstico examina permisos de PostgreSQL. Revisa por separado la configuración de esquemas expuestos en Supabase.

## 2. Dar acceso a una persona del equipo

El correo autorizado y la cuenta de Supabase Auth son dos registros distintos. Una dirección en la lista de personal todavía necesita una cuenta verificada y una sesión activa.

1. En [Authentication](https://supabase.com/docs/guides/auth/general-configuration), habilita el proveedor de correo y contraseña. Para un proyecto de uso exclusivo del equipo, desactiva el registro público y las cuentas anónimas. Los clientes pueden enviar solicitudes sin una cuenta de Auth.
2. Si el correo ya figura en `privado.personal`, pasa al siguiente paso. Para autorizar una dirección nueva, el responsable de la base debe reemplazar el correo de ejemplo por la dirección verificada de la persona y ejecutar este bloque en **SQL Editor**.

```sql
insert into privado.personal (correo)
values (lower(btrim('equipo@example.org')))
on conflict (correo) do nothing;
```

3. En **Authentication → Users**, comprueba si ya existe la cuenta. Si hace falta, créala desde **Add user** con ese mismo correo y una contraseña única. Confirma la dirección tras verificar la identidad del titular. El filtro de alta impide crear cuentas con correos ajenos a la lista.
4. Abre `/#/admin`, inicia sesión y comprueba que estén disponibles el catálogo y la bandeja. El [inicio de sesión con contraseña](https://supabase.com/docs/guides/auth/passwords) lo procesa Supabase Auth. La aplicación guarda la sesión en `sessionStorage` de la pestaña.

Para retirar permisos, el responsable puede ejecutar este bloque con la dirección concreta. La siguiente operación protegida volverá a comprobar la lista. Revisa también la cuenta en Authentication si corresponde desactivarla.

```sql
delete from privado.personal
where correo = lower(btrim('equipo@example.org'));
```

## 3. Conectar el cliente

La configuración pública del proyecto está en [proyecto.js](../src/services/proyecto.js). Para usar otro proyecto, copia [`.env.example`](../.env.example) como `.env.local` en la raíz, cambia ambos valores y reinicia Vite. En Netlify, configura las mismas variables y vuelve a compilar para que se reflejen en el sitio.

```dotenv
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_reemplazar
```

Los valores de Vite se entregan al navegador. Usa únicamente la [clave publicable de Supabase](https://supabase.com/docs/guides/getting-started/api-keys). Mantén las claves `sb_secret_…`, `service_role`, las contraseñas y los tokens personales fuera del cliente, Git y las capturas.

## 4. Qué controla PostgreSQL

| Operación en la aplicación | Visitante | Cuenta sin autorización | Administrador |
| --- | --- | --- | --- |
| Consultar planes y registrar solicitudes | Sí | Sí | Sí |
| Crear, editar o eliminar planes | No | No | Sí |
| Ver las solicitudes y cambiar su estado | No | No | Sí |
| Editar datos de contacto, borrar solicitudes o asignar permisos | No | No | No |

- [api.js](../src/services/api.js) envía los campos permitidos a `enviar_solicitud`. PostgreSQL valida el tipo de servicio y busca el nombre del plan por su identificador. Conserva ese nombre incluso si después se modifica o elimina el plan.
- La base genera fecha, UUID y estado inicial `Pendiente`. El código devuelto sirve como constancia. Los datos personales permanecen fuera de la respuesta. El administrador puede alternar entre `Pendiente`, `Atendida` y `Rechazada`.
- `es_admin()` comprueba el correo verificado, su pertenencia a `privado.personal`, los bloqueos y la [sesión asociada al token](https://supabase.com/docs/guides/auth/sessions). Las políticas RLS vuelven a comprobar el permiso al acceder a los registros.
- Las dos versiones del formulario comparten el máximo de cinco envíos por correo en diez minutos. El sexto devuelve `PT429`. El límite por dirección admite que una misma persona use correos distintos. Para recibir datos reales conviene sumar controles contra envíos automatizados y definir quién conserva, revisa y elimina las solicitudes.

## 5. Pruebas

En la raíz del proyecto, después de `npm ci`, ejecuta `node --test tests/permisos.test.js` para la base o `npm test` para toda la aplicación. El [archivo de pruebas](../tests/permisos.test.js) carga las tres migraciones en PostgreSQL local con PGlite. Simula la identidad y las sesiones de Supabase Auth en memoria, sin credenciales ni acceso a datos de clientes.

Para comprobar la conexión real, envía una solicitud de prueba desde una ventana privada, guarda el UUID y localízala en la bandeja de una sesión administrativa. Cambia su estado, recarga y verifica que se conserva. Cierra sesión y vuelve a entrar en `/#/admin`. Debe aparecer la pantalla de acceso. Este recorrido comprueba también la autenticación, la red y la interfaz, que quedan fuera de las pruebas locales de PostgreSQL.
