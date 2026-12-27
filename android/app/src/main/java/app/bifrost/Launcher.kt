package app.bifrost

import android.app.ActivityOptions
import android.content.ClipData
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.Display
import org.json.JSONObject

/** Abre cada emulador con el intent que espera (mismos parámetros que usa ES-DE en Android). */
object Launcher {
    /** Paquete del emulador de la partida. */
    var last: String? = null

    private class Emu(val name: String, vararg val targets: Pair<String, String>, val fill: Intent.(Uri, String) -> Unit)

    private val emus = mapOf(
        "melonds" to Emu("melonDS", "me.magnum.melonds" to "me.magnum.melonds.ui.emulator.EmulatorActivity", "me.magnum.melondualds" to "me.magnum.melonds.ui.emulator.EmulatorActivity") { u, _ -> action = "me.magnum.melonds.LAUNCH_ROM"; putExtra("uri", u.toString()) },
        "drastic" to Emu("DraStic", "com.dsemu.drastic" to "com.dsemu.drastic.DraSticActivity") { u, _ -> data = u },
        "azahar" to Emu("Azahar", "org.azahar_emu.azahar" to "org.citra.citra_emu.activities.EmulationActivity", "io.github.lime3ds.android" to "org.citra.citra_emu.activities.EmulationActivity") { u, _ -> data = u },
        "dolphin" to Emu("Dolphin", "org.dolphinemu.dolphinemu" to "org.dolphinemu.dolphinemu.ui.main.TvMainActivity") { u, _ -> action = Intent.ACTION_MAIN; addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER); putExtra("AutoStartFile", u.toString()) },
        "ppsspp" to Emu("PPSSPP", "org.ppsspp.ppssppgold" to "org.ppsspp.ppsspp.PpssppActivity", "org.ppsspp.ppsspp" to "org.ppsspp.ppsspp.PpssppActivity") { u, _ -> action = Intent.ACTION_VIEW; addCategory(Intent.CATEGORY_DEFAULT); data = u },
        "duckstation" to Emu("DuckStation", "com.github.stenzek.duckstation" to "com.github.stenzek.duckstation.EmulationActivity") { u, _ -> putExtra("bootPath", u.toString()); putExtra("resumeState", false) },
        "m64fz" to Emu("M64Plus FZ", "org.mupen64plusae.v3.fzurita.pro" to M64, "org.mupen64plusae.v3.fzurita" to M64, "org.mupen64plusae.v3.fzurita.amazon" to M64) { u, _ -> action = Intent.ACTION_VIEW; data = u },
        "nethersx2" to Emu("NetherSX2", "xyz.aethersx2.android" to PS2, "xyz.aethersx2.tturnip" to PS2, "xyz.aethersx2.cturnip" to PS2) { u, _ -> action = Intent.ACTION_MAIN; putExtra("bootPath", u.toString()) },
        "armsx2" to Emu("ARMSX2", "come.nanodata.armsx2" to ARMS, "com.armsx2" to ARMS, "com.armsx2.nightly" to ARMS, "come.nanodata.armsx2" to "kr.co.iefriends.pcsx2.MainActivity") { u, _ -> action = Intent.ACTION_VIEW; data = u },
        "flycast" to Emu("Flycast", "com.flycast.emulator" to "com.flycast.emulator.MainActivity", "com.flycast.emulator" to "com.reicast.emulator.MainActivity") { u, _ -> action = Intent.ACTION_VIEW; data = u },
        "redream" to Emu("Redream", "io.recompiled.redream" to "io.recompiled.redream.MainActivity") { u, _ -> action = Intent.ACTION_VIEW; data = u },
        "yabasanshiro" to Emu("Yaba Sanshiro 2", "org.devmiyax.yabasanshioro2.pro" to YABA, "org.devmiyax.yabasanshioro2" to YABA) { u, _ -> action = Intent.ACTION_VIEW; putExtra("org.uoyabause.android.FileNameUri", u.toString()) },
        "vita3k" to Emu("Vita3K", "org.vita3k.emulator" to VITA, "org.vita3k.emulator.ikhoeyZX" to VITA) { _, _ -> putExtra("AppStartParameters", arrayOf("-r", serial)) },
        "emucorev" to Emu("EmuCoreV", "com.sbro.emucorev" to "com.sbro.emucorev.core.vita.Emulator") { _, _ -> putExtra("AppStartParameters", arrayOf("-r", serial)) },
        "aps3e" to Emu("aPS3e", "aenu.aps3e.premium" to "aenu.aps3e.EmulatorActivity", "aenu.aps3e" to "aenu.aps3e.EmulatorActivity") { u, _ -> action = "aenu.intent.action.APS3E"; if (Uri.decode(u.toString()).endsWith(".ps3", true)) putExtra("game_dir", "/storage/emulated/0/Android/data/${component!!.packageName}/files/aps3e/config/dev_hdd0/game/$serial") else putExtra("iso_uri", u.toString()) },
        "armsx3" to Emu("ARMSX3", "com.armsx3" to "com.armsx2.Main") { u, p -> if (Uri.decode(u.toString()).endsWith(".ps3", true)) { action = Intent.ACTION_VIEW; putExtra("title_id", serial) } else putExtra("path", p.ifEmpty { u.toString() }) },
        "bachatas4" to Emu("BachataS4", "com.bachatas4.android" to BACHATA, "com.bachatas4.android.github" to BACHATA) { _, _ -> putExtra("game_id", serial) },
        "ax360e" to Emu("aX360e", "aenu.ax360e" to "aenu.ax360e.EmulatorActivity", "aenu.ax360e.free" to "aenu.ax360e.EmulatorActivity") { u, _ -> action = "aenu.intent.action.AX360E"; putExtra("game_uri", u.toString()) },
        "xendroid" to Emu("XenDroid", "xendroid.compose" to "xendroid.compose.EmulatorHostActivity") { u, _ -> data = u },
        "x1box" to Emu("X1 BOX", "com.izzy2lost.x1box" to "com.izzy2lost.x1box.LauncherActivity") { u, _ -> action = Intent.ACTION_VIEW; data = u },
        "hakux" to Emu("hakuX", "com.rfandango.haku_x" to "com.rfandango.haku_x.LauncherActivity") { u, _ -> action = Intent.ACTION_VIEW; data = u },
        "cemu" to Emu("Cemu", "info.cemu.cemu" to "info.cemu.cemu.emulation.EmulationActivity", "info.cemu.Cemu" to "info.cemu.Cemu.emulation.EmulationActivity") { u, _ -> data = u },
        "dsmile" to Emu("D.Smile", "com.dsmile.emulator" to "com.dsmile.emulator.ui.EmuActivity") { u, _ -> action = Intent.ACTION_VIEW; data = u },
        // MAME abre la V.Smile por su nombre de sistema y con el cartucho aparte; sus archivos de sistema (vsmile.zip) van en la misma carpeta.
        "mame4droid" to Emu("MAME4droid", "com.seleuco.mame4d2024" to "com.seleuco.mame4droid.MAME4droid") { _, p -> action = Intent.ACTION_VIEW; data = Uri.parse("vsmile"); val q = { s: String -> if ('\'' in s) s else "'$s'" }; putExtra("cli_params", "-rompath ${q(p.substringBeforeLast('/'))} -cart ${q(p)}") },
        // ES-DE abre así los emuladores derivados de yuzu.
        "eden" to Emu("Eden", "dev.eden.eden_emulator" to YUZU, "dev.eden.eden_emulator.nightly" to YUZU, "dev.legacy.eden_emulator" to YUZU, "dev.legacy.eden_emulator.nightly" to YUZU) { u, _ -> action = "android.nfc.action.TECH_DISCOVERED"; data = u },
    )
    private const val BACHATA = "com.bachatas4.android.DirectLaunchActivity"
    private val bySerial = setOf("vita3k", "emucorev", "bachatas4")
    private const val VITA = "org.vita3k.emulator.Emulator"
    /** PS Vita, PS3 y PS4 abren por número de serie: está en el nombre del archivo o dentro de él. */
    private var serial = ""
    private fun serialOf(c: Context, uri: Uri): String {
        val re = Regex("[A-Z]{4}-?\\d{5}"); val name = Uri.decode(uri.toString()).substringAfterLast('/')
        re.find(name)?.let { return it.value.replace("-", "") }
        if (!name.lowercase().let { it.endsWith(".psvita") || it.endsWith(".ps3") || it.endsWith(".ps4") }) return ""
        return try { c.contentResolver.openInputStream(uri)?.use { s -> val b = ByteArray(200); val n = s.read(b); if (n > 0) re.find(String(b, 0, n))?.value?.replace("-", "") ?: "" else "" } ?: "" } catch (e: Exception) { "" }
    }
    private const val PS2 = "xyz.aethersx2.android.EmulationActivity"
    private const val ARMS = "com.armsx2.MainActivity"
    private const val YABA = "org.uoyabause.android.Yabause"
    private const val YUZU = "org.yuzu.yuzu_emu.activities.EmulationActivity"
    private const val M64 = "paulscode.android.mupen64plusae.SplashActivity"
    private val RETROS = listOf("com.retroarch.aarch64", "com.retroarch.ra32", "com.retroarch")
    private const val RETRO = "com.retroarch.browser.retroactivity.RetroActivityFuture"

    private fun installed(c: Context, pkg: String) = try { c.packageManager.getPackageInfo(pkg, 0); true } catch (e: Exception) { false }

    /** Emuladores que la consola tiene instalados; «ra» es RetroArch. */
    fun available(c: Context): List<String> = emus.filter { e -> e.value.targets.any { installed(c, it.first) } }.keys.toList() + if (RETROS.any { installed(c, it) }) listOf("ra") else emptyList()

    /** Algunos emuladores cambiaron de actividad entre versiones: se usa la que exista. */
    private fun has(c: Context, t: Pair<String, String>) = try { c.packageManager.getActivityInfo(ComponentName(t.first, t.second), 0); true } catch (e: Exception) { false }

    fun launch(a: ScreenActivity, o: JSONObject): String {
        if (o.optBoolean("demo")) return "Es un juego de muestra. Elige tu carpeta en Ajustes."
        val id = o.getString("emu"); val uri = Uri.parse(o.getString("uri")); val path = o.getString("path")
        if (id == "abrir") return choose(a, uri, o.optString("title"))
        val i = Intent()
        val pkg = if (id.startsWith("ra:")) {
            val p = RETROS.firstOrNull { installed(a, it) } ?: return "RetroArch no está instalado"
            if (path.isEmpty()) return "RetroArch no puede abrir juegos de esta ubicación"
            i.component = ComponentName(p, RETRO)
            i.putExtra("ROM", path).putExtra("LIBRETRO", "/data/data/$p/cores/${id.drop(3)}_libretro_android.so").putExtra("CONFIGFILE", "/storage/emulated/0/Android/data/$p/files/retroarch.cfg")
            p
        } else {
            val e = emus[id] ?: return "Emulador desconocido"
            val t = e.targets.firstOrNull { has(a, it) } ?: e.targets.firstOrNull { installed(a, it.first) } ?: return "${e.name} no está instalado"
            i.component = ComponentName(t.first, t.second); serial = serialOf(a, uri)
            if (serial.isEmpty() && id in bySerial) return "${e.name} necesita el número de serie en el nombre del archivo, por ejemplo [PCSB00245]"
            if (path.isEmpty() && id == "mame4droid") return "MAME4droid no puede abrir juegos de esta ubicación"
            // MAME4droid separa la orden por espacios y solo entiende comillas simples.
            if (id == "mame4droid" && '\'' in path && ' ' in path) return "MAME4droid no abre archivos con apóstrofo en el nombre: quítaselo o usa D.Smile"
            e.fill(i, uri, path); t.first
        }
        i.clipData = ClipData.newRawUri("", uri)
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
        try { a.grantUriPermission(pkg, uri, Intent.FLAG_GRANT_READ_URI_PERMISSION) } catch (_: SecurityException) {}
        return try {
            val both = o.optBoolean("freeBottom"); startOnTop(a, i)
            a.runOnUiThread { Game.started(pkg, both); if (both) { Hub.freedBottom = true; Hub.bottom?.moveTaskToBack(true) } }
            "ok"
        } catch (e: Exception) { "No se pudo abrir el emulador: ${e.javaClass.simpleName}" }
    }

    /** Consolas sin emulador conocido: Android pregunta con qué aplicación abrir el archivo. */
    private fun choose(a: ScreenActivity, uri: Uri, title: String): String {
        val i = Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/octet-stream").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK); i.clipData = ClipData.newRawUri("", uri)
        if (a.packageManager.queryIntentActivities(i, 0).none { it.activityInfo.packageName != a.packageName }) return "Ninguna aplicación instalada abre este tipo de archivo"
        return try { startOnTop(a, Intent.createChooser(i, title).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); a.runOnUiThread { Game.started(null, false) }; "ok" } catch (e: Exception) { "No se pudo abrir: ${e.javaClass.simpleName}" }
    }

    /** Lo mismo que tocar su icono: Android trae delante el emulador tal como estaba, sin volver a abrir el juego. */
    fun toFront(a: ScreenActivity) { last?.let { p -> a.packageManager.getLaunchIntentForPackage(p)?.let { startOnTop(a, it.addFlags(Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED)) } } }
    fun startOnTop(a: ScreenActivity, i: Intent) = a.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), ActivityOptions.makeBasic().setLaunchDisplayId(Display.DEFAULT_DISPLAY).toBundle())
}
