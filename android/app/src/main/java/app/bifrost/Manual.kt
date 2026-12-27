package app.bifrost

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.webkit.WebResourceResponse
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.security.MessageDigest
import kotlin.concurrent.thread

/**
 * Los manuales en PDF. La página pide /manual/<clave>/ficha (cuántas páginas y qué forma tienen) y /manual/<clave>/<página>-<lado>.
 * Clave: «m» y el número del archivo que encontró el escáner, o «p» y la huella del PDF que se guardó en la aplicación.
 */
object Manual {
    private const val MAX = 300L * 1024 * 1024
    private fun folder(c: Context) = File(c.filesDir, "manuales").apply { mkdirs() }
    private fun saved(c: Context, key: String): File? = if (Regex("p[0-9a-f]{40}").matches(key)) File(folder(c), key.drop(1) + ".pdf") else null

    /* PdfRenderer no admite varios hilos ni más de una página abierta. Se deja abierto el último manual para no leerlo entero en cada página. */
    private class Open(val key: String, val file: ParcelFileDescriptor, val pdf: PdfRenderer)
    private var now: Open? = null
    private fun close() { now?.let { try { it.pdf.close() } catch (_: Exception) {}; try { it.file.close() } catch (_: Exception) {} }; now = null }
    private fun pdf(c: Context, key: String): PdfRenderer {
        now?.let { if (it.key == key) return it.pdf }
        close()
        val f = if (key.startsWith("m")) c.contentResolver.openFileDescriptor(Uri.parse(Library.entry(c, key.drop(1).toInt()).substringBefore('|')), "r") else ParcelFileDescriptor.open(saved(c, key), ParcelFileDescriptor.MODE_READ_ONLY)
        val r = try { PdfRenderer(f!!) } catch (e: Throwable) { f?.close(); throw e }
        now = Open(key, f, r); return r
    }

    fun open(c: Context, path: String): WebResourceResponse? {
        val (key, what) = path.split('/').let { if (it.size != 2) return null; it[0] to it[1] }
        if (what == "ficha") return json(try { synchronized(this) { sheet(pdf(c, key)) } } catch (e: Throwable) { android.util.Log.w("Bifrost", "Manual ilegible", e); JSONObject().put("error", reason(e)) })
        val m = Regex("(\\d{1,4})-(\\d{2,4})").matchEntire(what) ?: return null
        return try { WebResourceResponse("image/jpeg", null, page(c, key, m.groupValues[1].toInt(), m.groupValues[2].toInt().coerceIn(200, 3000)).inputStream()) } catch (e: Throwable) { android.util.Log.w("Bifrost", "Página sin dibujar", e); null }
    }
    private fun json(o: JSONObject) = WebResourceResponse("application/json", "utf-8", o.toString().byteInputStream())
    private fun reason(e: Throwable) = when (e) { is SecurityException -> "clave"; is java.io.FileNotFoundException, is IndexOutOfBoundsException -> "falta"; else -> "roto" }
    private fun sheet(r: PdfRenderer): JSONObject { val a = JSONArray(); for (i in 0 until r.pageCount) r.openPage(i).use { a.put(Math.round(it.width * 1000.0 / maxOf(1, it.height)) / 1000.0) }; return JSONObject().put("n", r.pageCount).put("r", a) }

    /** Las páginas ya dibujadas se guardan; al abrir un manual nuevo se quedan solo las de los tres últimos. */
    private fun page(c: Context, key: String, n: Int, side: Int): File {
        val dir = File(File(c.cacheDir, "manual"), tag(c, key)); val f = File(dir, "$n-$side.jpg"); if (f.exists()) return f
        synchronized(this) {
            if (f.exists()) return f
            if (!dir.exists()) { dir.parentFile?.listFiles()?.sortedByDescending { it.lastModified() }?.drop(2)?.forEach { it.deleteRecursively() }; dir.mkdirs() }
            pdf(c, key).openPage(n - 1).use { p ->
                val k = side.toFloat() / maxOf(p.width, p.height); val b = Bitmap.createBitmap(maxOf(1, (p.width * k).toInt()), maxOf(1, (p.height * k).toInt()), Bitmap.Config.ARGB_8888)
                b.eraseColor(Color.WHITE); p.render(b, null, Matrix().apply { setScale(k, k) }, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                val t = File(dir, "$n-$side.tmp"); try { t.outputStream().use { b.compress(Bitmap.CompressFormat.JPEG, 88, it) }; t.renameTo(f) } finally { b.recycle(); t.delete() }
            }
        }
        return f
    }
    /** El número de un archivo escaneado puede cambiar de dueño en el siguiente escaneo: las páginas se guardan por su dirección y su fecha. */
    private fun tag(c: Context, key: String) = if (key.startsWith("m")) hash(Library.entry(c, key.drop(1).toInt()).toByteArray()) else key.also { require(saved(c, it) != null) }
    private fun hash(b: ByteArray) = MessageDigest.getInstance("SHA-1").digest(b).joinToString("") { "%02x".format(it) }

    /** Copia el PDF, comprueba que se abre y avisa a la página: { id, k } o { id, error }. */
    fun keep(c: Context, id: String, from: () -> InputStream?) = thread(name = "manual") {
        val tmp = File(c.cacheDir, "manual-${System.nanoTime()}.tmp"); val out = JSONObject().put("id", id)
        try {
            val sha = MessageDigest.getInstance("SHA-1"); var size = 0L
            (from() ?: throw IOException("Sin archivo")).use { s -> tmp.outputStream().use { o -> val b = ByteArray(65536); while (true) { val n = s.read(b); if (n < 0) break; size += n; if (size > MAX) throw IOException("Demasiado grande"); sha.update(b, 0, n); o.write(b, 0, n) } } }
            ParcelFileDescriptor.open(tmp, ParcelFileDescriptor.MODE_READ_ONLY).use { f -> PdfRenderer(f).use { require(it.pageCount > 0) } }
            val key = "p" + sha.digest().joinToString("") { "%02x".format(it) }; val to = saved(c, key)!!; if (!to.exists() && !tmp.renameTo(to)) throw IOException("No se pudo guardar")
            out.put("k", key)
        } catch (e: Throwable) { android.util.Log.w("Bifrost", "Manual no guardado", e); out.put("error", reason(e)) } finally { tmp.delete() }
        Hub.event("manual", out)
    }
    fun delete(c: Context, key: String) { val f = saved(c, key) ?: return; synchronized(this) { if (now?.key == key) close(); f.delete(); File(File(c.cacheDir, "manual"), key).deleteRecursively() } }
    /** Tras escanear, el número del manual abierto puede ser de otro archivo. */
    fun forget() = synchronized(this) { close() }
}
