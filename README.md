# Boletas — Venta de boletas para conciertos

Aplicación web para gestionar la venta de boletas de conciertos. Caso de estudio B.

Login y autorregistro público de operarios, carrusel de conciertos próximos,
formulario de compra con límite de **3 boletas por cédula** validado en el
servidor, medios de pago y panel de compras registradas.

## Stack

| Capa | Tecnología |
| --- | --- |
| Interfaz | HTML, CSS y JavaScript sin framework (`public/`) |
| Servidor | Node.js 22+ con Express (`src/`) |
| Base de datos | SQLite mediante `node:sqlite`, incluido en Node |
| Pruebas de backend | `node:test` (incluido en Node) |
| Pruebas de interfaz | Playwright |

Solo hay dos dependencias de ejecución: `express` y `express-session`.

## Puesta en marcha

```bash
npm install
npm start
```

La aplicación queda en <http://localhost:3000> y crea la base `boletas.db` en la
raíz del proyecto, con los conciertos y el usuario operario ya cargados.

| Usuario | Contraseña |
| --- | --- |
| `Operario` | `Caliventas` |

Para desarrollo con recarga automática: `npm run dev`.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm start` | Levanta el servidor |
| `npm run dev` | Levanta el servidor con recarga automática |
| `npm test` | Pruebas de backend (29 pruebas) |
| `npm run test:e2e` | Pruebas de interfaz en navegador real (14 pruebas) |

## Estructura

```
.
├── public/                  # Todo lo que corre en el navegador
│   ├── index.html           # Ventana 1: login
│   ├── register.html        # Autorregistro público de operarios
│   ├── app.html             # Ventana 2: pestañas Eventos / Comprar / Cerrar sesión
│   ├── css/styles.css       # Hoja de estilos única
│   ├── js/
│   │   ├── api.js           # Cliente HTTP y formato de moneda y fechas
│   │   ├── login.js         # Envío del login y redirección
│   │   ├── register.js      # Validaciones y envío del autorregistro
│   │   ├── app.js           # Pestañas, sesión y armado de la ventana principal
│   │   ├── carousel.js      # Carrusel de conciertos
│   │   ├── sale-form.js     # Formulario, cupo por cédula y medios de pago
│   │   └── sales-panel.js   # Panel de compras registradas
│   └── assets/              # Afiches de los conciertos (SVG locales)
├── src/                     # Servidor
│   ├── server.js            # Único punto que abre el puerto
│   ├── app.js               # Fábrica de la app Express (sin listen)
│   ├── config.js            # Configuración por variables de entorno
│   ├── errors.js            # Traducción de errores de negocio a HTTP
│   ├── db/
│   │   ├── schema.sql       # Esquema de las 4 tablas
│   │   └── index.js         # Conexión, migración, seed y transacciones
│   ├── services/
│   │   ├── auth.js          # scrypt, autenticación y alta de cuentas
│   │   ├── events.js        # Conciertos próximos y medios de pago
│   │   └── sales.js         # Regla de negocio del cupo de 3 boletas
│   ├── routes/
│   │   ├── auth.js          # registro, login, logout y estado de sesión
│   │   └── api.js           # eventos, medios de pago y ventas
│   └── middleware/
│       └── requireAuth.js   # Guard de sesión
├── test/                    # Pruebas de backend
├── e2e/                     # Pruebas de interfaz con Playwright
├── docs/                    # Requerimientos y guion del video
└── odd/tasks/               # Especificación y bitácora del desarrollo
```

La regla que sostiene la separación: `src/routes/` no tiene reglas de negocio,
`src/services/` no conoce HTTP y `src/db/` no conoce Express.

## API

Todas las rutas de negocio requieren la cookie de sesión.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Alta pública de operario; responde 201 sin abrir sesión |
| `POST` | `/api/auth/login` | Valida credenciales y abre sesión |
| `POST` | `/api/auth/logout` | Destruye la sesión |
| `GET` | `/api/auth/session` | Indica si hay sesión iniciada |
| `GET` | `/api/events` | Conciertos con fecha próxima |
| `GET` | `/api/payment-methods` | Medios de pago disponibles |
| `GET` | `/api/sales` | Compras registradas, de la más reciente a la más antigua |
| `POST` | `/api/sales` | Registra una compra |
| `GET` | `/api/sales/usage/:cedula` | Boletas acumuladas y disponibles de una cédula |

El registro valida usuario y contraseña, guarda únicamente el hash `scrypt` y
responde 400 para datos inválidos, 409 para un usuario duplicado y 429 después
de 5 intentos desde la misma IP en 10 minutos. La cuenta creada tiene acceso
inmediato a toda la aplicación, pero debe iniciar sesión explícitamente.

Códigos de respuesta de `POST /api/sales`:

| Código | Situación |
| --- | --- |
| `201` | Compra registrada |
| `400` | Datos inválidos (con el campo que falló) |
| `409` | La cédula superaría el cupo de 3 boletas (devuelve `remaining`) |
| `401` | Sin sesión iniciada |

## La regla del cupo, en detalle

Una cédula puede acumular como máximo 3 boletas **sumando todas sus compras**,
sin importar el evento. Se valida en el servidor, dentro de la misma transacción
que inserta la compra:

```sql
BEGIN IMMEDIATE;
SELECT COALESCE(SUM(quantity), 0) AS total FROM sales WHERE cedula = ?;
-- si total + cantidad > 3 → ROLLBACK y HTTP 409
INSERT INTO sales (...) VALUES (...);
COMMIT;
```

`BEGIN IMMEDIATE` toma el lock de escritura antes de leer el acumulado, así dos
compras simultáneas de la misma cédula no pueden pasar las dos.

En la interfaz, además, el formulario consulta el cupo mientras se escribe y
ajusta la cantidad a lo disponible avisándolo explícitamente. Ambas capas son
necesarias: la del servidor es la que garantiza la regla.

## Pruebas

```bash
npm test          # backend, base en memoria, puerto efímero
npm run test:e2e  # navegador real contra un servidor en el puerto 3100
```

- `npm test` cubre el login (válido, contraseña incorrecta, usuario inexistente,
  campos vacíos, rutas protegidas, logout), el autorregistro (validaciones, hash,
  duplicados, acceso total y límite por IP) y las ventas (total calculado, cupo
  acumulado, cantidades inválidas, datos inválidos, compras simultáneas, panel).
- `npm run test:e2e` cubre el login desde el navegador (redirección, credenciales
  inválidas, ausencia de recuperación ficticia, sesión Recordarme y logout), el
  alta de una cuenta y su posterior ingreso, la confirmación de contraseña, el
  carrusel, las pestañas, los medios de pago y el límite por cédula.

La suite de interfaz usa **Firefox**. Si querés correrla en Chromium, hay que
instalar antes las librerías del sistema (`npx playwright install-deps chromium`,
requiere permisos de administrador) y cambiar el proyecto en
`playwright.config.js`.

## Configuración

| Variable | Por defecto | Para qué |
| --- | --- | --- |
| `PORT` | `3000` | Puerto del servidor |
| `DATABASE_PATH` | `./boletas.db` | Ubicación de la base SQLite |
| `SESSION_SECRET` | valor de desarrollo | Firma de la cookie de sesión |
| `ADMIN_USERNAME` | `Operario` | Usuario del operario |
| `ADMIN_PASSWORD` | `Caliventas` | Contraseña del operario (se guarda hasheada) |

En producción hay que definir `SESSION_SECRET` y `ADMIN_PASSWORD`, y servir la
aplicación detrás de HTTPS. Además, el autorregistro actual es una decisión
explícita del caso de estudio: cualquier persona puede crear una cuenta y leer
todas las ventas y cédulas. Ese riesgo de privacidad está aceptado aquí, pero no
es adecuado para un despliegue público real sin cambiar la política de acceso.

## Documentación de entrega

| Documento | Contenido |
| --- | --- |
| [`docs/requerimientos-funcionales.md`](docs/requerimientos-funcionales.md) | Qué hace el sistema, con trazabilidad a los tests |
| [`docs/requerimientos-no-funcionales.md`](docs/requerimientos-no-funcionales.md) | Arquitectura, seguridad, rendimiento, mantenibilidad y limitaciones |
| [`docs/requerimientos-dominio.md`](docs/requerimientos-dominio.md) | Entidades, reglas de negocio y glosario |
| [`docs/requerimientos-interfaz.md`](docs/requerimientos-interfaz.md) | Pantallas, campos, validaciones y accesibilidad |
| [`docs/guion-video.md`](docs/guion-video.md) | Guion para grabar el video de entrega |
| [`odd/tasks/venta-boletas.md`](odd/tasks/venta-boletas.md) | Especificación y bitácora del desarrollo |

## Limitaciones conocidas

- `node:sqlite` es experimental en Node 22: emite un aviso al arrancar. Toda la
  persistencia está aislada en `src/db/index.js` para poder cambiar de driver.
- Las sesiones se guardan en memoria: se pierden al reiniciar el servidor.
- El autorregistro es público y cada cuenta nueva puede leer todas las compras y
  cédulas; es un riesgo aceptado por el usuario, no una política para producción.
- No hay edición ni anulación de compras registradas.
- El repositorio es local; publicarlo en GitHub queda a cargo del responsable de
  la entrega (ver el guion del video).
# boletas_app
