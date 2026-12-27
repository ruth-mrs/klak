package app.bifrost

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.content.res.Configuration
import android.os.BatteryManager
import android.os.SystemClock
import android.os.VibrationEffect
import android.os.Vibrator
import android.provider.Settings
import android.view.InputDevice
import android.view.KeyEvent
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/** Métodos que la interfaz ve como `window.Bifrost`. Se llaman desde un hilo secundario. */
class Bridge(private val a: ScreenActivity) {
    private val profile get() = File(a.filesDir, "profile.json")

    @JavascriptInterface fun post(json: String) = Hub.relay(a, json)
    @JavascriptInterface fun loadProfile(): String? = profile.takeIf { it.exists() }?.readText()
    @JavascriptInterface fun saveProfile(s: String) { val t = File(a.filesDir, "profile.tmp"); t.writeText(s); t.renameTo(profile) }

    @JavascriptInterface fun library(): String = Library.json(a)
    @JavascriptInterface fun folder(): String = Library.rootName(a, false)
    @JavascriptInterface fun mediaFolder(): String = Library.rootName(a, true)
    @JavascriptInterface fun pickFolder() = a.runOnUiThread { a.pickFolder(false) }
    @JavascriptInterface fun pickMedia() = a.runOnUiThread { a.pickFolder(true) }
    @JavascriptInterface fun pickImage() = a.runOnUiThread { a.pickImage() }
    @JavascriptInterface fun scan() = Library.scan(a)
    @JavascriptInterface fun makeFolders(): Int = Library.makeFolders(a)

    @JavascriptInterface fun battery(): Int = a.getSystemService(BatteryManager::class.java).getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
    /** ¿Hay un mando, propio o conectado? Sin él se quitan las ayudas de los botones. */
    @JavascriptInterface fun hasPad(): Boolean = InputDevice.getDeviceIds().any { id -> InputDevice.getDevice(id)?.let { d -> !d.isVirtual && (d.supportsSource(InputDevice.SOURCE_GAMEPAD) || d.supportsSource(InputDevice.SOURCE_JOYSTICK)) && d.hasKeys(KeyEvent.KEYCODE_BUTTON_A)[0] } == true }
    @JavascriptInterface fun nightMode(): Boolean = a.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
    /** Milisegundos que la consola lleva despierta desde que se encendió: así el tiempo de juego sale bien aunque Android pare o cierre la aplicación. */
    @JavascriptInterface fun uptime(): Double = SystemClock.uptimeMillis().toDouble()
    /** La partida vista desde Android. «boot» es la hora a la que se encendió la consola. */
    @JavascriptInterface fun session(): String = JSONObject().put("playing", Hub.playing).put("out", Hub.out).put("boot", System.currentTimeMillis() - SystemClock.elapsedRealtime()).toString()
    @Suppress("DEPRECATION")
    @JavascriptInterface fun vibrate(ms: Int) { a.getSystemService(Vibrator::class.java)?.vibrate(VibrationEffect.createOneShot(ms.toLong().coerceIn(1, 200), 160)) }

    @JavascriptInterface fun launch(json: String): String = Launcher.launch(a, JSONObject(json))
    @JavascriptInterface fun emulators(): String = JSONArray(Launcher.available(a)).toString()

    /* La partida en curso. */
    @JavascriptInterface fun pauseGame() = a.runOnUiThread { Game.pause(a) }
    /** `then`: nada, «menu» (el del emulador) o una orden de RetroArch. */
    @JavascriptInterface fun resumeGame(then: String) = a.runOnUiThread { Game.resume(when (then) { "" -> null; "menu" -> ({ PauseKeys.self?.back(); Unit }); else -> ({ Retro.send(then) }) }) }
    @JavascriptInterface fun goHome() = a.runOnUiThread { Game.home() }
    @JavascriptInterface fun quitGame(retro: Boolean) = a.runOnUiThread { Game.quit(a, retro) }
    @JavascriptInterface fun retro(order: String) = Retro.send(order)
    @JavascriptInterface fun retroStatus(id: Int) = Retro.status(a, id)
    @JavascriptInterface fun pauseKey(): String = JSONObject().put("on", PauseKeys.self != null).put("button", PauseKeys.button).put("shots", android.os.Build.VERSION.SDK_INT >= 30).put("launcher", Game.isLauncher(a)).toString()
    @JavascriptInterface fun setPauseKey(k: String) = a.runOnUiThread { PauseKeys.button = k; PauseKeys.learning = false; PauseKeys.refresh() }
    @JavascriptInterface fun learnPauseKey(on: Boolean) = a.runOnUiThread { PauseKeys.learning = on; PauseKeys.refresh() }
    @JavascriptInterface fun accessibility() = a.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
    @JavascriptInterface fun myInfo() = Apps.info(a, a.packageName)

    @JavascriptInterface fun hasShot(): Boolean = Album.now != null
    @JavascriptInterface fun saveShot(name: String): String = Album.save(a, name)
    @JavascriptInterface fun deleteShot(id: String): Boolean = Album.delete(a, id)
    @JavascriptInterface fun shareShot(id: String) = a.runOnUiThread { Album.share(a, id) }


    @JavascriptInterface fun apps(): String = Apps.json(a)
    @JavascriptInterface fun openApp(pkg: String, low: Boolean): Boolean = Apps.open(a, pkg, low)
    @JavascriptInterface fun appInfo(pkg: String) = Apps.info(a, pkg)
    @JavascriptInterface fun panel(k: String) = Apps.panel(a, k)
    @JavascriptInterface fun openUrl(url: String) = Apps.url(a, url)

    @JavascriptInterface fun hasSecret(name: String): Boolean = Secrets.get(a, name) != null
    @JavascriptInterface fun setSecret(name: String, value: String) = Secrets.set(a, name, value)
    @JavascriptInterface fun net(service: String, path: String, query: String, id: Int) = Net.get(a, service, path, query, id)
    @JavascriptInterface fun webhook(method: String, message: String, json: String, id: Int) = Net.webhook(a, method, message, json, id)
    /** «Jugando a…» en Discord. Sin actividad, se quita. */
    @JavascriptInterface fun presence(app: String, activity: String, id: Int) { val c = a.applicationContext; if (activity.isEmpty()) Presence.clear(c) else Presence.set(c, app, activity) { status, text -> a.reply(id, status, "body", text) } }
    @JavascriptInterface fun hash(sys: String, uri: String, id: Int) = RaHash.ask(a, sys, uri, id)

    /* Manuales en PDF: el que se elige, el que se ha descargado y el que se quita. */
    @JavascriptInterface fun pickManual(id: String) = a.runOnUiThread { a.pickManual(id) }
    @JavascriptInterface fun manualNet(id: String, at: String) { Manual.keep(a.applicationContext, id) { Net.bytes(at) } }
    @JavascriptInterface fun deleteManual(key: String) = Manual.delete(a, key)

    @JavascriptInterface fun pickFile() = a.runOnUiThread { a.pickFile() }
    @JavascriptInterface fun saveFile(name: String, b64: String) { val b = android.util.Base64.decode(b64, android.util.Base64.DEFAULT); a.runOnUiThread { a.saveFile(name, b) } }
    @JavascriptInterface fun homeSettings() = a.startActivity(Intent(Settings.ACTION_HOME_SETTINGS))
    @JavascriptInterface fun androidSettings() = a.startActivity(Intent(Settings.ACTION_SETTINGS))

    @JavascriptInterface fun copy(s: String) = a.runOnUiThread { a.getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText("Tema de ${BuildConfig.NOMBRE}", s)) }
    @JavascriptInterface fun paste(): String = a.getSystemService(ClipboardManager::class.java).primaryClip?.getItemAt(0)?.coerceToText(a)?.toString() ?: ""
}
