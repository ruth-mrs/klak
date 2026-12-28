#!/bin/bash
# Compila sin Gradle los dos juegos de prueba (uno hace de RetroArch y otro, a dos pantallas, de melonDS).   bash tests/android/compila.sh <carpeta de salida>
# Usa lo más nuevo que haya en el SDK de Android (ANDROID_HOME) y el Java de JAVA_HOME o, si no hay, el del sistema.
set -e; mkdir -p "$1"; O="$(cd "$1" && pwd)"; cd "$(dirname "$0")/juego"
SDK="$ANDROID_HOME"; for d in "${LOCALAPPDATA}/Android/Sdk" "$HOME/Library/Android/sdk" "$HOME/Android/Sdk"; do [ -z "$SDK" ] && [ -d "$d" ] && SDK="$d"; done; [ -d "$SDK" ] || { echo "No encuentro el SDK de Android: pon su carpeta en ANDROID_HOME"; exit 1; }
ultimo() { ls -d "$SDK/$1"/* | sort -V | tail -1; }; BT="$(ultimo build-tools)"; PL="$(ultimo platforms)/android.jar"; J="${JAVA_HOME:+$JAVA_HOME/bin/}"; command -v cygpath >/dev/null && { O="$(cygpath -m "$O")"; PL="$(cygpath -m "$PL")"; BT="$(cygpath -m "$BT")"; }
K="$O/prueba.jks"; [ -f "$K" ] || "${J}keytool" -genkeypair -keystore "$K" -storepass android -keypass android -alias prueba -keyalg RSA -validity 10000 -dname CN=Prueba 2>/dev/null
rm -rf "$O/cl"; mkdir -p "$O/cl"; "${J}javac" -encoding UTF-8 -nowarn -source 11 -target 11 -classpath "$PL" -d "$O/cl" $(find src -name '*.java') 2>&1 | grep -v "warning\|obsolete" || true
"${J}java" -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --min-api 26 --lib "$PL" --output "$O" $(find "$O/cl" -name '*.class')
for v in AndroidManifest:juego ds:juego-ds; do n="${v#*:}"; "$BT/aapt2" link -o "$O/$n.a" -I "$PL" --manifest "${v%%:*}.xml"; (cd "$O" && "${J}jar" uf "$n.a" classes.dex); "$BT/zipalign" -f 4 "$O/$n.a" "$O/$n.apk"
"${J}java" -jar "$BT/lib/apksigner.jar" sign --ks "$K" --ks-pass pass:android --key-pass pass:android "$O/$n.apk"; rm "$O/$n.a"; done; echo "listo: $O"
