package app.bifrost

import android.app.ActivityOptions
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.graphics.Bitmap
import android.graphics.Canvas
import android.net.Uri
import android.provider.Settings
import android.util.LruCache
import android.webkit.WebResourceResponse
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream

/** Las aplicaciones que no son juegos: lista, iconos y en qué pantalla se abren. */
object Apps {
    private val icons = LruCache<String, ByteArray>(160)
    private val emus = Regex("retroarch|emulat|ppsspp|dolphin|drastic|citra|azahar|lime3ds|yuzu|eden|sudachi|citron|skyline|duckstation|aethersx2|nethersx2|armsx2|flycast|redream|yabasanshiro|yabause|mupen64|m64plus|melonds|cemu|vita3k|winlator|gamehub|scummvm|mame|epsxe|fpse|pizza ?boy|my ?boy|snes9x|lemuroid|gamenative|play!", RegexOption.IGNORE_CASE)

    fun json(c: Context): String {
        val pm = c.packageManager
        val list = pm.queryIntentActivities(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0).filter { it.activityInfo.packageName != c.packageName }.distinctBy { it.activityInfo.packageName }.map {
            val pkg = it.activityInfo.packageName; val label = it.loadLabel(pm).toString()
            val cat = if (emus.containsMatchIn(pkg) || emus.containsMatchIn(label)) "emus" else when (it.activityInfo.applicationInfo.category) {
                ApplicationInfo.CATEGORY_GAME -> "juegos"; ApplicationInfo.CATEGORY_AUDIO, ApplicationInfo.CATEGORY_VIDEO, ApplicationInfo.CATEGORY_IMAGE -> "ocio"; ApplicationInfo.CATEGORY_SOCIAL -> "social"; else -> "otras"
            }
            Triple(pkg, label, cat)
        }.sortedBy { it.second.lowercase() }
        return JSONArray(list.map { JSONObject().put("pkg", it.first).put("label", it.second).put("cat", it.third) }).toString()
    }
    /** Sirve /icon/<paquete> en PNG. */
    fun icon(c: Context, pkg: String): WebResourceResponse? = try {
        val b = icons.get(pkg) ?: Bitmap.createBitmap(168, 168, Bitmap.Config.ARGB_8888).let { m ->
            c.packageManager.getApplicationIcon(pkg).apply { setBounds(0, 0, 168, 168); draw(Canvas(m)) }
            ByteArrayOutputStream().also { m.compress(Bitmap.CompressFormat.PNG, 100, it); m.recycle() }.toByteArray().also { icons.put(pkg, it) }
        }
        WebResourceResponse("image/png", null, ByteArrayInputStream(b))
    } catch (e: Exception) { null }

    fun open(a: ScreenActivity, pkg: String, low: Boolean): Boolean {
        val i = a.packageManager.getLaunchIntentForPackage(pkg) ?: return false
        val d = if (low) a.secondScreen() else null
        return try { if (d != null) a.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), ActivityOptions.makeBasic().setLaunchDisplayId(d.displayId).toBundle()) else Launcher.startOnTop(a, i); true }
        catch (e: Exception) { try { Launcher.startOnTop(a, i); true } catch (e: Exception) { false } }
    }
    fun panel(a: ScreenActivity, k: String) {
        val action = when (k) { "wifi" -> Settings.Panel.ACTION_WIFI; "volumen" -> Settings.Panel.ACTION_VOLUME; "bluetooth" -> Settings.ACTION_BLUETOOTH_SETTINGS; "pantalla" -> Settings.ACTION_DISPLAY_SETTINGS; else -> Settings.ACTION_SETTINGS }
        try { a.startActivity(Intent(action)) } catch (e: Exception) { a.startActivity(Intent(Settings.ACTION_SETTINGS)) }
    }
    fun info(a: ScreenActivity, pkg: String) = a.startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", pkg, null)))
    fun url(a: ScreenActivity, s: String) { val u = Uri.parse(s); if (u.scheme == "https" && !u.host.isNullOrEmpty()) try { Launcher.startOnTop(a, Intent(Intent.ACTION_VIEW, u)) } catch (_: Exception) {} }
}
