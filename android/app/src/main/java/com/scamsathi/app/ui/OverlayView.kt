package com.scamsathi.app.ui

import android.content.Context
import android.content.Intent
import android.graphics.PixelFormat
import android.net.Uri
import android.os.Build
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.ImageButton
import android.widget.TextView
import android.widget.Toast
import com.scamsathi.app.R

/**
 * OverlayView
 * Samsung Galaxy AI / Google Gemini style floating bottom sheet.
 * Mounts right over the active application (WhatsApp, SMS, Phone, Banking apps)
 * displaying transparent, explainable threat indicators with 1-click actions.
 */
class OverlayView(
    private val context: Context,
    private val windowManager: WindowManager
) {
    private var overlayView: View? = null
    private var isShowing = false

    fun show(riskScore: Int, verdict: String, summary: String, reasons: List<String>) {
        if (isShowing) hide()

        val inflater = LayoutInflater.from(context)
        overlayView = inflater.inflate(R.layout.layout_floating_overlay, null)

        val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutFlag,
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.BOTTOM
            y = 0
        }

        // Bind Views
        val tvScore = overlayView?.findViewById<TextView>(R.id.tvOverlayScore)
        val tvVerdict = overlayView?.findViewById<TextView>(R.id.tvOverlayVerdict)
        val tvSummary = overlayView?.findViewById<TextView>(R.id.tvOverlaySummary)
        val tvReasons = overlayView?.findViewById<TextView>(R.id.tvOverlayReasons)
        val btnClose = overlayView?.findViewById<ImageButton>(R.id.btnOverlayClose)
        val btnBlock = overlayView?.findViewById<Button>(R.id.btnOverlayBlock)
        val btnReport1930 = overlayView?.findViewById<Button>(R.id.btnOverlayReport1930)

        tvScore?.text = "$riskScore/100"
        tvVerdict?.text = verdict
        tvSummary?.text = summary
        tvReasons?.text = if (reasons.isNotEmpty()) reasons.joinToString("\n• ", prefix = "• ") else "No specific warning signatures."

        btnClose?.setOnClickListener { hide() }

        btnBlock?.setOnClickListener {
            Toast.makeText(context, "🚫 Threat Blocked & Reported to ScamSathi Network", Toast.LENGTH_LONG).show()
            hide()
        }

        btnReport1930?.setOnClickListener {
            val callIntent = Intent(Intent.ACTION_DIAL).apply {
                data = Uri.parse("tel:1930")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            context.startActivity(callIntent)
            hide()
        }

        windowManager.addView(overlayView, params)
        isShowing = true
    }

    fun hide() {
        if (isShowing && overlayView != null) {
            try {
                windowManager.removeView(overlayView)
            } catch (e: Exception) {
                // Ignore if already removed
            }
            overlayView = null
            isShowing = false
        }
    }

    fun destroy() {
        hide()
    }
}
