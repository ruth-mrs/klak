package app.bifrost

import android.annotation.SuppressLint
import android.app.Activity
import android.app.ActivityOptions
import android.content.Context
import android.content.Intent
import android.hardware.display.DisplayManager
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Display
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import kotlin.math.abs

/** Estado compartido por las dos pantallas. */
object Hub {
    var top: TopActivity? = null
    var bottom: ScreenActivity? = null
    var pause: PauseActivity? = null
    /** Hay una partida abierta desde aquí. Mientras dura, la pantalla inferior se puede tocar sin quitarle el mando ni el foco al juego (si lo pierde, muchos emuladores se paran). */
    @Volatile var playing = false
        set(v) { field = v; settle() }
    /** La partida sigue abierta, pero lo que se ve es la biblioteca. */
    @Volatile var out = false
        set(v) { field = v; settle() }
    /** El juego usa las dos pantallas. */
    var both = false
    var freedBottom = false
    private fun settle() { bottom?.let { b -> b.runOnUiThread { b.yieldFocus(playing && !out) } }; PauseKeys.refresh() }

    /** Con una sola pantalla, ambas mitades viven en el mismo WebView. */
    fun relay(from: ScreenActivity, json: String) {
        if (from === pause) { (if (top?.solo == true) top else bottom)?.deliver(json); return }
        // Lo que va de una mitad a la otra ya lo reparte la propia página: por aquí solo pasa lo del menú de pausa.
        if (from.solo) { pause?.deliver(json); return }
        (if (from === top) bottom else top)?.deliver(json)
        if (from !== top) pause?.deliver(json)
    }
    fun event(type: String, d: JSONObject? = null) { val m = JSONObject().put("t", type).put("d", d).toString(); listOfNotNull(top, bottom).forEach { it.deliver(m) } }
}

abstract class ScreenActivity : Activity() {
    lateinit var web: WebView
    var solo = false
    /** Android ha cerrado el proceso que dibuja la página. */
    private var dead = false
    private var started = false
    private val main = Handler(Looper.getMainLooper())
    protected abstract val page: String

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        window.addFlags(WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS)
        val assets = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .addPathHandler("/media/") { Library.openMedia(this, it) }
            .addPathHandler("/icon/") { Apps.icon(this, it) }
            .addPathHandler("/net/") { Net.take(it) }
            .addPathHandler("/album/") { Album.open(this, it) }
            .addPathHandler("/manual/") { Manual.open(this, it) }
            .build()
        // Si lo último fue tocar la pantalla, Android se queda con la primera pulsación de la cruceta solo para salir del modo táctil.
        // Se coge antes de que la vea, salvo con el teclado abierto, que la usa para moverse.
        web = object : WebView(this) {
            override fun dispatchKeyEventPreIme(e: KeyEvent) =
                if (isInTouchMode && e.keyCode in KeyEvent.KEYCODE_DPAD_UP..KeyEvent.KEYCODE_DPAD_CENTER && !typing()) this@ScreenActivity.dispatchKeyEvent(e) else super.dispatchKeyEventPreIme(e)
        }.apply {
            isFocusableInTouchMode = true
            defaultFocusHighlightEnabled = false
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.textZoom = 100
            isVerticalScrollBarEnabled = false
            // Con un juego delante, esto es lo primero que Android puede quitar si falta memoria. Al volver se rehace.
            setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_BOUND, true)
            overScrollMode = WebView.OVER_SCROLL_NEVER
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest): WebResourceResponse? = assets.shouldInterceptRequest(r.url)
                // Solo contenido propio: el puente nativo nunca queda expuesto a otra web.
                // Si Android cierra el proceso de dibujo por falta de memoria, se rehace la pantalla en vez de cerrarse la app.
                override fun onRenderProcessGone(v: WebView, d: RenderProcessGoneDetail): Boolean { dead = true; if (started && !isFinishing) recreate(); return true }
                override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest) = r.url.host != HOST
            }
            addJavascriptInterface(Bridge(this@ScreenActivity), "Bifrost")
        }
        setContentView(web)
        web.requestFocus()
        // Las barras se quitan ya: si la otra pantalla se queda con el foco, a esta no le llega el aviso y saldrían encima.
        window.insetsControllerCompat()
        web.loadUrl("https://$HOST/assets/web/$page")
    }

    fun deliver(json: String) = js("window.__bus&&window.__bus(${JSONObject.quote(json)})")
    /** Contesta a una petición de la página (`ask` en net.js). Los datos de cada mensaje van en «d». */
    fun reply(id: Int, status: Int, key: String, value: String) =
        deliver(JSONObject().put("t", "reply").put("d", JSONObject().put("id", id).put("status", status).put(key, value)).toString())
    private fun js(code: String) { main.post { if (!isDestroyed && !dead) web.evaluateJavascript(code, null) } }

    override fun onWindowFocusChanged(has: Boolean) {
        super.onWindowFocusChanged(has)
        window.insetsControllerCompat()
    }

    @Suppress("DEPRECATION")
    private fun android.view.Window.insetsControllerCompat() {
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            setDecorFitsSystemWindows(false)
            insetsController?.apply { hide(WindowInsets.Type.systemBars()); systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE }
        } else decorView.systemUiVisibility = 0x1706
    }

    /** El teclado de la pantalla está abierto. */
    private fun typing() = if (android.os.Build.VERSION.SDK_INT >= 30) web.rootWindowInsets?.isVisible(WindowInsets.Type.ime()) == true
        else getSystemService(android.view.inputmethod.InputMethodManager::class.java).isAcceptingText

    /** Una ventana que no admite el foco se puede seguir tocando. */
    fun yieldFocus(on: Boolean) { val f = WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE; if (on) window.addFlags(f) else window.clearFlags(f) }

    fun secondScreen(): Display? = getSystemService(DisplayManager::class.java).displays.firstOrNull { it.displayId != Display.DEFAULT_DISPLAY && it.flags and Display.FLAG_PRIVATE == 0 }

    /* ---------- mando ---------- */
    private val keys = mapOf(
        KeyEvent.KEYCODE_BUTTON_A to "a", KeyEvent.KEYCODE_BUTTON_B to "b", KeyEvent.KEYCODE_BUTTON_X to "x", KeyEvent.KEYCODE_BUTTON_Y to "y",
        KeyEvent.KEYCODE_BUTTON_L1 to "l", KeyEvent.KEYCODE_BUTTON_R1 to "r", KeyEvent.KEYCODE_BUTTON_L2 to "l2", KeyEvent.KEYCODE_BUTTON_R2 to "r2", KeyEvent.KEYCODE_BUTTON_THUMBL to "r3", KeyEvent.KEYCODE_BUTTON_THUMBR to "r3",
        KeyEvent.KEYCODE_BUTTON_SELECT to "select", KeyEvent.KEYCODE_BUTTON_START to "start", KeyEvent.KEYCODE_BACK to "b",
        KeyEvent.KEYCODE_DPAD_UP to "up", KeyEvent.KEYCODE_DPAD_DOWN to "down", KeyEvent.KEYCODE_DPAD_LEFT to "left", KeyEvent.KEYCODE_DPAD_RIGHT to "right", KeyEvent.KEYCODE_DPAD_CENTER to "a",
    )
    private fun pad(b: String) = js("window.__pad&&window.__pad('$b')")

    override fun dispatchKeyEvent(e: KeyEvent): Boolean {
        val b = keys[e.keyCode] ?: return super.dispatchKeyEvent(e)
        if (e.action == KeyEvent.ACTION_DOWN && (e.repeatCount == 0 || b in DIRS && e.repeatCount % 2 == 0)) pad(b)
        return true
    }

    private var dir: String? = null
    private var trigger: String? = null
    private var sx = 0f
    private var sy = 0f
    private val again = object : Runnable { override fun run() { dir?.let { pad(it); main.postDelayed(this, 95) } } }
    private val spin = object : Runnable { override fun run() { if (abs(sx) + abs(sy) > .01f) { js("window.__stick&&window.__stick($sx,$sy)"); main.postDelayed(this, 16) } } }

    override fun dispatchGenericMotionEvent(e: MotionEvent): Boolean {
        if (!e.isFromSource(InputDevice.SOURCE_JOYSTICK) || e.action != MotionEvent.ACTION_MOVE) return super.dispatchGenericMotionEvent(e)
        fun axis(vararg a: Int) = a.map { e.getAxisValue(it) }.maxBy { abs(it) }
        val x = axis(MotionEvent.AXIS_HAT_X, MotionEvent.AXIS_X); val y = axis(MotionEvent.AXIS_HAT_Y, MotionEvent.AXIS_Y)
        val d = when { maxOf(abs(x), abs(y)) < .55f -> null; abs(x) > abs(y) -> if (x < 0) "left" else "right"; else -> if (y < 0) "up" else "down" }
        if (d != dir) { dir = d; main.removeCallbacks(again); if (d != null) { pad(d); main.postDelayed(again, 380) } }
        val t = when { axis(MotionEvent.AXIS_LTRIGGER, MotionEvent.AXIS_BRAKE) > .6f -> "l2"; axis(MotionEvent.AXIS_RTRIGGER, MotionEvent.AXIS_GAS) > .6f -> "r2"; else -> null }
        if (t != trigger) { trigger = t; if (t != null && !hasTriggerKeys(e.device)) pad(t) }
        val idle = abs(sx) + abs(sy) < .01f
        fun dead(v: Float) = if (abs(v) < .18f) 0f else v
        sx = dead(e.getAxisValue(MotionEvent.AXIS_Z)); sy = dead(e.getAxisValue(MotionEvent.AXIS_RZ))
        if (idle && abs(sx) + abs(sy) > .01f) main.post(spin)
        return true
    }
    /** Muchos mandos mandan el gatillo como botón y como eje a la vez: se usa solo uno. */
    private fun hasTriggerKeys(d: InputDevice?) = d?.hasKeys(KeyEvent.KEYCODE_BUTTON_L2, KeyEvent.KEYCODE_BUTTON_R2)?.all { it } == true

    /** Con un juego delante, la página deja de animarse. El JavaScript no se para: los mensajes entre pantallas siguen llegando. */
    override fun onStart() { super.onStart(); started = true; if (dead) recreate() else web.onResume() }
    override fun onStop() { started = false; if (!dead) web.onPause(); super.onStop() }
    /** Falta memoria: la página suelta lo que no está usando. */
    @Suppress("DEPRECATION")
    override fun onTrimMemory(level: Int) { super.onTrimMemory(level); if (level >= TRIM_MEMORY_BACKGROUND || level == TRIM_MEMORY_RUNNING_LOW || level == TRIM_MEMORY_RUNNING_CRITICAL) js("window.__suelta&&window.__suelta()") }
    override fun onPause() { dir = null; sx = 0f; sy = 0f; super.onPause() }
    override fun onDestroy() { web.destroy(); super.onDestroy() }

    /* ---------- selector de carpetas e imágenes ---------- */
    fun pickFolder(media: Boolean) = startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE), if (media) 2 else 1)
    fun pickImage() = startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), 3)
    fun pickFile() = startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("application/zip", "application/x-zip-compressed", "application/octet-stream", "font/*", "application/x-font-ttf", "application/x-font-otf", "application/font-sfnt", "application/vnd.ms-opentype")), 4)
    private var manualOf: String? = null
    fun pickManual(id: String) { manualOf = id; startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/pdf"), 6) }
    private var saving: ByteArray? = null
    fun saveFile(name: String, b: ByteArray) { saving = b; startActivityForResult(Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/zip").putExtra(Intent.EXTRA_TITLE, name), 5) }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(code: Int, result: Int, data: Intent?) {
        val uri: Uri? = if (result == RESULT_OK) data?.data else null
        if (code == 5) { val b = saving; saving = null; if (uri != null && b != null) kotlin.concurrent.thread { try { contentResolver.openOutputStream(uri)?.use { it.write(b) } } catch (e: Exception) { android.util.Log.e("Bifrost", "No se pudo guardar", e) } }; return }
        if (code == 3 || code == 4) { Library.picked = uri; Hub.event(if (uri != null) "picked" else "nopick"); return }
        if (code == 6) { val id = manualOf; manualOf = null; if (uri != null && id != null) { val c = applicationContext; Manual.keep(c, id) { c.contentResolver.openInputStream(uri) } }; return }
        if (uri == null) return
        contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
        Library.setRoot(this, uri, code == 2)
    }

    companion object { const val HOST = "appassets.androidplatform.net"; val DIRS = setOf("up", "down", "left", "right") }
}

class TopActivity : ScreenActivity() {
    override val page get() = if (solo) "solo.html" else "top.html"
    /** Es lo que se ve ahora mismo arriba, sin nada encima. */
    var shown = false
    private var asked = false

    override fun onCreate(state: Bundle?) {
        solo = secondScreen() == null; Hub.top = this; super.onCreate(state)
        // La primera vez que se pulsa Inicio con Klak como pantalla de inicio, Android crea otra en vez de avisar a la que había.
        asked = Hub.playing && state == null
    }
    /** Llega al pulsar Inicio o el icono; si se cierra lo que había delante, no llega. */
    override fun onNewIntent(i: Intent) { super.onNewIntent(i); asked = true }
    override fun onResume() { super.onResume(); shown = true; showBottom(); val a = asked; asked = false; Game.returned(this, a) }
    override fun onPause() { shown = false; super.onPause() }
    override fun onStop() { Game.covered(this); super.onStop() }
    override fun onDestroy() { if (Hub.top === this) Hub.top = null; super.onDestroy() }

    private fun showBottom() {
        if (solo || (Hub.bottom != null && !Hub.freedBottom)) return
        val d = secondScreen() ?: return
        Hub.freedBottom = false
        try { startActivity(Intent(this, BottomActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), ActivityOptions.makeBasic().setLaunchDisplayId(d.displayId).toBundle()) }
        catch (e: SecurityException) { solo = true; web.loadUrl("https://$HOST/assets/web/solo.html") }
    }
}

class BottomActivity : ScreenActivity() {
    override val page = "bottom.html"
    override fun onCreate(state: Bundle?) { Hub.bottom = this; super.onCreate(state); yieldFocus(Hub.playing && !Hub.out) }
    override fun onDestroy() { if (Hub.bottom === this) Hub.bottom = null; super.onDestroy() }
}

fun Context.prefs() = getSharedPreferences("bifrost", Context.MODE_PRIVATE)!!
