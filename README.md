<div align="center">

# Klak

**A home for your retro games, made for two screens.**

Your cartridges, discs and consoles in 3D on the top screen; your library, apps and settings on the bottom one.
Built for the AYN Thor. It also runs on single-screen handhelds and phones, from Android 8.

[**Download the APK**](https://github.com/ruth-mrs/klak/releases/latest) · [Watch the video](https://github.com/ruth-mrs/klak/releases/download/v1.0/Klak-1.0-trailer.mp4) · [Leer en español](README.es.md)

<a href="https://github.com/ruth-mrs/klak/releases/download/v1.0/Klak-1.0-trailer.mp4"><img src="docs/klak.webp" width="800" alt="Klak on a dual-screen handheld: browsing cartridges, spinning one, putting a disc into its console and switching themes"></a>

</div>

## What it does

- **35 consoles modelled in 3D**, with their colours, regions and special editions. When you open a game, the cartridge or disc goes into its console the way it does in real life.
- **Cartridge or box, you choose.** Spin them with your finger or the right stick, open the box, read the manual.
- **29 themes**, light and dark, each with its own menu, background and sounds, and a shop with 12 more. Change the colour, the font and the home layout, or [make your own theme](web/themes/GUIDE.md).
- **A shelf you can decorate** with controllers, consoles, stickers and photos: tap a slot and pick, or drag things into place.
- **An in-game pause menu**: continue, take a screenshot, save and load states (RetroArch), or go back home and leave the game waiting.
- **RetroAchievements**, “Playing…” on your Discord profile, and covers from SteamGridDB or ScreenScraper if you connect your accounts.
- **Surprise me**, a roulette for when you can't decide.
- **Eight languages**: English, Spanish, French, German, Italian, Portuguese, Japanese and Simplified Chinese.
- **No ads, no accounts, no tracking.**

![Cartridges on the top screen and the library on the bottom one](docs/cartridges.webp)

![Decorating the shelf: the result on the top screen, the editor on the bottom one](docs/shelf.webp)

## Themes

![Eight of the themes, from Aero to the ones inspired by each console’s menu](docs/themes.webp)

## Install

1. On your device, download `Klak-1.1.1.apk` from [Releases](https://github.com/ruth-mrs/klak/releases/latest) and open it. Android will ask for permission to install apps from that source.
2. The welcome guide asks for your games folder: the one with a subfolder per console (`snes`, `gba`, `ps2`…), as in ES-DE.
3. In **Settings › Emulators**, check which emulator opens each console. Klak picks one you already have.
4. If you like it, set it as your home screen in Android's settings.

Klak needs Android 8 and Android System WebView 105 or later. The AYN Thor's own (109) works fine.

Klak doesn't include games, BIOS files or emulators. It opens your files with the emulators you install.

**Real covers and stickers are off by default.** They come from third-party sites, and you can turn them on in the welcome guide or in **Settings › Games**.

## Controls

| Button | What it does |
| --- | --- |
| A / B | Open or play / go back |
| X | Switch between cartridge and box |
| Y | Customise the game in the Workshop |
| START, or press and hold | Options for the game, app or folder |
| SELECT | Search the library, or customise the home screen |
| L and R | Change console or tab |
| L2 and R2 | Change section |
| Right stick, or drag on the top screen | Spin the cartridge, disc or console |

Everything can be done by touch too.

## One screen

On a phone or a single-screen handheld, both halves share the display: side by side in landscape, one above the other in portrait. You can change it in **Workshop › Screens**.

![Klak on a wide screen, on a 640 × 480 handheld and on a phone](docs/one-screen.webp)

## Supported systems

NES · Super Nintendo · Nintendo 64 · GameCube · Wii · Wii U · Switch · Switch 2 · Game Boy · Game Boy Color · Game Boy Advance · Virtual Boy · DS · 3DS · Master System · Game Gear · Mega Drive · Mega-CD · Saturn · Dreamcast · PlayStation · PS2 · PS3 · PS4 · PSP · PS Vita · Xbox · Xbox 360 · PC Engine · Neo Geo · Neo Geo Pocket · WonderSwan · Atari 2600 · Atari Lynx · V.Smile

Folders for other systems (`3do`, `msx`, `mame`…) also show up, with a generic console. What you can actually play depends on the emulators available for your device.

## Try it on a computer

You need [Node](https://nodejs.org) 20 or later. There's nothing to install:

```
node serve.mjs
```

Open <http://localhost:5178> to see both screens, or <http://localhost:5178/solo.html> for a single one. It comes with made-up sample games.

## Build the APK

You need the Android SDK (platform 37) and JDK 17 or later.

```
cd android
./gradlew assembleRelease
```

The APK ends up in `android/app/build/outputs/apk/release/`. It's signed with your debug key unless you create `android/firma.properties` with `archivo`, `clave`, `alias` and `claveAlias` (keystore path, password, alias and alias password). An APK signed with another key can't update the official one: uninstall that first.

If you add or remove an `import` in `web/js`, run `node tools/precarga.mjs`. To check translations, run `node tools/idiomas.mjs`.

| Folder | What's inside |
| --- | --- |
| `web/` | The whole interface: plain JavaScript modules and [Three.js](https://threejs.org), with no build step |
| `web/idiomas/` | Translations, one JSON file per language |
| `web/themes/` | Shop themes and the [guide to making one](web/themes/GUIDE.md) |
| `android/` | The Android app, in Kotlin: both screens, controller, folder scanning, emulators and the pause menu |
| `tools/` | Scripts to refresh thumbnails, image lists and translations |
| `tests/` | The end-to-end tests |

The code comments are in Spanish.

## Run the tests

You need Node 22 or later. The first test opens every screen in a Chromium browser and checks for cut-off text, buttons you can't reach, broken images and errors. Use version 109 to see what the AYN Thor sees:

```
node tests/web.mjs <path to chrome> <output folder>
```

The second one plays through the pause menu on an Android emulator with two simulated screens. A dummy game stands in for RetroArch and melonDS. Create an Android 13 emulator from an AOSP image (one without Google Play), start it, build Klak with `./gradlew assembleDebug` and run:

```
bash tests/android/compila.sh <games folder>
node tests/android/prepara.mjs android/app/build/outputs/apk/debug/app-debug.apk <games folder>
node tests/android/pausa.mjs <output folder>
```

`prepara.mjs` reinstalls Klak and changes Android settings, so it refuses to run on a real device. Both tests save screenshots and a JSON file with the results, and their messages are in Spanish. If your computer is busy, set `LENTO=2` to double the waits in `pausa.mjs`. They don't cover real emulators, sound or speed.

## Help out

If something breaks, [open an issue](https://github.com/ruth-mrs/klak/issues) with your device, your Android version and what you were doing. Translation fixes and new themes are very welcome.

## Licence and legal notice

Klak is free software under the [GNU GPL 3.0](LICENSE), with no warranty. The third-party pieces it uses, and their licences, are in [`licenses/`](licenses/).

Klak is a fan project. It isn't affiliated with, sponsored or approved by Nintendo, Sony, Sega, Microsoft, Atari, SNK, NEC, Bandai, VTech, AYN or any other company. Console, game and service names and logos are trademarks of their owners and are only used to identify each console and say what the app works with. The games and covers shown in the video belong to their owners; they aren't part of Klak or of this repository. Read the [full notice](web/legal/notice.md).

If you hold rights to something shown here and want it changed or removed, [open an issue](https://github.com/ruth-mrs/klak/issues).
