package com.scamsathi.app.network

import com.google.gson.annotations.SerializedName

data class ScanResponse(
    @SerializedName("score") val score: Int,
    @SerializedName("level") val level: String,
    @SerializedName("summary") val summary: String,
    @SerializedName("reasons") val reasons: List<ReasonItem>,
    @SerializedName("advice") val advice: String
)

data class ReasonItem(
    @SerializedName("title") val title: String,
    @SerializedName("detail") val detail: String
)

data class CallerResponse(
    @SerializedName("valid") val valid: Boolean,
    @SerializedName("risk_score") val riskScore: Int,
    @SerializedName("risk_level") val riskLevel: String,
    @SerializedName("verdict") val verdict: String,
    @SerializedName("category") val category: String?,
    @SerializedName("advice") val advice: String
)
