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
La pestaña activa se distingue por color y subrayado inferior. `Cerrar sesión`
conserva su acción, pero tiene jerarquía secundaria: está separada de la
navegación principal por un margen automático y un divisor, sin cambiar su
`data-testid`, su rol ni sus atributos ARIA. Las pestañas se pueden recorrer con
`Tab` y activar con `Enter` o `Espacio`.

## RI-03 — Pestaña Eventos (panel operativo)

**Composición cinematográfica:** el carrusel usa una escena panorámica de paneles
verticales: la tarjeta activa queda al centro a escala completa, con mayor iluminación
y contraste, mientras que la anterior y la siguiente se muestran detrás, desplazadas,
transparentes y con una leve inclinación. El escenario combina navy, violeta, negro,
reflejos y degradados; el título editorial se mantiene grande y en alto contraste.
Las tarjetas laterales son clickeables y las flechas mantienen el control principal.
En móvil se muestra la activa a ancho completo y la leyenda pasa debajo del afiche para
evitar solapamientos. El contenedor del carrusel no pinta un fondo ni un marco propio:
quedan visibles únicamente los afiches y sus controles.

| Elemento | Descripción |
| --- | --- |
| Cabecera | Antetítulo `Panel operativo`, titular en dos tonos `Próximos conciertos` sobre filete dorado a la izquierda y línea de ayuda |
| Afiche | Póster a sangre con el SVG local del concierto, con velo de contraste y altura `clamp(360px, 48vh, 470px)` en escritorio |
| Antetítulo del póster | Micro-etiqueta `Próximo concierto` con regla corta |
| Titular del póster | Nombre real del concierto en mayúsculas, dos tonos: el último bloque de palabras en dorado |
| Rail de datos | Fecha real, recinto y precio por boleta, separados por filetes finos |
| Botón `Comprar` | Dorado plano con chevron; salta a la pestaña de compra con ese evento ya seleccionado |
| Flechas | Anterior y siguiente, rectangulares con filete dorado sobre los laterales del afiche |
| Puntos | Barras rectas arriba a la derecha, una por concierto; indican la posición actual |
| Resumen operativo | Lista vertical de tarjetas horizontales tipo pill, transparentes y con borde sutil, con miniatura cuadrada redondeada a la izquierda, valor y etiqueta en el centro, y chevron discreto a la derecha; conserva eventos próximos, compras registradas y boletas vendidas |
| Selección rápida | Una tarjeta tipo póster por evento cargado, con franja de afiche, nombre en mayúsculas, fecha y recinto reales; la activa es el bloque relleno de dorado |

**Datos del resumen:** se calculan únicamente con las colecciones `events` y
`sales` que ya carga la aplicación. Eventos próximos corresponde a la cantidad de
eventos recibidos; compras registradas, al número de ventas; boletas vendidas, a
la suma de sus cantidades. El resumen se actualiza después de cada compra. No se
muestran ingresos, capacidad ni otros datos que el servidor no suministra.

**Comportamiento del carrusel:** avance automático cada 6 segundos; se pausa al
pasar el mouse o al enfocar un control; responde a las flechas del teclado; el
ciclo es circular. Los accesos rápidos, los puntos y las flechas mantienen
sincronizada la selección. Se garantizan al menos 3 conciertos con fechas
próximas. En pantallas angostas, los accesos rápidos forman una fila con
desplazamiento horizontal propio.

**Composición adaptativa:** bajo 560 px la leyenda deja de superponerse al
afiche: el póster queda arriba y los datos pasan a un rail plano debajo, de modo
que el titular nunca se solapa con la imagen ni con las flechas. El resumen deja
de solaparse en el mismo punto de quiebre.

## RI-04 — Pestaña Comprar boletas

Dos bloques lado a lado en escritorio ancho y apilados desde 1180 px: el
formulario a la izquierda y el panel de compras a la derecha.

### Formulario

El formulario conserva todos sus campos, identificadores, nombres, validaciones y
el mismo envío a la API. Se organiza visualmente en tres secciones siempre
visibles —`Paso 1 · Cliente`, `Paso 2 · Entradas` y `Paso 3 · Pago`— con marcadores
numerados rectangulares y filete dorado a la izquierda de cada bloque. No es un
asistente: ningún paso oculta los demás ni cambia la habilitación progresiva de
los medios de pago.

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
tabla, el total de boletas vendidas en un bloque relleno de dorado con texto
navy. Sin compras, se muestra `Todavía no hay compras registradas.` La tabla
conserva sus seis columnas y sus `data-testid`, con cabecera en micro-etiqueta
dorada. En escritorio tiene ancho suficiente para mostrar Total sin recortes; en
pantallas angostas usa desplazamiento horizontal intencional dentro de una
región enfocable, con una indicación visible, sin eliminar información ni
desbordar la página.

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

### Tarjetas de la pestaña de compra

Las dos tarjetas de la pestaña de compra (datos de la compra y compras registradas)
usan el vidrio de la pantalla de acceso: fondo semitransparente con desenfoque del
fondo de concierto, borde claro de un píxel, esquinas redondeadas de 14 px y sombra
difusa. La tabla y el bloque de medios de pago acompañan el redondeo para no
cortarse. Sin soporte de `backdrop-filter`, las tarjetas caen a superficie casi
opaca. Contraste medido sobre píxeles capturados: título 13.7:1, ayuda 7.1:1,
micro-etiqueta de paso 6.3:1, celda de tabla 15.9:1 y etiqueta sobre la banda
dorada 10.8:1.

## Requisitos visuales

| Aspecto | Decisión |
| --- | --- |
| Dirección | Editorial deportiva reinterpretada para conciertos (S9): carteles, botones y tipografía; sin escudos, jugadores, patrocinadores ni contenido futbolístico |
| Paleta | Navy profundo por capas (`--bg-deep`, `--navy`, `--navy-raised`), filetes dorados finos y acento eléctrico como brillo y selección de texto |
| Superficies | Planas, con esquinas de 0 a 3 px, filete de 1 px y sin elevación por sombra; los bloques clave llevan filete dorado de 2–3 px a la izquierda |
| Composición | Una pieza de acento rellena de dorado por vista: el acceso rápido activo en Eventos y el bloque de totales en Compra; paneles del carrusel separados del resumen operativo |
| Tipografía | Titulares y micro-etiquetas en la sans geométrica del sistema (`--font-geometric`, peso 700–800, mayúsculas, interlineado ajustado); cuerpo en `--font`; serif sólo en el panel de marca del login |
| Micro-etiquetas | Mayúsculas de 0.58–0.64 rem con tracking de 0.16–0.26 em como antetítulos, marcadores de sección y texto de botón |
| Botones | Primario dorado plano con chevron; secundario transparente con filete dorado; deshabilitado como secundario atenuado |
| Color de error | Rojo con fondo tenue y borde lateral |
| Color de confirmación | Verde con fondo tenue y borde lateral |
| Recursos | Sólo los SVG locales de `public/assets` y la foto de boletas; sin fuentes, imágenes ni CDN remotos |
| Contraste | Verificado con valores computados: sobre el póster, el peor caso da 18.04:1 (titular blanco), 11.48:1 (dorado) y 16.52:1 (valor del rail); los filetes de campo dan 3.23:1 sobre la tarjeta |
| Estados | Todo control interactivo tiene estado de foco visible, de deshabilitado y de hover; el color nunca es la única señal |
| Adaptabilidad | Formulario y compras lado a lado en escritorio ancho; una columna desde 1180 px; bajo 560 px la leyenda del póster deja de superponerse y tabla y accesos usan desplazamiento horizontal propio |
| Movimiento reducido | `prefers-reduced-motion` prácticamente elimina animaciones y transiciones, incluidos el carrusel, los paneles y los accesos rápidos |

## Accesibilidad

| Requisito | Implementación |
| --- | --- |
| Pestañas anunciadas | `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls` |
| Mensajes anunciados | `role="alert"` para errores y `role="status"` para confirmaciones |
| Formularios etiquetados | Cada campo tiene `<label for>` asociado |
| Navegación por teclado | Pestañas y carrusel operables sin mouse |
| Texto alternativo | Cada afiche del carrusel tiene `alt` con el nombre del concierto; las miniaturas de los accesos rápidos son decorativas (`alt` vacío y contenedor `aria-hidden`) porque el nombre ya está en texto |
| Rail de datos | Etiquetas visibles (`Fecha`, `Recinto`, `Boleta`) junto a cada valor, sin depender del color |
| Chevron decorativo | El chevron de los botones va en un `span` con `aria-hidden`, así el nombre accesible sigue siendo `Comprar` o `Registrar compra` |
| Contenido oculto | `hidden` para paneles inactivos; `sr-only` para texto solo de lectores |
| Resumen etiquetado | Lista de descripción con un término visible asociado a cada valor operativo |
| Tabla desplazable | Región con nombre accesible y foco de teclado; el desplazamiento no sacrifica columnas |
| Contraste no textual | Los bordes que identifican campos, opciones de pago y `fieldset` usan `--field-rule` (3.23:1 sobre la tarjeta); los filetes decorativos nunca son la única señal de un control |

## Estados posibles de la interfaz de login

| Estado | Disparador | Qué ve el operario |
| --- | --- | --- |
| Inicial | Se abre la ventana | Formulario vacío |
| Enviando | Clic en `Ingresar` | Botón deshabilitado con `Ingresando…` |
| Autenticado | Credenciales correctas | Se abre la ventana principal |
| Rechazado | Credenciales incorrectas | Mensaje de error; sigue en el login |
| Incompleto | Campos vacíos | Mensaje de campos obligatorios; sigue en el login |
| Cuenta creada | Autorregistro correcto | Aviso verde de confirmación; sigue pidiendo credenciales |
