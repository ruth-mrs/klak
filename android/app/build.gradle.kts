import java.util.Properties

plugins { id("com.android.application") }

val raiz = rootProject.layout.projectDirectory
// Tu firma, si existe: android/firma.properties con archivo, clave, alias y claveAlias
val firma = raiz.file("firma.properties").asFile.takeIf { it.exists() }?.let { f -> Properties().apply { f.reader(Charsets.UTF_8).use { load(it) } } }

android {
    namespace = "app.bifrost"
    compileSdk = 37
    defaultConfig {
        applicationId = "app.bifrost.publica"; minSdk = 26; targetSdk = 34; versionCode = 20; versionName = "1.0.1"
        manifestPlaceholders["nombre"] = "Klak"
        buildConfigField("String", "NOMBRE", "\"Klak\"")
    }
    if (firma != null) signingConfigs.create("propia") { storeFile = raiz.file("${firma["archivo"]}").asFile; storePassword = "${firma["clave"]}"; keyAlias = "${firma["alias"]}"; keyPassword = "${firma["claveAlias"]}" }
    // Sin firma propia lleva la de pruebas: vale para instalarla, no para publicarla.
    buildTypes { release { signingConfig = signingConfigs.getByName(if (firma != null) "propia" else "debug") } }
    buildFeatures { aidl = true; buildConfig = true }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
dependencies { implementation("androidx.webkit:webkit:1.17.1") }

// La interfaz vive en ../../web y se empaqueta como assets/web.
abstract class SyncWeb : DefaultTask() {
    @get:InputDirectory abstract val from: DirectoryProperty
    @get:OutputDirectory abstract val out: DirectoryProperty
    @get:Inject abstract val fs: FileSystemOperations
    @TaskAction fun run() { fs.sync { from(this@SyncWeb.from) { into("web"); exclude("lab.html", "index.html", "themes/empaquetar.js", "themes/package.json") }; into(out) } }
}
val syncWeb = tasks.register<SyncWeb>("syncWeb") { from.set(raiz.dir("../web")) }
androidComponents { onVariants { it.sources.assets?.addGeneratedSourceDirectory(syncWeb, SyncWeb::out) } }
