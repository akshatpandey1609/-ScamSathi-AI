package com.scamsathi.app.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.telephony.TelephonyManager
import android.widget.Toast
import com.scamsathi.app.network.ScamSathiApiClient
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * CallReceiver
 * Truecaller-style broadcast receiver for incoming call risk assessment.
 * Flags known extortion, Digital Arrest, and loan recovery spam numbers in real time.
 */
class CallReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context?, intent: Intent?) {
        if (context == null || intent == null) return

        if (intent.action == TelephonyManager.ACTION_PHONE_STATE_CHANGED) {
            val state = intent.getStringExtra(TelephonyManager.EXTRA_STATE)
            val incomingNumber = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER)

            if (state == TelephonyManager.EXTRA_STATE_RINGING && !incomingNumber.isNullOrBlank()) {
                assessCallerRisk(context, incomingNumber)
            }
        }
    }

    private fun assessCallerRisk(context: Context, phone: String) {
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val resp = ScamSathiApiClient.checkCaller(phone)
                if (resp.riskScore >= 60) {
                    withContext(Dispatchers.Main) {
                        Toast.makeText(
                            context.applicationContext,
                            "🚨 [SCAMSATHI ALERT]: INCOMING HIGH SPAM CALL (${resp.category ?: "Extortion/Scam"}). DO NOT SHARE OTP!",
                            Toast.LENGTH_LONG
                        ).show()
                    }
                }
            } catch (e: Exception) {
                // Silently fallback if server is unreachable
            }
        }
    }
}
