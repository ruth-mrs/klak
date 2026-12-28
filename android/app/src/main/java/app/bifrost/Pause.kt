package app.bifrost

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.annotation.SuppressLint
import android.app.ActivityManager
import android.app.ActivityOptions
import android.content.BroadcastReceiver
import android.content.ContentUris
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Bitmap
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.provider.MediaStore
import android.util.Log
import android.util.Size
import android.view.Display
import android.view.KeyEvent
import android.view.accessibility.AccessibilityEvent
import android.webkit.WebResourceResponse
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.net.SocketTimeoutException
import java.util.concurrent.Executors

/**
 * El menú de pausa es una ventana transparente encima del juego. Al abrirla, el emulador recibe el mismo aviso que con cualquier otra ventana y se detiene;
 * detrás se sigue viendo el último fotograma. Al cerrarla, vuelve a tener la pantalla y continúa. No hay que reabrir nada.
 */
class PauseActivity : ScreenActivity() {
    override val page = "pausa.html"
    override fun onCreate(state: Bundle?) { Hub.pause = this; super.onCreate(state); web.setBackgroundColor(Color.TRANSPARENT) }
    // Si se va a otra parte, el menú no se queda abierto. Con la pantalla apagada sí: al encenderla, la partida sigue en pausa.
    override fun onStop() { super.onStop(); if (!isFinishing && getSystemService(PowerManager::class.java).isInteractive) { Game.menuGone = SystemClock.elapsedRealtime(); finish() } }
    // Deja de contar en cuanto se cierra: con un juego dibujando sin parar, Android puede tardar segundos en llamar a onDestroy y, mientras, no se podría volver a pausar.
    override fun finish() { suelta(); super.finish() }
    override fun onDestroy() { suelta(); super.onDestroy() }
    private fun suelta() { if (Hub.pause === this) { Hub.pause = null; Album.now = null } }
}

/** La partida en curso: abrir la pausa, seguir, ir al inicio y cerrar. Todo se llama desde el hilo principal. */
object Game {
    private val main = Handler(Looper.getMainLooper())
    private var opening = 0L
    /** Momento en que se vuelve al juego: hasta que el emulador tapa la pantalla de arriba, no cuenta como regreso. */
    private var leaving = 0L
    /** El juego está justo detrás del menú: basta con apartarse para volver a él. */
    private var clean = false
    private val now get() = SystemClock.elapsedRealtime()
    val justLeft get() = now - leaving < 2000
    /** Se ha salido al escritorio o a la lista de recientes: detrás del menú puede no estar el juego, así que para seguir hay que traerlo. */
    private var away = false

    fun started(pkg: String?, both: Boolean) {
        val old = Launcher.last; val wasOut = Hub.out
        main.removeCallbacksAndMessages(null); away = false; watch()
        Launcher.last = pkg; Hub.both = both; Hub.out = false; Hub.playing = true; leaving = now
        // Había otro juego en pausa y ya se ha avisado de que se cerraría.
        if (wasOut && old != null && old != pkg) main.postDelayed({ Hub.top?.let { kill(it, old) } }, 1500)
    }

    /** Con la consola muy ocupada, Android no espera a que se le conteste y atiende él también el botón Inicio: el escritorio acaba encima del menú o de la biblioteca. No deja abrir nada hasta medio segundo después; entonces se pone delante lo que tocaba. */
    // El aviso de Android puede tardar varios segundos en llegar si el hilo principal está parado. Una pulsación que se le deja a él no cuenta.
    var homeAt = 0L
    /** El menú se ha cerrado solo porque algo lo ha tapado. */
    var menuGone = 0L
    fun homeKey(c: Context, late: Boolean) {
        homeAt = now
        if (Hub.pause != null || late && now - menuGone < 1500) toLibrary() else if (!late) pause(c)
        if (late) slipped(c)
    }
    private val again = Runnable {
        val c = PauseKeys.self ?: Hub.top; val t = Hub.top
        if (Hub.playing && c != null) { if (!Hub.out) { if (Hub.pause == null) { opening = 0; pause(c) } } else if (t != null && !t.shown) Launcher.startOnTop(t, Intent(t, TopActivity::class.java)) }
    }
    private fun slipped(c: Context) { homeAt = 0; if (isLauncher(c)) return; if (Hub.out) clean = false else away = true; main.removeCallbacks(again); main.postDelayed(again, 700) }

    fun pause(c: Context) {
        if (!Hub.playing || Hub.pause != null || now - opening < 900) return
        opening = now
        val go = {
            try { c.startActivity(Intent(c, PauseActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_ANIMATION), ActivityOptions.makeBasic().setLaunchDisplayId(Display.DEFAULT_DISPLAY).toBundle()) }
            catch (e: Exception) { Log.w("Bifrost", "No se pudo abrir la pausa", e) }
        }
        // La foto se hace antes de poner el menú encima. Si el juego ya no se ve, vale la anterior.
        val keys = PauseKeys.self
        if (keys != null && !Hub.out && !away) keys.shot { go() } else { if (!Hub.out) Album.now = null; go() }
    }

    /** Vuelve al juego y, cuando ya está delante, hace lo que se haya pedido. */
    fun resume(then: (() -> Unit)? = null) {
        val t = Hub.top; val wasOut = Hub.out; val lost = !wasOut && (away || Hub.pause == null); away = false
        leaving = now; Hub.out = false; Hub.playing = true; main.removeCallbacks(again)
        if (wasOut && t != null) {
            if (Hub.both) Hub.bottom?.let { Hub.freedBottom = true; it.moveTaskToBack(true) }
            val moved = clean && t.moveTaskToBack(true)
            Hub.pause?.finish()
            if (!moved) Launcher.toFront(t)
            else main.postDelayed({ if (t.shown && Hub.playing && !Hub.out && Hub.pause == null) { leaving = now; Launcher.toFront(t) } }, 900)
        } else { Hub.pause?.finish(); if (lost) (t ?: Hub.bottom)?.let { Launcher.toFront(it) } }
        if (then != null) main.postDelayed({ if (Hub.playing && !Hub.out) then() }, if (wasOut || lost) 1100 else 500)
    }

    /** El juego se queda en pausa detrás y se ve la biblioteca. */
    fun home() {
        val t = Hub.top ?: return
        if (!Hub.out) { clean = !away; Hub.out = true; Launcher.startOnTop(t, Intent(t, TopActivity::class.java)) }
        Hub.pause?.finish()
    }

    /** La pantalla de arriba vuelve a verse con una partida abierta. `asked`: ha pulsado Inicio o el icono; si no, lo que había delante se ha cerrado. */
    fun returned(t: TopActivity, asked: Boolean) {
        if (!Hub.playing) return
        // Ya se estaba en la biblioteca con el menú encima, y se ha pulsado Inicio otra vez o se ha vuelto desde otra aplicación.
        if (Hub.out) { if (asked || Hub.pause == null) { Hub.pause?.finish(); Hub.event("inicio") }; return }
        // Recién lanzado aún no se sabe: se vuelve a mirar cuando el emulador ha tenido tiempo de aparecer.
        if (justLeft) { main.postDelayed({ if (t.shown) returned(t, asked) }, 2100); return }
        val launcher = isLauncher(t)
        // Si no es la pantalla de inicio, no se puede saber si el emulador se ha cerrado o solo se ha cambiado de aplicación: Android no lo cuenta. La página lo pregunta al continuar.
        if (launcher && !asked) { Hub.playing = false; Hub.event("fin"); return }
        // Si se ha vuelto desde la lista de recientes, entre medias queda el escritorio: apartarse no basta, hay que traer el emulador.
        Hub.out = true; clean = launcher
        if (asked && Hub.pause == null) { Hub.event("fuera"); pause(t) } else { Hub.pause?.finish(); Hub.event("inicio", JSONObject().put("duda", !asked && !launcher)) }
    }
    /** Inicio con el menú ya abierto: a la biblioteca. */
    fun toLibrary() { if (Hub.playing && !Hub.out) { home(); Hub.event("inicio") } }

    /** Android avisa a las aplicaciones de que se ha pulsado Inicio o Recientes, sin decir nada más. */
    private var watching = false
    private fun watch() {
        val c = (Hub.top ?: Hub.bottom)?.applicationContext ?: return; if (watching) return; watching = true
        val r = object : BroadcastReceiver() {
            override fun onReceive(x: Context, i: Intent) {
                val why = i.getStringExtra("reason"); if (Hub.playing && why == "homekey" && now - homeAt < 8000) return slipped(c)
                if (!Hub.playing || Hub.out || why != "homekey" && why != "recentapps") return
                away = true; if (why == "homekey" && !isLauncher(c)) Hub.event("lejos")
            }
        }
        @Suppress("DEPRECATION") val f = IntentFilter(Intent.ACTION_CLOSE_SYSTEM_DIALOGS)
        if (Build.VERSION.SDK_INT >= 33) c.registerReceiver(r, f, Context.RECEIVER_EXPORTED) else @Suppress("UnspecifiedRegisterReceiverFlag") c.registerReceiver(r, f)
    }

    /** Se ha abierto otra cosa encima de la biblioteca: el juego ya no está justo detrás. */
    fun covered(c: Context) { if (Hub.out && Hub.pause == null && c.getSystemService(PowerManager::class.java).isInteractive) clean = false }

    fun quit(a: Context, retro: Boolean) {
        val pkg = Launcher.last
        val end = { val t = Hub.top; Hub.out = false; Hub.playing = false; if (t != null && !t.shown) Launcher.startOnTop(t, Intent(t, TopActivity::class.java)); Hub.pause?.finish(); if (pkg != null) main.postDelayed({ if (!Hub.playing) kill(a, pkg) }, 1800); Unit }
        // RetroArch se cierra por su propio camino, que guarda lo que tenga configurado. Pide confirmar: se manda dos veces.
        if (retro) resume { Retro.send("QUIT"); main.postDelayed({ Retro.send("QUIT") }, 350); main.postDelayed({ end() }, 1000) } else end()
    }
    /** Android solo cierra así lo que ya está en segundo plano, después de que haya guardado al perder la pantalla. */
    private fun kill(c: Context, pkg: String) { try { c.getSystemService(ActivityManager::class.java).killBackgroundProcesses(pkg) } catch (e: SecurityException) { Log.w("Bifrost", "No se pudo cerrar $pkg", e) } }

    fun isLauncher(c: Context) = c.packageManager.resolveActivity(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0)?.activityInfo?.packageName == c.packageName
}

/**
 * Botón de pausa. Es opcional y se enciende en los ajustes de accesibilidad de Android, el único sitio que deja escuchar el mando con otra app delante.
 * Solo atiende a los botones durante una partida. No recibe avisos de lo que hay en pantalla ni puede leerlo.
 */
class PauseKeys : AccessibilityService() {
    private val main = Handler(Looper.getMainLooper())
    private val down = HashSet<Int>()
    private val eaten = HashSet<Int>()
    private val open = Runnable { Game.pause(this) }

    override fun onServiceConnected() { self = this; refresh(); Hub.event("boton") }
    override fun onUnbind(i: Intent?): Boolean { if (self === this) self = null; Hub.event("boton"); return super.onUnbind(i) }
    override fun onAccessibilityEvent(e: AccessibilityEvent?) {}
    override fun onInterrupt() {}

    override fun onKeyEvent(e: KeyEvent): Boolean {
        val k = e.keyCode; val press = e.action == KeyEvent.ACTION_DOWN
        if (!press && eaten.remove(k)) return true
        if (learning) {
            if (press && e.repeatCount == 0) { eaten += k; val ok = k !in GAME; if (ok) { learning = false; button = "k:$k"; refresh() }; Hub.event("tecla", JSONObject().put("ok", ok)) }
            return true
        }
        if (!Hub.playing || Hub.out) { if (k == KeyEvent.KEYCODE_HOME) Game.homeAt = 0; down.clear(); main.removeCallbacks(open); return false }
        val single = when { button == "home" -> KeyEvent.KEYCODE_HOME; button.startsWith("k:") -> button.drop(2).toIntOrNull(); else -> null }
        if (k == KeyEvent.KEYCODE_HOME && single == k && press && e.repeatCount == 0 && SystemClock.uptimeMillis() - e.eventTime > 450) { eaten += k; Game.homeKey(this, true); return true }
        // Con el menú abierto, el mismo botón lo cierra; Inicio lleva a la biblioteca en vez de sacar al escritorio.
        if (Hub.pause != null) {
            down.clear(); main.removeCallbacks(open); if (single == null || k != single || !press) return false
            eaten += k; if (e.repeatCount == 0) { if (k == KeyEvent.KEYCODE_HOME) Game.homeKey(this, false) else Hub.event("seguir") }; return true
        }
        if (single != null) { if (k != single || !press) return false; eaten += k; if (e.repeatCount == 0) { if (k == KeyEvent.KEYCODE_HOME) Game.homeKey(this, false) else Game.pause(this) }; return true }
        // Las combinaciones no se le quitan al juego: solo se miran.
        if (press && e.repeatCount > 0) return false
        if (press) down += k else down -= k
        main.removeCallbacks(open)
        when (button) {
            "select" -> if (press && down == SELECT) main.postDelayed(open, 650)
            "start" -> if (press && down.containsAll(BOTH)) main.post(open)
            "sticks" -> if (press && down.containsAll(STICKS)) main.post(open)
        }
        return false
    }

    /** Foto del juego tal como está. El menú no espera por ella más de un tercio de segundo. */
    fun shot(done: () -> Unit) {
        if (Build.VERSION.SDK_INT < 30) return done()
        var ready = false; val once = { if (!ready) { ready = true; done() } }
        Album.now = null; main.postDelayed({ once() }, 330)
        try {
            takeScreenshot(Display.DEFAULT_DISPLAY, mainExecutor, object : TakeScreenshotCallback {
                override fun onSuccess(s: ScreenshotResult) {
                    try { s.hardwareBuffer.use { b -> Album.now = Bitmap.wrapHardwareBuffer(b, s.colorSpace)?.copy(Bitmap.Config.ARGB_8888, false) } } catch (e: Exception) { Log.w("Bifrost", "Sin captura", e) }
                    once(); Hub.event("captura")
                }
                override fun onFailure(code: Int) { Log.w("Bifrost", "Sin captura: $code"); once() }
            })
        } catch (e: Exception) { Log.w("Bifrost", "Sin captura", e); once() }
    }
    fun back() = performGlobalAction(GLOBAL_ACTION_BACK)

    companion object {
        @SuppressLint("StaticFieldLeak") var self: PauseKeys? = null
        /** home, select (mantenido), start (con SELECT), sticks (los dos) o k:<código> de otro botón. */
        var button = "home"
        var learning = false
        private val SELECT = setOf(KeyEvent.KEYCODE_BUTTON_SELECT); private val BOTH = setOf(KeyEvent.KEYCODE_BUTTON_SELECT, KeyEvent.KEYCODE_BUTTON_START); private val STICKS = setOf(KeyEvent.KEYCODE_BUTTON_THUMBL, KeyEvent.KEYCODE_BUTTON_THUMBR)
        /** Los que usa cualquier juego no pueden ser el botón de pausa. Subir y bajar el volumen o apagar, tampoco. */
        private val GAME = setOf(
            KeyEvent.KEYCODE_BUTTON_A, KeyEvent.KEYCODE_BUTTON_B, KeyEvent.KEYCODE_BUTTON_X, KeyEvent.KEYCODE_BUTTON_Y, KeyEvent.KEYCODE_BUTTON_L1, KeyEvent.KEYCODE_BUTTON_R1, KeyEvent.KEYCODE_BUTTON_L2, KeyEvent.KEYCODE_BUTTON_R2,
            KeyEvent.KEYCODE_BUTTON_START, KeyEvent.KEYCODE_BUTTON_SELECT, KeyEvent.KEYCODE_BUTTON_THUMBL, KeyEvent.KEYCODE_BUTTON_THUMBR, KeyEvent.KEYCODE_DPAD_UP, KeyEvent.KEYCODE_DPAD_DOWN, KeyEvent.KEYCODE_DPAD_LEFT, KeyEvent.KEYCODE_DPAD_RIGHT, KeyEvent.KEYCODE_DPAD_CENTER,
            KeyEvent.KEYCODE_VOLUME_UP, KeyEvent.KEYCODE_VOLUME_DOWN, KeyEvent.KEYCODE_POWER,
        )
        /** Fuera de una partida, Android ni siquiera le pasa los botones. */
        fun refresh() {
            val s = self ?: return; val i = s.serviceInfo ?: return; val bit = AccessibilityServiceInfo.FLAG_REQUEST_FILTER_KEY_EVENTS
            val f = if (learning || Hub.playing && !Hub.out) i.flags or bit else i.flags and bit.inv()
            if (f != i.flags) { i.flags = f; s.serviceInfo = i }
        }
    }
}

/** Órdenes para RetroArch por su interfaz de red, sin salir de la consola. Hay que activarla en RetroArch: Ajustes › Red › Comandos de red. */
object Retro {
    private val io = Executors.newSingleThreadExecutor()
    private val ORDERS = setOf("SAVE_STATE", "LOAD_STATE", "FAST_FORWARD", "MENU_TOGGLE", "RESET", "QUIT", "GET_STATUS")
    private fun packet(s: String) = s.toByteArray().let { DatagramPacket(it, it.size, InetAddress.getByAddress(byteArrayOf(127, 0, 0, 1)), 55355) }

    fun send(order: String) { if (order in ORDERS) io.execute { try { DatagramSocket().use { it.send(packet(order)) } } catch (e: Exception) { Log.w("Bifrost", "RetroArch: $order", e) } } }
    /** 200 si contesta; 0 si no está activada, no es RetroArch o está en pausa. */
    fun status(a: ScreenActivity, id: Int) = io.execute {
        val text = try { DatagramSocket().use { it.soTimeout = 800; it.send(packet("GET_STATUS")); val b = DatagramPacket(ByteArray(512), 512); it.receive(b); String(b.data, 0, b.length) } } catch (e: SocketTimeoutException) { "" } catch (e: Exception) { "" }
        a.reply(id, if (text.startsWith("GET_STATUS")) 200 else 0, "body", text)
    }
}

/** Capturas del juego. Se guardan en la galería de Android, en Imágenes, y de ahí las lee el álbum. */
object Album {
    @Volatile var now: Bitmap? = null
    private val all: Uri = MediaStore.Images.Media.EXTERNAL_CONTENT_URI
    private fun uri(id: String) = ContentUris.withAppendedId(all, id.toLong())

    fun save(c: Context, name: String): String {
        val b = now ?: return ""
        return try {
            val clean = name.replace(Regex("[^\\p{L}\\p{N} .-]"), "").trim().take(60).ifEmpty { "Juego" }
            val v = ContentValues().apply { put(MediaStore.Images.Media.DISPLAY_NAME, "$clean ${System.currentTimeMillis()}.jpg"); put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg"); put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/${BuildConfig.NOMBRE}") }
            val u = c.contentResolver.insert(all, v) ?: return ""
            c.contentResolver.openOutputStream(u)!!.use { b.compress(Bitmap.CompressFormat.JPEG, 92, it) }
            ContentUris.parseId(u).toString()
        } catch (e: Exception) { Log.w("Bifrost", "No se pudo guardar la captura", e); "" }
    }
    fun delete(c: Context, id: String): Boolean = try { c.contentResolver.delete(uri(id), null, null) > 0 } catch (e: Exception) { false }
    fun share(a: ScreenActivity, id: String) {
        val i = Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, uri(id)).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        try { Launcher.startOnTop(a, Intent.createChooser(i, null).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)) } catch (e: Exception) { Log.w("Bifrost", "No se pudo compartir", e) }
    }
    /** /album/ahora es la foto de esta pausa; /album/<id>, una guardada, y /album/m<id>, su miniatura. */
    fun open(c: Context, path: String): WebResourceResponse? = try {
        val s = when {
            path == "ahora" -> now?.let { jpeg(it) }
            path.startsWith("m") -> jpeg(c.contentResolver.loadThumbnail(uri(path.drop(1)), Size(480, 270), null))
            else -> c.contentResolver.openInputStream(uri(path))
        }
        s?.let { WebResourceResponse("image/jpeg", null, it) }
    } catch (e: Exception) { null }
    private fun jpeg(b: Bitmap) = ByteArrayInputStream(ByteArrayOutputStream().also { b.compress(Bitmap.CompressFormat.JPEG, 84, it) }.toByteArray())
}
