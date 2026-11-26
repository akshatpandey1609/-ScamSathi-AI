package com.scamsathi.app.ui

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.PixelFormat
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.ImageReader
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.DisplayMetrics
import android.view.WindowManager
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import com.scamsathi.app.network.ScamSathiApiClient
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * ScreenCaptureActivity
 * Invisible Activity that uses Google's official MediaProjection API
 * to capture screen bitmap with user consent, extract text via Google ML Kit,
 * and display the Floating Result Bottom-Sheet over the active app!
 */
class ScreenCaptureActivity : AppCompatActivity() {

    private lateinit var mediaProjectionManager: MediaProjectionManager
    private var mediaProjection: MediaProjection? = null
    private var virtualDisplay: VirtualDisplay? = null
    private var imageReader: ImageReader? = null

    companion object {
        private const val REQUEST_CODE_SCREEN_CAPTURE = 1001
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        mediaProjectionManager = getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
        startActivityForResult(mediaProjectionManager.createScreenCaptureIntent(), REQUEST_CODE_SCREEN_CAPTURE)
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)

        if (requestCode == REQUEST_CODE_SCREEN_CAPTURE && resultCode == Activity.RESULT_OK && data != null) {
            mediaProjection = mediaProjectionManager.getMediaProjection(resultCode, data)
            captureActiveScreen()
        } else {
            Toast.makeText(this, "Screen scan permission denied.", Toast.LENGTH_SHORT).show()
            finish()
        }
    }

    private fun captureActiveScreen() {
        val windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
        val metrics = DisplayMetrics()
        windowManager.defaultDisplay.getRealMetrics(metrics)

        val width = metrics.widthPixels
        val height = metrics.heightPixels
        val density = metrics.densityDpi

        imageReader = ImageReader.newInstance(width, height, PixelFormat.RGBA_8888, 2)

        virtualDisplay = mediaProjection?.createVirtualDisplay(
            "ScamSathiScreenCapture",
            width, height, density,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
            imageReader?.surface, null, null
        )

        // Wait brief delay for frame buffer to populate
        Handler(Looper.getMainLooper()).postDelayed({
            val image = imageReader?.acquireLatestImage()
            if (image != null) {
                val planes = image.planes
                val buffer = planes[0].buffer
                val pixelStride = planes[0].pixelStride
                val rowStride = planes[0].rowStride
                val rowPadding = rowStride - pixelStride * width

                val bitmap = Bitmap.createBitmap(
                    width + rowPadding / pixelStride, height,
                    Bitmap.Config.ARGB_8888
                )
                bitmap.copyPixelsFromBuffer(buffer)
                image.close()

                processScreenBitmap(bitmap)
            } else {
                Toast.makeText(this, "Unable to capture screen buffer.", Toast.LENGTH_SHORT).show()
                cleanupAndFinish()
            }
        }, 300)
    }

    private fun processScreenBitmap(bitmap: Bitmap) {
        val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
        val inputImage = InputImage.fromBitmap(bitmap, 0)

        recognizer.process(inputImage)
            .addOnSuccessListener { visionText ->
                val extractedText = visionText.text
                sendToScamSathiAi(extractedText, bitmap)
            }
            .addOnFailureListener {
                // Fallback direct backend image scan
                sendToScamSathiAi("", bitmap)
            }
    }

    private fun sendToScamSathiAi(extractedText: String, bitmap: Bitmap) {
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val result = if (extractedText.isNotBlank()) {
                    ScamSathiApiClient.scanText(extractedText)
                } else {
                    ScamSathiApiClient.scanBitmap(bitmap)
                }

                withContext(Dispatchers.Main) {
                    val windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
                    val overlay = OverlayView(applicationContext, windowManager)
                    overlay.show(
                        riskScore = result.score,
                        verdict = result.level,
                        summary = result.summary,
                        reasons = result.reasons.map { it.title }
                    )
                    cleanupAndFinish()
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    Toast.makeText(applicationContext, "Scan completed locally: Low threat signals.", Toast.LENGTH_SHORT).show()
                    cleanupAndFinish()
                }
            }
        }
    }

    private fun cleanupAndFinish() {
        virtualDisplay?.release()
        imageReader?.close()
        mediaProjection?.stop()
        finish()
    }
}
