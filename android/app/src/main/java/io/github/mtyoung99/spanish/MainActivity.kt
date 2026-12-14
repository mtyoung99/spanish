package io.github.mtyoung99.spanish

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

/**
 * Runs the Spanish app: the web app copied into assets/www at build time.
 * Lessons work offline; progress is kept on the phone.
 * Android web views have no speech of their own, so this adds a bridge (window.SpanishApp) for:
 *  - the Spanish voice: the phone's text-to-speech, Mexican Spanish if installed, else US Spanish, else any Spanish
 *  - speaking practice: the phone's speech recogniser in Mexican Spanish (asks for the microphone the first time)
 *  - vibration
 */
class MainActivity : ComponentActivity(), TextToSpeech.OnInitListener {
    private lateinit var web: WebView
    private var tts: TextToSpeech? = null
    @Volatile private var ttsReady = false
    @Volatile private var spanish = false
    private var said = 0
    private var recognizer: SpeechRecognizer? = null
    private var pendingLang: String? = null
    private val home = "https://appassets.androidplatform.net/assets/www/index.html"
    private val links = setOf("review", "lesson")
    private val paper = Color.rgb(246, 241, 230)

    private val askMic = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        val lang = pendingLang ?: "es-MX"
        pendingLang = null
        if (granted) startListening(lang) else sendDone(JSONObject().put("err", "denied"))
    }

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
        )
        super.onCreate(savedInstanceState)
        tts = TextToSpeech(this, this)

        // Serve the app's files over https, so storage and audio behave like a normal site.
        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web = WebView(this).apply {
            addJavascriptInterface(Bars(), "AppBars")
            setBackgroundColor(paper)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.allowFileAccess = false
            addJavascriptInterface(Bridge(), "SpanishApp")
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                    loader.shouldInterceptRequest(request.url)

                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    if (request.url.host == "appassets.androidplatform.net") return false
                    runCatching { startActivity(Intent(Intent.ACTION_VIEW, request.url)) } // other links open in the browser
                    return true
                }
            }
        }

        // Keep the app clear of the status bar, camera cut-out, navigation bar and the keyboard.
        val root = FrameLayout(this).apply { setBackgroundColor(paper); addView(web) }
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            v.setPadding(b.left, b.top, b.right, maxOf(b.bottom, ime.bottom))
            WindowInsetsCompat.CONSUMED
        }
        setContentView(root)

        if (savedInstanceState != null) web.restoreState(savedInstanceState)
        else web.loadUrl(home + (linkFrom(intent)?.let { "#$it" } ?: ""))

        // Back closes menus and steps back to the Learn screen; there it leaves the app.
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                web.evaluateJavascript("(window.__back&&window.__back())||false") { handled ->
                    if (handled != "true") finish()
                }
            }
        })
    }

    override fun onInit(status: Int) {
        val t = tts ?: return
        if (status != TextToSpeech.SUCCESS) return
        // Mexican Spanish first, then US Spanish (Latin American), then any Spanish
        for (loc in listOf(Locale("es", "MX"), Locale("es", "US"), Locale("es", "419"), Locale("es"))) {
            val r = t.setLanguage(loc)
            if (r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED) { spanish = true; break }
        }
        t.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(id: String?) {}
            override fun onDone(id: String?) = done()
            @Deprecated("Deprecated in Java")
            override fun onError(id: String?) = done()
            override fun onError(id: String?, errorCode: Int) = done()
        })
        ttsReady = true
    }

    private fun done() = runOnUiThread { web.evaluateJavascript("window.__voiceDone&&window.__voiceDone()", null) }

    private fun js(fn: String, arg: String) = runOnUiThread {
        web.evaluateJavascript("window.$fn&&window.$fn(${JSONObject.quote(arg)})", null)
    }

    private fun sendDone(o: JSONObject) = js("__earDone", o.toString())

    private fun startListening(lang: String) {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { sendDone(JSONObject().put("err", "unavailable")); return }
        recognizer?.destroy()
        val r = SpeechRecognizer.createSpeechRecognizer(this)
        recognizer = r
        var finished = false
        fun report(o: JSONObject) { if (!finished) { finished = true; sendDone(o) } }
        r.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) {}
            override fun onBeginningOfSpeech() {}
            override fun onRmsChanged(rmsdB: Float) {}
            override fun onBufferReceived(buffer: ByteArray?) {}
            override fun onEndOfSpeech() {}
            override fun onEvent(eventType: Int, params: Bundle?) {}
            override fun onPartialResults(partial: Bundle?) {
                partial?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.let { js("__earPartial", it) }
            }
            override fun onResults(results: Bundle?) {
                val list = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) ?: arrayListOf()
                report(if (list.isEmpty()) JSONObject().put("err", "nothing") else JSONObject().put("guesses", JSONArray(list)))
            }
            override fun onError(error: Int) {
                val e = when (error) {
                    SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "denied"
                    SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT, SpeechRecognizer.ERROR_SERVER -> "network"
                    SpeechRecognizer.ERROR_RECOGNIZER_BUSY -> "busy"
                    else -> "nothing"
                }
                report(JSONObject().put("err", e))
            }
        })
        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang)
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
        }
        runCatching { r.startListening(intent) }.onFailure { report(JSONObject().put("err", "unavailable")) }
    }

    /** Called from the page as window.SpanishApp */
    inner class Bridge {
        @JavascriptInterface
        fun speak(text: String, rate: String) {
            val t = tts
            if (t == null || !ttsReady) { done(); return }
            t.setSpeechRate(rate.toFloatOrNull() ?: 0.9f)
            t.speak(text, TextToSpeech.QUEUE_FLUSH, null, "say" + (++said))
        }

        @JavascriptInterface
        fun stop() { tts?.stop() }

        @JavascriptInterface
        fun ready(): Boolean = ttsReady

        @JavascriptInterface
        fun hasSpanish(): Boolean = spanish || !ttsReady

        @JavascriptInterface
        fun canListen(): Boolean = SpeechRecognizer.isRecognitionAvailable(this@MainActivity)

        @JavascriptInterface
        fun listen(lang: String) = runOnUiThread {
            tts?.stop()
            if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) startListening(lang)
            else { pendingLang = lang; askMic.launch(Manifest.permission.RECORD_AUDIO) }
        }

        @JavascriptInterface
        fun stopListening() = runOnUiThread { recognizer?.stopListening() }

        /** dark style (Noche): light status bar icons on a dark background */
        @JavascriptInterface
        fun setDark(dark: Boolean) = runOnUiThread {
            val bg = if (dark) Color.rgb(17, 24, 39) else paper
            val style = if (dark) SystemBarStyle.dark(Color.TRANSPARENT) else SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
            enableEdgeToEdge(statusBarStyle = style, navigationBarStyle = style)
            web.setBackgroundColor(bg); (web.parent as? FrameLayout)?.setBackgroundColor(bg)
        }

        @JavascriptInterface
        fun vibrate(ms: Int) {
            runCatching {
                val v = getSystemService(Vibrator::class.java)
                v?.vibrate(VibrationEffect.createOneShot(ms.coerceIn(1, 400).toLong(), VibrationEffect.DEFAULT_AMPLITUDE))
            }
        }
    }

    // A shortcut, e.g. spanish://review
    private fun linkFrom(i: Intent?): String? = i?.data?.host?.takeIf { it in links }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        linkFrom(intent)?.let { web.evaluateJavascript("location.hash='';location.hash='$it'", null) }
    }

    /** Called from the page as window.AppBars: colours the strips behind the status and navigation bars
     *  to match the chosen background, with light or dark bar icons to suit. */
    inner class Bars {
        @JavascriptInterface
        fun setBackground(r: Int, g: Int, b: Int) = runOnUiThread {
            val c = Color.rgb(r, g, b)
            web.setBackgroundColor(c); (web.parent as? FrameLayout)?.setBackgroundColor(c)
            val light = (0.299 * r + 0.587 * g + 0.114 * b) > 140
            WindowInsetsControllerCompat(window, window.decorView).apply {
                isAppearanceLightStatusBars = light
                isAppearanceLightNavigationBars = light
            }
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    override fun onPause() { web.onPause(); tts?.stop(); recognizer?.cancel(); super.onPause() }
    override fun onResume() { super.onResume(); web.onResume() }
    override fun onDestroy() { tts?.shutdown(); tts = null; recognizer?.destroy(); recognizer = null; super.onDestroy() }
}
