# Sistema de diseño — Boletas

Capturado de los orígenes del proyecto por `gentle-design` (sync del sistema de diseño).
Fuente única: `public/css/styles.css`. No hay tokens inventados: todo valor de este
documento existe en la hoja de estilos.

Sincronización de T15 (S9): el documento se generó dos veces, antes y después del
rediseño editorial del Panel operativo. Los valores de abajo son los vigentes. La hoja
declara dos familias de tokens: la base compartida (login y mensajes) y el grupo
editorial que sólo usa la vista principal (`public/app.html`).

## Colores

Tokens base (login, mensajes y texto compartido):

| Token | Valor | Uso en el proyecto |
| --- | --- | --- |
| `--bg` | `#0b0d17` | Fondo base del `body` y del degradado radial que comparte con el login |
| `--bg-soft` | `#121627` | Campos de formulario base y opciones de pago del login |
| `--surface` | `#161b2e` | Superficie base de tarjetas (login y contenido heredado) |
| `--surface-raised` | `#1d2439` | Superficie elevada base |
| `--border` | `#2a3350` | Bordes base de campos, tarjetas y separadores del login |
| `--text` | `#eef1f8` | Texto principal |
| `--muted` | `#9aa5c0` | Texto secundario, etiquetas y metadatos |
| `--accent` | `#f4c95d` | Acento dorado: acción principal, foco, precio, micro-etiquetas |
| `--accent-strong` | `#ffd979` | Hover de los botones dorados |
| `--accent-ink` | `#241c00` | Texto sobre el dorado |
| `--danger` | `#ff6b81` | Borde de error y de campo inválido |
| `--danger-soft` | `#3a1522` | Fondo de mensaje de error |
| `--ok` | `#46d39a` | Borde de confirmación |
| `--ok-soft` | `#10322a` | Fondo de mensaje de confirmación |

Tokens editoriales del Panel operativo:

| Token | Valor | Uso en el proyecto |
| --- | --- | --- |
| `--bg-deep` | `#05070e` | Base del lienzo del panel y fondo del marco del carrusel |
| `--navy` | `#070d1c` | Primera capa navy: barra de pestañas, resumen, campos, tabla, bloques de paso |
| `--navy-raised` | `#0c1526` | Superficie de las tarjetas del panel y del rail de la leyenda en móvil |
| `--navy-line` | `#1b2942` | Separadores internos (filas de tabla, borde superior de cada paso) |
| `--electric` | `#5b8cff` | Acento eléctrico: brillo del fondo, velo superior del póster, selección de texto y hover de fila |
| `--rule` | `rgba(244, 201, 93, 0.34)` | Filete dorado fino: bordes de pestañas, resumen, accesos rápidos, marco de tabla |
| `--rule-strong` | `rgba(244, 201, 93, 0.72)` | Filete reforzado: flechas del carrusel, regla del rail, opción de pago seleccionada |
| `--field-rule` | `rgba(244, 201, 93, 0.45)` | Borde de campos, opciones de pago y `fieldset` (3.23:1 sobre la tarjeta) |
| `--edge` | `3px` | Esquinas del marco del carrusel y filete del bloque activo |
| `--edge-sm` | `2px` | Esquinas de tarjetas, resumen y accesos rápidos |
| `--track-wide` | `0.26em` | Tracking de micro-etiquetas (antetítulos, labels del rail, cabecera de tabla) |
| `--track-mid` | `0.16em` | Tracking de botones, etiquetas de campo y términos del resumen |

Valores compuestos usados sin token (documentados porque aparecen en componentes):

| Valor | Dónde |
| --- | --- |
| `#1c2445` | Inicio del degradado radial del fondo del `body` |
| `#b8862b` | Fin del degradado de la marca en el login (`--accent` → `#b8862b`) |
| `#ffffff` | Titular del póster del carrusel |
| `#f2f5fb` | Valor del rail de datos del póster |
| `#cfd6e8` | Metadatos sobre el afiche (legado del carrusel base) |
| `#c3ccdf`, `#aeb8cd` | Texto secundario y etiqueta de los campos de línea del login |
| `#ffd9df`, `#c9ffe9` | Texto de los mensajes de error y de confirmación |
| `rgba(244, 201, 93, 0.45)` | Perforación punteada del login (mismo valor que `--field-rule`) |
| `rgba(244, 201, 93, 0.18)` | Anillo de foco de los campos base |
| `rgba(244, 201, 93, 0.14)` | Fondo del marcador de paso del login heredado y de la pestaña activa (inicio del degradado) |
| `rgba(244, 201, 93, 0.06)` | Hover de pestaña |
| `rgba(244, 201, 93, 0.1)` | Brillo dorado del lienzo del panel |
| `rgba(91, 140, 255, 0.16)` / `rgba(91, 140, 255, 0.38)` | Brillo navy-azul del lienzo y fondo de la selección de texto |
| `rgba(255, 255, 255, 0.014)` | Textura diagonal del lienzo del panel |
| `rgba(7, 13, 28, 0.97)` → `rgba(5, 7, 14, 0.92)` | Degradado de la barra superior |
| `rgba(7, 13, 28, 0.72)` | Fondo de la barra de pestañas |
| `rgba(244, 201, 93, 0.14)` → `rgba(244, 201, 93, 0.02)` | Degradado de la pestaña activa |
| `rgba(255, 255, 255, 0.04)` | Hover de `Cerrar sesión` |
| `rgba(4, 7, 15, 0.96)`, `0.78`, `0.18`, `0.55` | Velo horizontal del póster |
| `rgba(4, 7, 15, 0.99)`, `0.72`, `0.1` | Velo vertical del póster |
| `rgba(91, 140, 255, 0.28)` | Brillo eléctrico superior derecho del póster |
| `rgba(4, 7, 15, 0.86)` | Fondo de las flechas del carrusel |
| `rgba(4, 7, 15, 0.78)` | Fondo de la barra de puntos |
| `rgba(255, 255, 255, 0.34)` / `0.6` | Barra de punto inactiva y su hover |
| `rgba(36, 28, 0, 0.35)` | Filete bajo el afiche del acceso rápido activo |
| `rgba(36, 28, 0, 0.74)` | Metadato del acceso rápido activo |
| `rgba(36, 28, 0, 0.78)` | Término del bloque de totales |
| `rgba(91, 140, 255, 0.06)` | Hover de fila de tabla |
| `rgba(255, 255, 255, 0.32)` / `0.35` / `0.16` / `0.1` | Línea de campo, casilla, borde y luz interior del login |
| `rgba(195, 204, 223, 0.5)` | Placeholder de los campos de línea del login |
| `rgba(18, 22, 39, 0.72)` / `rgba(11, 13, 23, 0.72)` | Fondo de campos y de la casilla dentro del login |

## Tipografía

| Token | Valor | Uso en el proyecto |
| --- | --- | --- |
| `--font` | `"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` | Todo el texto de interfaz y los valores de formulario |
| `--font-display` | `Georgia, "Times New Roman", serif` | Titular del panel de marca del login (`.login-headline`) y regla base de `h1` |
| `--font-geometric` | `"Century Gothic", "Avenir Next", "Segoe UI", "Trebuchet MS", system-ui, sans-serif` | Titulares y micro-etiquetas del panel operativo, título del login (sin fuentes remotas) |

Escala observada (valores literales, sin tokens):

| Rol | Tamaño | Dónde |
| --- | --- | --- |
| Cuerpo | `16px` con `line-height: 1.5` | `body` |
| Titular del panel | `clamp(1.7rem, 4.4vw, 2.9rem)`, peso 800, geométrica, `line-height: 0.94`, mayúsculas | `.panel-title` |
| Titular del póster | `clamp(1.7rem, 4.4vw, 3rem)`, peso 800, `line-height: 0.92`, mayúsculas | `.slide-title` |
| Titular de sección del panel | `1.02rem`, peso 800, mayúsculas | `.app-main .section-head h2` |
| Título de paso | `0.95rem`, peso 800, mayúsculas | `.form-step-head h3` |
| Marcador de paso | `0.95rem`, peso 800 | `.step-number` |
| Antetítulo / micro-etiqueta | `0.64rem`, peso 700, `letter-spacing: var(--track-wide)`, mayúsculas | `.eyebrow` |
| Antetítulo del póster | `0.62rem`, peso 700, `var(--track-wide)` | `.slide-eyebrow` |
| Término del resumen | `0.62rem`, peso 700, `var(--track-mid)` | `.summary-item dt` |
| Valor del resumen | `1.6rem`, peso 800, `tabular-nums` | `.summary-item dd` |
| Etiqueta del rail del póster | `0.58rem`, peso 700, `var(--track-wide)` | `.rail-label` |
| Valor del rail del póster | `0.85rem`, peso 600 | `.rail-value` |
| Nombre del acceso rápido | `0.84rem`, peso 800, mayúsculas | `.event-shortcut-name` |
| Metadato del acceso rápido | `0.6rem`, peso 600, `letter-spacing: 0.12em`, mayúsculas | `.event-shortcut-meta` |
| Texto de botón del panel | `0.7rem`–`0.72rem`, peso 800, mayúsculas | `.btn-buy`, `.app-main .btn-primary`, `#sale-submit` |
| Etiqueta de campo del panel | `0.6rem`, peso 700, `var(--track-mid)`, mayúsculas | `.app-main label` |
| Etiqueta de paso | `0.58rem`, peso 700, `var(--track-wide)`, mayúsculas | `.step-label` |
| Leyenda de `fieldset` | `0.58rem`, peso 700, `var(--track-wide)` | `.fieldset legend` |
| Cabecera de tabla | `0.58rem`, peso 700, `var(--track-wide)`, mayúsculas | `thead th` |
| Etiqueta de estado | `0.58rem`, peso 700, `letter-spacing: 0.14em`, mayúsculas | `.badge` |
| Opciones de pago | `0.86rem` (`0.78rem` desde 700 px) | `.payment-option span`, `.payment-option label` |
| Cuerpo de tabla | `0.86rem` | `table` |
| Total destacado | `1.25rem`, peso 800, `tabular-nums` | `.total-line strong` |
| Término del total | `0.6rem`, peso 700, `var(--track-mid)`, mayúsculas | `.total-line .muted` |
| Pestaña | `0.7rem`, peso 700, `var(--track-mid)`, mayúsculas | `.tab` |
| Marca de la barra superior | `0.72rem`, peso 800, `var(--track-wide)` | `.topbar .brand` |
| Sesión de la barra superior | `0.66rem`, peso 600, `var(--track-mid)`, mayúsculas | `.topbar-user` |
| Pista de deslizamiento | `0.72rem` | `.event-shortcuts-hint` |
| Título del login | `clamp(1.45rem, 2.6vw, 1.8rem)`, peso 700, geométrica | `.login-card h1` |
| Titular del panel de marca | `clamp(1.8rem, 3.2vw, 2.6rem)`, serif, `line-height: 1.15` | `.login-headline` |
| Etiqueta de línea del login | `0.7rem`, `letter-spacing: 0.09em` | `.field-line label` |
| Marca base | `0.78rem`, peso 700, `letter-spacing: 0.14em`, mayúsculas | `.brand` |
| Antetítulo del login | `0.78rem`, peso 700, `letter-spacing: 0.14em` | `.login-eyebrow` |
| Texto secundario | `0.85rem` | `.small` |
| Ayuda del formulario | `0.78rem` | `.hint`, `.payment-hint` |
| Mensajes | `0.9rem` | `.error`, `.success` |
| Pie del login | `0.78rem` | `.login-foot` |

Tamaños móviles (bajo 560 px): titulares a `clamp(1.5rem, 8vw, 2.1rem)` y
`clamp(1.5rem, 8.4vw, 2rem)`, pestañas a `0.62rem` con `letter-spacing: 0.1em`,
sesión a `0.58rem`, términos del resumen a `0.55rem`, valores a `1.3rem` y el
valor del rail a `0.8rem`.

## Espaciado

No hay tokens de espaciado: la hoja usa una retícula de 0.25rem. Valores en uso:

| Valor | Uso |
| --- | --- |
| `0.1rem`, `0.15rem` | Separación entre valor y término del resumen; entre etiqueta y valor del rail |
| `0.2rem`, `0.25rem`, `0.3rem` | Separación entre bloques del acceso rápido y entre etiqueta y campo |
| `0.35rem`, `0.4rem` | Separación mínima de ayudas y de ítems del rail envuelto |
| `0.5rem` | Separación entre opciones de pago; entre antetítulo y titular |
| `0.55rem` | Sangría de pestañas móviles y relleno inferior de la cabecera de sección |
| `0.6rem` | Separación del bloque de marca, de la pista móvil y relleno vertical del rail |
| `0.65rem`, `0.7rem` | Separación entre marcador y título de paso; relleno de campos y botones |
| `0.7rem 0.8rem` | Relleno de los accesos rápidos |
| `0.7rem 0.9rem` | Relleno del bloque de totales |
| `0.7rem 1.1rem` | Relleno de los ítems del resumen (`0.6rem` móvil) |
| `0.85rem` | Sangría de la flecha previa y filete de la sesión |
| `0.9rem` | Sangría de los bloques de paso (`padding-left`) y relleno de `fieldset` |
| `1rem` | Separación de columnas del formulario y sangría de la cabecera del panel |
| `1.25rem` | Separación entre formulario y panel de compras |
| `1.4rem`, `1.5rem` | Separación inferior de la cabecera del panel y proporción del resumen |
| `clamp(0.95rem, …, 1.5rem)` | Relleno de las tarjetas del panel (`clamp(1rem, 2.2vw, 1.5rem)`) |
| `clamp(1.1rem, 3.4vw, 2.4rem)` | Relleno general del panel operativo |
| `clamp(1rem, 2.6vw, 1.9rem) clamp(1rem, 3vw, 2.1rem)` | Relleno de la leyenda del póster |
| `clamp(0px, 2.4vw, 2rem)` | Sangría izquierda del resumen solapado |
| `2rem 1.85rem 1.85rem` | Relleno de la tarjeta de login |
| `clamp(1.5rem, 4vw, 3rem)` | Relleno del panel del login |
| `0.15rem 0.3rem` | Relleno de la barra de puntos |
| `0.55rem 0.6rem` | Relleno de las opciones de pago en tres columnas (desde 700 px) |

## Radios

| Token | Valor | Uso en el proyecto |
| --- | --- | --- |
| `--radius` | `14px` | Tarjeta de login |
| `--radius-sm` | `9px` | Campos, botones y mensajes base (login heredado) |
| `--edge` | `3px` | Marco del carrusel |
| `--edge-sm` | `2px` | Tarjetas del panel, resumen, accesos rápidos y marca de la barra superior |
| `10px` | — | Marca cuadrada del login |
| `6px` | — | Botón principal dentro de la tarjeta de login |
| `3px` | — | Casilla `Recordarme` |
| `0` | — | Pestañas, campos y selectores del panel, botones del panel, flechas, puntos, marcador de paso, tabla, `fieldset`, bloque de totales y mensajes del panel |

La vista principal no usa píldoras ni círculos: los indicadores del carrusel son barras
rectas de 24×24 px con la barra dibujada por pseudoelemento.

## Sombras

La hoja no declara tokens de sombra: el Panel operativo se separa por borde, filete y
superficie, sin elevación. Las únicas sombras son las de la tarjeta de vidrio del login
(`0 28px 80px rgba(0, 0, 0, 0.55)`, `0 4px 18px rgba(0, 0, 0, 0.35)` e inset blanco al
10%) y el `box-shadow: inset` que marca el filete izquierdo de la opción de pago
seleccionada (`inset 3px 0 0 var(--accent)`).

## Movimiento

| Valor | Uso en el proyecto |
| --- | --- |
| `0.15s ease` | Transición de borde, fondo y foco (campos, botones, pestañas, opciones de pago, accesos rápidos) |
| `0.1s ease` | Desplazamiento de 1px al presionar un botón (las flechas del carrusel lo anulan para conservar su centrado) |
| `0.45s cubic-bezier(0.4, 0, 0.2, 1)` | Transición base del carrusel |
| `0.55s cubic-bezier(0.22, 0.61, 0.36, 1)` | Reacomodo de tarjetas apiladas (activa, izquierda y derecha) |
| `0.25s ease` | Entrada del panel de pestaña (`fade-in`: opacidad y 4px en Y) |

**Movimiento reducido:** la hoja aplica una regla global `prefers-reduced-motion: reduce`
sobre `*`, `*::before` y `*::after`: desplazamiento automático, animaciones de una sola
iteración y transiciones de `0.01ms`. Cubre el carrusel, los paneles de pestaña y los
accesos rápidos; además hay un bloque específico que anula la transición del login.

## Componentes

| Componente | Reglas |
| --- | --- |
| `.app-body` | Lienzo del panel: `--bg-deep` con tres capas superpuestas (brillo eléctrico arriba a la izquierda, brillo dorado arriba a la derecha, textura diagonal al 1.4 %) y un degradado de `--navy` a `--bg-deep`; sin `background-attachment: fixed` |
| `.topbar` | Banda con degradado navy, filete dorado inferior y `backdrop-filter: blur(10px)`; marca en bloque cuadrado dorado de 32 px (`--edge-sm`) y sesión en micro-etiqueta con filete izquierdo |
| `.tabs` / `.tab` | Pestañas rectas en micro-etiqueta; activa con degradado dorado tenue, texto dorado y subrayado de 2 px; `Cerrar sesión` separada con `margin-left: auto` y filete izquierdo |
| `.panel-head` | Cabecera marcada con filete dorado de 3 px a la izquierda; antetítulo, titular de dos tonos y entrada de texto |
| `.panel-title` | Titular geométrico en mayúsculas, peso 800, interlineado 0.94; la segunda palabra va en `.is-gold` |
| `.rail-head` | Micro-etiqueta seguida de un filete dorado que completa la línea |
| `.operations-summary` | Fila horizontal centrada de tres indicadores en pills independientes y transparentes, con borde azul tenue y separación uniforme; en móvil se apilan en una columna; cada tarjeta incluye miniatura cuadrada redondeada, valor/etiqueta y chevron discreto |
| `.carousel` | Escena cinematográfica panorámica sin fondo propio: sólo quedan visibles los paneles verticales superpuestos; la activa al centro a escala 1 con brillo y contraste superiores, anterior y siguiente a escala .9 con rotación Y/Z, opacidad y filtro de brillo; en móvil sólo la activa ocupa el ancho y la leyenda baja a un rail plano |
| `.carousel-track` | Escena con `isolation: isolate` y perspectiva para que la leyenda no se pinte sobre el resumen; alto del afiche en la variable local `--hero-art-h` (`clamp(360px, 48vh, 470px)`; `clamp(300px, 42vh, 400px)` desde 900 px; `clamp(180px, 52vw, 260px)` bajo 560 px) |
| `.slide::after` | Velo del póster: dos degradados oscuros (horizontal y vertical) y un brillo eléctrico superior derecho; el texto queda sobre casi negro |
| `.slide-caption` | Leyenda en dos columnas (titular y CTA) sobre el velo en escritorio; bajo 560 px pasa a bloque estático bajo el afiche |
| `.slide-title` | Titular blanco en mayúsculas con el último bloque en `.slide-title-accent` (dorado) |
| `.slide-rail` | Rail de datos con filete superior reforzado; cada ítem lleva etiqueta en micro-etiqueta dorada y valor claro, separados por filetes; en móvil se apila con filetes superiores |
| `.btn-buy` / `.app-main .btn-primary` | Botón primario plano dorado, recto, mayúsculas y `var(--track-mid)`, con chevron dibujado por borde y rotado −45°; hover a `--accent-strong` |
| `#sale-submit:disabled` | Se lee como secundario: fondo transparente, filete `--field-rule` y texto `--muted` |
| `.carousel-nav` | Bloque recto de 44 px (38 px en móvil) con filete reforzado, centrado sobre el afiche con `top: calc(--hero-art-h / 2)`; hover dorado |
| `.carousel-dots` / `.dot` | Barra recta arriba a la derecha; cada punto es un botón de 24 px con una barra interior (22 px en móvil); el actual en dorado |
| `.event-shortcut` | Miniatura de cartel: filete dorado, `--edge-sm`, franja de afiche de 48 px arriba, nombre en mayúsculas y metadato en micro-etiqueta; el activo es el bloque relleno de dorado con texto navy y el sufijo ` · Actual` |
| `.event-shortcuts` | Cuatro columnas (dos desde 900 px; fila con desplazamiento y `scroll-snap-type: x proximity` bajo 560 px) |
| `.app-main label` | Micro-etiqueta en `--muted` con `var(--track-mid)` |
| `.app-main input` / `select` | Fondo `--navy`, borde `--field-rule`, esquinas rectas; foco con borde dorado y `inset 0 -2px 0` |
| `#panel-compra .card` | Vidrio redondeado: gradiente `rgba(29,36,57,.55)` → `rgba(20,25,42,.42)`, `backdrop-filter: blur(22px) saturate(120%)`, borde blanco al 14%, radio `--radius` y sombra difusa compuesta; cae a superficie opaca sin soporte de desenfoque |
| `.card` | Superficie `--navy-raised`, borde `--navy-line` y filete dorado superior, `--edge-sm` |
| `.form-step` | Bloque con filete dorado de 2 px a la izquierda y separador `--navy-line` arriba |
| `.step-number` | Bloque numerado recto de 34 px, fondo `--navy`, filete reforzado y cifra dorada |
| `.fieldset` | Caja recta sobre `--navy` con filete `--field-rule`; leyenda en micro-etiqueta dorada |
| `.payment-option` | Opción recta con filete `--field-rule`; seleccionada con filete reforzado y `inset 3px 0 0 var(--accent)`; deshabilitada con opacidad 0.45 |
| `thead th` | Micro-etiqueta dorada con `var(--track-wide)` sobre `--navy` y filete dorado inferior |
| `.table-wrap` | Región desplazable con filete dorado y esquinas rectas |
| `.badge` | Rectángulo con filete dorado, mayúsculas de `0.58rem` y `letter-spacing: 0.14em` |
| `.total-line` | Bloque relleno de dorado con texto navy (término y valor): el panel de acento de la composición de compra |
| `.hint` / `.payment-hint` | Ayuda en `--muted` a `0.78rem`; la del pago en dorado |
| `.app-main .error`, `.app-main .success` | Mensajes base con esquinas rectas en el panel |
| `.field-line`, `.check`, `.login-card`, `.login-layout`, `.login-visual`, `.login-foot` | Estilo de login sin cambios en esta iteración: campos de línea, casilla oscura, tarjeta de vidrio con `backdrop-filter: blur(26px) saturate(130%)` y perforación punteada |

## Puntos de quiebre

| Ancho | Efecto |
| --- | --- |
| `1180px` | `sale-layout` pasa de dos columnas a una |
| `900px` | Los accesos rápidos pasan de cuatro a dos columnas; el afiche baja a `clamp(300px, 42vh, 400px)` y el titular del póster a `clamp(1.6rem, 5.6vw, 2.4rem)` |
| `860px` | El login pasa a una columna (tarjeta sobre el fondo, titular oculto) |
| `700px` | Las opciones de pago pasan a tres columnas |
| `560px` | El afiche baja a `clamp(180px, 52vw, 260px)` y la leyenda deja de superponerse; el rail se apila; el resumen deja de solaparse; los accesos rápidos pasan a fila con desplazamiento y aparece su pista; la tabla muestra la suya; formulario y opciones de pago a una columna; tipografías y rellenos reducidos |

## Estados obligatorios

Todo control interactivo debe mostrar, de forma distinguible: reposo, hover, foco de
teclado visible, deshabilitado y, cuando corresponda, seleccionado. El color nunca es la
única señal de un estado: siempre va acompañado de texto, forma o filete.

Contraste verificado con valores computados: sobre el póster, el peor caso compuesto
(velos sobre el afiche más claro posible) deja 18.04:1 para el titular blanco, 11.48:1
para el dorado y 16.52:1 para el valor del rail; los filetes de campo dan 3.23:1 sobre
la tarjeta. Los filetes estructurales `--rule` (2.28:1) son decorativos y nunca son la
única señal de un control.
