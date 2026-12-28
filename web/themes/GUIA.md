# Crear un tema para Klak

Un tema cambia los colores, el fondo de las dos pantallas, la letra, los paneles, los sonidos, la música, los iconos y el menú de inicio. No hace falta saber programar: es una carpeta con un archivo de texto, `theme.json`, y las imágenes o sonidos que quieras.

## La forma rápida: desde la consola

1. Abre **Taller, Tema, Personalizar** y cambia lo que quieras: claro u oscuro, color, letra, fondo y paneles. Lo que ves es lo que se guarda.
2. Elige el diseño en **Taller, Inicio**.
3. Pulsa **Exportar como archivo .zip** y ponle un nombre.

Ese archivo ya es un tema completo. Puedes pasárselo a cualquiera, abrirlo en el ordenador para retocarlo o publicarlo.

## Tu primer tema a mano

Crea una carpeta con el nombre de tu tema, en minúsculas y sin espacios, y dentro un `theme.json` como este:

```
{
  "bifrost": 1,
  "id": "menta-fresca",
  "name": "Menta fresca",
  "author": "Tu nombre",
  "version": "1.0.0",
  "description": "Verde claro y paneles redondos.",
  "license": "CC BY 4.0",
  "tags": ["claro", "verde"],
  "colors": {
    "base": "#e6f6ee",
    "accent": "#0c8a5f",
    "accent2": "#f2a541"
  },
  "dark": false,
  "style": { "panel": "nube", "font": "moderna", "radius": 18 },
  "wall": { "type": "seda" },
  "home": "iconos",
  "sounds": { "pack": "burbuja" }
}
```

Comprime la carpeta en un .zip y ábrelo con **Tienda, Instalar un tema desde un archivo .zip**.

## Todos los campos

### Datos del tema

| Campo | Obligatorio | Qué es |
|---|---|---|
| `bifrost` | Sí | Versión del formato. Siempre `1` |
| `id` | Sí | Nombre interno, igual que la carpeta: minúsculas, números y guiones |
| `name` | Sí | El nombre que se ve, hasta 28 letras |
| `author` | Sí | Quién lo ha hecho |
| `version` | No | `1.0.0`. Súbela para que la tienda avise de que hay una actualización |
| `description` | No | Una o dos frases, hasta 200 letras |
| `license` | Recomendado | Qué pueden hacer los demás con él, por ejemplo `CC BY 4.0` |
| `url` | No | Tu página. Tiene que empezar por `https://` |
| `tags` | No | Hasta 6 palabras |

### Colores

Se escriben como `#rrggbb`.

| Campo | Qué pinta |
|---|---|
| `colors.base` | El fondo. Obligatorio |
| `colors.accent` | Lo elegido y los botones principales. Obligatorio |
| `colors.accent2` | Los detalles. Obligatorio |
| `colors.text` | El texto. Si no lo pones, se elige solo |
| `colors.panel` | Los paneles. Si no lo pones, sale del fondo |
| `colors.alt` | Los colores de su versión contraria: `base`, `accent` y `accent2`, y si quieres `text` y `panel`. Se usan cuando alguien pone tu tema en claro siendo oscuro, o al revés. Sin esto se calculan solos |
| `colors.game` | `true` para que el color cambie con la carátula de cada juego |
| `dark` | `true` si el fondo es oscuro |

El texto debe leerse bien sobre el fondo y los paneles. El revisor avisa si el contraste baja de 4,5.

### Aspecto (`style`)

| Campo | Opciones |
|---|---|
| `panel` | `nube` `tono` `cristal` `gel` `contorno` `perla` `plano` `relieve` `marco` |
| `font` | `moderna` `limpia` `suave` `ancha` `grotesca` `legible` `libro` `redonda` `tecnica` `neutra` `pixel` `mono` `estrecha` `mano` `sistema` |
| `title` | Otra letra solo para los títulos: cualquiera de las anteriores, o `arcade` `cartel` `comic` `carreras` `gordita` `epica` `plantilla` `neon` |
| `weight` | Grosor: `fina` `normal` `gruesa` |
| `caps` | `true` para escribir los títulos y los botones en mayúsculas |
| `spacing` | Separación entre letras, de `0` a `20` |
| `focus` | `anillo` `borde` `esquinas` `brillo` `relleno` |
| `radius` | Redondez de las esquinas, de `0` a `30` |
| `blur` | Desenfoque del cristal, de `0` a `40` |
| `skin` | Detalles de una consola: `nes` `snes` `n64` `gb` `md` `saturn` `dc` `ps1` `psone` `ps2` `psp` `gc` `wii` `ds` `3ds` `switch` |

### Fondo (`wall`)

| Campo | Qué es |
|---|---|
| `type` | `seda` `foco` `horizonte` `franjas` `grano` `aurora` `puntos` `rejilla` `olas` `burbujas` `aero` `liso` `ondas` `lineas` `cuadros` `cubos` `niebla` `espiral` `figuras` `estrellas` `bloques` `botones` `malla` `crt` `lcd` `losetas` `crema`, `arte` (la carátula del juego) o `imagen` (la tuya) |
| `top` | Imagen de la pantalla de arriba |
| `bottom` | Imagen de la pantalla de abajo |
| `move` | `false` para que el fondo no se mueva |

Con una sola imagen, se usa en las dos pantallas. En una consola de una pantalla o en un móvil, la de arriba llena el fondo entero.

### Menú de inicio (`home`)

| Opción | Cómo es |
|---|---|
| `cine` | El juego elegido a toda pantalla y filas de carátulas. Es el que sale si no pones ninguno |
| `tablero` | Widgets de distintos tamaños |
| `iconos` | Rejilla de iconos que se desplaza de lado |
| `canales` | Doce cuadros por página, con el reloj abajo |
| `cruz` | Categorías en horizontal y contenido en vertical |
| `fila` | Una fila de juegos grandes |
| `doble` | Paneles grandes para tocar |
| `menu` | Pantalla de título con una lista |
| `cubo` | Un cubo que gira con la cruceta |
| `orbita` | El último juego en el centro y lo demás alrededor |

También puedes usar los menús que imitan a los de cada consola. Quedan mejor con el fondo y el `skin` de la misma consola:

| Opción | Consola | `wall` y `skin` |
|---|---|---|
| `s-ps1` | PlayStation | `figuras`, `ps1` |
| `s-psone` | PS one | `losetas`, `psone` |
| `s-ps2` | PlayStation 2 | `niebla`, `ps2` |
| `s-saturn` | Saturn | `estrellas`, `saturn` |
| `s-dc` | Dreamcast | `espiral`, `dc` |
| `s-md` | Mega Drive Mini | `malla`, `md` |
| `s-mini` | NES o Super Nintendo Classic Mini | `crt` y `nes`, o `botones` y `snes` |
| `s-n64` | Nintendo 64 | `bloques`, `n64` |
| `s-gc` | GameCube | `cubos`, `gc` |
| `s-gb` | Game Boy | `lcd`, `gb` |
| `s-ds` | Nintendo DS | `cuadros`, `ds` |
| `s-3ds` | Nintendo 3DS | `crema`, `3ds` |

La PSP usa `cruz` con `ondas`; la Wii, `canales` con `lineas`; la Switch, `fila` con `liso`.

Quien use tu tema puede elegir otro en el Taller.

### Sonidos (`sounds`)

`pack` elige uno de los paquetes que ya trae Klak: `burbuja` `pixel` `madera` `canal` `cristal` `consola`. Encima puedes poner los tuyos, solo los que quieras cambiar:

| Campo | Cuándo suena |
|---|---|
| `mover` | Al moverte |
| `ok` | Al elegir |
| `atras` | Al volver |
| `cambio` | Al cambiar de sección |
| `music` | Música de fondo, en bucle |

### Iconos (`icons`)

Un dibujo por consola: `nes` `snes` `n64` `gc` `wii` `switch` `switch2` `gb` `gbc` `gba` `nds` `3ds` `md` `saturn` `dc` `psx` `ps2` `psp` `wiiu` `ps3` `ps4` `psvita` `sms` `gg` `mcd` `vb` `xbox` `x360` `pce` `neogeo` `ngpc` `ws` `a2600` `lynx` `vsmile` `otro`. Los que falten usan la consola en miniatura de Klak.

```
"icons": { "snes": "iconos/snes.png", "gba": "iconos/gba.png" }
```

## Archivos: tamaños y formatos

| Archivo | Tamaño recomendado | Formatos | Máximo |
|---|---|---|---|
| Fondo de arriba | 1920 × 1080 | svg, webp, jpg, png | 2 MB |
| Fondo de abajo | 1240 × 1080 | svg, webp, jpg, png | 2 MB |
| Icono | 256 × 256, sin fondo | svg, png, webp | 2 MB |
| Sonido | Menos de medio segundo | ogg, wav, mp3, m4a | 4 MB |
| Música | De 10 a 60 segundos | ogg, mp3, m4a, wav | 4 MB |

- Un tema no puede pasar de 12 MB ni de 40 archivos.
- Los nombres llevan solo letras sin tilde, números, guiones y barras bajas.
- Deja tranquilo el centro del fondo: encima van los juegos y el texto.
- Un tema no puede llevar programas. Los SVG con scripts o enlaces no pasan la revisión.

## Probarlo en el ordenador

Necesitas [Node.js](https://nodejs.org) y la carpeta de Klak.

1. Copia tu carpeta dentro de `web/themes`.
2. Abre una terminal en `web/themes` y escribe `node empaquetar.js`. Te dirá qué falla, o creará `index.json`.
3. En la carpeta principal escribe `node serve.mjs` y abre `http://localhost:5178`.
4. Tu tema estará en la tienda. Si cambias un archivo, desinstálalo y vuelve a instalarlo.

Para partir de algo hecho, copia uno de los que ya hay. `salon-recreativo` usa fondos, sonidos y música propios.

## Publicarlo para la comunidad

Un catálogo es una carpeta pública con temas y un `index.json`. Cualquiera puede tener el suyo:

1. Crea un repositorio público en GitHub.
2. Pon en la raíz `empaquetar.js`, `formato.js`, `package.json` y una carpeta por cada tema.
3. Escribe `node empaquetar.js "Temas de Marta"` y sube también el `index.json` que crea.
4. Comparte el nombre del repositorio, por ejemplo `marta/mis-temas`.

Los demás lo añaden en **Tienda, Añadir un catálogo de la comunidad**. Tus temas aparecerán junto al resto, y cuando subas el número de `version` verán que hay una actualización.

## Antes de publicar

- Usa imágenes, sonidos y letras tuyos o con permiso, y di de quién son en `description`.
- Inspirarse en una consola está bien. Copiar sus logotipos, sus sonidos o el arte de un juego puede hacer que te pidan retirar el tema.
- Míralo en las dos pantallas y muévete con la cruceta: lo elegido tiene que verse siempre. Prueba también la letra en **Enorme** y, si puedes, una sola pantalla: en el ordenador es `http://localhost:5178/solo.html`.
