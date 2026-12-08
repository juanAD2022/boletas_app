# Requerimientos no funcionales — Venta de boletas

Caso de estudio B. Documento de entrega del requisito 3.

## Arquitectura y separación de responsabilidades (S6)

### RNF-01 — Separar interfaz, lógica de negocio y datos

| | |
| --- | --- |
| **Requisito** | Cada responsabilidad vive en su propia capa y en su propio lenguaje, tal como lo pide el enunciado (HTML, CSS, JS, Node, Test). |
| **Implementación** | `public/` (HTML y CSS) · `public/js/` (JS del navegador) · `src/routes/` (HTTP) · `src/services/` (reglas de negocio) · `src/db/` (persistencia) · `test/` y `e2e/` (pruebas) |
| **Verificación** | `src/app.js` no contiene reglas de negocio; `src/services/sales.js` no conoce HTTP; `src/db/` no conoce Express |

### RNF-02 — Aplicación testeable sin abrir el servidor real

| | |
| --- | --- |
| **Requisito** | La app debe poder instanciarse en un puerto efímero con una base de datos aislada. |
| **Implementación** | `createApp()` devuelve la app sin escuchar; `server.js` es el único que hace `listen` |
| **Verificación** | `test/helpers.js` levanta cada suite con base `:memory:` |

## Seguridad

### RNF-03 — Validar en el servidor, no en el navegador

| | |
| --- | --- |
| **Requisito** | Un usuario no debe poder saltear el login ni el límite de boletas manipulando el JavaScript del cliente. |
| **Implementación** | sesión de Express, guard `requireAuth` en todas las rutas de negocio y la regla de negocio dentro de `createSale` |
| **Verificación** | `test/login.test.js` (401 sin sesión) y `test/sales.test.js` (409 por límite) |

### RNF-04 — No almacenar contraseñas en texto plano

| | |
| --- | --- |
| **Requisito** | La contraseña del operario no debe guardarse ni devolverse en claro. |
| **Implementación** | hash `scrypt` con salt aleatorio de 16 bytes (`node:crypto`) y comparación de tiempo constante |
| **Verificación** | `test/login.test.js` y `test/register.test.js` (las respuestas no contienen la contraseña; el alta persiste solo el hash) |

### RNF-05 — Sesión con cookie httpOnly

| | |
| --- | --- |
| **Requisito** | El identificador de sesión no debe quedar accesible desde JavaScript del navegador. |
| **Implementación** | cookie `boletas.sid` con `httpOnly: true` y `sameSite: 'lax'`, vencimiento de 8 horas |

### RNF-06 — Proteger la base contra datos inválidos

| | |
| --- | --- |
| **Requisito** | La base debe rechazar cantidades y referencias inválidas aunque la validación de la aplicación fallara. |
| **Implementación** | `CHECK (quantity BETWEEN 1 AND 3)`, `CHECK (price_cents > 0)`, claves foráneas activas (`PRAGMA foreign_keys = ON`) y `NOT NULL` en las columnas obligatorias |

### RNF-19 — Limitar los intentos de autorregistro

| | |
| --- | --- |
| **Requisito** | Cada IP puede realizar como máximo 5 intentos de registro, exitosos o rechazados, dentro de una ventana de 10 minutos. |
| **Implementación** | Mapa en memoria dentro de `createAuthRouter`; el estado pertenece a cada instancia de la aplicación y no se comparte entre tests o procesos. El sexto intento responde HTTP 429 con un mensaje en español. |
| **Verificación** | `test/register.test.js` (cinco altas permitidas, sexto intento rechazado sin crear fila y segunda instancia sin contador heredado) |

## Integridad del negocio

### RNF-07 — Consistencia ante compras simultáneas

| | |
| --- | --- |
| **Requisito** | Dos compras simultáneas de la misma cédula no pueden superar el tope de 3 boletas. |
| **Implementación** | lectura del acumulado y escritura dentro de una transacción `BEGIN IMMEDIATE` |
| **Verificación** | `test/sales.test.js` (dos peticiones en paralelo: una 201 y una 409; el total nunca supera 3) |

## Rendimiento y recursos

### RNF-08 — Respuesta rápida en uso normal

| | |
| --- | --- |
| **Requisito** | Las operaciones de la aplicación deben responder en menos de 1 segundo con el volumen de una ventanilla de venta. |
| **Implementación** | consultas indexadas (`idx_sales_cedula`, `idx_sales_event`), SQLite en modo WAL y sin dependencias pesadas |
| **Medición** | la suite completa de backend (19 pruebas, 20 conexiones reales) corre en menos de 1 segundo |

### RNF-09 — Bajo peso de instalación

| | |
| --- | --- |
| **Requisito** | El proyecto debe instalarse y correr sin compilar módulos nativos ni depender de servicios externos. |
| **Implementación** | SQLite a través de `node:sqlite` (incluido en Node 22), afiches en SVG locales y sin CDN ni fuentes remotas |
| **Dependencias de ejecución** | `express` y `express-session`, nada más |

## Mantenibilidad

### RNF-10 — Código legible y con nombres del dominio

| | |
| --- | --- |
| **Requisito** | El código debe ser entendible por otro desarrollador sin explicaciones externas. |
| **Implementación** | funciones cortas con una sola responsabilidad, nombres en inglés para el código y en español para todo lo que ve el usuario, comentarios solo donde explican el *por qué* |

### RNF-11 — Esquema versionado e idempotente

| | |
| --- | --- |
| **Requisito** | Reiniciar la aplicación no debe duplicar ni perder datos. |
| **Implementación** | `src/db/schema.sql` con `CREATE TABLE IF NOT EXISTS` y seed idempotente que solo carga conciertos si la tabla está vacía |

### RNF-12 — Mensajes de error accionables

| | |
| --- | --- |
| **Requisito** | Todo rechazo debe explicar qué pasó y qué puede hacer el operario. |
| **Implementación** | mensajes en español que indican el campo y la acción esperada, por ejemplo `La cédula 10203040 ya registró 2 boleta(s); el máximo es 3 por cédula.` |

## Usabilidad y accesibilidad

### RNF-13 — Interfaz operable con teclado y lectores de pantalla

| | |
| --- | --- |
| **Requisito** | La navegación principal debe funcionar sin mouse y anunciarse correctamente. |
| **Implementación** | pestañas con `role="tab"`, `aria-selected` y `tabindex`; carrusel navegable con flechas del teclado; mensajes con `role="alert"` y `role="status"`; etiquetas asociadas a cada campo |

### RNF-14 — Diseño adaptable

| | |
| --- | --- |
| **Requisito** | La interfaz debe ser usable en pantallas de escritorio y de ventanilla táctil. |
| **Implementación** | layout fluido con `clamp()`, grillas que colapsan a una columna por debajo de 900 px y tabla con desplazamiento horizontal |

### RNF-15 — Idioma y formato local

| | |
| --- | --- |
| **Requisito** | Toda la interfaz debe estar en español y con formato de moneda y fecha local. |
| **Implementación** | `Intl.NumberFormat('es-CO', { currency: 'COP' })` y `Intl.DateTimeFormat('es-CO')` |

## Portabilidad y operación

### RNF-16 — Ejecución multiplataforma

| | |
| --- | --- |
| **Requisito** | El proyecto debe correr en Linux, macOS y Windows sin cambios de código. |
| **Implementación** | Node 22 o superior, rutas resueltas con `node:path` y sin scripts de shell en el arranque |

### RNF-17 — Configuración por entorno

| | |
| --- | --- |
| **Requisito** | Puertos, ruta de base y credenciales iniciales deben poder cambiarse sin editar el código. |
| **Implementación** | variables `PORT`, `DATABASE_PATH`, `SESSION_SECRET`, `ADMIN_USERNAME` y `ADMIN_PASSWORD`, con valores por defecto para desarrollo |

### RNF-18 — Cierre ordenado

| | |
| --- | --- |
| **Requisito** | Al detener el proceso, las conexiones deben cerrarse sin corromper la base. |
| **Implementación** | manejo de `SIGINT` y `SIGTERM` en `src/server.js` |

## Limitaciones conocidas

| Tema | Estado | Impacto | Mitigación |
| --- | --- | --- | --- |
| `node:sqlite` es experimental en Node 22 | Aceptado | Emite `ExperimentalWarning` al arrancar; la API podría cambiar en versiones futuras | Toda la persistencia está aislada en `src/db/index.js`; migrar a `better-sqlite3` es cambiar un archivo |
| Sesión en memoria (`MemoryStore`) | Aceptado | Las sesiones se pierden al reiniciar y no se comparten entre procesos | Suficiente para una sola ventanilla; para producción se cambia el store de `express-session` |
| Credenciales por defecto | Aceptado | `Operario` / `Caliventas` quedan en el seed | Se sobreescriben con `ADMIN_USERNAME` y `ADMIN_PASSWORD` antes del primer arranque |
| Autorregistro público con acceso total | Riesgo aceptado explícitamente (S8a, L14) | Cualquier persona puede crear una cuenta y leer todas las ventas y cédulas; expone datos personales | No apto para un despliegue público real sin cambiar la política de acceso; el límite de altas por IP reduce abuso automatizado, pero no restringe la lectura |
| Servidor HTTP sin TLS | Aceptado | El tráfico no va cifrado | En despliegue real va detrás de un proxy con HTTPS y la cookie con `secure: true` |
