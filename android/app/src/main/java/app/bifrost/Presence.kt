package app.bifrost

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.ServiceConnection
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.os.IBinder
import android.os.Process
import android.util.Log
import com.discord.socialsdk.rpc.IDiscordRpcCallback
import com.discord.socialsdk.rpc.IDiscordRpcConnection
import com.discord.socialsdk.rpc.IDiscordRpcService
import org.json.JSONObject

/**
 * «Jugando a…» en el perfil de Discord. Habla con la app de Discord instalada en la consola, que ya tiene la sesión abierta:
 * aquí no se piden ni se guardan contraseñas o tokens. Solo hace falta el número de una aplicación creada en Discord.
 * Códigos para la página: 200 hecho, 202 enviado sin confirmar, 400 rechazado, 404 sin Discord, 426 Discord antiguo, 504 no contesta.
 */
object Presence {
    private const val ACTION = "com.discord.socialsdk.rpc.IDiscordRpcService"
    private val DISCORD = listOf("com.discord", "com.discord.ptb", "com.discord.canary")
    // Todo el estado se toca solo desde este hilo.
    private val io = Handler(HandlerThread("discord").apply { start() }.looper)
    private var app = 0L
    private var activity: JSONObject? = null
    private var asleep = false
    private var bound: ServiceConnection? = null
    private var link: IDiscordRpcConnection? = null
    private var done: ((Int, String) -> Unit)? = null
    private var shown = false
    private var seq = 0

    fun set(c: Context, id: String, json: String, reply: (Int, String) -> Unit) {
        // Se arranca ya, mientras Klak sigue a la vista: después Android no lo permitiría.
        try { c.startService(Intent(c, PlayingService::class.java)) } catch (e: IllegalStateException) { Log.w(TAG, "Sin servicio en primer plano", e) }
        io.post {
            answer(0, ""); done = reply; val n = id.toLongOrNull() ?: 0; if (n != app) close(c)
            app = n; activity = JSONObject(json); asleep = false; val mine = reply
            io.postDelayed({ if (done === mine) { if (link != null) answer(202, "") else fail(c, 504, "") } }, 8000)
            if (link != null) send() else bind(c)
        }
    }

    fun clear(c: Context) { io.post { answer(0, ""); activity = null; if (link != null) send(); close(c); c.stopService(Intent(c, PlayingService::class.java)) } }

    /** Con la pantalla apagada no se está jugando: el estado se quita y vuelve al encenderla. */
    fun sleep(off: Boolean) { io.post { if (activity != null && asleep != off) { asleep = off; if (link != null) send() } } }

    private fun answer(status: Int, text: String) { val f = done; done = null; f?.invoke(status, text) }
    private fun fail(c: Context, status: Int, text: String) { Log.w(TAG, "Discord: $status $text"); answer(status, text); activity = null; close(c); c.stopService(Intent(c, PlayingService::class.java)) }

    private fun bind(c: Context) {
        if (bound != null) return
        val pm = c.packageManager
        val pkg = DISCORD.firstOrNull { pm.resolveService(Intent(ACTION).setPackage(it), 0) != null }
            ?: return fail(c, if (DISCORD.any { pm.getLaunchIntentForPackage(it) != null }) 426 else 404, "")
        val conn = object : ServiceConnection {
            override fun onServiceConnected(n: ComponentName, b: IBinder) {
                if (bound !== this) return
                try { link = IDiscordRpcService.Stub.asInterface(b).connect(app, "1", Listener(c, this)) } catch (e: Exception) { return fail(c, 400, e.message ?: e.javaClass.simpleName) }
                if (link == null) fail(c, 400, "") else send()
            }
            // Si Discord se cierra, Android lo vuelve a abrir y se llama otra vez a onServiceConnected.
            override fun onServiceDisconnected(n: ComponentName) { if (bound === this) link = null }
            override fun onBindingDied(n: ComponentName) { if (bound === this) { close(c); io.postDelayed({ if (activity != null) bind(c) }, 5000) } }
            override fun onNullBinding(n: ComponentName) { if (bound === this) fail(c, 426, "") }
        }
        bound = conn
        try { if (!c.bindService(Intent(ACTION).setPackage(pkg), Context.BIND_AUTO_CREATE, { io.post(it) }, conn)) fail(c, 504, "") } catch (e: SecurityException) { fail(c, 400, e.message.orEmpty()) }
    }

    private fun send() {
        shown = false
        val a: Any = activity.takeUnless { asleep } ?: JSONObject.NULL
        val frame = JSONObject().put("cmd", "SET_ACTIVITY").put("args", JSONObject().put("pid", Process.myPid()).put("activity", a)).put("nonce", "${++seq}")
        try { link?.sendFrame(frame.toString()) } catch (e: Exception) { Log.w(TAG, "No se pudo enviar", e); link = null }
    }

    private fun close(c: Context) {
        try { link?.disconnect() } catch (_: Exception) {}
        link = null; bound?.let { b -> bound = null; try { c.unbindService(b) } catch (_: IllegalArgumentException) {} }
    }

    private class Listener(private val c: Context, private val from: ServiceConnection) : IDiscordRpcCallback.Stub() {
        override fun onFrame(frame: String?) { io.post { if (bound === from) read(frame.orEmpty()) } }
        override fun onClose(code: Int, message: String?) { io.post { if (bound === from) fail(c, 400, "${message.orEmpty()} ($code)") } }
    }

    private fun read(frame: String) {
        val m = try { JSONObject(frame) } catch (_: Exception) { return }
        when {
            // Si hubiera que esperar a que Discord esté listo, se repite el envío en ese momento.
            m.optString("evt") == "READY" -> if (!shown) send()
            m.optString("evt") == "ERROR" -> { val why = m.optJSONObject("data")?.optString("message").orEmpty(); Log.w(TAG, "Discord: $why"); io.postDelayed({ if (!shown) answer(400, why) }, 1500) }
            m.optString("cmd") == "SET_ACTIVITY" -> { shown = true; answer(200, "") }
        }
    }
    private const val TAG = "Bifrost"
}

/** Mientras se juega, Klak queda en segundo plano: este servicio evita que Android lo cierre y el estado desaparezca. */
class PlayingService : Service() {
    private val screen = object : BroadcastReceiver() { override fun onReceive(c: Context, i: Intent) = Presence.sleep(i.action == Intent.ACTION_SCREEN_OFF) }

    override fun onCreate() {
        super.onCreate()
        getSystemService(NotificationManager::class.java).createNotificationChannel(NotificationChannel("partida", getString(R.string.partida), NotificationManager.IMPORTANCE_LOW))
        val back = PendingIntent.getActivity(this, 0, Intent(this, TopActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE)
        val n = Notification.Builder(this, "partida").setSmallIcon(R.drawable.ic_partida).setContentTitle(getString(R.string.partida)).setContentText(getString(R.string.partida_discord)).setContentIntent(back).setOngoing(true).build()
        try { if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE) else startForeground(1, n) } catch (e: Exception) { Log.w("Bifrost", "Sin primer plano", e) }
        registerReceiver(screen, IntentFilter(Intent.ACTION_SCREEN_OFF).apply { addAction(Intent.ACTION_SCREEN_ON) })
    }
    override fun onStartCommand(i: Intent?, flags: Int, id: Int) = START_NOT_STICKY
    override fun onBind(i: Intent?): IBinder? = null
    override fun onTaskRemoved(i: Intent?) = Presence.clear(applicationContext)
    override fun onDestroy() { unregisterReceiver(screen); super.onDestroy() }
}
