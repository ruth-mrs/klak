package app.bifrost

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Build
import android.provider.DocumentsContract
import android.webkit.WebResourceResponse
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.security.MessageDigest
import kotlin.concurrent.thread

/** Busca juegos y carátulas en las carpetas elegidas (estructura tipo ES-DE: una carpeta por consola). */
object Library {
    private class Doc(val id: String, val name: String, val dir: Boolean, val mod: Long = 0)
    private val zip = setOf("zip", "7z")
    private val systems = mapOf(
        "nes" to setOf("nes", "fds", "unf", "unif") + zip, "snes" to setOf("sfc", "smc", "fig", "swc") + zip, "n64" to setOf("z64", "n64", "v64") + zip,
        "gb" to setOf("gb") + zip, "gbc" to setOf("gbc", "cgb") + zip, "gba" to setOf("gba") + zip, "nds" to setOf("nds", "dsi") + zip, "3ds" to setOf("3ds", "cci", "cxi", "3dsx", "zcci", "zcxi"),
        "md" to setOf("md", "gen", "smd", "bin") + zip, "psx" to setOf("cue", "chd", "pbp", "m3u", "iso", "img", "bin"), "gc" to setOf("iso", "rvz", "gcm", "gcz", "ciso", "wia", "m3u"), "psp" to setOf("iso", "cso", "chd", "pbp"),
        "switch" to setOf("nsp", "xci", "nsz", "xcz", "nro", "nca"), "switch2" to setOf("nsp", "xci", "nsz", "xcz", "ns2"),
        "dc" to setOf("gdi", "cdi", "chd", "cue", "m3u", "iso") + zip, "saturn" to setOf("cue", "chd", "iso", "m3u", "ccd", "mds") + zip,
        "ps2" to setOf("iso", "chd", "cso", "ciso", "m3u", "gz", "bin", "img", "mdf", "nrg", "isz"), "wii" to setOf("iso", "rvz", "wbfs", "wia", "gcz", "ciso", "wad", "m3u"),
        "wiiu" to setOf("wua", "wux", "wud", "wuhb", "rpx"), "ps3" to setOf("iso", "ps3"), "ps4" to setOf("ps4"), "psvita" to setOf("psvita", "vpk"),
        "sms" to setOf("sms", "bin", "chd") + zip, "gg" to setOf("gg", "bin") + zip, "mcd" to setOf("cue", "chd", "iso", "m3u", "bin") + zip, "pce" to setOf("pce", "sgx") + zip, "neogeo" to setOf("neo") + zip,
        "ngpc" to setOf("ngp", "ngc", "ngpc", "npc") + zip, "ws" to setOf("ws", "wsc", "pc2") + zip, "a2600" to setOf("a26", "bin") + zip, "lynx" to setOf("lnx", "lyx", "o") + zip, "vb" to setOf("vb", "vboy", "bin") + zip,
        "xbox" to setOf("iso", "xiso"), "x360" to setOf("iso", "xex", "zar"), "vsmile" to setOf("bin") + zip,
    )
    /** Consolas sin modelo propio: van a «Otras consolas» con el nombre de su carpeta. Estas extensiones no son juegos. */
    private val notGames = setOf("txt", "xml", "dat", "nfo", "md5", "sha1", "sfv", "png", "jpg", "jpeg", "webp", "gif", "bmp", "svg", "pdf", "mp4", "mkv", "webm", "mp3", "ogg", "wav", "flac", "sav", "srm", "sav2", "state", "auto", "bak", "cfg", "ini", "json", "yml", "yaml", "log", "db", "html", "htm", "css", "js", "url", "lnk", "keys", "bios", "cht", "ips", "bps", "ups", "xdelta", "tmp", "part", "torrent", "ttf", "opt", "lpl", "rmp", "directory", "nomedia", "sbi", "sub", "ccd", "theme", "cht2", "rtc", "eep", "fla", "mpk", "psv", "mcr", "mcd", "gme")
    /** Carpetas habituales en la raíz de un almacenamiento que no contienen juegos. */
    private val notSystems = setOf("bios", "saves", "savestates", "states", "screenshots", "themes", "music", "movies", "videos", "pictures", "dcim", "android", "alarms", "notifications", "podcasts", "ringtones", "audiobooks", "recordings", "documents", "cheats", "gamelists", "collections", "firmware", "keys", "system", "config", "tools", "media", "downloadedmedia", "patches", "updates", "dlc")
    /** Archivos sueltos: solo se reconoce la consola si la extensión no deja dudas. */
    private val byExt = mapOf("nes" to "nes", "fds" to "nes", "sfc" to "snes", "smc" to "snes", "z64" to "n64", "n64" to "n64", "v64" to "n64", "gb" to "gb", "gbc" to "gbc", "gba" to "gba", "nds" to "nds", "3ds" to "3ds", "cci" to "3ds", "cxi" to "3ds", "smd" to "md", "gen" to "md", "rvz" to "gc", "gcz" to "gc", "gcm" to "gc", "cso" to "psp", "nsp" to "switch", "xci" to "switch", "nsz" to "switch", "xcz" to "switch", "gdi" to "dc", "cdi" to "dc", "wbfs" to "wii", "wua" to "wiiu", "wux" to "wiiu", "wud" to "wiiu", "wuhb" to "wiiu", "ps3" to "ps3", "ps4" to "ps4", "psvita" to "psvita", "sms" to "sms", "gg" to "gg", "pce" to "pce", "neo" to "neogeo", "ngp" to "ngpc", "ngc" to "ngpc", "ngpc" to "ngpc", "ws" to "ws", "wsc" to "ws", "a26" to "a2600", "lnx" to "lynx", "vb" to "vb", "vboy" to "vb", "xiso" to "xbox", "xex" to "x360")
    private val alias = mapOf(
        "famicom" to "nes", "fc" to "nes", "sfc" to "snes", "superfamicom" to "snes", "supernintendo" to "snes", "nintendo64" to "n64", "gameboy" to "gb", "gameboycolor" to "gbc", "gameboyadvance" to "gba",
        "ds" to "nds", "nintendods" to "nds", "n3ds" to "3ds", "nintendo3ds" to "3ds", "megadrive" to "md", "genesis" to "md", "megadrivejp" to "md", "ps1" to "psx", "playstation" to "psx", "ps" to "psx", "gamecube" to "gc", "ngc" to "gc",
        "nintendoswitch" to "switch", "nsw" to "switch", "ns" to "switch", "nintendoswitch2" to "switch2", "nsw2" to "switch2", "ns2" to "switch2",
        "dreamcast" to "dc", "segasaturn" to "saturn", "saturnjp" to "saturn", "playstation2" to "ps2", "nintendowii" to "wii",
        "nintendowiiu" to "wiiu", "playstation3" to "ps3", "playstation4" to "ps4", "vita" to "psvita", "playstationvita" to "psvita",
        "mastersystem" to "sms", "segamastersystem" to "sms", "mark3" to "sms", "gamegear" to "gg", "segagamegear" to "gg", "segacd" to "mcd", "megacd" to "mcd", "megacdjp" to "mcd", "scd" to "mcd",
        "pcengine" to "pce", "tg16" to "pce", "turbografx16" to "pce", "turbografx" to "pce", "neogeoaes" to "neogeo", "aes" to "neogeo", "ngp" to "ngpc", "neogeopocket" to "ngpc", "neogeopocketcolor" to "ngpc",
        "wonderswan" to "ws", "wonderswancolor" to "ws", "wsc" to "ws", "atari2600" to "a2600", "vcs" to "a2600", "atarilynx" to "lynx", "virtualboy" to "vb", "microsoftxbox" to "xbox", "xbox360" to "x360", "microsoftxbox360" to "x360",
        "vtechvsmile" to "vsmile", "vsmilemotion" to "vsmile",
    )
    /** Consolas de disco cuyos juegos pueden venir repartidos en varios archivos. */
    private val onCd = setOf("psx", "dc", "saturn", "ps2", "mcd")
    private val coverDirs = listOf("covers", "boxfront", "box2dfront", "box-2d", "images", "boxart", "named_boxarts")
    private val labelDirs = listOf("labels", "etiquetas", "support-texture", "supporttexture")
    /** Cartuchos y discos fotografiados de frente: ES-DE los guarda en «physicalmedia». La app recorta la pegatina. */
    private val cartDirs = listOf("physicalmedia", "support-2d", "support2d", "cartridges", "cartuchos")
    /** Los manuales en PDF, como los guarda ES-DE. */
    private val manualDirs = listOf("manuals", "manual", "manuales")
    /** Para el modo cine: ilustraciones grandes y capturas de la partida. */
    private val fondoDirs = listOf("fanart", "fanarts", "heroes", "backgrounds", "fondos")
    private val capturaDirs = listOf("screenshots", "screenshot", "snaps", "named_snaps", "capturas")
    private val mediaDirs = (coverDirs + labelDirs + cartDirs + manualDirs + fondoDirs + capturaDirs).toSet()
    private val images = setOf("png", "jpg", "jpeg", "webp")
    private val pdf = setOf("pdf")

    @Volatile var picked: Uri? = null
    @Volatile private var media: List<String>? = null
    @Volatile private var busy = false

    private fun key(m: Boolean) = if (m) "media" else "roms"
    private fun root(c: Context, m: Boolean): Uri? = c.prefs().getString(key(m), null)?.let(Uri::parse)
    fun rootName(c: Context, m: Boolean): String = root(c, m)?.let { DocumentsContract.getTreeDocumentId(it).substringAfter(':').ifEmpty { "Almacenamiento" } } ?: ""
    fun setRoot(a: ScreenActivity, uri: Uri, m: Boolean) { a.prefs().edit().putString(key(m), uri.toString()).apply(); scan(a) }

    private fun file(c: Context) = File(c.filesDir, "library.json")
    private fun mediaFile(c: Context) = File(c.filesDir, "media.json")
    fun json(c: Context): String = file(c).takeIf { it.exists() }?.readText() ?: "[]"

    /** «dirección|fecha» de un archivo encontrado al escanear. */
    fun entry(c: Context, n: Int): String = (media ?: JSONArray(mediaFile(c).readText()).let { j -> List(j.length()) { j.getString(it) } }.also { media = it })[n]

    /** Sirve /media/<n> (solo imágenes encontradas al escanear) y /media/picked. */
    fun openMedia(c: Context, path: String): WebResourceResponse? = try {
        if (path == "picked") picked?.let { original(c, it) } else {
            path.toIntOrNull()?.let { reduced(c, entry(c, it)) }
        }
    } catch (e: Exception) { null }
    private fun original(c: Context, uri: Uri) = WebResourceResponse(c.contentResolver.getType(uri) ?: "image/png", null, c.contentResolver.openInputStream(uri))

    /* Las carátulas escaneadas suelen pesar varios megas y leerlas de la tarjeta es lento: la primera vez se guarda una copia
       del tamaño que usa la app y después se sirve esa. Cada entrada es «dirección|fecha», así que si cambia la foto cambia la copia. */
    private const val LADO = 1100
    private fun copies(c: Context) = File(c.cacheDir, "fotos").apply { mkdirs() }
    private fun copyName(entry: String) = MessageDigest.getInstance("SHA-1").digest(entry.toByteArray()).joinToString("") { "%02x".format(it) }
    private fun reduced(c: Context, entry: String): WebResourceResponse {
        val dir = copies(c); val name = copyName(entry); val uri = Uri.parse(entry.substringBefore('|'))
        for ((ext, mime) in listOf("jpg" to "image/jpeg", "webp" to "image/webp")) { val f = File(dir, "$name.$ext"); if (f.exists()) return WebResourceResponse(mime, null, f.inputStream()) }
        val b = try { if (Build.VERSION.SDK_INT < 28) older(c, uri) else
            ImageDecoder.decodeBitmap(ImageDecoder.createSource(c.contentResolver, uri)) { d, info, _ ->
                d.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
                val k = LADO.toFloat() / maxOf(info.size.width, info.size.height); if (k < 1) d.setTargetSize(maxOf(1, (info.size.width * k).toInt()), maxOf(1, (info.size.height * k).toInt()))
            }
        } catch (e: Exception) { return original(c, uri) }
        val clear = b.hasAlpha(); val tmp = File(dir, "$name.${Thread.currentThread().id}.tmp"); val f = File(dir, name + if (clear) ".webp" else ".jpg")
        @Suppress("DEPRECATION") val format = if (!clear) Bitmap.CompressFormat.JPEG else if (Build.VERSION.SDK_INT >= 30) Bitmap.CompressFormat.WEBP_LOSSY else Bitmap.CompressFormat.WEBP
        val done = try { tmp.outputStream().use { b.compress(format, 90, it) } && tmp.renameTo(f) } catch (e: Exception) { false } finally { b.recycle(); tmp.delete() }
        return if (done) WebResourceResponse(if (clear) "image/webp" else "image/jpeg", null, f.inputStream()) else original(c, uri)
    }
    /** Lo mismo en Android 8, que aún no tiene ImageDecoder. */
    private fun older(c: Context, uri: Uri): Bitmap {
        val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }; c.contentResolver.openInputStream(uri)!!.use { BitmapFactory.decodeStream(it, null, o) }
        val big = maxOf(o.outWidth, o.outHeight); o.inJustDecodeBounds = false; o.inSampleSize = maxOf(1, Integer.highestOneBit(maxOf(1, big / LADO)))
        val b = c.contentResolver.openInputStream(uri)!!.use { BitmapFactory.decodeStream(it, null, o) }!!; val k = LADO.toFloat() / maxOf(b.width, b.height)
        return if (k >= 1) b else Bitmap.createScaledBitmap(b, maxOf(1, (b.width * k).toInt()), maxOf(1, (b.height * k).toInt()), true).also { if (it !== b) b.recycle() }
    }
    /** Tras escanear, se borran las copias de fotos que ya no están o que han cambiado. */
    private fun prune(c: Context, urls: List<String>) { val keep = urls.mapTo(HashSet()) { copyName(it) }; copies(c).listFiles()?.forEach { if (it.nameWithoutExtension !in keep) it.delete() } }

    fun scan(a: ScreenActivity) {
        val tree = root(a, false) ?: return Hub.event("library")
        if (busy) return
        busy = true
        val c = a.applicationContext
        thread(name = "escaner") {
            try {
                val urls = ArrayList<String>(); val games = JSONArray(); val covers = HashMap<String, HashMap<String, Int>>(); val labels = HashMap<String, HashMap<String, Int>>(); val carts = HashMap<String, HashMap<String, Int>>(); val manuals = HashMap<String, HashMap<String, Int>>(); val fondos = HashMap<String, HashMap<String, Int>>(); val capturas = HashMap<String, HashMap<String, Int>>()
                val base = DocumentsContract.getTreeDocumentId(tree)
                // Si las carpetas de las consolas están un nivel más abajo (por ejemplo, en «ROMs»), se entra en ella.
                val rootDirs = list(c, tree, base).filter { it.dir }.flatMap { d -> if (system(d.name) != null || flat(d.name) in notSystems) listOf(d) else list(c, tree, d.id).filter { it.dir }.let { k -> if (k.any { system(it.name) != null }) k else listOf(d) } }
                root(c, true)?.let { m -> readMedia(c, m, list(c, m, DocumentsContract.getTreeDocumentId(m)), urls, covers, labels, carts, manuals, fondos, capturas) }
                rootDirs.filter { it.name.lowercase() in setOf("media", "downloaded_media") }.forEach { readMedia(c, tree, list(c, tree, it.id), urls, covers, labels, carts, manuals, fondos, capturas) }
                for (d in rootDirs) {
                    val known = system(d.name); if (known == null && flat(d.name) in notSystems) continue
                    val sys = known ?: "otro"; val ext = systems[sys]; val folder = if (known == null) d.name else null; val files = ArrayList<Doc>()
                    walk(c, tree, d, 0) { p, f -> if (f.dir) { if (f.name.lowercase() in coverDirs) images(c, tree, f, urls, covers.getOrPut(sys) { HashMap() }) else if (f.name.lowercase() in labelDirs) images(c, tree, f, urls, labels.getOrPut(sys) { HashMap() }) else if (f.name.lowercase() in cartDirs) images(c, tree, f, urls, carts.getOrPut(sys) { HashMap() }) else if (f.name.lowercase() in manualDirs) images(c, tree, f, urls, manuals.getOrPut(sys) { HashMap() }, pdf) else if (f.name.lowercase() in fondoDirs) images(c, tree, f, urls, fondos.getOrPut(sys) { HashMap() }) else if (f.name.lowercase() in capturaDirs) images(c, tree, f, urls, capturas.getOrPut(sys) { HashMap() }) } else if ((folder == null || p <= 1) && f.name.substringAfterLast('.', "").lowercase().let { x -> if (ext != null) x in ext else x.isNotEmpty() && x !in notGames }) files += f }
                    // Un juego en CD puede traer .cue + .bin (o .m3u + discos): se muestra una sola entrada.
                    val sheets = files.filter { it.name.endsWith(".cue", true) || it.name.endsWith(".m3u", true) }.map { stem(it.name) }.toSet()
                    val m3u = files.filter { it.name.endsWith(".m3u", true) }.map { clean(it.name) }.toSet()
                    val seen = HashSet<String>()
                    for (f in files) {
                        val low = f.name.lowercase(); val s = stem(f.name)
                        if ((sys in onCd || folder != null) && !low.endsWith(".cue") && !low.endsWith(".m3u") && sheets.any { s.startsWith(it) }) continue
                        if (!low.endsWith(".m3u") && clean(f.name) in m3u) continue
                        if (!seen.add(s)) continue
                        val o = game(tree, f, sys, folder)
                        covers[sys]?.get(s.lowercase())?.let { o.put("cover", "/media/$it") }; labels[sys]?.get(s.lowercase())?.let { o.put("label", "/media/$it") }; carts[sys]?.get(s.lowercase())?.let { o.put("cart", "/media/$it") }; manuals[sys]?.get(s.lowercase())?.let { o.put("manual", it) }; fondos[sys]?.get(s.lowercase())?.let { o.put("fondo", "/media/$it") }; capturas[sys]?.get(s.lowercase())?.let { o.put("captura", "/media/$it") }
                        games.put(o)
                    }
                }
                // Juegos sueltos en la raíz: por extensión si es inequívoca; si no, a «Otras consolas».
                val loose = HashSet<String>()
                for (f in list(c, tree, base)) { val x = f.name.substringAfterLast('.', "").lowercase(); if (f.dir || x.isEmpty() || x in notGames || !loose.add(stem(f.name))) continue; games.put(game(tree, f, byExt[x] ?: "otro", if (x in byExt) null else x)) }
                mediaFile(c).writeText(JSONArray(urls).toString()); media = urls; Manual.forget(); file(c).writeText(games.toString()); prune(c, urls)
            } catch (e: Exception) { android.util.Log.e("Bifrost", "Error al escanear", e) } finally { busy = false; Hub.event("library") }
        }
    }

    private fun game(tree: Uri, f: Doc, sys: String, folder: String?): JSONObject = JSONObject().put("id", if (folder == null) "$sys/${stem(f.name)}" else "$sys/$folder/${stem(f.name)}").put("sys", sys).put("title", clean(f.name)).put("uri", DocumentsContract.buildDocumentUriUsingTree(tree, f.id).toString()).put("path", path(f.id)).apply { folder?.let { put("folder", it) } }
    private fun flat(n: String) = n.lowercase().filter { it.isLetterOrDigit() }
    private fun system(name: String): String? { val n = flat(name); return if (n in systems) n else alias[n] }
    private fun stem(n: String) = n.substringBeforeLast('.')
    private fun clean(n: String): String {
        var t = stem(n).replace(Regex("\\s*[(\\[][^)\\]]*[)\\]]"), "").replace('_', ' ').trim()
        Regex("^(.*), (The|El|La|Los|Las|A)( - .*)?$").find(t)?.let { t = "${it.groupValues[2]} ${it.groupValues[1]}${it.groupValues[3]}" }
        return t.ifEmpty { stem(n) }
    }
    /** RetroArch y DraStic necesitan una ruta de archivo, no un content://. */
    private fun path(id: String): String { val v = id.substringBefore(':', ""); val p = id.substringAfter(':'); return when { v.isEmpty() -> ""; v == "primary" -> "/storage/emulated/0/$p"; else -> "/storage/$v/$p" } }

    private fun readMedia(c: Context, tree: Uri, dirs: List<Doc>, urls: ArrayList<String>, covers: HashMap<String, HashMap<String, Int>>, labels: HashMap<String, HashMap<String, Int>>, carts: HashMap<String, HashMap<String, Int>>, manuals: HashMap<String, HashMap<String, Int>>, fondos: HashMap<String, HashMap<String, Int>>, capturas: HashMap<String, HashMap<String, Int>>) {
        for (d in dirs) { val s = (if (d.dir) system(d.name) else null) ?: continue; for (k in list(c, tree, d.id)) if (k.dir) { val n = k.name.lowercase(); if (n in coverDirs) images(c, tree, k, urls, covers.getOrPut(s) { HashMap() }) else if (n in labelDirs) images(c, tree, k, urls, labels.getOrPut(s) { HashMap() }) else if (n in cartDirs) images(c, tree, k, urls, carts.getOrPut(s) { HashMap() }) else if (n in manualDirs) images(c, tree, k, urls, manuals.getOrPut(s) { HashMap() }, pdf) else if (n in fondoDirs) images(c, tree, k, urls, fondos.getOrPut(s) { HashMap() }) else if (n in capturaDirs) images(c, tree, k, urls, capturas.getOrPut(s) { HashMap() }) } }
    }
    private fun images(c: Context, tree: Uri, dir: Doc, urls: ArrayList<String>, into: HashMap<String, Int>, kinds: Set<String> = images) {
        for (f in list(c, tree, dir.id)) if (f.dir) images(c, tree, f, urls, into, kinds) else if (f.name.substringAfterLast('.', "").lowercase() in kinds) into.getOrPut(stem(f.name).lowercase()) { urls += "${DocumentsContract.buildDocumentUriUsingTree(tree, f.id)}|${f.mod}"; urls.size - 1 }
    }
    private fun walk(c: Context, tree: Uri, dir: Doc, depth: Int, visit: (Int, Doc) -> Unit) {
        for (f in list(c, tree, dir.id)) { visit(depth, f); if (f.dir && depth < 3 && f.name.lowercase() !in mediaDirs) walk(c, tree, f, depth + 1, visit) }
    }
    /** Los nombres con los que se crean las carpetas: los que usan también otros programas. */
    private val names = mapOf("md" to "megadrive", "gc" to "gamecube", "dc" to "dreamcast", "sms" to "mastersystem", "gg" to "gamegear", "mcd" to "megacd", "pce" to "pcengine", "ws" to "wonderswan", "a2600" to "atari2600", "lynx" to "atarilynx", "vb" to "virtualboy", "x360" to "xbox360")
    /** Crea en la carpeta elegida las que falten, una por consola. Devuelve cuántas, o -1 si Android no deja escribir. */
    fun makeFolders(c: Context): Int { val tree = root(c, false) ?: return -1
        return try {
            val base = DocumentsContract.getTreeDocumentId(tree); val at = DocumentsContract.buildDocumentUriUsingTree(tree, base); val there = list(c, tree, base).filter { it.dir }.mapNotNull { system(it.name) }.toSet()
            (systems.keys - there).count { DocumentsContract.createDocument(c.contentResolver, at, DocumentsContract.Document.MIME_TYPE_DIR, names[it] ?: it) != null }
        } catch (e: Exception) { android.util.Log.w("Bifrost", "No se han podido crear las carpetas", e); -1 }
    }
    private fun list(c: Context, tree: Uri, id: String): List<Doc> {
        val out = ArrayList<Doc>()
        c.contentResolver.query(DocumentsContract.buildChildDocumentsUriUsingTree(tree, id), arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME, DocumentsContract.Document.COLUMN_MIME_TYPE, DocumentsContract.Document.COLUMN_LAST_MODIFIED), null, null, null)?.use { while (it.moveToNext()) { val n = it.getString(1) ?: continue; if (!n.startsWith(".")) out += Doc(it.getString(0), n, it.getString(2) == DocumentsContract.Document.MIME_TYPE_DIR, it.getLong(3)) } }
        return out
    }
}
