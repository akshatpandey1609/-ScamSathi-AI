package com.scamsathi.app.services

import android.content.Intent
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService
import androidx.annotation.RequiresApi
import com.scamsathi.app.ui.ScreenCaptureActivity

/**
 * QuickScanTileService
 * Android Quick Settings Notification Bar Tile (Like WiFi / Bluetooth / Data toggle).
 * User slides down phone notification shade and taps "ScamSathi Quick Scan"
 * to immediately capture and scan the screen for URLs, IP addresses, domains & fraud messages!
 */
@RequiresApi(Build.VERSION_CODES.N)
class QuickScanTileService : TileService() {

    override fun onStartListening() {
        super.onStartListening()
        qsTile?.apply {
            state = Tile.STATE_ACTIVE
            label = "ScamSathi Scan"
            updateTile()
        }
    }

    override fun onClick() {
        super.onClick()

        // Collapse notification shade
        val collapseIntent = Intent(Intent.ACTION_CLOSE_SYSTEM_DIALOGS)
        sendBroadcast(collapseIntent)

        // Launch screen capture and scan immediately
        val scanIntent = Intent(this, ScreenCaptureActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        startActivityAndCollapse(scanIntent)
    }
}
