# Requerimientos funcionales — Venta de boletas

Caso de estudio B. Documento de entrega del requisito 3.
Trazabilidad: cada requerimiento cita el spec de origen (`S#`, ver
`odd/tasks/venta-boletas.md`) y el test que lo verifica.

## Actores

| Actor | Descripción | Acceso |
| --- | --- | --- |
| Operario | Cuenta que registra ventas y consulta todas las compras | Requiere sesión iniciada |
| Visitante | Persona que crea una cuenta de operario mediante autorregistro | Accede únicamente al alta pública; después inicia sesión |
| Cliente | Persona que compra boletas; sus datos los carga el operario | No accede al sistema |

## Módulo de acceso

### RF-01 — Iniciar sesión

| | |
| --- | --- |
| **Origen** | S1 |
| **Descripción** | El sistema debe presentar una ventana de login con los campos Usuario y Contraseña. Con las credenciales del operario (`Operario` / `Caliventas`) debe abrir automáticamente la segunda ventana. |
| **Entrada** | usuario, contraseña |
| **Salida correcta** | HTTP 200, cookie de sesión `boletas.sid` y redirección automática a la ventana principal |
| **Salida incorrecta** | HTTP 401 con el mensaje `Usuario o contraseña incorrectos`; el usuario permanece en la ventana de login |
| **Verificación** | `test/login.test.js` y `e2e/login.spec.js` |

### RF-02 — Validar campos obligatorios del login

| | |
| --- | --- |
| **Origen** | S1 |
| **Descripción** | Si el usuario o la contraseña están vacíos, el sistema no debe consultar credenciales ni abrir sesión. |
| **Salida** | HTTP 400 con el mensaje `Usuario y contraseña son obligatorios` |
| **Verificación** | `test/login.test.js` y `e2e/login.spec.js` |

### RF-03 — Cerrar sesión

| | |
| --- | --- |
| **Origen** | S4 |
| **Descripción** | La tercera pestaña se llama `Cerrar sesión`. Al hacer clic, el sistema destruye la sesión del servidor y devuelve al login. |
| **Salida** | HTTP 204 y redirección a la ventana de login; la ventana principal deja de ser accesible |
| **Verificación** | `test/login.test.js` (logout) y `e2e/login.spec.js` |

### RF-04 — Proteger la segunda ventana

| | |
| --- | --- |
| **Origen** | S1, S4 |
| **Descripción** | Ninguna ruta de negocio ni la ventana principal deben mostrarse sin sesión iniciada. La validación ocurre en el servidor, no solo en el navegador. |
| **Salida** | HTTP 401 `Sesión no iniciada` en la API; redirección al login en la interfaz |
| **Verificación** | `test/login.test.js`, `e2e/login.spec.js` |

## Módulo de eventos

### RF-05 — Mostrar el carrusel de conciertos próximos

| | |
| --- | --- |
| **Origen** | S2 |
| **Descripción** | La primera pestaña se llama `Eventos`. Al seleccionarla debe mostrar un carrusel de imágenes con un mínimo de 3 conciertos con fechas próximas. |
| **Datos por concierto** | nombre, recinto, fecha, precio por boleta e imagen (afiche) |
| **Comportamiento** | avance automático cada 6 segundos, flechas anterior/siguiente, puntos de navegación y botón `Comprar` por concierto |
| **Datos iniciales** | 4 conciertos sembrados con fechas relativas al día de instalación |
| **Verificación** | `test/sales.test.js` (al menos 3 conciertos con fecha futura) y `e2e/app.spec.js` (4 slides visibles) |

## Módulo de compra

### RF-06 — Registrar los datos del cliente

| | |
| --- | --- |
| **Origen** | S3, S3a |
| **Descripción** | La segunda pestaña habilita un formulario con primer nombre, primer apellido, cédula, selección de evento y cantidad de boletas. |
| **Validaciones** | nombre y apellido obligatorios (máximo 60 caracteres); cédula obligatoria de 5 a 12 dígitos; evento existente; cantidad entera entre 1 y 3 |
| **Salida incorrecta** | HTTP 400 con el mensaje específico del campo y sin guardar nada |
| **Verificación** | `test/sales.test.js` |

### RF-07 — Aplicar el límite de 3 boletas por cédula

| | |
| --- | --- |
| **Origen** | S3, S3a |
| **Descripción** | Por criterios internos de la organización, una cédula registrada puede comprar como máximo 3 boletas **en total**, sumando todas sus compras, sin importar el evento. |
| **Regla** | `SUM(quantity) WHERE cedula = ? + cantidad solicitada <= 3` |
| **Salida al superar el límite** | HTTP 409 con el mensaje `La cédula <n> ya registró <n> boleta(s); el máximo es 3 por cédula.` y el campo `remaining` con las boletas disponibles |
| **Atomicidad** | la validación y el insert ocurren en una única transacción `BEGIN IMMEDIATE` |
| **Verificación** | `test/sales.test.js` (2+2 rechazado, 3+1 rechazado, cédulas independientes, compras simultáneas) y `e2e/app.spec.js` |

### RF-08 — Consultar las boletas disponibles de una cédula

| | |
| --- | --- |
| **Origen** | S3a |
| **Descripción** | Antes de enviar el formulario, el sistema informa cuántas boletas acumula la cédula ingresada y cuántas le quedan. Si la cantidad pedida supera lo disponible, se ajusta y se avisa explícitamente. |
| **Salida** | `{ used, remaining }` y aviso en la interfaz |
| **Verificación** | `test/sales.test.js` (endpoint de uso) y `e2e/app.spec.js` (ajuste visible) |

### RF-09 — Elegir el medio de pago

| | |
| --- | --- |
| **Origen** | S3 |
| **Descripción** | Al completar el registro, se habilita una lista para escoger entre tarjeta débito, tarjeta de crédito o punto de venta en físico. |
| **Comportamiento** | las tres opciones están deshabilitadas hasta que el registro esté completo; el botón de envío queda deshabilitado hasta elegir un medio de pago |
| **Verificación** | `e2e/app.spec.js` y `test/sales.test.js` (medio de pago inválido rechazado) |

### RF-10 — Enviar la información de la compra al área de compras

| | |
| --- | --- |
| **Origen** | S3 |
| **Descripción** | Toda compra registrada debe pasar al panel `Compras registradas`, donde figura cliente, cédula, evento, cantidad de boletas, medio de pago y total. |
| **Comportamiento** | el panel se actualiza al registrar cada compra y muestra el acumulado de boletas vendidas |
| **Verificación** | `test/sales.test.js` y `e2e/app.spec.js` |

### RF-11 — Calcular el total de la compra

| | |
| --- | --- |
| **Origen** | S3 |
| **Descripción** | El total se calcula en el servidor como precio del evento por cantidad de boletas, y se muestra en pesos colombianos. |
| **Verificación** | `test/sales.test.js` (`totalCents = priceCents * quantity`) |

### RF-12 — Autorregistrar una cuenta de operario

| | |
| --- | --- |
| **Origen** | S8, S8a |
| **Descripción** | Cualquier visitante puede crear una cuenta desde el login, sin aprobación. La cuenta queda activa de inmediato con los mismos permisos que `Operario`, incluida la lectura de todas las compras y sus cédulas. |
| **Entrada** | JSON `{ username, password }` en `POST /api/auth/register`, sin sesión previa |
| **Validaciones** | usuario recortado de 3 a 32 caracteres, con letras, números, punto, guion o guion bajo; contraseña de al menos 8 caracteres |
| **Salida correcta** | HTTP 201 `{ created: true, username }`, contraseña almacenada con `scrypt` y sin cookie de sesión; la persona inicia sesión deliberadamente después |
| **Salidas incorrectas** | HTTP 400 con `field` para datos inválidos; HTTP 409 para usuario duplicado; HTTP 429 al superar 5 intentos por IP en 10 minutos |
| **Verificación** | `test/register.test.js` y `e2e/register.spec.js` |

**Riesgo de privacidad aceptado:** al ser público y otorgar acceso total, este alta
permite que cualquier persona lea todas las ventas y las cédulas almacenadas. No
es una política adecuada para un despliegue público real sin cambiar esa decisión.

## Resumen de trazabilidad

| Spec | Requerimientos | Tests |
| --- | --- | --- |
| S1 | RF-01, RF-02, RF-04 | `test/login.test.js`, `e2e/login.spec.js` |
| S2 | RF-05 | `test/sales.test.js`, `e2e/app.spec.js` |
| S3 | RF-06, RF-09, RF-10, RF-11 | `test/sales.test.js`, `e2e/app.spec.js` |
| S3a | RF-07, RF-08 | `test/sales.test.js`, `e2e/app.spec.js` |
| S4 | RF-03, RF-04 | `test/login.test.js`, `e2e/login.spec.js` |
| S5 | RF-01 a RF-04 | `test/login.test.js`, `e2e/login.spec.js` |
| S8, S8a | RF-12 | `test/register.test.js`, `e2e/register.spec.js` |
