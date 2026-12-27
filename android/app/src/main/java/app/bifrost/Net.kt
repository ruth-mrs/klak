package app.bifrost

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.security.KeyStore
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicInteger
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/** Claves de las cuentas, cifradas con una llave que no sale del almacén seguro de Android. La página puede guardarlas y borrarlas, pero no leerlas. */
object Secrets {
    private val names = setOf("ra", "sgdb", "ssdev", "ssuser", "discord")
    /** Descifrar cuesta unos milisegundos y la página pregunta a menudo: se recuerda mientras la app está abierta. */
    private val known = HashMap<String, String?>()
    private fun store(c: Context) = c.getSharedPreferences("claves", Context.MODE_PRIVATE)
    private fun key(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (ks.getKey("bifrost", null) as? SecretKey)?.let { return it }
        return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").apply {
            init(KeyGenParameterSpec.Builder("bifrost", KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build())
        }.generateKey()
    }
    @Synchronized fun set(c: Context, name: String, value: String) {
        if (name !in names) return
        known.remove(name)
        if (value.isEmpty()) return store(c).edit().remove(name).apply()
        val k = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.ENCRYPT_MODE, key()) }
        store(c).edit().putString(name, Base64.encodeToString(k.iv + k.doFinal(value.take(500).toByteArray()), Base64.NO_WRAP)).apply()
    }
    /** Nulo si no hay clave o si no se puede descifrar, por ejemplo tras restaurar una copia en otra consola. */
    @Synchronized fun get(c: Context, name: String): String? = if (name in known) known[name] else read(c, name).also { known[name] = it }
    private fun read(c: Context, name: String): String? = try {
        store(c).getString(name, null)?.let { val b = Base64.decode(it, Base64.NO_WRAP); Cipher.getInstance("AES/GCM/NoPadding").run { init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, b, 0, 12)); String(doFinal(b, 12, b.size - 12)) } }
    } catch (e: Exception) { null }
}

/** Servicios con clave. Habla solo con los servidores de esta lista; serve.mjs hace lo mismo en el PC. */
object Net {
    private val base = mapOf("ra" to "https://retroachievements.org/API/", "sgdb" to "https://www.steamgriddb.com/api/v2/", "ss" to "https://api.screenscraper.fr/api2/", "discord" to "https://discord.com/api/")
    private val images = Regex("(^|.*\\.)(steamgriddb\\.com|screenscraper\\.fr|launchbox-app\\.com)")
    private val hook = Regex("\\d{15,21}/[\\w-]{40,100}")
    private const val MAX = 48 * 1024 * 1024
    private val pool = Executors.newFixedThreadPool(4)
    private val seq = AtomicInteger()
    private class Body(val type: String, val bytes: ByteArray)
    private val ready = ConcurrentHashMap<String, Body>()

    /** Descarga sin bloquear la página. Al terminar avisa con el código de respuesta y deja el contenido en /net/<at> para recogerlo una vez. */
    fun get(a: ScreenActivity, service: String, path: String, query: String, id: Int) = pool.execute {
        val (status, body) = try { open(address(a, service, path, query), service) } catch (e: Exception) { 0 to null }
        val at = if (body != null && status in 200..299) seq.incrementAndGet().toString().also { ready[it] = body } else ""
        a.reply(id, status, "at", at)
    }
    fun bytes(at: String): InputStream? = ready.remove(at)?.let { ByteArrayInputStream(it.bytes) }
    fun take(at: String): WebResourceResponse? = ready.remove(at)?.let { WebResourceResponse(it.type.substringBefore(';').ifEmpty { "application/octet-stream" }, if ("json" in it.type || "text" in it.type) "utf-8" else null, ByteArrayInputStream(it.bytes)) }

    private fun address(c: Context, service: String, path: String, query: String): Pair<URL, String?> {
        if (service == "img") { val u = URL(java.net.URLDecoder.decode(query.removePrefix("u="), "UTF-8")); require(u.protocol == "https" && images.matches(u.host)); return u to null }
        require(Regex("[\\w./%-]*").matches(path) && ".." !in path)
        val extra = StringBuilder(); fun add(k: String, v: String?) { if (!v.isNullOrEmpty()) extra.append('&').append(k).append('=').append(URLEncoder.encode(v, "UTF-8")) }
        var auth: String? = null
        when (service) {
            "ra" -> add("y", Secrets.get(c, "ra"))
            "sgdb" -> auth = "Bearer " + (Secrets.get(c, "sgdb") ?: "")
            "ss" -> { val d = Secrets.get(c, "ssdev").orEmpty().split('\n'); val u = Secrets.get(c, "ssuser").orEmpty().split('\n'); add("devid", d[0]); add("devpassword", d.getOrNull(1)); add("softname", BuildConfig.NOMBRE); add("output", "json"); add("ssid", u[0]); add("sspassword", u.getOrNull(1)) }
        }
        return URL(base.getValue(service) + path + "?" + query + extra) to auth
    }
    private fun open(to: Pair<URL, String?>, service: String): Pair<Int, Body?> {
        val h = connect(to.first); to.second?.let { h.setRequestProperty("Authorization", it) }; h.instanceFollowRedirects = service != "img"
        try { val s = h.responseCode; return s to if (s in 200..299) Body(h.contentType.orEmpty(), h.inputStream.use { read(it, MAX) }) else null } finally { h.disconnect() }
    }
    private fun connect(u: URL) = (u.openConnection() as HttpURLConnection).apply { connectTimeout = 15000; readTimeout = 40000; setRequestProperty("User-Agent", "${BuildConfig.NOMBRE.filter { it.code in 33..126 }}/${BuildConfig.VERSION_NAME}") }
    fun read(s: InputStream, max: Int): ByteArray { val o = ByteArrayOutputStream(); val b = ByteArray(65536); while (true) { val n = s.read(b); if (n < 0) return o.toByteArray(); if (o.size() + n > max) throw IllegalStateException("Demasiado grande"); o.write(b, 0, n) } }

    /** Aviso en un canal de Discord: POST publica el mensaje y PATCH lo cambia al terminar la partida. */
    fun webhook(a: ScreenActivity, method: String, message: String, json: String, id: Int) = pool.execute {
        var status = 0; var body = ""
        try {
            val w = Secrets.get(a, "discord").orEmpty(); require(hook.matches(w) && method in setOf("POST", "PATCH") && message.all { it.isDigit() })
            val h = connect(URL("https://discord.com/api/webhooks/$w" + if (message.isEmpty()) "?wait=true" else "/messages/$message")); h.requestMethod = method; h.doOutput = true; h.instanceFollowRedirects = false; h.setRequestProperty("Content-Type", "application/json")
            try { h.outputStream.use { it.write(json.toByteArray()) }; status = h.responseCode; if (status in 200..299) body = String(h.inputStream.use { read(it, 1 shl 20) }) } finally { h.disconnect() }
        } catch (_: Exception) {}
        a.reply(id, status, "body", body)
    }
}
