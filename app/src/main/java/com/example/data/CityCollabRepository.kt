package com.example.data

import android.content.Context
import com.example.R
import com.google.firebase.Firebase
import com.google.firebase.Timestamp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreException
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.emitAll
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await

val DEFAULT_SEED_CITIES = listOf(
    Triple("bettiah", "Bettiah", 1L),
    Triple("motihari", "Motihari", 2L),
    Triple("patna", "Patna", 3L),
    Triple("muzaffarpur", "Muzaffarpur", 4L),
    Triple("darbhanga", "Darbhanga", 5L),
    Triple("gaya", "Gaya", 6L),
    Triple("bhagalpur", "Bhagalpur", 7L),
    Triple("purnia", "Purnia", 8L),
    Triple("arrah", "Arrah", 9L),
    Triple("begusarai", "Begusarai", 10L),
    Triple("katihar", "Katihar", 11L),
    Triple("bihar_sharif", "Bihar Sharif", 12L),
    Triple("chhapra", "Chhapra", 13L),
    Triple("munger", "Munger", 14L),
    Triple("sasaram", "Sasaram", 15L),
    Triple("madhubani", "Madhubani", 16L),
    Triple("samastipur", "Samastipur", 17L),
    Triple("sitamarhi", "Sitamarhi", 18L),
    Triple("saharsa", "Saharsa", 19L),
)

private val DEFAULT_SEED_CATEGORIES = listOf(
    Triple("clothing_fashion", "Clothing & Fashion", 1L),
    Triple("food_cafe", "Food & Cafe", 2L),
    Triple("mobile_tech", "Mobile & Tech", 3L),
    Triple("salon_beauty", "Salon & Beauty", 4L),
    Triple("education_coaching", "Education / Coaching", 5L),
    Triple("vlog_lifestyle", "Vlog & Lifestyle", 6L),
)

class CityCollabRepository(
    private val db: FirebaseFirestore,
    private val auth: FirebaseAuth = Firebase.auth,
) {
    constructor(context: Context) : this(
        FirebaseFirestore.getInstance(
            context.applicationContext.getString(R.string.firestore_database_id)
        )
    )

    private fun requireUserId(): String =
        auth.currentUser?.uid
            ?: throw IllegalStateException("User must be signed in with Google before accessing Firestore.")

    private fun <T> Flow<T>.wrapFirestoreCatch(op: OperationType, path: String, expectedUid: String): Flow<T> =
        this.catch { error ->
            val firestoreError = generateSequence(error) { it.cause }
                .filterIsInstance<FirebaseFirestoreException>()
                .firstOrNull()
            if (firestoreError == null && error is CancellationException) throw error
            val toLog = firestoreError ?: (error as? Exception)
            if (toLog != null && auth.currentUser?.uid == expectedUid) {
                handleFirestoreError(toLog, op, path)
            }
            throw error
        }

    // --- READ STREAMS ---

    fun observeUserAccount(uid: String): Flow<UserAccount?> =
        db.collection("users").document(uid)
            .snapshots()
            .map { snap -> snap.toObject(UserAccount::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE) }
            .wrapFirestoreCatch(OperationType.GET, "users/$uid", uid)

    fun observeCities(uid: String): Flow<List<CityItem>> =
        db.collection("cities")
            .snapshots()
            .map { snap ->
                snap.toObjects(CityItem::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedWith(compareBy<CityItem> { it.order }.thenBy { it.name })
            }
            .wrapFirestoreCatch(OperationType.LIST, "cities", uid)

    fun observeCategories(uid: String): Flow<List<CategoryItem>> =
        db.collection("categories")
            .snapshots()
            .map { snap ->
                snap.toObjects(CategoryItem::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedWith(compareBy<CategoryItem> { it.order }.thenBy { it.name })
            }
            .wrapFirestoreCatch(OperationType.LIST, "categories", uid)

    fun observeApprovedCreators(uid: String): Flow<List<CreatorProfile>> =
        db.collection("creator_profiles")
            .whereEqualTo("approved", true)
            .snapshots()
            .map { snap ->
                snap.toObjects(CreatorProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.followersCount }
            }
            .wrapFirestoreCatch(OperationType.LIST, "creator_profiles", uid)

    fun observeAllCreatorsForAdmin(uid: String): Flow<List<CreatorProfile>> =
        db.collection("creator_profiles")
            .snapshots()
            .map { snap ->
                snap.toObjects(CreatorProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
            }
            .wrapFirestoreCatch(OperationType.LIST, "creator_profiles", uid)

    fun observeApprovedShops(uid: String): Flow<List<ShopProfile>> =
        db.collection("shop_profiles")
            .whereEqualTo("approved", true)
            .snapshots()
            .map { snap ->
                snap.toObjects(ShopProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.updatedAt ?: it.createdAt ?: Timestamp(0, 0) }
            }
            .wrapFirestoreCatch(OperationType.LIST, "shop_profiles", uid)

    fun observeAllShopsForAdmin(uid: String): Flow<List<ShopProfile>> =
        db.collection("shop_profiles")
            .snapshots()
            .map { snap ->
                snap.toObjects(ShopProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
            }
            .wrapFirestoreCatch(OperationType.LIST, "shop_profiles", uid)

    fun observeMyCreatorProfile(uid: String): Flow<CreatorProfile?> =
        db.collection("creator_profiles")
            .whereEqualTo("userId", uid)
            .snapshots()
            .map { snap ->
                snap.toObjects(CreatorProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .firstOrNull()
            }
            .wrapFirestoreCatch(OperationType.LIST, "creator_profiles", uid)

    fun observeMyShopProfile(uid: String): Flow<ShopProfile?> =
        db.collection("shop_profiles")
            .whereEqualTo("userId", uid)
            .snapshots()
            .map { snap ->
                snap.toObjects(ShopProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .firstOrNull()
            }
            .wrapFirestoreCatch(OperationType.LIST, "shop_profiles", uid)

    fun observePrivateContact(uid: String): Flow<PrivateContact?> =
        db.collection("private_contacts").document(uid)
            .snapshots()
            .map { snap -> snap.toObject(PrivateContact::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE) }
            .wrapFirestoreCatch(OperationType.GET, "private_contacts/$uid", uid)

    fun observeAllPrivateContactsForAdmin(uid: String): Flow<Map<String, PrivateContact>> =
        db.collection("private_contacts")
            .snapshots()
            .map { snap ->
                snap.toObjects(PrivateContact::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .associateBy { it.userId.ifBlank { it.id } }
            }
            .wrapFirestoreCatch(OperationType.LIST, "private_contacts", uid)

    fun observeMyChats(uid: String, isAdmin: Boolean): Flow<List<DealChat>> =
        (if (isAdmin) db.collection("chats") else db.collection("chats").whereArrayContains("participantUids", uid))
            .snapshots()
            .map { snap ->
                snap.toObjects(DealChat::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.updatedAt ?: it.createdAt ?: Timestamp(0, 0) }
            }
            .wrapFirestoreCatch(OperationType.LIST, "chats", uid)

    fun observeMessages(chatId: String, uid: String, isAdmin: Boolean): Flow<List<ChatMessage>> = flow {
        val base = db.collection("chats").document(chatId).collection("messages")
        val query = if (isAdmin) base else base.whereArrayContains("participantUids", uid)
        emitAll(
            query.snapshots()
                .map { snap ->
                    snap.toObjects(ChatMessage::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedBy { it.createdAt ?: Timestamp(0, 0) }
                }
                .wrapFirestoreCatch(OperationType.LIST, "chats/$chatId/messages", uid)
        )
    }

    fun observeUnlockRequests(uid: String, isAdmin: Boolean): Flow<List<UnlockRequest>> =
        (if (isAdmin) db.collection("unlockRequests") else db.collection("unlockRequests").whereEqualTo("requesterId", uid))
            .snapshots()
            .map { snap ->
                snap.toObjects(UnlockRequest::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
            }
            .wrapFirestoreCatch(OperationType.LIST, "unlockRequests", uid)

    fun observeNotifications(uid: String): Flow<List<CityNotification>> =
        db.collection("notifications")
            .snapshots()
            .map { snap ->
                snap.toObjects(CityNotification::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
            }
            .wrapFirestoreCatch(OperationType.LIST, "notifications", uid)

    fun observeSettings(uid: String): Flow<AppSettings> =
        db.collection("settings").document("app")
            .snapshots()
            .map { snap ->
                snap.toObject(AppSettings::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    ?: AppSettings()
            }
            .wrapFirestoreCatch(OperationType.GET, "settings/app", uid)

    // --- MUTATIONS ---

    suspend fun upsertUserAccount(displayName: String, role: UserRole, selectedCity: String): Result<Unit> {
        val uid = auth.currentUser?.uid ?: return Result.failure(IllegalStateException("Not signed in"))
        val path = "users/$uid"
        return try {
            val docRef = db.collection("users").document(uid)
            val snap = docRef.get().await()
            if (!snap.exists()) {
                val payload = mapOf(
                    "userId" to uid,
                    "displayName" to displayName.trim().take(80).ifEmpty { "CityCollab User" },
                    "role" to role.key,
                    "selectedCity" to selectedCity.trim().take(60).ifEmpty { "Bettiah" },
                    "fcmTokenReady" to true,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
                docRef.set(payload).await()
            } else {
                // Never overwrite an existing 'admin' role from the client.
                val existingRole = snap.getString("role")
                val updates = mutableMapOf<String, Any>(
                    "displayName" to displayName.trim().take(80).ifEmpty { "CityCollab User" },
                    "selectedCity" to selectedCity.trim().take(60).ifEmpty { "Bettiah" },
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
                if (existingRole != "admin") {
                    updates["role"] = role.key
                }
                docRef.update(updates).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, path)
            Result.failure(e)
        }
    }

    suspend fun updateSelectedCity(city: String): Result<Unit> {
        val uid = auth.currentUser?.uid ?: return Result.failure(IllegalStateException("Not signed in"))
        val path = "users/$uid"
        return try {
            db.collection("users").document(uid)
                .update(mapOf("selectedCity" to city.take(60), "updatedAt" to FieldValue.serverTimestamp()))
                .await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun ensureAdminDefaults(): Result<Unit> {
        return try {
            requireUserId()
            val citiesSnap = db.collection("cities").get().await()
            val existingIds = citiesSnap.documents.map { it.id }.toSet()
            val existingNames = citiesSnap.documents.mapNotNull {
                it.getString("name")?.trim()?.lowercase()
            }.toSet()
            DEFAULT_SEED_CITIES.forEach { (id, name, order) ->
                if (id !in existingIds && name.lowercase() !in existingNames) {
                    db.collection("cities").document(id).set(
                        mapOf(
                            "name" to name,
                            "active" to true,
                            "order" to order,
                            "createdAt" to FieldValue.serverTimestamp(),
                            "updatedAt" to FieldValue.serverTimestamp(),
                        )
                    ).await()
                }
            }
            val catsSnap = db.collection("categories").get().await()
            if (catsSnap.isEmpty) {
                DEFAULT_SEED_CATEGORIES.forEach { (id, name, order) ->
                    db.collection("categories").document(id).set(
                        mapOf(
                            "name" to name,
                            "active" to true,
                            "order" to order,
                            "createdAt" to FieldValue.serverTimestamp(),
                            "updatedAt" to FieldValue.serverTimestamp(),
                        )
                    ).await()
                }
            }
            val settingsRef = db.collection("settings").document("app")
            if (!settingsRef.get().await().exists()) {
                val defaults = AppSettings()
                settingsRef.set(
                    mapOf(
                        "unlockFee" to defaults.unlockFee,
                        "upiId" to defaults.upiId,
                        "adminDisplayName" to defaults.adminDisplayName,
                        "refundPolicyText" to defaults.refundPolicyText,
                        "qrCodeBase64" to "",
                        "fcmEnabled" to defaults.fcmEnabled,
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, "cities/categories/settings")
            Result.failure(e)
        }
    }

    suspend fun saveCreatorProfileAndContact(
        profile: CreatorProfile,
        phone: String,
        socialUrl: String,
        viewsScreenshotBase64: String?,
    ): Result<Unit> {
        val uid = auth.currentUser?.uid ?: return Result.failure(IllegalStateException("Not signed in"))
        val docId = sanitizeFirestoreId("cr_$uid")
        val path = "creator_profiles/$docId"
        return try {
            val docRef = db.collection("creator_profiles").document(docId)
            val exists = docRef.get().await().exists()
            val common = mutableMapOf<String, Any?>(
                "displayName" to profile.displayName.trim().take(80),
                "handleMasked" to maskSocialHandle(socialUrl.ifBlank { profile.displayName }),
                "city" to profile.city.trim().take(60),
                "category" to profile.category.trim().take(60),
                "bio" to profile.bio.trim().take(300),
                "followersCount" to profile.followersCount.coerceAtLeast(0L),
                "followersLabel" to formatCompactCount(profile.followersCount.coerceAtLeast(0L)),
                "avgViewsCount" to profile.avgViewsCount.coerceAtLeast(0L),
                "avgViewsLabel" to formatCompactCount(profile.avgViewsCount.coerceAtLeast(0L)),
                "startingPrice" to profile.startingPrice.coerceAtLeast(0L),
                "barterAccepted" to profile.barterAccepted,
                "approved" to false,
                "approvalStatus" to "pending",
                "avatarBase64" to profile.avatarBase64?.take(195000),
                "coverKey" to (profile.coverKey ?: "studio").take(40),
                "updatedAt" to FieldValue.serverTimestamp(),
            )
            if (!exists) {
                common["userId"] = uid
                common["createdAt"] = FieldValue.serverTimestamp()
                docRef.set(common.filterValues { it != null }).await()
            } else {
                docRef.update(common.filterValues { it != null }).await()
            }

            val contactRef = db.collection("private_contacts").document(uid)
            val contactExists = contactRef.get().await().exists()
            val contactData = mutableMapOf<String, Any?>(
                "phone" to phone.trim().take(24),
                "socialUrl" to socialUrl.trim().take(250),
                "viewsScreenshotBase64" to viewsScreenshotBase64?.take(215000),
                "updatedAt" to FieldValue.serverTimestamp(),
            )
            if (!contactExists) {
                contactData["userId"] = uid
                contactData["createdAt"] = FieldValue.serverTimestamp()
                contactRef.set(contactData.filterValues { it != null }).await()
            } else {
                contactRef.update(contactData.filterValues { it != null }).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, path)
            Result.failure(e)
        }
    }

    suspend fun saveShopProfileAndContact(
        profile: ShopProfile,
        phone: String,
        socialUrl: String,
    ): Result<Unit> {
        val uid = auth.currentUser?.uid ?: return Result.failure(IllegalStateException("Not signed in"))
        val docId = sanitizeFirestoreId("sh_$uid")
        val path = "shop_profiles/$docId"
        return try {
            val docRef = db.collection("shop_profiles").document(docId)
            val exists = docRef.get().await().exists()
            val budgetLabel = if (profile.barterOffer && profile.budgetAmount == 0L) {
                "Free Product Barter"
            } else if (profile.barterOffer) {
                "₹${profile.budgetAmount} + Barter"
            } else {
                "₹${profile.budgetAmount} Paid"
            }
            val common = mutableMapOf<String, Any?>(
                "shopName" to profile.shopName.trim().take(80),
                "city" to profile.city.trim().take(60),
                "category" to profile.category.trim().take(60),
                "campaignTitle" to profile.campaignTitle.trim().take(120),
                "campaignOffer" to profile.campaignOffer.trim().take(200),
                "budgetLabel" to budgetLabel.take(40),
                "budgetAmount" to profile.budgetAmount.coerceAtLeast(0L),
                "barterOffer" to profile.barterOffer,
                "approved" to false,
                "approvalStatus" to "pending",
                "avatarBase64" to profile.avatarBase64?.take(195000),
                "coverKey" to (profile.coverKey ?: "clothing").take(40),
                "updatedAt" to FieldValue.serverTimestamp(),
            )
            if (!exists) {
                common["userId"] = uid
                common["createdAt"] = FieldValue.serverTimestamp()
                docRef.set(common.filterValues { it != null }).await()
            } else {
                docRef.update(common.filterValues { it != null }).await()
            }

            val contactRef = db.collection("private_contacts").document(uid)
            val contactExists = contactRef.get().await().exists()
            val contactData = mutableMapOf<String, Any?>(
                "phone" to phone.trim().take(24),
                "socialUrl" to socialUrl.trim().take(250),
                "updatedAt" to FieldValue.serverTimestamp(),
            )
            if (!contactExists) {
                contactData["userId"] = uid
                contactData["createdAt"] = FieldValue.serverTimestamp()
                contactRef.set(contactData.filterValues { it != null }).await()
            } else {
                contactRef.update(contactData.filterValues { it != null }).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, path)
            Result.failure(e)
        }
    }

    suspend fun startOrOpenDealChat(
        creatorUserId: String,
        shopUserId: String,
        creatorName: String,
        shopName: String,
        creatorProfileId: String?,
        shopProfileId: String?,
        initiatorRole: UserRole,
        city: String,
        dealTitle: String,
        unlockFee: Long,
    ): Result<String> {
        val uid = auth.currentUser?.uid ?: return Result.failure(IllegalStateException("Not signed in"))
        val chatId = sanitizeFirestoreId("deal_${shopUserId.take(18)}_${creatorUserId.take(18)}")
        val path = "chats/$chatId"
        return try {
            val docRef = db.collection("chats").document(chatId)
            val existing = docRef.get().await()
            if (!existing.exists()) {
                val payload = mapOf(
                    "creatorUserId" to creatorUserId,
                    "shopUserId" to shopUserId,
                    "creatorName" to creatorName.take(80),
                    "shopName" to shopName.take(80),
                    "creatorProfileId" to creatorProfileId?.take(128),
                    "shopProfileId" to shopProfileId?.take(128),
                    "initiatorUserId" to uid,
                    "initiatorRole" to initiatorRole.key,
                    "city" to city.take(60),
                    "dealTitle" to dealTitle.take(140),
                    "participantUids" to listOf(shopUserId, creatorUserId),
                    "unlocked" to false,
                    "unlockStatus" to "locked",
                    "unlockFee" to unlockFee.coerceAtLeast(0L),
                    "lastMessage" to "Deal chat started with CityCollab Admin.",
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp(),
                ).filterValues { it != null }
                docRef.set(payload).await()
            }
            Result.success(chatId)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, path)
            Result.failure(e)
        }
    }

    suspend fun sendChatMessage(
        chat: DealChat,
        senderName: String,
        senderRole: String,
        text: String,
        warningFlag: Boolean,
    ): Result<Unit> {
        val uid = auth.currentUser?.uid ?: return Result.failure(IllegalStateException("Not signed in"))
        val path = "chats/${chat.id}/messages"
        return try {
            val msgRef = db.collection("chats").document(chat.id).collection("messages").document()
            val audience = when {
                chat.unlocked && senderRole != "admin" -> "direct"
                senderRole == "admin" && chat.unlocked -> "all"
                else -> "admin_only"
            }
            msgRef.set(
                mapOf(
                    "senderId" to uid,
                    "senderName" to senderName.trim().take(80).ifEmpty { "User" },
                    "senderRole" to senderRole,
                    "text" to text.trim().take(1000),
                    "participantUids" to chat.participantUids,
                    "audience" to audience,
                    "warningFlag" to warningFlag,
                    "createdAt" to FieldValue.serverTimestamp(),
                )
            ).await()
            db.collection("chats").document(chat.id)
                .update(
                    mapOf(
                        "lastMessage" to text.trim().take(180),
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, path)
            Result.failure(e)
        }
    }

    suspend fun submitPaymentProofUnlockRequest(
        chat: DealChat,
        requesterName: String,
        requesterRole: UserRole,
        utrNumber: String,
        screenshotBase64: String?,
        amount: Long,
    ): Result<Unit> {
        val uid = auth.currentUser?.uid ?: return Result.failure(IllegalStateException("Not signed in"))
        val cleanUtr = utrNumber.filter(Char::isDigit).take(12)
        val hasValidUtr = cleanUtr.length == 12
        val cleanScreenshot = screenshotBase64?.takeIf { it.length >= 100 }?.take(215000)
        require(hasValidUtr || cleanScreenshot != null) {
            "Upload a payment screenshot or enter a valid 12-digit UTR number."
        }
        val proofType = when {
            hasValidUtr && cleanScreenshot != null -> "both"
            cleanScreenshot != null -> "screenshot"
            else -> "utr"
        }
        return try {
            val chatUpdates = mutableMapOf<String, Any>(
                "unlockStatus" to "pending_verification",
                "lastMessage" to when (proofType) {
                    "both" -> "UPI screenshot & UTR $cleanUtr submitted for Admin verification."
                    "screenshot" -> "UPI payment screenshot submitted for Admin verification."
                    else -> "UTR $cleanUtr submitted for Admin verification."
                },
                "updatedAt" to FieldValue.serverTimestamp(),
            )
            if (hasValidUtr) chatUpdates["utrNumber"] = cleanUtr
            if (cleanScreenshot != null) chatUpdates["proofScreenshotBase64"] = cleanScreenshot
            // Strictly keeps unlocked == false until Admin verifies manually.
            db.collection("chats").document(chat.id).update(chatUpdates).await()

            val targetName = if (requesterRole == UserRole.SHOP) chat.creatorName else chat.shopName
            val requestPayload = mutableMapOf<String, Any?>(
                "chatId" to chat.id,
                "requesterId" to uid,
                "requesterName" to requesterName.take(80),
                "requesterRole" to requesterRole.key,
                "targetName" to targetName.take(80),
                "city" to chat.city.take(60),
                "amount" to amount.coerceAtLeast(0L),
                "utrNumber" to if (hasValidUtr) cleanUtr else "",
                "screenshotBase64" to cleanScreenshot,
                "proofType" to proofType,
                "status" to "pending",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp(),
            )
            db.collection("unlockRequests").document().set(requestPayload.filterValues { it != null }).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, "unlockRequests")
            Result.failure(e)
        }
    }

    // --- ADMIN ACTIONS ---

    suspend fun setCreatorApproval(profileId: String, approved: Boolean, status: String): Result<Unit> =
        try {
            requireUserId()
            db.collection("creator_profiles").document(profileId)
                .update(
                    mapOf(
                        "approved" to approved,
                        "approvalStatus" to status,
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, "creator_profiles/$profileId")
            Result.failure(e)
        }

    suspend fun setShopApproval(profileId: String, approved: Boolean, status: String): Result<Unit> =
        try {
            requireUserId()
            db.collection("shop_profiles").document(profileId)
                .update(
                    mapOf(
                        "approved" to approved,
                        "approvalStatus" to status,
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, "shop_profiles/$profileId")
            Result.failure(e)
        }

    suspend fun saveCity(id: String?, name: String, active: Boolean, order: Long): Result<Unit> =
        try {
            requireUserId()
            val cleanName = name.trim().take(60)
            val docId = id ?: sanitizeFirestoreId(cleanName)
            val ref = db.collection("cities").document(docId)
            val exists = ref.get().await().exists()
            if (exists) {
                ref.update(
                    mapOf(
                        "name" to cleanName,
                        "active" to active,
                        "order" to order,
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            } else {
                ref.set(
                    mapOf(
                        "name" to cleanName,
                        "active" to active,
                        "order" to order,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, "cities")
            Result.failure(e)
        }

    suspend fun deleteCity(id: String): Result<Unit> =
        try {
            requireUserId()
            db.collection("cities").document(id).delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, "cities/$id")
            Result.failure(e)
        }

    suspend fun saveCategory(id: String?, name: String, active: Boolean, order: Long): Result<Unit> =
        try {
            requireUserId()
            val cleanName = name.trim().take(60)
            val docId = id ?: sanitizeFirestoreId(cleanName)
            val ref = db.collection("categories").document(docId)
            val exists = ref.get().await().exists()
            if (exists) {
                ref.update(
                    mapOf(
                        "name" to cleanName,
                        "active" to active,
                        "order" to order,
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            } else {
                ref.set(
                    mapOf(
                        "name" to cleanName,
                        "active" to active,
                        "order" to order,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, "categories")
            Result.failure(e)
        }

    suspend fun deleteCategory(id: String): Result<Unit> =
        try {
            requireUserId()
            db.collection("categories").document(id).delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, "categories/$id")
            Result.failure(e)
        }

    suspend fun toggleChatUnlock(
        chat: DealChat,
        unlock: Boolean,
        creatorContactSummary: String?,
        shopContactSummary: String?,
        requestId: String? = null,
    ): Result<Unit> =
        try {
            requireUserId()
            val updates = mutableMapOf<String, Any?>(
                "unlocked" to unlock,
                "unlockStatus" to if (unlock) "unlocked" else "locked",
                "unlockedCreatorContact" to if (unlock) creatorContactSummary?.take(300) else "",
                "unlockedShopContact" to if (unlock) shopContactSummary?.take(300) else "",
                "lastMessage" to if (unlock) "Direct chat unlocked by Admin!" else "Direct chat locked by Admin.",
                "updatedAt" to FieldValue.serverTimestamp(),
            )
            db.collection("chats").document(chat.id).update(updates.filterValues { it != null }).await()
            if (requestId != null) {
                db.collection("unlockRequests").document(requestId)
                    .update(
                        mapOf(
                            "status" to if (unlock) "approved" else "rejected",
                            "updatedAt" to FieldValue.serverTimestamp(),
                        )
                    ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, "chats/${chat.id}")
            Result.failure(e)
        }

    suspend fun sendBroadcastNotification(
        title: String,
        body: String,
        targetCity: String,
        targetRole: String,
    ): Result<Unit> =
        try {
            val uid = requireUserId()
            db.collection("notifications").document().set(
                mapOf(
                    "title" to title.trim().take(100),
                    "body" to body.trim().take(400),
                    "targetCity" to targetCity.take(60),
                    "targetRole" to targetRole,
                    "fcmTopic" to cityToFcmTopic(targetCity),
                    "createdBy" to uid,
                    "createdAt" to FieldValue.serverTimestamp(),
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, "notifications")
            Result.failure(e)
        }

    suspend fun saveAppSettings(
        unlockFee: Long,
        upiId: String,
        adminDisplayName: String,
        refundPolicyText: String,
        qrCodeBase64: String?,
        fcmEnabled: Boolean,
    ): Result<Unit> =
        try {
            requireUserId()
            val ref = db.collection("settings").document("app")
            val payload = mapOf(
                "unlockFee" to unlockFee.coerceIn(0L, 10000L),
                "upiId" to upiId.trim().take(100),
                "adminDisplayName" to adminDisplayName.trim().take(80),
                "refundPolicyText" to refundPolicyText.trim().take(400),
                "qrCodeBase64" to (qrCodeBase64?.take(215000) ?: ""),
                "fcmEnabled" to fcmEnabled,
                "updatedAt" to FieldValue.serverTimestamp(),
            )
            if (ref.get().await().exists()) {
                ref.update(payload).await()
            } else {
                ref.set(payload).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, "settings/app")
            Result.failure(e)
        }
}
