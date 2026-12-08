# venta-boletas

Feature: Web app de venta de boletas para conciertos (Caso de estudio B).
Stack: Node 22 + Express + `node:sqlite` (sin dependencias de datos), frontend HTML/CSS/JS sin framework,
tests con `node:test` (backend) y Playwright (UI del login).
Entrega: proyecto local en git, documentos de requerimientos y guion de video.

## Specs

S1 — Login: "La interfaz debe tener una ventana de login, con Usuario Operario y contraseña Caliventas, si los datos son correctos se debe desplegar automáticamente una segunda ventana."

S2 — Pestaña Eventos: "La segunda ventana, debe tener 3 pestañas en la parte superior, la primera pestaña debe llamarse Eventos y al dar click debe mostrar un carrusel de imágenes con mínimo 3 conciertos para fechas próximas."

S3 — Pestaña de compra: "La segunda pestaña, debe habilitar un formulario, donde el cliente pueda hacer la compra. El cliente debe registrar entonces el primer nombre, el primer apellido, debe poder seleccionar el evento, e indicar cuantas boletas desea comprar, por criterios internos de la organización por cedula registrada solo se pueden comprar 3 boletas. Al terminar el registro debe habilitarse una lista para escoger si las boletas serán canceladas con tarjeta debito, tarjeta de crédito o en un punto de venta en físico, la información de la compra debe pasar a un área."

S3a — Cédula (decisión del usuario): el formulario incluye el campo cédula; el backend acumula boletas por cédula y rechaza toda compra que supere 3 boletas en total (sumando compras anteriores). El límite se aplica en el servidor, nunca solo en el navegador.

S4 — Cerrar sesión: "La última pestaña debe denominarse cerrar sesión, al dar Click direccionara de nuevo al login."

S5 — Test del login: "El desarrollo web debe tener una prueba automática para el Login."

S5a — Alcance del test (decisión del usuario): cubre el backend (credenciales válidas, contraseña incorrecta, campos vacíos, ruta protegida sin sesión) y además la UI del navegador (abrir login, escribir credenciales, verificar redirección). Playwright como dependencia de desarrollo.

S6 — Arquitectura: "El desarrollo web debe tener una arquitectura para separar responsabilidades (HTML,CSS,JS,Node, Test)"

S7 — Repositorio y documentos: "Se debe tener en un repositorio en GITHUB, los requerimientos funcionales, no funcionales, de dominio y de interfaz, además el proyecto debe estar cargado en esta herramienta ( realice un video para el cliente, donde le proyecte como se crea el repositorio, como se crean por lo menos 2 requerimientos y como se carga el proyecto )"

S7a — Alcance del repositorio (decisión del usuario): el proyecto queda en git local, sin remoto. Crear el repositorio en GitHub y subirlo es tarea del usuario; se entrega el guion del video y los comandos exactos. El video lo graba el usuario.

S8 — Registro de usuario: "ahora arma el plan para hacer el resgrito de usuario que no esta". Hoy el sistema no tiene alta de usuarios: sólo existe la cuenta inicial `Operario` sembrada desde la configuración.

S8a — Política de registro (decisión del usuario): el alta es **autorregistro público**. Cualquier persona puede crear su cuenta desde la pantalla de acceso, sin aprobación, y la cuenta queda activa de inmediato con los mismos permisos que `Operario`, incluido el acceso de lectura a todas las compras y sus cédulas. El usuario aceptó ese riesgo de forma explícita (L14).

S8b — Recuperación de contraseña (decisión del usuario): no se implementa; la opción `¿Olvidaste la contraseña?` se retiró de la interfaz (L12).

## Tasks

| ID | Tarea | Specs | Ruta | Commit |
| --- | --- | --- | --- | --- |
| T1 | Scaffold del proyecto Node, git init y rama de trabajo | S6 | inline | df791df |
| T2 | Capa de datos: conexión, migraciones y seed (users, events, payment_methods, sales) | S3a | inline | fca57d3 |
| T3 | Autenticación: scrypt, sesión, guard y rutas de login/logout/session | S1 | inline | fca57d3 |
| T4 | Servicio de ventas con la regla de 3 boletas por cédula (transacción atómica) y rutas API | S3, S3a | inline | fca57d3 |
| T5 | Tests de backend (login, regla de cédula, concurrencia) — 19 pruebas | S5, S3a | inline | fca57d3 |
| T6 | Página de login y redirección automática | S1 | inline | 10ab36b |
| T7 | Shell de la app con las 3 pestañas y cierre de sesión | S2, S4 | inline | 10ab36b |
| T8 | Carrusel de conciertos próximos (mínimo 3) | S2 | inline | 10ab36b |
| T9 | Formulario de compra, lista de medios de pago y panel de compras | S3, S3a | inline | 10ab36b |
| T10 | Test de UI del login con Playwright — 10 pruebas | S5, S5a | inline | b0cf75e |
| T11 | Documentos de requerimientos: funcionales, no funcionales, dominio e interfaz | S7 | inline | 6238d78 |
| T12 | README y guion del video de entrega | S7, S7a | inline | 6238d78 |
| T13 | Verificación final: suite completa y prueba manual de punta a punta | S1-S7 | inline | — |
| T14 | Registro público de operarios: endpoint, pantalla, pruebas y documentación | S8, S8a, S8b | worker | — |

## Log

L1 — Pedido original del usuario (verbatim, ver `caso_de uso.txt`):
"Caso de estudio B
Una empresa dedicada a la venta de boletas para conciertos requiere un desarrollo web, para gestionar las ventas. La interfaz debe tener una ventana de login, con Usuario Operario y contraseña Caliventas, si los datos son correctos se debe desplegar automáticamente una segunda ventana.
La segunda ventana, debe tener 3 pestañas en la parte superior, la primera pestaña debe llamarse Eventos y al dar click debe mostrar un carrusel de imágenes con mínimo 3 conciertos para fechas próximas.
La segunda pestaña, debe habilitar un formulario, donde el cliente pueda hacer la compra. El cliente debe registrar entonces el primer nombre, el primer apellido, debe poder seleccionar el evento, e indicar cuantas boletas desea comprar, por criterios internos de la organización por cedula registrada solo se pueden comprar 3 boletas. Al terminar el registro debe habilitarse una lista para escoger si las boletas serán canceladas con tarjeta debito, tarjeta de crédito o en un punto de venta en físico, la información de la compra debe pasar a un área.
La última pestaña debe denominarse cerrar sesión, al dar Click direccionara de nuevo al login.
Como desarrollador cumpla con los siguientes requisitos de entrega:
1.	El desarrollo web debe tener una prueba automática para el Login.
2.	El desarrollo web debe tener una arquitectura para separar responsabilidades (HTML,CSS,JS,Node, Test)
3.	Se debe tener en un repositorio en GITHUB, los requerimientos funcionales, no funcionales, de dominio y de interfaz, además el proyecto debe estar cargado en esta herramienta ( realice un video para el cliente, donde le proyecte como se crea el repositorio, como se crean por lo menos 2 requerimientos y como se carga el proyecto )"

L2 — Decisión del usuario sobre la cédula: "Agregar campo cédula y validar el límite real" (el enunciado condiciona el tope de 3 boletas a la cédula registrada pero no la pide en el formulario).

L3 — Plan técnico aprobado: Express + `node:sqlite`, regla de 3 boletas validada en el backend, 4 tablas, sin dependencias extra para datos.

L4 — Repositorio: "Dejalo local por ahora". Sin remoto.

L5 — Alcance de la prueba del login: "Backend y también UI", con Playwright como dependencia de desarrollo.

L6 — Observación del entorno: `gh` CLI instalado pero sin autenticar; Node v22.23.1 con `node:sqlite` disponible sin flag (solo `ExperimentalWarning`).

L7 — Evidencia de implementación (T13): `npm test` → 19 pruebas, 19 correctas, 0 fallas (661 ms). `npx playwright test` → 10 pruebas, 10 correctas (14,4 s). El navegador Chromium no arranca en esta máquina (falta `libnspr4.so` y no hay `sudo` sin contraseña), así que la suite de UI se ejecuta en Firefox; queda documentado en el README y en el config de Playwright. Verificación manual: capturas de login, carrusel y panel de compras revisadas; se corrigieron tres defectos visuales reales (texto del afiche superpuesto al título, columna Total recortada, fechas partidas en tres líneas) y un defecto funcional (el aviso de cupo por cédula dependía del evento `change` en vez de `input`).

L8 — Revisión nativa (RDD on) sobre el candidato `df791dfa968fd54eafd455692f1e2ce379afa0fe..HEAD` (committed-only): `assess` devolvió riesgo alto (`hot_path` en `src/routes/auth.js`) y `reviewDue: true`; se inició la revisión con lentes risk, resilience y reliability. La captura quedó bloqueada por **configuración**: no hay modelo asignado a la clave de ruteo `review-risk` en la configuración de modelos del host. Linaje: `review-3b0ff30e06dafc85`. Ni el código ni la entrega están bloqueados: falta que el responsable asigne los modelos de revisión y luego se reanuda con STATUS sobre ese linaje.

L9 — Rediseño del login (pedido del usuario: "ayudame a mejorar el diseño del login, con una img de fondo que sea algo creativo, como boletos, como esta img public\img/boletos_fondo"). Se sincronizó el sistema de diseño del proyecto en `design/system.md` y `design/system.html` (tokens leídos de `public/css/styles.css`; brecha detectada: la hoja no declara `prefers-reduced-motion`). La pantalla de login pasó a dos paneles: foto de boletas (`public/img/boletos_fondo.jpg`, 212 KB) con velo a la izquierda, formulario sobre superficie propia a la derecha y perforación punteada en el corte; bajo 860 px la foto pasa a fondo fijo y el formulario queda en primer plano. Sin cambios de flujo, IDs, `data-testid` ni mensajes: `npm test` 19/19 y Playwright 10/10 después del cambio. Documentado en `docs/requerimientos-interfaz.md` (RI-01).

L10 — Pedido del usuario: "en la tarjeta del login realiza este estilo Contenedor translúcido: Posee un fondo semitransparente con un desenfoque marcado (backdrop-filter: blur) que deja entrever las siluetas y tonos azules del paisaje ilustrado detrás, complementado por una sombra difusa exterior que aporta profundidad." La foto pasó a fondo de pantalla completa y la tarjeta quedó como vidrio: fondo semitransparente, `backdrop-filter: blur(26px) saturate(130%)`, borde claro de 1px, sombra difusa exterior y caída opaca por `@supports` cuando no hay soporte de desenfoque. Problema real detectado al verificar: al reescribir el bloque de login habían desaparecido `.brand`, `.brand-mark` y `.login-card h1`, que la barra superior de la app también usa; se restauraron en su propia sección "Marca". Verificación: `npm test` 19/19, Playwright 10/10, capturas en 1440 y 390 px revisadas y barra superior de `app.html` comprobada.

L11 — Pedido del usuario: "Campos de entrada minimalistas: los inputs de Email y Password prescinden de cajas cerradas; en su lugar usan únicamente una línea inferior sólida (border-bottom), etiquetas alineadas a la izquierda e iconos sólidos a la derecha (un sobre y un candado). Tipografía y jerarquía: sans-serif limpia y geométrica, título centrado en negrita, controles auxiliares compactos (Remember me con checkbox oscuro y enlace Forgot Password?), botón rectangular de ancho completo con bordes levemente redondeados y un enlace de registro al pie con énfasis en negrita sobre Register." Se aplicó todo el lenguaje visual. Decisiones sobre los controles que la referencia da por sentados, porque la app es una terminal de un solo operario sin autoservicio: (a) Recordarme se implementó de verdad, extendiendo la sesión a 30 días (`REMEMBERED_SESSION_MS` en `src/routes/auth.js`); (b) "¿Olvidaste la contraseña?" se convirtió en una ayuda que se despliega en el lugar, porque no existe recuperación automática; (c) "Register" se reemplazó por el pie `Acceso exclusivo para operarios`, con `administrador` en negrita, porque no hay registro público; (d) el campo sigue siendo Usuario y no Email, con icono de persona en lugar de sobre, porque la credencial es `Operario`. Hallazgo al verificar: `express-session` escribe el vencimiento como `Expires` y no como `Max-Age`; el test se ajustó a eso. Regresión corregida: el fondo translúcido de la tarjeta de vidrio seguía aplicándose a los inputs y dibujaba una caja fantasma detrás de cada campo. Verificación: 20 pruebas de backend y 12 de navegador en verde, capturas en 1440 y 390 px más el despliegue de la ayuda revisados.

L12 — Pedido del usuario: "ahora arma el plan para hacer el resgrito de usuario que no esta, y por ahora quita la opcion de olvidaste la contraseña." Se retiró el botón `¿Olvidaste la contraseña?`, su ayuda expandible y el JS/CSS asociado; se conservó `Recordarme`. El test Playwright de la ayuda se reemplazó test-first por uno que exige ausencia del botón y del panel; RED observado antes del cambio (encontró 1 botón), GREEN después. Suites actuales: backend 20/20 y navegador 12/12. Se actualizó `docs/requerimientos-interfaz.md`, README y guion. El registro queda como plan, no implementado.

L13 — Política elegida por el usuario: autorregistro público. En el plan inicial se sugirió una cuenta inicial administradora y roles separados; esa parte no se adopta sin una necesidad: el esquema actual ya tiene `username` único, hash `scrypt` y fecha, y todos los usuarios tendrán los permisos existentes. Quedaba resolver si el acceso sería inmediato, aprobado o limitado por propiedad de venta.

L14 — Decisión del usuario sobre el acceso público: "Acceso inmediato a todo". Se acepta que cualquier persona pueda crear una cuenta e iniciar sesión con acceso a todas las compras y cédulas. El plan de registro respetará esa decisión y añadirá protección contra altas abusivas; queda advertido que esto expone datos personales y no es adecuado para un despliegue público real sin cambiar la política.

L15 — Implementación T14 (S8, S8a, S8b): se agregó `POST /api/auth/register` con validación en español, hash `scrypt`, duplicados 409, alta 201 sin sesión y límite de 5 intentos por IP en 10 minutos dentro de cada instancia; las cuentas nuevas ingresan con los mismos permisos que `Operario`, incluida la lectura de todas las ventas y cédulas. Se creó la pantalla `register.html` con el mismo lenguaje visual del login, validación de contraseñas y retorno al login con aviso accesible; no se agregó recuperación de contraseña, roles, aprobaciones ni filtros de propiedad. RED observado: 0/9 backend y 0/2 Firefox antes de implementar; GREEN enfocado: 9/9 y 2/2. Verificación final: `npm test` 29/29 (1.131 s) y `npx playwright test` 14/14 en Firefox (14.8 s), incluidos los tests existentes. Capturas reales de login y registro en 1440 px y de registro en 390 px revisadas: mismo fondo, tarjeta de vidrio, campos e iconos, sin recortes en móvil. Se documentaron RF-12, RI-06, RNF-19 y el riesgo de privacidad aceptado: el autorregistro público permite leer datos personales de todas las ventas y no es adecuado para producción sin cambiar esa política.

L16 — Verificación del padre sobre T14: `npm test` 29/29 y `npx playwright test` 14/14 confirmados por ejecución propia, no por el reporte del worker. Revisión del código sensible: `POST /api/auth/register` no abre sesión, valida y normaliza, hashea con scrypt, delega el duplicado al UNIQUE y el límite de intentos vive por instancia de router. Defecto encontrado en la ruta de logout (preexistente): destruía la sesión pero limpiaba `connect.sid` cuando la cookie real es `boletas.sid`, dejando la cookie muerta en el navegador. Se corrigió tomando el nombre de `config.sessionCookieName` y se fijó con una aserción de borrado dentro de la prueba de logout; RED comprobado reintroduciendo el bug (`not ok 8`), GREEN al restaurar. Verificación visual de `register.html` en 1440 px: mismo fondo de boletas, perforación, tarjeta de vidrio, campos de línea con iconos y botón dorado.
