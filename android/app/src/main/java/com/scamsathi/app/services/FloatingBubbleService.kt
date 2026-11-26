package com.scamsathi.app.services

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.ImageView
import androidx.core.app.NotificationCompat
import com.scamsathi.app.MainActivity
import com.scamsathi.app.R
import com.scamsathi.app.ui.OverlayView
import com.scamsathi.app.ui.ScreenCaptureActivity

/**
 * FloatingBubbleService
 * Real Android Foreground Service that mounts a persistent floating assistant bubble
 * over ANY running application (WhatsApp, SMS, Phone dialer, Chrome, Banking apps).
 * Samsung AI / Circle-to-Search / Gemini style overlay.
 */
class FloatingBubbleService : Service() {

    private var windowManager: WindowManager? = null
    private var floatingBubbleView: View? = null
    private var overlayPanel: OverlayView? = null
    private var isOverlayOpen = false

    companion object {
        const val CHANNEL_ID = "scamsathi_floating_channel"
        const val NOTIFICATION_ID = 1930
        const val ACTION_START = "ACTION_START_FLOATING"
        const val ACTION_STOP = "ACTION_STOP_FLOATING"
        const val ACTION_TRIGGER_SCAN = "ACTION_TRIGGER_SCAN"
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
        startForegroundServiceNotification()
        createFloatingBubble()
        overlayPanel = OverlayView(this, windowManager!!)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> stopSelf()
            ACTION_TRIGGER_SCAN -> triggerScreenScan()
        }
        return START_STICKY
    }

    private fun startForegroundServiceNotification() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "ScamSathi Active Protection",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Shows floating security assistant over apps"
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }

        val openAppIntent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            this, 0, openAppIntent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val notification: Notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("ScamSathi Shield Active")
            .setContentText("Tap floating bubble anytime to scan screen for fraud")
            .setSmallIcon(R.drawable.ic_shield)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build()

        startForeground(NOTIFICATION_ID, notification)
    }

    private fun createFloatingBubble() {
        floatingBubbleView = LayoutInflater.from(this).inflate(R.layout.layout_floating_bubble, null)

        val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutFlag,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 20
            y = 300
        }

        windowManager?.addView(floatingBubbleView, params)

        // Setup Drag & Click Gesture Listener
        var initialX = 0
        var initialY = 0
        var initialTouchX = 0f
        var initialTouchY = 0f
        var isClick = false

        floatingBubbleView?.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = params.x
                    initialY = params.y
                    initialTouchX = event.rawX
                    initialTouchY = event.rawY
                    isClick = true
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val deltaX = (event.rawX - initialTouchX).toInt()
                    val deltaY = (event.rawY - initialTouchY).toInt()
                    if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
                        isClick = false
                    }
                    params.x = initialX + deltaX
                    params.y = initialY + deltaY
                    windowManager?.updateViewLayout(floatingBubbleView, params)
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (isClick) {
                        onBubbleClicked()
                    }
                    true
                }
                else -> false
            }
        }
    }

    private fun onBubbleClicked() {
        if (!isOverlayOpen) {
            triggerScreenScan()
        } else {
            overlayPanel?.hide()
            isOverlayOpen = false
        }
    }

    private fun triggerScreenScan() {
        // Launch ScreenCaptureActivity to request Google MediaProjection screen permission
        val captureIntent = Intent(this, ScreenCaptureActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        startActivity(captureIntent)
    }

    fun showScanResultOverlay(riskScore: Int, verdict: String, summary: String, iocs: List<String>) {
        isOverlayOpen = true
        overlayPanel?.show(riskScore, verdict, summary, iocs)
    }

    override fun onDestroy() {
        super.onDestroy()
        floatingBubbleView?.let { windowManager?.removeView(it) }
        overlayPanel?.destroy()
    }
}
