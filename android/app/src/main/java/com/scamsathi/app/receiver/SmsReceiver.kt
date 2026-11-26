package com.scamsathi.app.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony
import android.widget.Toast
import com.scamsathi.app.network.ScamSathiApiClient
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * SmsReceiver
 * Analyzes incoming SMS against TRAI DLT regulations and scam pattern heuristics.
 * Flags messages claiming to be banks or power boards from personal 10-digit SIMs.
 */
class SmsReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context?, intent: Intent?) {
        if (context == null || intent == null) return

        if (intent.action == Telephony.Sms.Intents.SMS_RECEIVED_ACTION) {
            val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
            for (sms in messages) {
                val sender = sms.originatingAddress ?: continue
                val body = sms.messageBody ?: continue
                analyzeSms(context, sender, body)
            }
        }
    }

    private fun analyzeSms(context: Context, sender: String, body: String) {
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val headerCheck = ScamSathiApiClient.checkSmsHeader(sender)
                val contentCheck = ScamSathiApiClient.scanText(body)

                val combinedRisk = Math.max(headerCheck.riskScore, contentCheck.score)

                if (combinedRisk >= 60) {
                    withContext(Dispatchers.Main) {
                        Toast.makeText(
                            context.applicationContext,
                            "⚠️ [SCAMSATHI BLOCKED]: Fraudulent SMS detected from $sender! DO NOT click links.",
                            Toast.LENGTH_LONG
                        ).show()
                    }
                }
            } catch (e: Exception) {
                // Ignore background errors
            }
        }
    }
}
