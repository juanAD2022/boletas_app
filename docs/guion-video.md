# Guion del video de entrega

Duración objetivo: **7 a 9 minutos**.
El enunciado pide mostrar tres cosas: cómo se crea el repositorio en GitHub, cómo
se crean **al menos 2 requerimientos**, y cómo se carga el proyecto en GitHub.
Además conviene mostrar la aplicación funcionando y la prueba automática del login.

> El video lo graba el responsable de la entrega. Este documento es el guion con
> los comandos exactos, para que solo haya que narrar la pantalla.

---

## Antes de grabar

1. Autenticar GitHub una sola vez (fuera del video):

   ```bash
   gh auth login
   ```

   Si preferís no usar la terminal para esto, creá el repositorio desde la web y
   salteá el bloque 1.

2. Dejar el proyecto con los cambios ya integrados en `main`:

   ```bash
   git checkout main
   git merge --ff-only feature/venta-boletas
   git status          # debe estar limpio
   ```

3. Tener la aplicación levantada en otra terminal, para no perder tiempo en vivo:

   ```bash
   npm install
   npm start
   ```

4. Preparar la pantalla: terminal con fuente grande (16-18 px), navegador en
   <http://localhost:3000>, notificaciones del sistema silenciadas. Grabar en
   1080p.

---

## Bloque 1 — Crear el repositorio en GitHub (≈1:30)

**Narración sugerida:** «Lo primero es crear el repositorio donde va a vivir el
proyecto.»

**Opción A — desde la terminal (recomendada, se ve más claro):**

```bash
gh repo create app-boletas --private --source=. --remote=origin \
  --description "Venta de boletas para conciertos - Caso de estudio B"
```

**Opción B — desde la web:**

1. Abrir <https://github.com/new>.
2. Nombre: `app-boletas`. Visibilidad: privado. **No** inicializar con README,
   `.gitignore` ni licencia (el proyecto ya los tiene).
3. Crear y copiar la URL del repositorio.

**Puntos a mostrar en pantalla:** nombre del repositorio, visibilidad, y que
quede vacío para no chocar con el proyecto local.

---

## Bloque 2 — Cargar el proyecto (≈1:30)

**Narración sugerida:** «Con el repositorio creado, conecto el proyecto local y
subo el código.»

```bash
git remote add origin https://github.com/<usuario>/app-boletas.git
git push -u origin main
```

Si ya lo creaste con `gh repo create --source=.`, el remoto ya está y solo falta:

```bash
git push -u origin main
```

Mostrar en GitHub:

- La lista de archivos (`public/`, `src/`, `test/`, `e2e/`, `docs/`, `README.md`).
- El historial de commits, con los mensajes que describen cada unidad de trabajo.
- Que el `README.md` se ve renderizado en la portada del repositorio.

**Narración de cierre del bloque:** «El proyecto quedó cargado con su historial
de commits, no en un solo envío.»

---

## Bloque 3 — Crear los requerimientos en GitHub (≈2:00)

**Narración sugerida:** «Cada requerimiento queda registrado como un issue, para
que se pueda seguir su avance.»

Se crean **dos requerimientos** (el mínimo pedido; se pueden crear más).

### Requerimiento 1 — Inicio de sesión (RF-01)

```bash
gh issue create \
  --title "RF-01 Inicio de sesión del operario" \
  --body "**Descripción**
El sistema debe presentar una ventana de login con los campos Usuario y Contraseña.

**Criterios de aceptación**
- [ ] Con Usuario \`Operario\` y contraseña \`Caliventas\` se abre automáticamente la segunda ventana.
- [ ] Con credenciales incorrectas se muestra el mensaje \"Usuario o contraseña incorrectos\" y se permanece en el login.
- [ ] Con campos vacíos no se envía el formulario y se avisa qué falta.
- [ ] Una ruta de negocio sin sesión iniciada responde 401.

**Verificación:** \`test/login.test.js\` y \`e2e/login.spec.js\`"
```

### Requerimiento 2 — Límite de 3 boletas por cédula (RF-07)

```bash
gh issue create \
  --title "RF-07 Límite de 3 boletas por cédula" \
  --body "**Descripción**
Por criterios internos de la organización, por cédula registrada solo se pueden comprar 3 boletas.

**Criterios de aceptación**
- [ ] La compra registra primer nombre, primer apellido, cédula, evento y cantidad.
- [ ] La cédula es obligatoria, numérica, de 5 a 12 dígitos.
- [ ] El cupo es acumulado por cédula: dos compras de 2 boletas no se permiten.
- [ ] Al superar el cupo, el servidor responde 409 con las boletas disponibles y no guarda nada.
- [ ] Dos compras simultáneas de la misma cédula no superan las 3 boletas.

**Verificación:** \`test/sales.test.js\` y \`e2e/app.spec.js\`"
```

Mostrar en pantalla: los dos issues creados, con sus criterios de aceptación
como casillas.

**Narración:** «Los requerimientos quedan vinculados al proyecto y a los tests
que los verifican.»

---

## Bloque 4 — Mostrar la aplicación funcionando (≈2:00)

**Narración sugerida:** «Ahora la aplicación ejecutándose.»

1. Login con `Operario` / `Caliventas` → se abre la segunda ventana.
2. Pestaña **Eventos**: recorrer el carrusel (4 conciertos con fechas próximas),
   usar las flechas y mostrar que avanza solo.
3. Botón **Comprar** de un concierto → salta al formulario con el evento elegido.
4. Completar una compra: nombre, apellido, cédula `10203040`, cantidad 2.
   Mostrar que **los medios de pago se habilitan recién cuando el registro está
   completo**, y elegir tarjeta débito.
5. Registrar → mostrar la confirmación y la fila nueva en **Compras registradas**.
6. Segunda compra con la misma cédula por 2 boletas → la cantidad se ajusta a 1 y
   el aviso explica por qué. Registrar.
7. Tercer intento con la misma cédula → formulario bloqueado con
   «Esta cédula ya alcanzó el máximo de 3 boletas.»
8. Pestaña **Cerrar sesión** → vuelve al login. Intentar entrar a `/app.html`
   directamente → redirige al login.

---

## Bloque 5 — Prueba automática del login (≈1:00)

**Narración sugerida:** «La prueba automática del login, que es un requisito de
entrega.»

```bash
npm test
```

Mostrar el resumen: **20 pruebas, 20 correctas**.

```bash
npm run test:e2e
```

Mostrar el resumen: **12 pruebas, 12 correctas**, e indicar que corren en un
navegador real.

**Cierre del bloque:** «Las pruebas cubren el backend y la interfaz, incluida la
redirección automática después del login.»

---

## Bloque 6 — Documentos de requerimientos (≈0:45)

**Narración sugerida:** «El repositorio incluye los cuatro documentos de
requerimientos.»

Abrir en GitHub, en la carpeta `docs/`:

| Archivo | Qué mostrar |
| --- | --- |
| `requerimientos-funcionales.md` | Tabla de requerimientos con trazabilidad a los tests |
| `requerimientos-no-funcionales.md` | Arquitectura, seguridad y limitaciones conocidas |
| `requerimientos-dominio.md` | Reglas de negocio, con la del cupo por cédula explicada |
| `requerimientos-interfaz.md` | Pantallas, campos y validaciones |

## Cierre

**Narración final sugerida:** «Con esto quedan cubiertos los tres requisitos de
entrega: la prueba automática del login, la arquitectura separada por
responsabilidades, y los requerimientos junto al proyecto cargados en GitHub.»

---

## Checklist antes de subir el video

- [ ] Se ve la creación del repositorio.
- [ ] Se ve el proyecto cargado, con su historial de commits.
- [ ] Se ven al menos 2 requerimientos creados como issues.
- [ ] Se ve la aplicación funcionando de punta a punta.
- [ ] Se ve `npm test` en verde.
- [ ] Se ve `npm run test:e2e` en verde.
- [ ] Se ven los documentos de requerimientos en el repositorio.
- [ ] El audio es claro y no hay notificaciones del sistema en pantalla.
