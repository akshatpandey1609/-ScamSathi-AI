package com.scamsathi.app

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.EditText
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.scamsathi.app.network.ScamSathiApiClient
import com.scamsathi.app.services.FloatingBubbleService
import com.scamsathi.app.ui.ScreenCaptureActivity

/**
 * MainActivity
 * Control and configuration hub for ScamSathi Android App.
 * Handles Overlay Permissions, Floating Assistant toggle, and Live Server Connectivity.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var switchFloating: Switch
    private lateinit var etServerUrl: EditText
    private lateinit var btnTestScan: Button
    private lateinit var btnCall1930: Button
    private lateinit var tvStatusText: TextView

    companion object {
        private const val REQUEST_OVERLAY_PERMISSION = 2001
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        switchFloating = findViewById(R.id.switchFloatingBubble)
        etServerUrl = findViewById(R.id.etServerUrl)
        btnTestScan = findViewById(R.id.btnTestScreenScan)
        btnCall1930 = findViewById(R.id.btnEmergency1930)
        tvStatusText = findViewById(R.id.tvServiceStatus)

        etServerUrl.setText(ScamSathiApiClient.BASE_URL)

        switchFloating.setOnCheckedChangeListener { _, isChecked ->
            if (isChecked) {
                checkOverlayPermissionAndStart()
            } else {
                stopFloatingService()
            }
        }

        btnTestScan.setOnClickListener {
            updateBaseUrl()
            if (checkOverlayPermission()) {
                val intent = Intent(this, ScreenCaptureActivity::class.java)
                startActivity(intent)
            }
        }

        btnCall1930.setOnClickListener {
            val callIntent = Intent(Intent.ACTION_DIAL).apply {
                data = Uri.parse("tel:1930")
            }
            startActivity(callIntent)
        }
    }

    private fun checkOverlayPermission(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            if (!Settings.canDrawOverlays(this)) {
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:$packageName")
                )
                startActivityForResult(intent, REQUEST_OVERLAY_PERMISSION)
                false
            } else {
                true
            }
        } else {
            true
        }
    }

    private fun checkOverlayPermissionAndStart() {
        if (checkOverlayPermission()) {
            startFloatingService()
        } else {
            switchFloating.isChecked = false
            Toast.makeText(this, "Please grant 'Display over other apps' permission.", Toast.LENGTH_LONG).show()
        }
    }

    private fun startFloatingService() {
        updateBaseUrl()
        val intent = Intent(this, FloatingBubbleService::class.java).apply {
            action = FloatingBubbleService.ACTION_START
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(intent)
        } else {
            startService(intent)
        }
        tvStatusText.text = "● FLOATING SHIELD ACTIVE OVER ALL APPS"
        tvStatusText.setTextColor(resources.getColor(R.color.accent_green, theme))
        Toast.makeText(this, "ScamSathi Floating Assistant Enabled!", Toast.LENGTH_SHORT).show()
    }

    private fun stopFloatingService() {
        val intent = Intent(this, FloatingBubbleService::class.java).apply {
            action = FloatingBubbleService.ACTION_STOP
        }
        stopService(intent)
        tvStatusText.text = "○ FLOATING ASSISTANT OFF"
        tvStatusText.setTextColor(resources.getColor(R.color.text_muted, theme))
    }

    private fun updateBaseUrl() {
        val url = etServerUrl.text.toString().trim()
        if (url.isNotBlank()) {
            ScamSathiApiClient.BASE_URL = url
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQUEST_OVERLAY_PERMISSION) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && Settings.canDrawOverlays(this)) {
                switchFloating.isChecked = true
                startFloatingService()
            } else {
                Toast.makeText(this, "Permission required to show floating assistant over other apps.", Toast.LENGTH_SHORT).show()
            }
        }
    }
}
