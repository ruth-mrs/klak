package app.bifrost

import android.content.Context
import android.net.Uri
import java.io.InputStream
import java.security.MessageDigest
import java.util.concurrent.Executors
import java.util.zip.ZipInputStream

/** Huella con la que RetroAchievements reconoce cada cartucho. Los discos se buscan por su título. */
object RaHash {
    private const val MAX = 72 * 1024 * 1024
    private val one = Executors.newSingleThreadExecutor()
    private val ext = mapOf("nes" to setOf("nes", "fds", "unf", "unif"), "snes" to setOf("sfc", "smc", "fig", "swc"), "n64" to setOf("z64", "n64", "v64"), "gb" to setOf("gb"), "gbc" to setOf("gbc", "cgb", "gb"), "gba" to setOf("gba"), "md" to setOf("md", "gen", "smd", "bin"), "nds" to setOf("nds", "dsi"),
        "sms" to setOf("sms", "bin"), "gg" to setOf("gg", "bin"), "pce" to setOf("pce", "sgx"), "ngpc" to setOf("ngp", "ngc", "ngpc", "npc"), "ws" to setOf("ws", "wsc", "pc2"), "a2600" to setOf("a26", "bin"), "lynx" to setOf("lnx", "lyx", "o"), "vb" to setOf("vb", "vboy", "bin"))

    fun ask(a: ScreenActivity, sys: String, uri: String, id: Int) = one.execute {
        val h = try { of(a, sys, Uri.parse(uri)) } catch (e: Exception) { null } catch (e: OutOfMemoryError) { null }
        a.reply(id, if (h != null) 200 else 0, "body", h ?: "")
    }
    private fun of(c: Context, sys: String, uri: Uri): String? = c.contentResolver.openInputStream(uri)?.buffered()?.use { s ->
        s.mark(8); val zip = s.read() == 'P'.code && s.read() == 'K'.code; s.reset()
        if (!zip) return hash(sys, s)
        ZipInputStream(s).let { z -> generateSequence { z.nextEntry }.firstOrNull { !it.isDirectory && it.name.substringAfterLast('.', "").lowercase() in ext.getValue(sys) }?.let { hash(sys, z) } }
    }
    fun hash(sys: String, s: InputStream): String? {
        if (sys == "nds") return nds(s)
        val b = Net.read(s, MAX); if (b.isEmpty()) return null; var from = 0
        when (sys) {
            "nes" -> if (b.size > 16 && b[3] == 0x1A.toByte() && String(b, 0, 3, Charsets.ISO_8859_1).let { it == "NES" || it == "FDS" }) from = 16
            "snes" -> if (b.size % 8192 == 512) from = 512
            "pce" -> if (b.size % 0x20000 == 512) from = 512
            "lynx" -> if (b.size > 64 && String(b, 0, 4, Charsets.ISO_8859_1) == "LYNX") from = 64
            // El orden de los bytes cambia según el aparato con el que se copió el cartucho.
            "n64" -> when (b[0].toInt() and 255) { 0x37 -> for (i in 0 until b.size - 1 step 2) swap(b, i, i + 1); 0x40 -> for (i in 0 until b.size - 3 step 4) { swap(b, i, i + 3); swap(b, i + 1, i + 2) } }
        }
        return hex(MessageDigest.getInstance("MD5").apply { update(b, from, b.size - from) })
    }
    /** En DS solo cuentan la cabecera, los dos programas y el icono. */
    private fun nds(s: InputStream): String? {
        var b = ByteArray(1 shl 20); var n = 0
        fun need(to: Int) { if (to > b.size) b = b.copyOf(maxOf(to, minOf(b.size * 2, MAX))); while (n < to) { val r = s.read(b, n, to - n); if (r < 0) return; n += r } }
        fun int(at: Int) = (b[at].toInt() and 255) or (b[at + 1].toInt() and 255 shl 8) or (b[at + 2].toInt() and 255 shl 16) or (b[at + 3].toInt() and 255 shl 24)
        need(0x160); if (n < 0x160) return null
        val parts = listOf(int(0x20) to int(0x2C), int(0x30) to int(0x3C), int(0x68) to 0xA00)
        if (parts.any { (at, size) -> at < 0 || size < 0 || at.toLong() + size > MAX }) return null
        need(parts.maxOf { it.first + it.second }); if (parts.take(2).any { it.first + it.second > n }) return null
        val md = MessageDigest.getInstance("MD5"); md.update(b, 0, 0x160); parts.forEach { (at, size) -> md.update(b, at, size) }
        return hex(md)
    }
    private fun swap(b: ByteArray, i: Int, j: Int) { val t = b[i]; b[i] = b[j]; b[j] = t }
    private fun hex(m: MessageDigest) = m.digest().joinToString("") { "%02x".format(it) }
}
