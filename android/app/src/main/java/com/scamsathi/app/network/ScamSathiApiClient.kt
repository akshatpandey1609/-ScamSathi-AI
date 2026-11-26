package com.scamsathi.app.network

import android.graphics.Bitmap
import com.google.gson.Gson
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.MultipartBody
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.ByteArrayOutputStream
import java.util.concurrent.TimeUnit

/**
 * ScamSathiApiClient
 * High-performance HTTP client communicating with ScamSathi Enterprise Gateway
 * for real-time Threat Intelligence, Screenshot OCR & Caller Verification.
 */
object ScamSathiApiClient {

    // 10.0.2.2 is Android Emulator localhost, or replace with local network IP e.g. 192.168.1.X
    var BASE_URL = "http://10.0.2.2:5000"

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .build()

    private val gson = Gson()
    private val JSON_MEDIA_TYPE = "application/json; charset=utf-8".toMediaType()

    suspend fun scanText(text: String): ScanResponse = withContext(Dispatchers.IO) {
        val jsonPayload = gson.toJson(mapOf("text" to text, "kind" to "Android Screen OCR"))
        val requestBody = jsonPayload.toRequestBody(JSON_MEDIA_TYPE)

        val request = Request.Builder()
            .url("$BASE_URL/api/scan")
            .post(requestBody)
            .build()

        client.newCall(request).execute().use { response ->
            val bodyString = response.body?.string() ?: ""
            gson.fromJson(bodyString, ScanResponse::class.java)
        }
    }

    suspend fun scanBitmap(bitmap: Bitmap): ScanResponse = withContext(Dispatchers.IO) {
        val stream = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.PNG, 90, stream)
        val byteArray = stream.toByteArray()

        val requestBody = MultipartBody.Builder()
            .setType(MultipartBody.FORM)
            .addFormDataPart(
                "image", "screenshot.png",
                byteArray.toRequestBody("image/png".toMediaType())
            )
            .build()

        val request = Request.Builder()
            .url("$BASE_URL/api/scan-image")
            .post(requestBody)
            .build()

        client.newCall(request).execute().use { response ->
            val bodyString = response.body?.string() ?: ""
            gson.fromJson(bodyString, ScanResponse::class.java)
        }
    }

    suspend fun checkCaller(phone: String): CallerResponse = withContext(Dispatchers.IO) {
        val jsonPayload = gson.toJson(mapOf("phone" to phone))
        val request = Request.Builder()
            .url("$BASE_URL/api/caller-check")
            .post(jsonPayload.toRequestBody(JSON_MEDIA_TYPE))
            .build()

        client.newCall(request).execute().use { response ->
            val bodyString = response.body?.string() ?: ""
            gson.fromJson(bodyString, CallerResponse::class.java)
        }
    }

    suspend fun checkSmsHeader(header: String): CallerResponse = withContext(Dispatchers.IO) {
        val jsonPayload = gson.toJson(mapOf("header" to header))
        val request = Request.Builder()
            .url("$BASE_URL/api/caller-check")
            .post(jsonPayload.toRequestBody(JSON_MEDIA_TYPE))
            .build()

        client.newCall(request).execute().use { response ->
            val bodyString = response.body?.string() ?: ""
            gson.fromJson(bodyString, CallerResponse::class.java)
        }
    }
}
