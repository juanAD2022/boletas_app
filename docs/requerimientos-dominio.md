# Requerimientos de dominio — Venta de boletas

Caso de estudio B. Documento de entrega del requisito 3.
Describe el negocio: entidades, reglas, estados y glosario. No describe pantallas
(eso está en `requerimientos-interfaz.md`) ni endpoints (eso está en el `README.md`).

## Glosario

| Término | Definición |
| --- | --- |
| **Evento** | Concierto para el que se venden boletas. Tiene nombre, recinto, fecha y precio por boleta. |
| **Boleta** | Unidad de acceso a un evento. Se identifica por la cantidad comprada, no por un número individual. |
| **Compra** | Registro de un cliente para un evento: datos del cliente, cantidad de boletas, medio de pago y total. |
| **Cédula** | Documento de identidad del cliente. Es la clave con la que el negocio controla el límite de boletas. |
| **Operario** | Empleado de la empresa que opera el sistema. Es el único usuario con acceso. |
| **Cupo por cédula** | Máximo de boletas que una cédula puede acumular: 3 en total. |
| **Medio de pago** | Forma en que se cancela la compra: tarjeta débito, tarjeta de crédito o punto de venta en físico. |

## Entidades del dominio

```
Evento 1 ──── n Compra n ──── 1 MedioDePago
                   │
                   └── Cédula (atributo que acumula el cupo)
Usuario (Operario)
```

| Entidad | Identidad | Atributos propios | Relaciones |
| --- | --- | --- | --- |
| **Evento** | `id` | nombre, fecha, recinto, imagen, precio por boleta | tiene muchas compras |
| **Compra** | `id` | primer nombre, primer apellido, cédula, cantidad, precio unitario, total, fecha de registro | pertenece a un evento; se cobra con un medio de pago |
| **MedioDePago** | `code` | etiqueta visible | es usado por muchas compras |
| **Usuario** | `username` | hash de contraseña, fecha de creación | inicia sesiones |

## Reglas de negocio

### RN-01 — Cupo de 3 boletas por cédula (regla central del caso)

| | |
| --- | --- |
| **Enunciado** | Por criterios internos de la organización, por cédula registrada solo se pueden comprar 3 boletas. |
| **Interpretación** | El cupo es **acumulado por cédula y global entre eventos**: no importa cuántas compras haga ni en qué conciertos, la suma de boletas de esa cédula nunca puede pasar de 3. |
| **Justificación** | El tope existe para evitar la reventa. Un cupo por evento permitiría comprar 3 en cada concierto, que es exactamente lo que la regla busca impedir. |
| **Aplicación** | Se valida en el servidor, dentro de la misma transacción que inserta la compra. La base además restringe cada compra a 1..3 boletas. |
| **Inmutabilidad** | Una compra registrada no se edita; si un cliente necesita un cambio, se registra una compra nueva sujeta al mismo cupo. |

### RN-02 — Una compra corresponde a un solo evento

Una compra agrupa boletas de un único evento. Para dos conciertos distintos se
registran dos compras, cada una sujeta al cupo de RN-01.

### RN-03 — Cantidad mínima y máxima por compra

Cada compra registra entre 1 y 3 boletas. El límite superior coincide con el
cupo total (RN-01), por lo que en la práctica el cupo es el que manda.

### RN-04 — Identificación del cliente por cédula

La cédula es obligatoria y numérica, de 5 a 12 dígitos. Es el dato que hace
cumplir RN-01; sin cédula no se registra la compra.

### RN-05 — Solo se venden eventos próximos

La venta se ofrece únicamente sobre eventos con fecha igual o posterior al día
actual. Un evento pasado deja de aparecer en el carrusel y no admite compras
nuevas.

### RN-06 — Los medios de pago son un catálogo cerrado

Existen exactamente tres medios de pago: tarjeta débito, tarjeta de crédito y
punto de venta en físico. Un medio distinto se rechaza. El catálogo vive en la
base de datos, no en el código del cliente, para poder ampliarlo sin tocar la
interfaz.

### RN-07 — El total lo calcula el servidor

`total = precio del evento × cantidad de boletas`. El cliente nunca envía el
precio: lo determina el servidor a partir del evento y de la cantidad validada,
para que el monto no pueda manipularse desde el navegador.

### RN-08 — Toda compra queda registrada

Una compra aceptada es definitiva y visible en el panel de compras con todos sus
datos y la fecha de registro. Toda compra rechazada no deja rastro: no se crea
ningún registro parcial.

### RN-09 — Trazabilidad del operario

Toda compra se registra dentro de una sesión de operario iniciada. Sin sesión no
hay registro posible, porque el acceso al sistema es exclusivo del operario.

## Ciclo de vida de una compra

| Estado | Cómo se llega | Qué significa |
| --- | --- | --- |
| **En carga** | El operario completa el formulario | Los datos existen solo en el navegador |
| **Rechazada** | Falla una validación o se supera el cupo | No se persiste nada; se informa el motivo |
| **Registrada** | Se inserta la fila en `sales` dentro de la transacción | La compra es definitiva y aparece en el panel |

## Datos iniciales del sistema

| Dato | Valor | Origen |
| --- | --- | --- |
| Usuario operario | `Operario` | Seed, sobreescribible con `ADMIN_USERNAME` |
| Contraseña del operario | `Caliventas` | Seed, sobreescribible con `ADMIN_PASSWORD` |
| Medios de pago | débito, crédito, punto de venta en físico | `src/db/index.js` |
| Conciertos | 4 eventos con fechas a 21, 35, 48 y 62 días de la instalación | `src/db/index.js` |

Las fechas se calculan al sembrar la base para que la aplicación siempre tenga
conciertos próximos, sin importar cuándo se instale.
