# Fase 6 · Refactorización del CSS — «Sabor con historia»

Proyecto: web estática de un restaurante (inicio, carta e historia, con versiones ES/EN) con tema claro y oscuro.
Se ha trabajado sobre el proyecto de la fase anterior, **sin cambiar funcionalidad ni diseño**.

## 0. Resumen en cifras

| | Antes | Después |
|---|---|---|
| Hojas CSS | 2 (con reglas repetidas entre sí) | 2 (la oscura solo redefine variables) |
| Bloques `<style>` internos | 6 (3 páginas distintas, copiados en las variantes ES/EN) | 0 |
| Atributos `style=""` en el HTML | 40 | 0 |
| `!important` | 2 | 0 |
| Selectores | 119 (90 de solo elemento, 0 de solo clase) | 68 (58 de solo clase, 9 de elemento en la capa base) |
| Especificidad máxima | `main nav ul a:hover` → (0,1,4) y selectores con atributo | `.boton:hover` y similares → (0,2,0) |
| Selectores con elementos + clases combinados | 14 | 0 |

> Las cifras y capturas de las secciones 0 a 7 corresponden a la **refactorización** (antes de añadir el pop up de reserva y el botón de tema en todas las páginas, que se describen en la sección 8).

Comprobación visual: se han comparado capturas **antes/después de las 6 páginas HTML, en escritorio (1200 px) y móvil (400 px), en tema claro y oscuro** (24 combinaciones). Son idénticas píxel a píxel salvo el título «Horario» del inicio en tema claro (ver §4, punto 5).

## 1. Análisis de los estilos iniciales

**Selectores utilizados.** Casi todo eran selectores de elemento (`h1`, `p`, `ul`, `nav`, `button`, `td`…), más algunos muy encadenados:
`main>nav[aria-label="Migas de pan"]`, `main nav ul a`, `header nav a[aria-current="page"]`, `article article p`, `tbody tr:nth-child(even) td`, `main>p:first-of-type`, `section>p:first-child`.

**Elementos que compartían estilos sin ninguna clase común.** Los tres `<nav>` (menú, migas, índice de la carta), las dos listas, los 5 botones por página, las etiquetas superiores («NUESTRA COCINA»…), los títulos y las celdas de tabla.

**Reglas duplicadas o innecesarias.**
- `estilos-oscuro.css` repetía **cada selector** de `estilos.css` solo «para ganar por orden».
- La regla `h1, h2, h3 { font-family: "Pinyon Script" }` y su `@import` estaban copiados en la hoja oscura.
- Cada página redefinía en un `<style>` interno reglas globales (`h1`, `h2`, `p`, `strong`, `table`, `iframe`).
- Comentarios desactualizados (p. ej. un color `#7A2E1D` que ya no existía) y la regla `hr` general, que solo servía al pie.
- **Error:** el segundo `@import` de fuentes (Fraunces e Inter) estaba *después* de una regla, y el navegador lo **ignora**: esas fuentes nunca se cargaban. Ahora hay un único `@import` al principio con las tres fuentes.

**Selectores demasiado específicos y guerra de especificidad.** El `<h2>` de «Horario» tenía el color en línea, así que el tema oscuro necesitaba `h2 { color: … !important }` y, para el `h2` del pie, otro `!important`. Los estilos en línea, los `<style>` internos y la hoja oscura se pisaban entre sí.

**Candidatos a clases reutilizables:** botón, tarjeta de plato, título de página/sección, etiqueta superior, entradilla, tabla, lista horizontal, cita, mapa, y los bloques de navegación y pie.

## 2. Clases creadas: dónde se usan y para qué

### Estructura y objetos reutilizables

| Clase | Dónde se usa | Para qué sirve |
|---|---|---|
| `.pagina` · `.pagina--portada` · `.pagina--historia` | `<body>`. `--portada`: `index` / `index-en`. `--historia`: `historia*`. Sin modificador: `Carta`. | Cada página define aquí su tamaño de texto, de entradilla y de `h1` mediante variables, en lugar de redefinir `h1` y `p` en un `<style>` interno. |
| `.cabecera` | `<header>` de todas las páginas | Fondo, relleno y línea inferior de la cabecera. |
| `.contenido` | `<main>` de todas las páginas | Ancho máximo (900 px) y centrado del contenido. |
| `.navegacion` | Los 3 `<nav>` (menú, migas, índice de la carta) | Base flex común (fila, centrado vertical, salto de línea, hueco). Cada bloque BEM añade su alineación. |
| `.lista-horizontal` | `<ul>` del menú y del índice de la carta | Lista en fila sin viñetas ni márgenes. Sustituye al antiguo `ul { … }` que afectaba a *cualquier* lista. |
| `.u-centrado` | Párrafo de los botones del inicio y párrafos de enlace («Conocer nuestra historia», «Ver la carta completa») | Utilidad de una sola función: `text-align: center`. Sustituye a `style="text-align:center"`. |

### Componentes reutilizables

| Clase | Dónde se usa | Para qué sirve |
|---|---|---|
| `.boton` | Todos los `<button>`: cabecera, portada y pie | Botón primario de la guía (terracota, 44 px táctil, hover y estado `:disabled`). |
| `.titulo-pagina` | `<h1>` de cada página | Tamaño (según `.pagina*`), interlineado, color y centrado del título principal. |
| `.titulo-seccion` | Todos los `<h2>` del contenido | Título de sección con línea inferior. |
| `.titulo-seccion--terracota` | `<h2>` de inicio e historia | Variante terracota (la carta usa el verde por defecto, igual que antes). |
| `.titulo-seccion--centrado` | `<h2>` «Horario» | Centra el título. |
| `.etiqueta` | Rótulos superiores («NUESTRA COCINA», «EL EDIFICIO»…) | Texto pequeño, en mayúsculas y con espaciado. Sustituye a los selectores `main>p:first-of-type` y `section>p:first-child`, que dependían de la posición. |
| `.etiqueta--banda` | Banda «Prado del Rey · Cádiz» (inicio e historia) | Variante con fondo naranja, igual en ambos temas. Reemplaza 7 propiedades en línea. |
| `.etiqueta--pie` | «Reservas» al inicio del pie | Variante dorada sobre el fondo verde. |
| `.entradilla` | Párrafo de introducción bajo el `h1` | Texto destacado, centrado y algo mayor (tamaño según la página). |
| `.tarjeta` | Cada plato de la carta | Bloque de contenido con fondo, borde, radio y relleno. Sustituye al selector `article article`. |
| `.tabla` · `.tabla--centrada` · `.tabla--estrecha` | Horario (inicio): `--centrada`. Bebidas (carta): `--estrecha` (60 %). | Tabla base y sus dos variantes reales. |
| `.cita` | `<blockquote>` de historia | Cita con borde lateral y cursiva. |
| `.lista-pasos` | `<ol>` de la línea del tiempo (historia) | Lista numerada de ancho limitado y centrada. |
| `.mapa` | `<iframe>` de Google Maps (inicio) | Mapa centrado, adaptable al ancho y con borde redondeado. |

> **Formularios:** el proyecto no tiene ninguno, así que no se ha creado ninguna clase de formulario.

## 3. Componentes con BEM

Formato usado: `bloque__elemento--modificador`.

### `menu-principal` (menú de la cabecera)
```html
<nav class="navegacion menu-principal">
  <h3 class="menu-principal__marca">Sabor con historia.</h3>
  <ul class="lista-horizontal">
    <li><a class="menu-principal__enlace" href="index.html">Inicio</a></li>
    <li><a class="menu-principal__enlace menu-principal__enlace--activo" href="carta.html" aria-current="page">Carta</a></li>
```
- **Bloque:** `menu-principal`. **Elementos:** `__marca` (nombre del restaurante), `__enlace` (cada enlace).
- **Modificador:** `__enlace--activo`, que marca la página actual (solo la carta lo usa). Antes se hacía con `header nav a[aria-current="page"]`; el atributo `aria-current` se mantiene en el HTML por accesibilidad, pero el estilo ya no depende de él.

### `plato` (tarjeta de plato de la carta)
```html
<article class="tarjeta plato">
  <h3 class="plato__titulo">Tortillitas de camarones</h3>
  <p class="plato__texto">Crujientes, con harina de garbanzo y cebolleta.</p>
  <p class="plato__texto"><strong class="plato__precio">8,50 €</strong></p>
</article>
```
- **Bloque:** `plato`, combinado con la clase reutilizable `.tarjeta` (la caja la aporta `.tarjeta`; el contenido, los elementos de `plato`).
- **Elementos:** `__titulo`, `__texto`, `__precio`. Antes: `h3`, `article article p` y un `strong` redefinido en la página.

### Otros bloques y modificadores
| Bloque | Elementos | Modificadores |
|---|---|---|
| `indice-carta` (pastillas de la carta) | `__lista`, `__enlace` | — |
| `pie` (pie de página) | `__titulo`, `__enlace`, `__separador`, `__copyright` | — |
| `migas` (migas de pan) | — | — |
| `pagina` (`<body>`) | — | `--portada`, `--historia` |
| `etiqueta`, `titulo-seccion`, `tabla` | `tabla__encabezado`, `tabla__fila`, `tabla__celda` | `--banda`, `--pie`, `--terracota`, `--centrado`, `--centrada`, `--estrecha` |

## 4. Problemas de especificidad corregidos

1. **Eliminados los dos `!important`** de la hoja oscura. Existían porque el `h2` de «Horario» llevaba el color en línea.
2. **Eliminados los 40 `style=""`** y los 6 bloques `<style>` internos: pasan a clases y a variables. Ya nada compite con la hoja externa.
3. **Selectores largos o con atributos sustituidos por una clase:** `header nav a[aria-current="page"]` → `.menu-principal__enlace--activo`; `main nav ul a` → `.indice-carta__enlace`; `main>nav[aria-label=…]` → `.migas` / `.indice-carta`; `article article p` → `.plato__texto`; `tbody tr:nth-child(even) td` → `.tabla__fila:nth-child(even)`. Especificidad máxima: de (0,1,4) y atributos a **(0,2,0)**, solo en estados `:hover`/`:disabled`/`:nth-child`.
4. **Tema oscuro sin guerra de especificidad.** Todos los colores que cambian con el tema son variables `--color-*` declaradas en `:root`. `estilos-oscuro.css` pasó de repetir todos los selectores a **solo redefinir esas variables** (~25 líneas). Como ya no se «gana por orden», el tema oscuro no depende del orden ni de la especificidad.
5. **Único cambio visible:** el título «Horario» tenía un color propio en línea (`#B8602F`). Ahora usa el terracota de los demás títulos (`#A4452C`), que además tiene más contraste sobre el fondo crema. Si se prefiere el color anterior, basta con añadir una variante de color.
6. **Corrección de un fallo del `@import`** (§1): ahora se cargan las fuentes Inter y Fraunces, que el diseño ya pedía. En un equipo con conexión, el texto se verá con Inter y la marca con Fraunces.

## 5. Organización del CSS

`estilos.css` sigue un orden de lo más general a lo más concreto, de modo que una regla posterior pueda sobrescribir a la anterior solo con el orden, sin subir la especificidad:

1. **Fuentes**: un único `@import` (debe ser lo primero del archivo).
2. **Variables de diseño**: paleta fija y tokens semánticos del tema claro (`--color-*`, `--tamano-*`).
3. **Base**: `*`, `html`, `body`, familia de los títulos, `p`, `a`, `strong` y `:focus-visible` (solo selectores de un elemento).
4. **Páginas**: `.pagina` y sus modificadores.
5. **Estructura**: `.cabecera`, `.contenido`.
6. **Objetos reutilizables**: `.navegacion`, `.lista-horizontal`, `.u-centrado`.
7. **Componentes reutilizables**: botón, títulos, etiqueta, entradilla, tarjeta, tabla, cita, lista de pasos, mapa.
8. **Componentes BEM**: `menu-principal`, `migas`, `indice-carta`, `plato`, `pie`.
9. **Pantallas pequeñas**: un único `@media (max-width: 640px)`.

`estilos-oscuro.css` se enlaza **después** de `estilos.css` como hoja alternativa (`title="Tema oscuro"`) y contiene solo las variables del tema oscuro, agrupadas por función. Para retocar un color del tema oscuro se edita un único valor.

## 6. Archivos y comprobaciones

- Proyecto actualizado: `index*.html`, `Carta.html`, `historia*.html`, `estilos.css`, `estilos-oscuro.css`.
- Capturas de la refactorización en `capturas/antes/` y `capturas/despues/` (inicio, carta e historia, en tema claro y oscuro). Se generaron sin conexión a Internet, por eso el mapa aparece en blanco y las fuentes de Google se sustituyen por las del sistema; es igual en «antes» y «después».
- **Cambio de JavaScript (no es CSS):** en `index.html` e `index-en.html` el botón «Modo oscuro» no hacía nada en el primer clic en Chrome, porque `hoja.disabled = false` no cambia nada si la hoja ya figura como activa. Se corrigió desactivando la hoja antes de decidir su estado (hoy esa lógica vive en `js/tema.js`, ver sección 8).

## 7. Observaciones fuera del alcance de esta fase

- Los enlaces apuntan a `carta.html` (minúscula), pero el archivo se llama `Carta.html`. Funciona en Windows, pero **fallará en GitHub Pages** (distingue mayúsculas): conviene renombrarlo.
- Los enlaces `carta-en.html` de las páginas en inglés apuntan a una página que no existe.
- Solo `index*.html` incluyen el botón de cambio de tema; en carta e historia el tema oscuro solo se activa desde el menú del navegador.

## 8. Ampliación: pop up de reserva, botón de tema en todas las páginas y JavaScript compartido

### Archivos JavaScript (carpeta `js/`)

| Archivo | Se enlaza en | Qué hace |
|---|---|---|
| `js/tema.js` | `<head>` de las 6 páginas, justo después de los `<link>` de CSS | Activa/desactiva `estilos-oscuro.css`, **recuerda la elección** (`localStorage`) para que se mantenga al cambiar de página y rotula el botón en ES o EN. Sustituye al `<script>` que estaba copiado en `index.html` e `index-en.html`. |
| `js/reservas.js` | Final del `<body>` de las 6 páginas | Construye y gestiona la ventana de reserva (ver abajo). |

Los botones se conectan con atributos `data-accion` en lugar de `onclick` o clases, para separar el JavaScript del CSS:
- `data-accion="tema"`: botón de modo oscuro/claro (ahora presente en **todas** las cabeceras).
- `data-accion="reservar"`: abre la reserva. Lo llevan «Reservar mesa» (cabecera y portada) y «Haz tu reserva» (pie).

### Ventana de reserva
- Es un `<dialog>` nativo abierto con `showModal()`: bloquea el resto de la página, atrapa el foco, se cierra con **Esc**, con la **×**, con **Cancelar** o pulsando el fondo oscuro.
- **10 mesas**: verdes (libres); al pulsarlas pasan a **amarillo** (con marca ✓, para no depender solo del color) y se pueden elegir varias o quitar volviendo a pulsar.
- Campos: **nombre**, **día** y **hora**. Se valida mesa, nombre, día y hora, con estos mensajes de error: día pasado, domingo (el restaurante cierra, igual que en la tabla de horario) y hora ya pasada si la reserva es hoy. Horas de 13:00 a 23:30 cada 30 min.
- Al confirmar muestra un resumen (nombre, día, hora y mesas). Es solo front-end: la reserva no se envía a ningún servidor.
- Textos en español o inglés según `<html lang>`.

### Clases nuevas

| Clase | Dónde se usa | Para qué sirve |
|---|---|---|
| `.boton--secundario` | «Cancelar» de la reserva | Botón sin relleno para acciones secundarias. Usa `.boton:hover`, por eso su regla va después. |
| `.campo` · `.campo__etiqueta` · `.campo__control` | Nombre, día y hora (`<input>` y `<select>`) | Campo de formulario reutilizable: etiqueta + control con borde, 44 px táctiles y colores del tema. |
| `.reserva` (bloque BEM) | `<dialog>` de reserva | Caja de la ventana: superficie, borde, radio y `::backdrop` oscuro. Elementos: `__contenido`, `__cabecera`, `__titulo`, `__cerrar`, `__intro`, `__mesas`, `__leyenda`, `__plano` (rejilla de 5 columnas), `__ayuda`, `__fila` (día y hora, 1 columna en móvil), `__error`, `__acciones`, `__datos`, `__termino`, `__valor`. |
| `.mesa` · `.mesa--elegida` (bloque BEM + modificador) | Cada una de las 10 mesas | Verde por defecto; el modificador `--elegida` la pone amarilla. JavaScript solo añade o quita esa clase: el color lo decide el CSS. |

Variables añadidas: `--mesa-libre` y `--mesa-elegida` (fijas), `--color-error` (cambia con el tema) y `--margen-boton` (permite quitar el margen del `.boton` dentro de `.reserva__acciones` sin aumentar la especificidad). `estilos-oscuro.css` añade `color-scheme: dark` (calendario y listas del navegador en oscuro) y el valor oscuro de `--color-error`.

Tras esta ampliación el CSS tiene 97 selectores (87 solo de clase), sigue sin `!important`, sin estilos en línea y con especificidad máxima (0,2,0).

### Pruebas realizadas
Se comprobó con un navegador automatizado (Chromium): botón de tema y de reserva en las 6 páginas; tema recordado entre páginas; las 10 mesas verdes y su paso a amarillo y de vuelta; cada mensaje de validación; domingo, día pasado y horas; que un nombre con HTML se muestra como texto; reinicio al reabrir; cierre con Esc, ×, Cancelar y fondo; versión en inglés; y ausencia de errores de JavaScript. Capturas en `capturas/reserva/` (claro y oscuro, escritorio y móvil).

