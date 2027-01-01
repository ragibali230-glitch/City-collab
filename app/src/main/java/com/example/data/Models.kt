package com.example.data

import androidx.annotation.Keep
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

const val DEFAULT_UPI_ID = "7361904475@ybl"
const val DEFAULT_UNLOCK_FEE = 49L
const val DEFAULT_ADMIN_DISPLAY_NAME = "CityCollab"
const val DEFAULT_REFUND_POLICY = "₹49 Unlock · Refund Guarantee if creator cancels"
const val ALL_CITIES_LABEL = "All Cities"
const val ALL_CATEGORIES_LABEL = "All"

enum class UserRole(val key: String, val displayLabel: String) {
    CREATOR("creator", "Creator"),
    SHOP("shop", "Shop / Business");

    companion object {
        fun fromKey(raw: String?): UserRole =
            entries.firstOrNull { it.key.equals(raw, ignoreCase = true) } ?: SHOP
    }
}

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}

@Keep
@IgnoreExtraProperties
data class UserAccount(
    @DocumentId val id: String = "",
    val userId: String = "",
    val displayName: String = "",
    val role: String = "shop", // "creator", "shop", or "admin" (strictly set in Firestore)
    val selectedCity: String = "Bettiah",
    val fcmTokenReady: Boolean = true,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class CityItem(
    @DocumentId val id: String = "",
    val name: String = "",
    val active: Boolean = true,
    val order: Long = 0L,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class CategoryItem(
    @DocumentId val id: String = "",
    val name: String = "",
    val active: Boolean = true,
    val order: Long = 0L,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class CreatorProfile(
    @DocumentId val id: String = "",
    val userId: String = "",
    val displayName: String = "",
    val handleMasked: String = "",
    val city: String = "Bettiah",
    val category: String = "Vlog & Lifestyle",
    val bio: String = "",
    val followersCount: Long = 0L,
    val followersLabel: String = "0",
    val avgViewsCount: Long = 0L,
    val avgViewsLabel: String = "0",
    val startingPrice: Long = 500L,
    val barterAccepted: Boolean = false,
    val approved: Boolean = false,
    val approvalStatus: String = "pending",
    val avatarBase64: String? = null,
    val coverKey: String? = "studio",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class ShopProfile(
    @DocumentId val id: String = "",
    val userId: String = "",
    val shopName: String = "",
    val city: String = "Bettiah",
    val category: String = "Clothing & Fashion",
    val campaignTitle: String = "",
    val campaignOffer: String = "",
    val budgetLabel: String = "",
    val budgetAmount: Long = 0L,
    val barterOffer: Boolean = false,
    val approved: Boolean = false,
    val approvalStatus: String = "pending",
    val avatarBase64: String? = null,
    val coverKey: String? = "clothing",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class PrivateContact(
    @DocumentId val id: String = "",
    val userId: String = "",
    val phone: String = "",
    val socialUrl: String = "",
    val viewsScreenshotBase64: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class DealChat(
    @DocumentId val id: String = "",
    val creatorUserId: String = "",
    val shopUserId: String = "",
    val creatorName: String = "",
    val shopName: String = "",
    val creatorProfileId: String? = null,
    val shopProfileId: String? = null,
    val initiatorUserId: String = "",
    val initiatorRole: String = "shop",
    val city: String = "Bettiah",
    val dealTitle: String = "",
    val participantUids: List<String> = emptyList(),
    val unlocked: Boolean = false,
    val unlockStatus: String = "locked",
    val unlockFee: Long = DEFAULT_UNLOCK_FEE,
    val utrNumber: String? = null,
    val proofScreenshotBase64: String? = null,
    val unlockedCreatorContact: String? = null,
    val unlockedShopContact: String? = null,
    val lastMessage: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class ChatMessage(
    @DocumentId val id: String = "",
    val senderId: String = "",
    val senderName: String = "",
    val senderRole: String = "shop",
    val text: String = "",
    val participantUids: List<String> = emptyList(),
    val audience: String = "admin_only",
    val warningFlag: Boolean = false,
    @ServerTimestamp val createdAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class UnlockRequest(
    @DocumentId val id: String = "",
    val chatId: String = "",
    val requesterId: String = "",
    val requesterName: String = "",
    val requesterRole: String = "shop",
    val targetName: String = "",
    val city: String = "Bettiah",
    val amount: Long = DEFAULT_UNLOCK_FEE,
    val utrNumber: String = "",
    val screenshotBase64: String? = null,
    val proofType: String = "utr", // "utr", "screenshot", "both"
    val status: String = "pending",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class CityNotification(
    @DocumentId val id: String = "",
    val title: String = "",
    val body: String = "",
    val targetCity: String = ALL_CITIES_LABEL,
    val targetRole: String = "all",
    val fcmTopic: String = "city_all",
    val createdBy: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class AppSettings(
    @DocumentId val id: String = "app",
    val unlockFee: Long = DEFAULT_UNLOCK_FEE,
    val upiId: String = DEFAULT_UPI_ID,
    val adminDisplayName: String = DEFAULT_ADMIN_DISPLAY_NAME,
    val refundPolicyText: String = DEFAULT_REFUND_POLICY,
    val qrCodeBase64: String? = null,
    val fcmEnabled: Boolean = true,
    @ServerTimestamp val updatedAt: Timestamp? = null,
) {
    fun trustMicroCopy(): String =
        if (refundPolicyText.contains("₹")) refundPolicyText
        else "₹$unlockFee Unlock · $refundPolicyText"
}

fun formatCompactCount(count: Long): String = when {
    count >= 1_000_000L -> String.format(java.util.Locale.US, "%.1fM", count / 1_000_000.0).removeSuffix(".0")
    count >= 1_000L -> {
        val k = count / 1_000.0
        val formatted = String.format(java.util.Locale.US, "%.1f", k)
        if (formatted.endsWith(".0")) "${formatted.dropLast(2)}K" else "${formatted}K"
    }
    else -> count.toString()
}

fun maskSocialHandle(raw: String): String {
    val clean = raw.trim()
        .removePrefix("https://instagram.com/")
        .removePrefix("https://www.instagram.com/")
        .removePrefix("https://youtube.com/@")
        .removePrefix("https://www.youtube.com/@")
        .removePrefix("@")
        .substringBefore("?")
        .trim('/')
    if (clean.isEmpty()) return "@cr***tor"
    if (clean.length <= 3) return "@${clean.first()}***"
    val prefix = clean.take(2)
    val suffix = clean.takeLast(minOf(3, clean.length - 2))
    return "@${prefix}***${suffix}"
}

fun sanitizeFirestoreId(raw: String): String =
    raw.lowercase(java.util.Locale.US)
        .replace(Regex("[^a-z0-9_\\-]"), "_")
        .replace(Regex("_+"), "_")
        .trim('_')
        .take(48)
        .ifEmpty { "item_${System.currentTimeMillis()}" }

fun cityToFcmTopic(city: String): String =
    "city_${city.lowercase(java.util.Locale.US).replace(Regex("[^a-z0-9]+"), "_").trim('_').ifEmpty { "all" }}"

fun buildUpiPaymentUri(
    upiId: String,
    payeeName: String,
    amount: Long,
    note: String = "CityCollabUnlock",
    scheme: String = "upi://pay",
): String {
    val pa = android.net.Uri.encode(upiId.trim().ifBlank { DEFAULT_UPI_ID })
    val pn = android.net.Uri.encode(payeeName.trim().ifBlank { DEFAULT_ADMIN_DISPLAY_NAME })
    val tn = android.net.Uri.encode(note)
    val am = amount.coerceAtLeast(1L)
    return "$scheme?pa=$pa&pn=$pn&am=$am&cu=INR&tn=$tn"
}
