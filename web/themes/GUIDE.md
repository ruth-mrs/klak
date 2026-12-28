# Make a theme for Klak

A theme changes the colours, the background of both screens, the font, the panels, the sounds, the music, the icons and the home menu. You don’t need to know how to code: it’s a folder with a text file, `theme.json`, and any images or sounds you want.

## The quick way: on the console

1. Open **Workshop, Theme, Customise** and change whatever you like: light or dark, colour, font, background and panels. What you see is what gets saved.
2. Choose the layout in **Workshop, Home**.
3. Press **Export as a .zip file** and give it a name.

That file is already a complete theme. You can give it to anyone, open it on a computer to touch it up, or publish it.

## Your first theme by hand

Create a folder with your theme’s name, in lowercase and without spaces, and put a `theme.json` like this one inside:

```
{
  "bifrost": 1,
  "id": "fresh-mint",
  "name": "Fresh mint",
  "author": "Your name",
  "version": "1.0.0",
  "description": "Light green and round panels.",
  "license": "CC BY 4.0",
  "tags": ["light", "green"],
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

Compress the folder into a .zip and open it with **Shop, Install a theme from a .zip file**. The option names inside the file are always in Spanish, whatever language you use.

## All the fields

### Theme details

| Field | Required | What it is |
|---|---|---|
| `bifrost` | Yes | Format version. Always `1` |
| `id` | Yes | Internal name, same as the folder: lowercase letters, numbers and hyphens |
| `name` | Yes | The name people see, up to 28 letters |
| `author` | Yes | Who made it |
| `version` | No | `1.0.0`. Raise it so the shop announces an update |
| `description` | No | One or two sentences, up to 200 letters |
| `license` | Recommended | What others may do with it, for example `CC BY 4.0` |
| `url` | No | Your page. It must start with `https://` |
| `tags` | No | Up to 6 words |

### Colours

Written as `#rrggbb`.

| Field | What it paints |
|---|---|
| `colors.base` | The background. Required |
| `colors.accent` | The selection and the main buttons. Required |
| `colors.accent2` | The details. Required |
| `colors.text` | The text. If you leave it out, it’s chosen for you |
| `colors.panel` | The panels. If you leave it out, it comes from the background |
| `colors.alt` | The colours of the opposite version: `base`, `accent` and `accent2`, plus `text` and `panel` if you like. Used when someone sets your dark theme to light, or the other way round. Without it they’re worked out for you |
| `colors.game` | `true` to make the colour change with each game’s cover |
| `dark` | `true` if the background is dark |

Text must be easy to read on the background and on the panels. The checker warns you if the contrast drops below 4.5.

### Look (`style`)

| Field | Options |
|---|---|
| `panel` | `nube` `tono` `cristal` `gel` `contorno` `perla` `plano` `relieve` `marco` |
| `font` | `moderna` `limpia` `suave` `ancha` `grotesca` `legible` `libro` `redonda` `tecnica` `neutra` `pixel` `mono` `estrecha` `mano` `sistema` |
| `title` | Another font just for titles: any of the above, or `arcade` `cartel` `comic` `carreras` `gordita` `epica` `plantilla` `neon` |
| `weight` | Weight: `fina` `normal` `gruesa` (thin, normal, bold) |
| `caps` | `true` to write titles and buttons in capitals |
| `spacing` | Letter spacing, from `0` to `20` |
| `focus` | `anillo` `borde` `esquinas` `brillo` `relleno` |
| `radius` | How round the corners are, from `0` to `30` |
| `blur` | Glass blur, from `0` to `40` |
| `skin` | Details of one console: `nes` `snes` `n64` `gb` `md` `saturn` `dc` `ps1` `psone` `ps2` `psp` `gc` `wii` `ds` `3ds` `switch` |

### Background (`wall`)

| Field | What it is |
|---|---|
| `type` | `seda` `foco` `horizonte` `franjas` `grano` `aurora` `puntos` `rejilla` `olas` `burbujas` `aero` `liso` `ondas` `lineas` `cuadros` `cubos` `niebla` `espiral` `figuras` `estrellas` `bloques` `botones` `malla` `crt` `lcd` `losetas` `crema`, `arte` (the game’s cover) or `imagen` (your own) |
| `top` | Image for the top screen |
| `bottom` | Image for the bottom screen |
| `move` | `false` to keep the background still |

With a single image, it’s used on both screens. On a single-screen console or a phone, the top one fills the whole background.

### Home menu (`home`)

| Option | What it’s like |
|---|---|
| `cine` | The selected game full screen and rows of covers. This is the default |
| `tablero` | Widgets of different sizes |
| `iconos` | A grid of icons that scrolls sideways |
| `canales` | Twelve tiles per page, with the clock below |
| `cruz` | Categories across and contents down |
| `fila` | A row of large games |
| `doble` | Large panels to tap |
| `menu` | A title screen with a list |
| `cubo` | A cube you turn with the D-pad |
| `orbita` | Your last game in the centre and everything else around it |

You can also use the menus that imitate each console’s own. They look best with the background and `skin` of the same console:

| Option | Console | `wall` and `skin` |
|---|---|---|
| `s-ps1` | PlayStation | `figuras`, `ps1` |
| `s-psone` | PS one | `losetas`, `psone` |
| `s-ps2` | PlayStation 2 | `niebla`, `ps2` |
| `s-saturn` | Saturn | `estrellas`, `saturn` |
| `s-dc` | Dreamcast | `espiral`, `dc` |
| `s-md` | Mega Drive Mini | `malla`, `md` |
| `s-mini` | NES or Super Nintendo Classic Mini | `crt` and `nes`, or `botones` and `snes` |
| `s-n64` | Nintendo 64 | `bloques`, `n64` |
| `s-gc` | GameCube | `cubos`, `gc` |
| `s-gb` | Game Boy | `lcd`, `gb` |
| `s-ds` | Nintendo DS | `cuadros`, `ds` |
| `s-3ds` | Nintendo 3DS | `crema`, `3ds` |

PSP uses `cruz` with `ondas`; Wii, `canales` with `lineas`; Switch, `fila` with `liso`.

Anyone using your theme can pick another layout in the Workshop.

### Sounds (`sounds`)

`pack` picks one of the packs that come with Klak: `burbuja` `pixel` `madera` `canal` `cristal` `consola`. You can add your own on top, only the ones you want to change:

| Field | When it plays |
|---|---|
| `mover` | When you move |
| `ok` | When you choose |
| `atras` | When you go back |
| `cambio` | When you change section |
| `music` | Background music, looped |

### Icons (`icons`)

One drawing per console: `nes` `snes` `n64` `gc` `wii` `switch` `switch2` `gb` `gbc` `gba` `nds` `3ds` `md` `saturn` `dc` `psx` `ps2` `psp` `wiiu` `ps3` `ps4` `psvita` `sms` `gg` `mcd` `vb` `xbox` `x360` `pce` `neogeo` `ngpc` `ws` `a2600` `lynx` `vsmile` `otro`. Any that are missing use Klak’s own icon.

```
"icons": { "snes": "icons/snes.png", "gba": "icons/gba.png" }
```

## Files: sizes and formats

| File | Recommended size | Formats | Limit |
|---|---|---|---|
| Top background | 1920 × 1080 | svg, webp, jpg, png | 2 MB |
| Bottom background | 1240 × 1080 | svg, webp, jpg, png | 2 MB |
| Icon | 256 × 256, no background | svg, png, webp | 2 MB |
| Sound | Under half a second | ogg, wav, mp3, m4a | 4 MB |
| Music | 10 to 60 seconds | ogg, mp3, m4a, wav | 4 MB |

- A theme can’t go over 12 MB or 40 files.
- File names may only use letters without accents, numbers, hyphens and underscores.
- Keep the centre of the background calm: games and text go on top of it.
- A theme can’t contain programs. SVG files with scripts or links don’t pass the check.

## Try it on a computer

You need [Node.js](https://nodejs.org) and the Klak folder.

1. Copy your folder into `web/themes`.
2. Open a terminal in `web/themes` and type `node empaquetar.js`. It tells you what’s wrong, or creates `index.json`.
3. In the main folder type `node serve.mjs` and open `http://localhost:5178`.
4. Your theme will be in the shop. If you change a file, uninstall it and install it again.

To start from something finished, copy one of the existing themes. `salon-recreativo` uses its own backgrounds, sounds and music.

## Publish it for the community

A catalogue is a public folder with themes and an `index.json`. Anyone can have one:

1. Create a public repository on GitHub.
2. Put `empaquetar.js`, `formato.js`, `package.json` and one folder per theme at the top level.
3. Type `node empaquetar.js "Marta’s themes"` and upload the `index.json` it creates too.
4. Share the repository’s name, for example `marta/my-themes`.

Others add it in **Shop, Add a community catalogue**. Your themes will show up next to the rest, and when you raise the `version` number they’ll see there’s an update.

## Before you publish

- Use images, sounds and fonts that are yours or that you have permission for, and say whose they are in `description`.
- Taking inspiration from a console is fine. Copying its logos, its sounds or a game’s art may get you asked to take the theme down.
- Look at it on both screens and move around with the D-pad: the selection must always be visible. Also try the text size at **Huge** and, if you can, a single screen: on a computer that’s `http://localhost:5178/solo.html`.
