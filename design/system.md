# Sistema de diseño — Boletas

Capturado de los orígenes del proyecto por `gentle-design` (sync del sistema de diseño).
Fuente única: `public/css/styles.css`. No hay tokens inventados: todo valor de este
documento existe en la hoja de estilos.

## Colores

Superficies y texto:

| Token | Valor | Uso en el proyecto |
| --- | --- | --- |
| `--bg` | `#0b0d17` | Fondo base de la página |
| `--bg-soft` | `#121627` | Campos de formulario, barra de pestañas, opciones de pago |
| `--surface` | `#161b2e` | Tarjetas, carrusel, panel de compras |
| `--surface-raised` | `#1d2439` | Tope del degradado de tarjeta, cabecera de tabla |
| `--border` | `#2a3350` | Bordes de tarjetas, campos y separadores |
| `--text` | `#eef1f8` | Texto principal |
| `--muted` | `#9aa5c0` | Texto secundario, etiquetas, metadatos |

Acento y estados:

| Token | Valor | Uso en el proyecto |
| --- | --- | --- |
| `--accent` | `#f4c95d` | Acción principal, pestaña activa, precio, foco |
| `--accent-strong` | `#ffd979` | Tope del degradado del botón principal |
| `--accent-ink` | `#241c00` | Texto sobre el acento |
| `--danger` | `#ff6b81` | Borde de mensajes de error, borde de campo inválido |
| `--danger-soft` | `#3a1522` | Fondo de mensajes de error |
| `--ok` | `#46d39a` | Borde de mensajes de confirmación |
| `--ok-soft` | `#10322a` | Fondo de mensajes de confirmación |

Valores compuestos usados sin token (documentados porque aparecen en componentes):

| Valor | Dónde |
| --- | --- |
| `#1c2445` | Inicio del degradado radial del fondo del `body` |
| `#b8862b` | Fin del degradado de la marca (`--accent` → `#b8862b`) |
| `#cfd6e8` | Metadatos sobre imagen en el carrusel |
| `#ffd9df` | Texto de mensajes de error |
| `#c9ffe9` | Texto de mensajes de confirmación |
| `rgba(244, 201, 93, 0.18)` | Anillo de foco de campos |
| `rgba(244, 201, 93, 0.07)` | Fondo de pestaña activa |
| `rgba(244, 201, 93, 0.14)` | Fondo de etiqueta (`badge`) y botón `Comprar` |
| `rgba(42, 51, 80, 0.6)` | Separador entre filas de tabla |
| `rgba(255, 255, 255, 0.03)` | Hover de pestaña |
| `rgba(255, 255, 255, 0.025)` | Hover de fila de tabla |
| `rgba(6, 8, 16, 0.95)` | Base del degradado de la leyenda del carrusel |
| `rgba(8, 10, 20, 0.65)` | Fondo de las flechas del carrusel |

## Tipografía

| Token | Valor | Uso en el proyecto |
| --- | --- | --- |
| `--font` | `"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` | Todo el texto de interfaz |
| `--font-display` | `Georgia, "Times New Roman", serif` | Títulos de pantalla y de concierto |
| `--font-geometric` | `"Century Gothic", "Avenir Next", "Segoe UI", "Trebuchet MS", system-ui, sans-serif` | Título de la tarjeta de login (sans-serif geométrica, sin fuentes remotas) |

Escala observada (valores literales, sin tokens):

| Rol | Tamaño | Dónde |
| --- | --- | --- |
| Cuerpo | `16px` con `line-height: 1.5` | `body` |
| Título de pantalla | `clamp(1.6rem, 3vw, 2.1rem)`, peso 600 | `h1` |
| Título de sección | `1.2rem` | `h2` |
| Título de concierto | `clamp(1.25rem, 2.6vw, 1.8rem)` | `.slide-title` |
| Total destacado | `1.15rem`, peso 700 | `.total-line strong` |
| Pestaña | `0.95rem`, peso 600 | `.tab` |
| Etiqueta de campo | `0.85rem`, peso 600, mayúsculas | `label` |
| Texto secundario | `0.85rem` | `.small` |
| Cuerpo de tabla | `0.86rem` | `table` |
| Ayuda y pista | `0.8rem` | `.hint`, `.payment-hint` |
| Etiqueta de estado | `0.78rem`, peso 600 | `.badge` |
| Cabecera de tabla | `0.72rem`, mayúsculas, `letter-spacing: 0.05em` | `thead th` |
| Marca | `0.78rem`, peso 700, `letter-spacing: 0.14em`, mayúsculas | `.brand` |

## Espaciado

No hay tokens de espaciado: la hoja usa una retícula de 0.25rem. Valores en uso:

| Valor | Uso |
| --- | --- |
| `0.25rem`, `0.35rem` | Separación mínima entre etiqueta y campo |
| `0.5rem` | Separación entre opciones de pago, entre puntos del carrusel |
| `0.65rem`, `0.75rem` | Relleno de celdas y de opciones de pago |
| `0.85rem`, `1rem` | Relleno de campos y de botones |
| `1.15rem`, `1.25rem` | Separación entre bloques de formulario |
| `1.5rem` | Relleno de tarjetas y separación de la grilla de compra |
| `1.75rem`, `2rem`, `2.25rem` | Relleno de la tarjeta de login y separación de su encabezado |
| `clamp(1rem, 4vw, 2.5rem)` | Relleno lateral de la aplicación |
| `clamp(1rem, 3vw, 1.75rem)` | Relleno lateral de la leyenda del carrusel |

## Radios

| Token | Valor | Uso en el proyecto |
| --- | --- | --- |
| `--radius` | `14px` | Tarjetas, carrusel, panel |
| `--radius-sm` | `9px` | Campos, botones, etiquetas de tabla |
| `999px` | — | Etiquetas de estado (`.badge`), forma de píldora |
| `50%` | — | Flechas y puntos del carrusel |
| `10px` | — | Marca cuadrada del logotipo |

## Sombras

| Token | Valor | Uso en el proyecto |
| --- | --- | --- |
| `--shadow` | `0 18px 48px rgba(0, 0, 0, 0.45)` | Tarjeta de login y carrusel |

No hay otros niveles de elevación: las tarjetas se distinguen por borde y superficie,
no por sombra.

## Movimiento

| Valor | Uso en el proyecto |
| --- | --- |
| `0.15s ease` | Transición de borde, sombra de foco, fondo y filtro |
| `0.1s ease` | Desplazamiento de 1px al presionar un botón |
| `0.45s cubic-bezier(0.4, 0, 0.2, 1)` | Desplazamiento del carrusel |
| `0.25s ease` | Entrada del panel de pestaña (`fade-in`: opacidad y 4px en Y) |

**Brecha detectada:** la hoja no declara `prefers-reduced-motion`. Cualquier artboard o
cambio de interfaz debe respetarlo aunque el proyecto todavía no lo haga.

## Componentes

| Componente | Reglas |
| --- | --- |
| `.btn-primary` | Ancho completo, degradado vertical de `--accent-strong` a `--accent`, texto en `--accent-ink`, peso 700; se aclara con `brightness(1.06)` en hover; deshabilitado con opacidad 0.5 |
| `.btn-buy` | Fondo acento al 14%, borde `--accent`, texto en acento; en hover se invierte a fondo acento con texto `--accent-ink` |
| Campos | Fondo `--bg-soft`, borde `--border`, radio `--radius-sm`; foco con borde acento y anillo `rgba(244, 201, 93, 0.18)`; inválido con borde `--danger` |
| `.error` / `.success` | Fondo tenue del estado, borde del color del estado con el lateral izquierdo a 4px, texto claro propio del estado |
| `.badge` | Píldora con fondo acento al 14% y texto acento, `0.78rem` |
| `.tab` | Sin fondo en reposo, subrayado de 3px transparente; activa en acento con subrayado y fondo acento al 7% |
| `.card` | Superficie `--surface`, borde `--border`, radio `--radius`, relleno `1.5rem` |
| `.payment-option` | Fila con fondo `--bg-soft` y borde; en hover el borde pasa a acento; deshabilitada con opacidad 0.45 |
| Tabla | Cabecera sobre `--surface-raised` en mayúsculas `0.72rem`; filas separadas por `rgba(42, 51, 80, 0.6)`; hover al 2.5% de blanco; montos alineados a la derecha con `tabular-nums` |
| `.field-line` | Campo minimalista: sin caja, sólo `border-bottom: 1px rgba(255,255,255,.32)`, radio 0 y fondo transparente (anula el fondo de input de la tarjeta); icono sólido de 17px al acento a la derecha; en foco la línea pasa al acento con `box-shadow: 0 1px 0 0` |
| `.check` | Casilla oscura de 16px con `appearance: none`, borde blanco al 35%, fondo `rgba(11,13,23,.72)`; marcada en acento con tilde dibujada en `--accent-ink` |
| `.link-button` | Acción de texto sin fondo, subrayada con `text-underline-offset: 3px`; en hover pasa al acento |
| `.login-card .btn-primary` | Rectangular de ancho completo con `border-radius: 6px` |
| `.login-foot` | Pie centrado a `0.78rem`; la palabra de acción interna va en negrita y color `--text` |

## Estados obligatorios

Todo control interactivo debe mostrar, de forma distinguible: reposo, hover, foco de
teclado visible, deshabilitado y, cuando corresponda, seleccionado. El color nunca es la
única señal de un estado: siempre va acompañado de texto o forma.
