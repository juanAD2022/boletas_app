# Requerimientos de interfaz — Venta de boletas

Caso de estudio B. Documento de entrega del requisito 3.
Describe qué ve y qué puede hacer el operario en pantalla.

## Mapa de pantallas

```
┌──────────────────────────┐   credenciales válidas   ┌───────────────────────────────────────┐
│  Ventana 1: Login        │ ───────────────────────► │  Ventana 2: Ventana principal         │
│  Usuario / Contraseña    │                          │  [Eventos] [Comprar boletas] [Cerrar]  │
└──────────────────────────┘ ◄─────────────────────── └───────────────────────────────────────┘
                                Cerrar sesión
```

| Pantalla | Archivo | Requisito de origen |
| --- | --- | --- |
| Ventana 1 — Login | `public/index.html` | S1 |
| Pantalla de autorregistro | `public/register.html` | S8, S8a |
| Ventana 2 — Ventana principal | `public/app.html` | S2, S3, S4 |

Desde el pie del login, el enlace `Crear una` abre el autorregistro. Al terminar,
la pantalla vuelve al login con una confirmación y la persona inicia sesión.

## RI-01 — Ventana de login

**Estilo de campos:** los campos no tienen caja cerrada. Muestran sólo una línea
inferior sólida, la etiqueta alineada a la izquierda por encima de esa línea y un
icono sólido a la derecha. Al enfocar, la línea pasa al color de acento y se
duplica en grosor, de modo que el foco de teclado sigue siendo visible sin caja.

**Jerarquía:** título centrado en negrita con una sans-serif geométrica,
subtítulo centrado y el control compacto `Recordarme` entre los campos y el botón.
La opción `¿Olvidaste la contraseña?` no se muestra porque la aplicación no tiene
un flujo de recuperación implementado.

| Elemento | Tipo | Comportamiento |
| --- | --- | --- |
| Fondo de pantalla | imagen | Foto de boletas de concierto a pantalla completa con velo oscuro y tinte azul; queda detrás de todo |
| Titular de marca | texto | `La próxima noche empieza acá.` con la segunda frase en acento; refuerza el motivo de las boletas |
| Logotipo "Boletas" | marca | Identifica la aplicación, dentro de la tarjeta del formulario |
| Título `Iniciar sesión` | encabezado | — |
| Campo `Usuario` | texto, línea inferior | Foco inicial; etiqueta arriba a la izquierda e icono sólido de persona a la derecha |
| Campo `Contraseña` | contraseña, línea inferior | Los caracteres no se muestran; icono sólido de candado a la derecha |
| Control `Recordarme` | casilla | Extiende la sesión a 30 días; sin marcar, vence con la jornada (8 horas) |
| Botón `Ingresar` | envío | Ancho completo, esquinas apenas redondeadas; durante el envío se deshabilita y muestra `Ingresando…` |
| Mensaje de error | alerta | Aparece sobre el botón, con borde y color de error; los campos vacíos quedan marcados |
| Confirmación de cuenta creada | estado | Aviso verde con `role="status"`: `Cuenta creada. Iniciá sesión con tu nuevo usuario.` |
| Pie de la tarjeta | enlace | `¿No tenés cuenta? Crear una`, con `Crear una` en negrita y enlace a `register.html` |

**Comportamiento:** con credenciales correctas, la segunda ventana se abre
automáticamente, sin pasos intermedios. Con credenciales incorrectas, el
operario permanece en el login con el mensaje `Usuario o contraseña incorrectos`
y la contraseña queda seleccionada para volver a escribir.

**Campos vacíos:** el mensaje es `Usuario y contraseña son obligatorios` y el
foco pasa al primer campo vacío. No se envía nada al servidor.

**Composición:** la fotografía de boletas cubre toda la pantalla. Sobre ella se
apoyan dos columnas: a la izquierda el titular de marca, a la derecha la tarjeta
del formulario. El corte entre ambas se marca con una línea punteada en acento,
como la perforación de un boleto.

**Contenedor translúcido:** la tarjeta del formulario tiene fondo
semitransparente y un desenfoque marcado del fondo (`backdrop-filter: blur(26px)
saturate(130%)`), de modo que las siluetas de las boletas se adivinan detrás. Una
sombra difusa exterior le da profundidad. Los campos de entrada conservan una
superficie propia más opaca para que el texto escrito mantenga contraste
estable, y el texto secundario usa un tono aclarado sobre el vidrio. Donde el
navegador no soporta `backdrop-filter`, la tarjeta se vuelve opaca.

**Pantallas angostas (menos de 860 px):** la composición pasa a una columna. La
línea de marca queda arriba, la tarjeta del formulario ocupa el ancho disponible
con el mismo vidrio desenfocado —un poco más opaco para compensar la menor
superficie— y el campo de usuario conserva el foco inicial con áreas táctiles
cómodas.

## RI-02 — Barra superior y pestañas

| Elemento | Descripción |
| --- | --- |
| Barra superior | Logotipo a la izquierda y `Sesión: Operario` a la derecha |
| Pestaña 1 | `Eventos` — activa al entrar |
| Pestaña 2 | `Comprar boletas` — formulario de compra |
| Pestaña 3 | `Cerrar sesión` — acción, no panel |

Las tres pestañas están siempre en la parte superior, en el orden del enunciado.
La pestaña activa se distingue por color y subrayado inferior. Se pueden recorrer
con `Tab` y activar con `Enter` o `Espacio`.

## RI-03 — Pestaña Eventos (carrusel)

| Elemento | Descripción |
| --- | --- |
| Título | `Próximos conciertos`, con una línea de ayuda |
| Afiche | Imagen de fondo del concierto, ocupa el ancho completo |
| Leyenda | Nombre del concierto, recinto, fecha en formato largo y precio por boleta |
| Botón `Comprar` | Salta a la pestaña de compra con ese evento ya seleccionado |
| Flechas | Anterior y siguiente, sobre los laterales |
| Puntos | Uno por concierto, indican la posición actual |

**Comportamiento:** avance automático cada 6 segundos; se pausa al pasar el
mouse o al enfocar un control; responde a las flechas del teclado; el ciclo es
circular. Se garantizan al menos 3 conciertos con fechas próximas.

## RI-04 — Pestaña Comprar boletas

Dos bloques lado a lado en escritorio y apilados en pantallas angostas: el
formulario a la izquierda y el panel de compras a la derecha.

### Formulario

| Campo | Tipo | Obligatorio | Validación | Mensaje de error |
| --- | --- | --- | --- | --- |
| Primer nombre | texto | Sí | 1 a 60 caracteres | `El campo nombre es obligatorio` |
| Primer apellido | texto | Sí | 1 a 60 caracteres | `El campo apellido es obligatorio` |
| Cédula | texto numérico | Sí | 5 a 12 dígitos | `La cédula debe tener entre 5 y 12 dígitos` |
| Evento | lista | Sí | evento existente y próximo | `Tenés que seleccionar un evento` |
| Cantidad de boletas | lista | Sí | 1, 2 o 3 | `La cantidad de boletas debe estar entre 1 y 3` |
| Medio de pago | lista de opciones | Sí | débito, crédito o punto de venta | `El medio de pago seleccionado no es válido` |

**Habilitación progresiva (S3):** mientras el registro esté incompleto, los tres
medios de pago aparecen deshabilitados y se muestra la indicación
`Completá nombre, apellido, cédula, evento y cantidad para habilitar las formas de pago.`
Al completarse el registro, la lista se habilita. El botón `Registrar compra`
permanece deshabilitado hasta que haya un medio de pago elegido.

**Aviso de cupo:** al escribir una cédula válida, debajo del campo aparece
cuántas boletas acumula y cuántas le quedan. Si pide más de las disponibles, la
cantidad se ajusta y el aviso lo dice explícitamente:
`Ajustamos la cantidad a 1 boleta(s): es lo máximo que le queda disponible a esta cédula.`
Si no le queda ninguna:
`Esta cédula ya alcanzó el máximo de 3 boletas.` y el formulario no permite
enviar.

**Confirmación:** al registrar, el formulario se limpia y aparece en verde
`Compra registrada: <n> boleta(s) para <evento> a nombre de <nombre> <apellido>.`

**Rechazo:** si el servidor rechaza la compra, aparece en rojo el mensaje
correspondiente y la cantidad y el cupo se actualizan.

### Panel de compras

| Columna | Contenido |
| --- | --- |
| Cliente | Nombre y apellido, con fecha y hora de registro debajo |
| Cédula | Documento del cliente |
| Evento | Nombre del concierto |
| Boletas | Cantidad comprada |
| Pago | Medio de pago elegido, como etiqueta |
| Total | Monto en pesos colombianos, alineado a la derecha |

El encabezado muestra la cantidad de compras en una etiqueta y, debajo de la
tabla, el total de boletas vendidas. Sin compras, se muestra
`Todavía no hay compras registradas.`

## RI-05 — Pestaña Cerrar sesión

No muestra panel: al hacer clic destruye la sesión del servidor y vuelve a la
ventana de login. Después de cerrar sesión, escribir la dirección de la ventana
principal en el navegador devuelve al login.

## RI-06 — Pantalla de autorregistro

Reutiliza la composición del login: fotografía de boletas a pantalla completa,
dos columnas con separador punteado, tarjeta de vidrio, marca y título centrado
en negrita. Los campos usan línea inferior sólida e iconos de persona y candado;
no agrega fuentes, imágenes ni recursos remotos.

| Elemento | Tipo | Comportamiento |
| --- | --- | --- |
| Título `Crear cuenta` | encabezado | Identifica el alta pública de operarios |
| Campo `Usuario` | texto | Entre 3 y 32 caracteres; admite letras, números, punto, guion y guion bajo |
| Campo `Contraseña` | contraseña | Mínimo 8 caracteres; no se muestra el contenido |
| Campo `Repetir contraseña` | contraseña | Debe coincidir con la contraseña antes de enviar |
| Botón `Crear cuenta` | envío | Ancho completo; durante el alta se deshabilita y muestra `Creando cuenta…` |
| Mensaje de error | alerta | Usa el mismo estilo rojo del login y muestra el mensaje del servidor |
| Enlace `Iniciar sesión` | navegación | Vuelve al login si la persona ya tiene cuenta |

Las contraseñas distintas muestran `Las contraseñas no coinciden` y marcan la
confirmación como inválida sin enviar el formulario. Una contraseña corta muestra
`La contraseña debe tener al menos 8 caracteres`. Tras un alta correcta se abre
`/index.html?registered=1`, donde el aviso verde con `role="status"` confirma la
creación; la cuenta no queda autenticada automáticamente.

**Privacidad:** la decisión S8a otorga acceso inmediato a todas las compras y
cédulas a cualquier cuenta creada desde esta pantalla. Es un riesgo aceptado para
este caso de estudio, no una configuración recomendada para exposición pública.

## Requisitos visuales

| Aspecto | Decisión |
| --- | --- |
| Paleta | Fondo oscuro azul-noche, superficies elevadas y acento dorado (entradas de concierto) |
| Color de error | Rojo con fondo tenue y borde lateral |
| Color de confirmación | Verde con fondo tenue y borde lateral |
| Tipografía | Serif para títulos, sans-serif del sistema para el resto |
| Contraste | Texto claro sobre fondo oscuro, con contraste suficiente para lectura prolongada |
| Estados | Todo control interactivo tiene estado de foco visible, de deshabilitado y de hover |
| Adaptabilidad | Escritorio desde 1280 px; una columna por debajo de 900 px; tabla con desplazamiento horizontal |

## Accesibilidad

| Requisito | Implementación |
| --- | --- |
| Pestañas anunciadas | `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls` |
| Mensajes anunciados | `role="alert"` para errores y `role="status"` para confirmaciones |
| Formularios etiquetados | Cada campo tiene `<label for>` asociado |
| Navegación por teclado | Pestañas y carrusel operables sin mouse |
| Texto alternativo | Cada afiche tiene `alt` con el nombre del concierto |
| Contenido oculto | `hidden` para paneles inactivos; `sr-only` para texto solo de lectores |

## Estados posibles de la interfaz de login

| Estado | Disparador | Qué ve el operario |
| --- | --- | --- |
| Inicial | Se abre la ventana | Formulario vacío |
| Enviando | Clic en `Ingresar` | Botón deshabilitado con `Ingresando…` |
| Autenticado | Credenciales correctas | Se abre la ventana principal |
| Rechazado | Credenciales incorrectas | Mensaje de error; sigue en el login |
| Incompleto | Campos vacíos | Mensaje de campos obligatorios; sigue en el login |
| Cuenta creada | Autorregistro correcto | Aviso verde de confirmación; sigue pidiendo credenciales |
