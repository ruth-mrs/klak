<div align="center">

# Klak

**La casa de tus juegos retro, pensada para dos pantallas.**

Arriba, tus cartuchos, discos y consolas en 3D; abajo, tu biblioteca, tus aplicaciones y los ajustes.
Hecho para la AYN Thor. También funciona en consolas de una pantalla y en móviles, desde Android 8.

[**Descargar el APK**](https://github.com/ruth-mrs/klak/releases/latest) · [Ver el vídeo](https://github.com/ruth-mrs/klak/releases/download/v1.0/Klak-1.0-presentacion.mp4) · [Read in English](README.md)

<a href="https://github.com/ruth-mrs/klak/releases/download/v1.0/Klak-1.0-presentacion.mp4"><img src="docs/klak.webp" width="800" alt="Klak en una consola de dos pantallas: pasa cartuchos, gira uno, mete un disco en su consola y cambia de tema"></a>

</div>

## Qué hace

- **35 consolas modeladas en 3D**, con sus colores, regiones y ediciones especiales. Al abrir un juego, el cartucho o el disco entra en su consola como en la real.
- **Cartucho o carátula, tú eliges.** Gíralos con el dedo o con el stick derecho, abre la caja y lee el manual.
- **29 temas**, claros y oscuros, cada uno con su menú, su fondo y sus sonidos, y una tienda con otros 12. Cambia el color, la letra y el diseño del inicio, o [crea tu propio tema](web/themes/GUIA.md).
- **Una estantería que decoras tú**, con mandos, consolas, pegatinas y fotos: toca un hueco y elige, o arrastra las cosas a su sitio.
- **Menú de pausa dentro del juego**: seguir, hacer una captura, guardar y cargar estados (RetroArch) o volver al inicio y dejar el juego esperando.
- **RetroAchievements**, «Jugando a…» en tu perfil de Discord y carátulas de SteamGridDB o ScreenScraper, si conectas tus cuentas.
- **Sorpréndeme**, una ruleta para cuando no sabes a qué jugar.
- **Ocho idiomas**: español, inglés, francés, alemán, italiano, portugués, japonés y chino simplificado.
- **Sin anuncios, sin cuentas y sin seguimiento.**

![Los cartuchos en la pantalla de arriba y la biblioteca en la de abajo](docs/cartridges.webp)

![Decorando la estantería: arriba, cómo queda; abajo, el editor](docs/shelf.webp)

## Temas

![Ocho de los temas, desde Aero hasta los inspirados en el menú de cada consola](docs/themes.webp)

## Instalar

1. En tu consola, descarga `Klak-1.1.1.apk` de [Releases](https://github.com/ruth-mrs/klak/releases/latest) y ábrelo. Android pedirá permiso para instalar aplicaciones de ese origen.
2. La guía de bienvenida te pide la carpeta de juegos: la que tiene una subcarpeta por consola (`snes`, `gba`, `ps2`…), como en ES-DE.
3. En **Ajustes › Emuladores**, revisa con qué se abre cada consola. Klak elige uno que ya tengas.
4. Si te convence, ponlo como pantalla de inicio desde los ajustes de Android.

Klak necesita Android 8 y WebView del sistema Android 105 o posterior. El que trae la AYN Thor (109) vale.

Klak no incluye juegos, BIOS ni emuladores. Abre tus archivos con los emuladores que tú instales.

**Las carátulas y pegatinas reales vienen apagadas.** Se descargan de webs de terceros, y puedes activarlas en la guía de bienvenida o en **Ajustes › Juegos**.

## Controles

| Botón | Qué hace |
| --- | --- |
| A / B | Abrir o jugar / volver |
| X | Cambiar entre cartucho y carátula |
| Y | Personalizar el juego en el Taller |
| START, o mantener pulsado | Opciones del juego, la aplicación o la carpeta |
| SELECT | Buscar en la biblioteca o personalizar el inicio |
| L y R | Cambiar de consola o de pestaña |
| L2 y R2 | Cambiar de sección |
| Stick derecho, o arrastrar en la pantalla de arriba | Girar el cartucho, el disco o la consola |

También se puede hacer todo con el dedo.

## Una sola pantalla

En un móvil o en una consola de una pantalla, las dos mitades se la reparten: una al lado de la otra si es apaisada y una encima de otra si es vertical. Se cambia en **Taller › Pantallas**.

![Klak en una pantalla ancha, en una consola de 640 × 480 y en un móvil](docs/one-screen.webp)

## Consolas

NES · Super Nintendo · Nintendo 64 · GameCube · Wii · Wii U · Switch · Switch 2 · Game Boy · Game Boy Color · Game Boy Advance · Virtual Boy · DS · 3DS · Master System · Game Gear · Mega Drive · Mega-CD · Saturn · Dreamcast · PlayStation · PS2 · PS3 · PS4 · PSP · PS Vita · Xbox · Xbox 360 · PC Engine · Neo Geo · Neo Geo Pocket · WonderSwan · Atari 2600 · Atari Lynx · V.Smile

Las carpetas de otros sistemas (`3do`, `msx`, `mame`…) también salen, con una consola genérica. A qué puedes jugar de verdad depende de los emuladores que haya para tu aparato.

## Probarlo en el ordenador

Hace falta [Node](https://nodejs.org) 20 o posterior. No hay que instalar nada más:

```
node serve.mjs
```

Abre <http://localhost:5178> para ver las dos pantallas, o <http://localhost:5178/solo.html> para una sola. Trae juegos de muestra inventados.

## Compilar el APK

Hacen falta el SDK de Android (plataforma 37) y un JDK 17 o posterior.

```
cd android
./gradlew assembleRelease
```

El APK queda en `android/app/build/outputs/apk/release/`. Lleva tu firma de pruebas, salvo que crees `android/firma.properties` con `archivo`, `clave`, `alias` y `claveAlias`. Un APK firmado con otra clave no puede actualizar el oficial: hay que desinstalar ese antes.

Si añades o quitas un `import` en `web/js`, ejecuta `node tools/precarga.mjs`. Para revisar las traducciones, `node tools/idiomas.mjs`.

| Carpeta | Qué hay |
| --- | --- |
| `web/` | Toda la interfaz: módulos de JavaScript y [Three.js](https://threejs.org), sin compilar nada |
| `web/idiomas/` | Las traducciones, un JSON por idioma |
| `web/themes/` | Los temas de la tienda y la [guía para crear uno](web/themes/GUIA.md) |
| `android/` | La aplicación de Android, en Kotlin: las dos pantallas, el mando, la carpeta de juegos, los emuladores y el menú de pausa |
| `tools/` | Programas para rehacer miniaturas, listas de imágenes y traducciones |
| `tests/` | Las pruebas de principio a fin |

## Pasar las pruebas

Hace falta Node 22 o posterior. La primera abre todas las pantallas en un navegador Chromium y busca textos cortados, botones que no se pueden tocar, imágenes rotas y errores. Con la versión 109 se ve lo mismo que en la AYN Thor:

```
node tests/web.mjs <ruta de chrome> <carpeta de salida>
```

La segunda recorre el menú de pausa en un emulador de Android con dos pantallas simuladas. Un juego de prueba hace de RetroArch y de melonDS. Crea un emulador de Android 13 con una imagen AOSP (sin Google Play), arráncalo, compila Klak con `./gradlew assembleDebug` y ejecuta:

```
bash tests/android/compila.sh <carpeta de juegos>
node tests/android/prepara.mjs android/app/build/outputs/apk/debug/app-debug.apk <carpeta de juegos>
node tests/android/pausa.mjs <carpeta de salida>
```

`prepara.mjs` reinstala Klak y cambia ajustes de Android, así que se niega a funcionar en una consola de verdad. Las dos guardan capturas y un JSON con los resultados. Si el ordenador está ocupado, `LENTO=2` duplica las esperas de `pausa.mjs`. No cubren los emuladores reales, el sonido ni la velocidad.

## Colaborar

Si algo falla, [abre una incidencia](https://github.com/ruth-mrs/klak/issues) y di qué aparato tienes, qué versión de Android y qué estabas haciendo. Las correcciones de traducciones y los temas nuevos son muy bienvenidos.

## Licencia y aviso legal

Klak es software libre con licencia [GNU GPL 3.0](LICENSE), sin ninguna garantía. Las piezas de otras personas que usa, con sus licencias, están en [`licenses/`](licenses/).

Klak es un proyecto de aficionados. No tiene relación con Nintendo, Sony, Sega, Microsoft, Atari, SNK, NEC, Bandai, VTech, AYN ni ninguna otra empresa, y ninguna lo patrocina ni lo ha aprobado. Los nombres y los logotipos de consolas, juegos y servicios son marcas de sus dueños y solo se usan para reconocer cada consola y decir con qué funciona la aplicación. Los juegos y las carátulas que salen en el vídeo son de sus dueños: no forman parte de Klak ni de este repositorio. Lee el [aviso completo](web/legal/aviso.md).

Si tienes derechos sobre algo que aparece aquí y quieres que se cambie o se retire, [abre una incidencia](https://github.com/ruth-mrs/klak/issues).
