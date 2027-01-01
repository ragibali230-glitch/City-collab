package com.example.viewmodel

import android.net.Uri
import android.content.Context
import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.ADMIN_EMAIL
import com.example.data.ALL_CATEGORIES_LABEL
import com.example.data.ALL_CITIES_LABEL
import com.example.data.AppSettings
import com.example.data.CategoryItem
import com.example.data.ChatMessage
import com.example.data.CityCollabRepository
import com.example.data.CityItem
import com.example.data.CityNotification
import com.example.data.CreatorProfile
import com.example.data.DealChat
import com.example.data.DemoDataStore
import com.example.data.PrivateContact
import com.example.data.ShopProfile
import com.example.data.UnlockRequest
import com.example.data.UserAccount
import com.example.data.UserRole
import com.example.data.cityToFcmTopic
import com.example.data.formatCompactCount
import com.example.data.maskSocialHandle
import com.example.data.sanitizeFirestoreId
import com.example.util.ContactFilter
import com.example.util.ImageCompressor
import com.google.firebase.Timestamp
import com.google.firebase.firestore.FirebaseFirestoreException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class MainTab { FEED, CHATS, ALERTS, PROFILE, ADMIN }

data class CityCollabUiState(
    val isDemoMode: Boolean = false,
    val currentUserId: String = "",
    val userDisplayName: String = "",
    val userEmail: String = "",
    val activeRole: UserRole = UserRole.SHOP,
    val roleSelected: Boolean = false,
    val isAdmin: Boolean = false,
    val selectedCity: String = "Bettiah",
    val selectedCategory: String = ALL_CATEGORIES_LABEL,
    val searchQuery: String = "",
    val activeTab: MainTab = MainTab.FEED,
    val openChatId: String? = null,
    val cities: List<CityItem> = emptyList(),
    val categories: List<CategoryItem> = emptyList(),
    val creators: List<CreatorProfile> = emptyList(),
    val shops: List<ShopProfile> = emptyList(),
    val myCreatorProfile: CreatorProfile? = null,
    val myShopProfile: ShopProfile? = null,
    val myPrivateContact: PrivateContact? = null,
    val adminPrivateContacts: Map<String, PrivateContact> = emptyMap(),
    val chats: List<DealChat> = emptyList(),
    val activeMessages: List<ChatMessage> = emptyList(),
    val unlockRequests: List<UnlockRequest> = emptyList(),
    val notifications: List<CityNotification> = emptyList(),
    val settings: AppSettings = AppSettings(),
    val isLoading: Boolean = false,
    val snackbarMessage: String? = null,
    val errorMessage: String? = null,
    val contactWarning: String? = null,
    val lastCompressedKb: Int? = null,
) {
    val activeCities: List<CityItem> get() = cities.filter { it.active }
    val activeCategories: List<CategoryItem> get() = categories.filter { it.active }

    val filteredCreatorsForShop: List<CreatorProfile>
        get() = creators.filter { creator ->
            creator.approved &&
                (selectedCity == ALL_CITIES_LABEL || creator.city.equals(selectedCity, ignoreCase = true)) &&
                (selectedCategory == ALL_CATEGORIES_LABEL || creator.category.equals(selectedCategory, ignoreCase = true)) &&
                (searchQuery.isBlank() ||
                    creator.displayName.contains(searchQuery, ignoreCase = true) ||
                    creator.category.contains(searchQuery, ignoreCase = true) ||
                    creator.city.contains(searchQuery, ignoreCase = true) ||
                    creator.bio.contains(searchQuery, ignoreCase = true))
        }

    val filteredShopsForCreator: List<ShopProfile>
        get() = shops.filter { shop ->
            shop.approved &&
                (selectedCity == ALL_CITIES_LABEL || shop.city.equals(selectedCity, ignoreCase = true)) &&
                (selectedCategory == ALL_CATEGORIES_LABEL || shop.category.equals(selectedCategory, ignoreCase = true)) &&
                (searchQuery.isBlank() ||
                    shop.shopName.contains(searchQuery, ignoreCase = true) ||
                    shop.campaignTitle.contains(searchQuery, ignoreCase = true) ||
                    shop.category.contains(searchQuery, ignoreCase = true) ||
                    shop.city.contains(searchQuery, ignoreCase = true))
        }

    val pendingCreatorsCount: Int get() = creators.count { it.approvalStatus == "pending" }
    val pendingShopsCount: Int get() = shops.count { it.approvalStatus == "pending" }
    val pendingUnlockCount: Int get() = unlockRequests.count { it.status == "pending" }
    val totalPendingAdminCount: Int get() = pendingCreatorsCount + pendingShopsCount + pendingUnlockCount

    val filteredNotifications: List<CityNotification>
        get() = notifications.filter { notif ->
            val cityMatch = notif.targetCity == ALL_CITIES_LABEL ||
                selectedCity == ALL_CITIES_LABEL ||
                notif.targetCity.equals(selectedCity, ignoreCase = true)
            val roleMatch = isAdmin || notif.targetRole == "all" || notif.targetRole == activeRole.key
            cityMatch && roleMatch
        }

    val activeChat: DealChat? get() = openChatId?.let { id -> chats.firstOrNull { it.id == id } }
}

class CityCollabViewModel(
    private val repository: CityCollabRepository?,
    private val isDemoMode: Boolean,
    private val currentUserId: String,
    private val userDisplayName: String,
    private val userEmail: String,
    private val isEmailVerified: Boolean,
) : ViewModel() {

    private val demoPrivateContacts = MutableStateFlow(DemoDataStore.initialPrivateContacts())
    private val demoMessages = MutableStateFlow(DemoDataStore.initialMessages())

    private val adminPrivileged: Boolean = isDemoMode || (
        userEmail.equals(ADMIN_EMAIL, ignoreCase = true) && isEmailVerified
        )

    private val _uiState = MutableStateFlow(
        CityCollabUiState(
            isDemoMode = isDemoMode,
            currentUserId = if (isDemoMode) DemoDataStore.DEMO_SHOP_UID else currentUserId,
            userDisplayName = if (isDemoMode) "Demo Fashion Store" else userDisplayName.ifBlank { "CityCollab User" },
            userEmail = userEmail,
            activeRole = UserRole.SHOP,
            roleSelected = isDemoMode,
            isAdmin = adminPrivileged,
            cities = if (isDemoMode) DemoDataStore.initialCities() else emptyList(),
            categories = if (isDemoMode) DemoDataStore.initialCategories() else emptyList(),
            creators = if (isDemoMode) DemoDataStore.initialCreators() else emptyList(),
            shops = if (isDemoMode) DemoDataStore.initialShops() else emptyList(),
            chats = if (isDemoMode) DemoDataStore.initialChats() else emptyList(),
            unlockRequests = if (isDemoMode) DemoDataStore.initialUnlockRequests() else emptyList(),
            notifications = if (isDemoMode) DemoDataStore.initialNotifications() else emptyList(),
            settings = DemoDataStore.initialSettings(),
            isLoading = !isDemoMode,
        )
    )
    val uiState: StateFlow<CityCollabUiState> = _uiState.asStateFlow()

    private var messagesJob: Job? = null
    private var liveJobs: MutableList<Job> = mutableListOf()

    init {
        if (!isDemoMode && repository != null && currentUserId.isNotBlank()) {
            startLiveFirestoreObservers(repository, currentUserId)
        }
    }

    private fun <T> Flow<T>.collectSafely(
        label: String,
        onValue: (T) -> Unit,
    ): Job = viewModelScope.launch {
        this@collectSafely
            .catch { error ->
                val fsError = generateSequence(error) { it.cause }
                    .filterIsInstance<FirebaseFirestoreException>()
                    .firstOrNull()
                if (fsError == null && error is CancellationException) throw error
                val root = fsError ?: error
                Log.w("CityCollabVM", "Stream failed for $label", root)
                _uiState.update { it.copy(errorMessage = root.message ?: "Failed to sync $label", isLoading = false) }
            }
            .collect { value -> onValue(value) }
    }

    private fun startLiveFirestoreObservers(repo: CityCollabRepository, uid: String) {
        if (adminPrivileged) {
            viewModelScope.launch {
                repo.ensureAdminDefaults()
            }
        }
        liveJobs += repo.observeUserAccount(uid).collectSafely("account") { account ->
            if (account != null) {
                val role = UserRole.fromKey(account.role)
                _uiState.update {
                    it.copy(
                        activeRole = role,
                        roleSelected = true,
                        selectedCity = account.selectedCity.ifBlank { "Bettiah" },
                        userDisplayName = account.displayName.ifBlank { it.userDisplayName },
                        isLoading = false,
                    )
                }
            } else {
                _uiState.update { it.copy(isLoading = false, roleSelected = false) }
            }
        }
        liveJobs += repo.observeCities(uid).collectSafely("cities") { list ->
            _uiState.update { state ->
                val merged = if (list.isEmpty()) DemoDataStore.initialCities() else list
                val validCity = if (state.selectedCity == ALL_CITIES_LABEL || merged.any { it.name.equals(state.selectedCity, true) }) {
                    state.selectedCity
                } else merged.firstOrNull { it.active }?.name ?: ALL_CITIES_LABEL
                state.copy(cities = merged, selectedCity = validCity)
            }
        }
        liveJobs += repo.observeCategories(uid).collectSafely("categories") { list ->
            val merged = if (list.isEmpty()) DemoDataStore.initialCategories() else list
            _uiState.update { it.copy(categories = merged) }
        }
        liveJobs += repo.observeSettings(uid).collectSafely("settings") { settings ->
            _uiState.update { it.copy(settings = settings) }
        }
        liveJobs += repo.observeNotifications(uid).collectSafely("notifications") { list ->
            _uiState.update { it.copy(notifications = list) }
        }
        liveJobs += repo.observeMyChats(uid, adminPrivileged).collectSafely("chats") { list ->
            _uiState.update { it.copy(chats = list) }
        }
        liveJobs += repo.observeUnlockRequests(uid, adminPrivileged).collectSafely("unlock_requests") { list ->
            _uiState.update { it.copy(unlockRequests = list) }
        }
        liveJobs += repo.observeMyCreatorProfile(uid).collectSafely("my_creator") { profile ->
            _uiState.update { it.copy(myCreatorProfile = profile) }
        }
        liveJobs += repo.observeMyShopProfile(uid).collectSafely("my_shop") { profile ->
            _uiState.update { it.copy(myShopProfile = profile) }
        }
        liveJobs += repo.observePrivateContact(uid).collectSafely("private_contact") { contact ->
            _uiState.update { it.copy(myPrivateContact = contact) }
        }

        if (adminPrivileged) {
            liveJobs += repo.observeAllCreatorsForAdmin(uid).collectSafely("all_creators") { list ->
                _uiState.update { it.copy(creators = list) }
            }
            liveJobs += repo.observeAllShopsForAdmin(uid).collectSafely("all_shops") { list ->
                _uiState.update { it.copy(shops = list) }
            }
            liveJobs += repo.observeAllPrivateContactsForAdmin(uid).collectSafely("all_contacts") { map ->
                _uiState.update { it.copy(adminPrivateContacts = map) }
            }
        } else {
            liveJobs += repo.observeApprovedCreators(uid).collectSafely("creators") { list ->
                _uiState.update { it.copy(creators = list) }
            }
            liveJobs += repo.observeApprovedShops(uid).collectSafely("shops") { list ->
                _uiState.update { it.copy(shops = list) }
            }
        }
    }

    // --- NAVIGATION & FILTERS ---

    fun selectTab(tab: MainTab) {
        _uiState.update { it.copy(activeTab = tab, openChatId = null, contactWarning = null) }
    }

    fun selectCity(city: String) {
        _uiState.update { it.copy(selectedCity = city) }
        if (!isDemoMode && repository != null && _uiState.value.roleSelected) {
            viewModelScope.launch { repository.updateSelectedCity(city) }
        }
    }

    fun selectCategory(category: String) {
        _uiState.update { it.copy(selectedCategory = category) }
    }

    fun updateSearchQuery(query: String) {
        _uiState.update { it.copy(searchQuery = query) }
    }

    fun clearSnackbar() = _uiState.update { it.copy(snackbarMessage = null) }
    fun clearError() = _uiState.update { it.copy(errorMessage = null) }
    fun clearContactWarning() = _uiState.update { it.copy(contactWarning = null) }

    fun chooseRole(role: UserRole, displayName: String? = null) {
        val state = _uiState.value
        val name = displayName?.trim()?.takeIf { it.isNotEmpty() } ?: state.userDisplayName
        if (isDemoMode) {
            val demoUid = if (role == UserRole.SHOP) DemoDataStore.DEMO_SHOP_UID else DemoDataStore.DEMO_CREATOR_UID
            val demoName = if (role == UserRole.SHOP) "Demo Fashion Store" else "Demo Creator"
            _uiState.update {
                it.copy(
                    currentUserId = demoUid,
                    userDisplayName = demoName,
                    activeRole = role,
                    roleSelected = true,
                    selectedCategory = ALL_CATEGORIES_LABEL,
                    searchQuery = "",
                    activeTab = MainTab.FEED,
                    openChatId = null,
                    snackbarMessage = "Switched to ${role.displayLabel} view (strictly separated feed)",
                )
            }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            val result = repo.upsertUserAccount(name, role, state.selectedCity)
            result.onSuccess {
                _uiState.update {
                    it.copy(
                        activeRole = role,
                        userDisplayName = name,
                        roleSelected = true,
                        selectedCategory = ALL_CATEGORIES_LABEL,
                        isLoading = false,
                        snackbarMessage = "Saved role as ${role.displayLabel}",
                    )
                }
            }.onFailure { err ->
                _uiState.update { it.copy(isLoading = false, errorMessage = err.message ?: "Failed to save role") }
            }
        }
    }

    // --- IMAGE COMPRESSION ---

    fun compressSelectedImage(context: Context, uri: Uri, onReady: (String, Int) -> Unit) {
        viewModelScope.launch {
            val res = ImageCompressor.compressUriToBase64(context, uri)
            res.onSuccess { compressed ->
                _uiState.update {
                    it.copy(
                        lastCompressedKb = compressed.sizeKb,
                        snackbarMessage = "Image compressed on-device to ${compressed.sizeKb} KB",
                    )
                }
                onReady(compressed.base64DataUrl, compressed.sizeKb)
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = err.message ?: "Unable to compress image") }
            }
        }
    }

    // --- PROFILE CREATION / UPDATE ---

    fun saveCreatorProfile(
        displayName: String,
        city: String,
        category: String,
        bio: String,
        followers: Long,
        avgViews: Long,
        startingPrice: Long,
        barterAccepted: Boolean,
        phone: String,
        socialUrl: String,
        avatarBase64: String?,
        viewsScreenshotBase64: String?,
    ) {
        if (displayName.trim().length < 2) {
            _uiState.update { it.copy(errorMessage = "Please enter your creator name.") }
            return
        }
        if (phone.trim().length < 6) {
            _uiState.update { it.copy(errorMessage = "Please enter a valid private WhatsApp/phone number.") }
            return
        }
        val state = _uiState.value
        val profile = CreatorProfile(
            id = if (isDemoMode) "cr_${state.currentUserId}" else "",
            userId = state.currentUserId,
            displayName = displayName.trim(),
            handleMasked = maskSocialHandle(socialUrl.ifBlank { displayName }),
            city = city,
            category = category,
            bio = bio.trim(),
            followersCount = followers,
            followersLabel = formatCompactCount(followers),
            avgViewsCount = avgViews,
            avgViewsLabel = formatCompactCount(avgViews),
            startingPrice = startingPrice,
            barterAccepted = barterAccepted,
            approved = false,
            approvalStatus = "pending",
            avatarBase64 = avatarBase64,
            coverKey = "studio",
            createdAt = Timestamp.now(),
            updatedAt = Timestamp.now(),
        )
        val contact = PrivateContact(
            id = state.currentUserId,
            userId = state.currentUserId,
            phone = phone.trim(),
            socialUrl = socialUrl.trim(),
            viewsScreenshotBase64 = viewsScreenshotBase64,
        )
        if (isDemoMode) {
            _uiState.update { current ->
                val others = current.creators.filterNot { it.userId == state.currentUserId }
                current.copy(
                    creators = listOf(profile) + others,
                    myCreatorProfile = profile,
                    myPrivateContact = contact,
                    userDisplayName = profile.displayName,
                    snackbarMessage = "Profile submitted! Review & approve in Admin → Approvals.",
                )
            }
            demoPrivateContacts.update { it + (state.currentUserId to contact) }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            repo.saveCreatorProfileAndContact(profile, phone, socialUrl, viewsScreenshotBase64)
                .onSuccess {
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            snackbarMessage = "Profile submitted for Admin Green Tick verification!",
                        )
                    }
                }.onFailure { err ->
                    _uiState.update { it.copy(isLoading = false, errorMessage = err.message ?: "Save failed") }
                }
        }
    }

    fun saveShopProfile(
        shopName: String,
        city: String,
        category: String,
        campaignTitle: String,
        campaignOffer: String,
        budgetAmount: Long,
        barterOffer: Boolean,
        phone: String,
        socialUrl: String,
        avatarBase64: String?,
    ) {
        if (shopName.trim().length < 2 || campaignTitle.trim().length < 2) {
            _uiState.update { it.copy(errorMessage = "Enter shop name and campaign title.") }
            return
        }
        if (phone.trim().length < 6) {
            _uiState.update { it.copy(errorMessage = "Enter a valid private contact number.") }
            return
        }
        val state = _uiState.value
        val budgetLabel = when {
            barterOffer && budgetAmount == 0L -> "Free Product Barter"
            barterOffer -> "₹$budgetAmount + Barter"
            else -> "₹$budgetAmount Paid"
        }
        val profile = ShopProfile(
            id = if (isDemoMode) "sh_${state.currentUserId}" else "",
            userId = state.currentUserId,
            shopName = shopName.trim(),
            city = city,
            category = category,
            campaignTitle = campaignTitle.trim(),
            campaignOffer = campaignOffer.trim().ifBlank { "1 Reel + 1 Story" },
            budgetLabel = budgetLabel,
            budgetAmount = budgetAmount,
            barterOffer = barterOffer,
            approved = false,
            approvalStatus = "pending",
            avatarBase64 = avatarBase64,
            coverKey = if (category.contains("Food", true) || category.contains("Cafe", true)) "cafe" else "clothing",
            createdAt = Timestamp.now(),
            updatedAt = Timestamp.now(),
        )
        val contact = PrivateContact(
            id = state.currentUserId,
            userId = state.currentUserId,
            phone = phone.trim(),
            socialUrl = socialUrl.trim(),
        )
        if (isDemoMode) {
            _uiState.update { current ->
                val others = current.shops.filterNot { it.userId == state.currentUserId }
                current.copy(
                    shops = listOf(profile) + others,
                    myShopProfile = profile,
                    myPrivateContact = contact,
                    userDisplayName = profile.shopName,
                    snackbarMessage = "Shop campaign submitted! Approve it in Admin → Approvals.",
                )
            }
            demoPrivateContacts.update { it + (state.currentUserId to contact) }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            repo.saveShopProfileAndContact(profile, phone, socialUrl)
                .onSuccess {
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            snackbarMessage = "Campaign submitted for Admin Green Tick verification!",
                        )
                    }
                }.onFailure { err ->
                    _uiState.update { it.copy(isLoading = false, errorMessage = err.message ?: "Save failed") }
                }
        }
    }

    // --- DEAL CHAT & UNLOCK WORKFLOW ---

    fun hireCreator(creator: CreatorProfile) {
        val state = _uiState.value
        val dealTitle = "Hire ${creator.displayName} · ${creator.category}"
        if (isDemoMode) {
            val existing = state.chats.firstOrNull {
                it.creatorUserId == creator.userId && it.shopUserId == state.currentUserId
            }
            if (existing != null) {
                openChat(existing.id)
                return
            }
            val newId = "chat_${System.currentTimeMillis()}"
            val newChat = DealChat(
                id = newId,
                creatorUserId = creator.userId,
                shopUserId = state.currentUserId,
                creatorName = creator.displayName,
                shopName = state.userDisplayName,
                creatorProfileId = creator.id,
                initiatorUserId = state.currentUserId,
                initiatorRole = UserRole.SHOP.key,
                city = creator.city,
                dealTitle = dealTitle,
                participantUids = listOf(state.currentUserId, creator.userId),
                unlocked = false,
                unlockStatus = "locked",
                unlockFee = state.settings.unlockFee,
                lastMessage = "Admin-First thread opened. Contact details are locked.",
                createdAt = Timestamp.now(),
                updatedAt = Timestamp.now(),
            )
            val welcomeMsg = ChatMessage(
                id = "m_${System.currentTimeMillis()}",
                senderId = DemoDataStore.DEMO_ADMIN_UID,
                senderName = "CityCollab Admin",
                senderRole = "admin",
                text = "Escrow chat started for ${creator.displayName}. Pay ₹${state.settings.unlockFee} via UPI & submit UTR to unlock direct contact.",
                participantUids = newChat.participantUids,
                audience = "admin_only",
                warningFlag = false,
                createdAt = Timestamp.now(),
            )
            _uiState.update { it.copy(chats = listOf(newChat) + it.chats) }
            demoMessages.update { it + (newId to listOf(welcomeMsg)) }
            openChat(newId)
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.startOrOpenDealChat(
                creatorUserId = creator.userId,
                shopUserId = state.currentUserId,
                creatorName = creator.displayName,
                shopName = state.userDisplayName,
                creatorProfileId = creator.id,
                shopProfileId = state.myShopProfile?.id,
                initiatorRole = UserRole.SHOP,
                city = creator.city,
                dealTitle = dealTitle,
                unlockFee = state.settings.unlockFee,
            ).onSuccess { chatId -> openChat(chatId) }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message ?: "Unable to start chat") } }
        }
    }

    fun applyToShop(shop: ShopProfile) {
        val state = _uiState.value
        val dealTitle = "Apply: ${shop.campaignTitle}"
        if (isDemoMode) {
            val existing = state.chats.firstOrNull {
                it.shopUserId == shop.userId && it.creatorUserId == state.currentUserId
            }
            if (existing != null) {
                openChat(existing.id)
                return
            }
            val newId = "chat_${System.currentTimeMillis()}"
            val newChat = DealChat(
                id = newId,
                creatorUserId = state.currentUserId,
                shopUserId = shop.userId,
                creatorName = state.userDisplayName,
                shopName = shop.shopName,
                shopProfileId = shop.id,
                initiatorUserId = state.currentUserId,
                initiatorRole = UserRole.CREATOR.key,
                city = shop.city,
                dealTitle = dealTitle,
                participantUids = listOf(shop.userId, state.currentUserId),
                unlocked = false,
                unlockStatus = "locked",
                unlockFee = state.settings.unlockFee,
                lastMessage = "Applied via Admin-First chat. Share your pitch below.",
                createdAt = Timestamp.now(),
                updatedAt = Timestamp.now(),
            )
            val welcomeMsg = ChatMessage(
                id = "m_${System.currentTimeMillis()}",
                senderId = DemoDataStore.DEMO_ADMIN_UID,
                senderName = "CityCollab Admin",
                senderRole = "admin",
                text = "Application received for ${shop.shopName}! Admin will coordinate this campaign with you.",
                participantUids = newChat.participantUids,
                audience = "admin_only",
                warningFlag = false,
                createdAt = Timestamp.now(),
            )
            _uiState.update { it.copy(chats = listOf(newChat) + it.chats) }
            demoMessages.update { it + (newId to listOf(welcomeMsg)) }
            openChat(newId)
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.startOrOpenDealChat(
                creatorUserId = state.currentUserId,
                shopUserId = shop.userId,
                creatorName = state.userDisplayName,
                shopName = shop.shopName,
                creatorProfileId = state.myCreatorProfile?.id,
                shopProfileId = shop.id,
                initiatorRole = UserRole.CREATOR,
                city = shop.city,
                dealTitle = dealTitle,
                unlockFee = state.settings.unlockFee,
            ).onSuccess { chatId -> openChat(chatId) }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message ?: "Unable to apply") } }
        }
    }

    fun openChat(chatId: String) {
        messagesJob?.cancel()
        _uiState.update {
            it.copy(
                openChatId = chatId,
                activeTab = MainTab.CHATS,
                contactWarning = null,
                activeMessages = if (isDemoMode) demoMessages.value[chatId].orEmpty() else emptyList(),
            )
        }
        if (!isDemoMode && repository != null) {
            messagesJob = repository.observeMessages(chatId, currentUserId, adminPrivileged)
                .collectSafely("messages") { msgs ->
                    _uiState.update { it.copy(activeMessages = msgs) }
                }
        }
    }

    fun closeChat() {
        messagesJob?.cancel()
        _uiState.update { it.copy(openChatId = null, contactWarning = null) }
    }

    fun sendMessage(rawText: String, asAdmin: Boolean = false) {
        val text = rawText.trim()
        if (text.isEmpty()) return
        val state = _uiState.value
        val chat = state.activeChat ?: return

        val filter = if (!chat.unlocked && !asAdmin) ContactFilter.inspect(text) else ContactFilter.FilterResult(false)
        if (filter.containsBlockedContact) {
            _uiState.update {
                it.copy(
                    contactWarning = "Blocked: ${filter.reason}. Do not share @usernames or 10-digit phone numbers while chat is locked."
                )
            }
            return
        }

        val senderRole = if (asAdmin) "admin" else state.activeRole.key
        val senderName = if (asAdmin) "CityCollab Admin" else state.userDisplayName

        if (isDemoMode) {
            val newMsg = ChatMessage(
                id = "m_${System.currentTimeMillis()}",
                senderId = if (asAdmin) DemoDataStore.DEMO_ADMIN_UID else state.currentUserId,
                senderName = senderName,
                senderRole = senderRole,
                text = text,
                participantUids = chat.participantUids,
                audience = if (chat.unlocked) "direct" else "admin_only",
                warningFlag = false,
                createdAt = Timestamp.now(),
            )
            demoMessages.update { map ->
                val list = map[chat.id].orEmpty() + newMsg
                map + (chat.id to list)
            }
            _uiState.update { current ->
                current.copy(
                    activeMessages = demoMessages.value[chat.id].orEmpty(),
                    contactWarning = null,
                    chats = current.chats.map {
                        if (it.id == chat.id) it.copy(lastMessage = text, updatedAt = Timestamp.now()) else it
                    },
                )
            }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.sendChatMessage(chat, senderName, senderRole, text, false)
                .onSuccess { _uiState.update { it.copy(contactWarning = null) } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message ?: "Message failed") } }
        }
    }

    fun submitUtrUnlock(chat: DealChat, utrNumber: String) {
        val clean = utrNumber.trim()
        if (clean.length < 6) {
            _uiState.update { it.copy(errorMessage = "Please enter a valid UTR / Reference Number (6+ characters).") }
            return
        }
        val state = _uiState.value
        val fee = state.settings.unlockFee
        if (isDemoMode) {
            val req = UnlockRequest(
                id = "req_${System.currentTimeMillis()}",
                chatId = chat.id,
                requesterId = state.currentUserId,
                requesterName = state.userDisplayName,
                requesterRole = state.activeRole.key,
                targetName = if (state.activeRole == UserRole.SHOP) chat.creatorName else chat.shopName,
                city = chat.city,
                amount = fee,
                utrNumber = clean,
                status = "pending",
                createdAt = Timestamp.now(),
                updatedAt = Timestamp.now(),
            )
            _uiState.update { current ->
                current.copy(
                    unlockRequests = listOf(req) + current.unlockRequests,
                    chats = current.chats.map {
                        if (it.id == chat.id) {
                            it.copy(
                                utrNumber = clean,
                                unlockStatus = "pending_verification",
                                lastMessage = "UTR $clean submitted for Admin review.",
                                updatedAt = Timestamp.now(),
                            )
                        } else it
                    },
                    snackbarMessage = "UTR submitted! Verify in Admin → Unlocks to open direct chat.",
                )
            }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.submitUtrUnlockRequest(chat, state.userDisplayName, state.activeRole, clean, fee)
                .onSuccess {
                    _uiState.update { it.copy(snackbarMessage = "UTR submitted! Admin will unlock direct chat shortly.") }
                }.onFailure { err ->
                    _uiState.update { it.copy(errorMessage = err.message ?: "Failed to submit UTR") }
                }
        }
    }

    // --- ADMIN CONTROLS ---

    fun getPrivateContactForAdmin(userId: String): PrivateContact? =
        if (isDemoMode) demoPrivateContacts.value[userId] else _uiState.value.adminPrivateContacts[userId]

    fun approveOrRejectCreator(profile: CreatorProfile, approve: Boolean) {
        val status = if (approve) "approved" else "rejected"
        if (isDemoMode) {
            _uiState.update { current ->
                current.copy(
                    creators = current.creators.map {
                        if (it.id == profile.id) it.copy(approved = approve, approvalStatus = status) else it
                    },
                    snackbarMessage = if (approve) "${profile.displayName} got the Green Tick!" else "Marked ${profile.displayName} rejected.",
                )
            }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.setCreatorApproval(profile.id, approve, status)
                .onSuccess {
                    _uiState.update {
                        it.copy(snackbarMessage = if (approve) "Approved with Green Tick!" else "Profile rejected.")
                    }
                }.onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun approveOrRejectShop(profile: ShopProfile, approve: Boolean) {
        val status = if (approve) "approved" else "rejected"
        if (isDemoMode) {
            _uiState.update { current ->
                current.copy(
                    shops = current.shops.map {
                        if (it.id == profile.id) it.copy(approved = approve, approvalStatus = status) else it
                    },
                    snackbarMessage = if (approve) "${profile.shopName} approved with Green Tick!" else "Marked ${profile.shopName} rejected.",
                )
            }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.setShopApproval(profile.id, approve, status)
                .onSuccess {
                    _uiState.update {
                        it.copy(snackbarMessage = if (approve) "Shop approved with Green Tick!" else "Shop rejected.")
                    }
                }.onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun addOrUpdateCity(existingId: String?, name: String, active: Boolean) {
        val clean = name.trim()
        if (clean.isEmpty()) return
        if (isDemoMode) {
            _uiState.update { current ->
                val list = if (existingId != null) {
                    current.cities.map { if (it.id == existingId) it.copy(name = clean, active = active) else it }
                } else {
                    val id = sanitizeFirestoreId(clean)
                    current.cities + CityItem(id = id, name = clean, active = active, order = (current.cities.size + 1).toLong())
                }
                current.copy(cities = list, snackbarMessage = "City '$clean' updated live!")
            }
            return
        }
        val repo = repository ?: return
        val order = (_uiState.value.cities.size + 1).toLong()
        viewModelScope.launch {
            repo.saveCity(existingId, clean, active, order)
                .onSuccess { _uiState.update { it.copy(snackbarMessage = "City '$clean' saved to Firestore!") } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun toggleCityActive(city: CityItem) {
        addOrUpdateCity(city.id, city.name, !city.active)
    }

    fun deleteCity(city: CityItem) {
        if (isDemoMode) {
            _uiState.update { current ->
                current.copy(cities = current.cities.filterNot { it.id == city.id }, snackbarMessage = "Removed ${city.name}")
            }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.deleteCity(city.id)
                .onSuccess { _uiState.update { it.copy(snackbarMessage = "Deleted ${city.name}") } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun addOrUpdateCategory(existingId: String?, name: String, active: Boolean) {
        val clean = name.trim()
        if (clean.isEmpty()) return
        if (isDemoMode) {
            _uiState.update { current ->
                val list = if (existingId != null) {
                    current.categories.map { if (it.id == existingId) it.copy(name = clean, active = active) else it }
                } else {
                    val id = sanitizeFirestoreId(clean)
                    current.categories + CategoryItem(id = id, name = clean, active = active, order = (current.categories.size + 1).toLong())
                }
                current.copy(categories = list, snackbarMessage = "Category '$clean' saved!")
            }
            return
        }
        val repo = repository ?: return
        val order = (_uiState.value.categories.size + 1).toLong()
        viewModelScope.launch {
            repo.saveCategory(existingId, clean, active, order)
                .onSuccess { _uiState.update { it.copy(snackbarMessage = "Category '$clean' saved!") } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun toggleCategoryActive(cat: CategoryItem) {
        addOrUpdateCategory(cat.id, cat.name, !cat.active)
    }

    fun deleteCategory(cat: CategoryItem) {
        if (isDemoMode) {
            _uiState.update { current ->
                current.copy(categories = current.categories.filterNot { it.id == cat.id }, snackbarMessage = "Removed ${cat.name}")
            }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.deleteCategory(cat.id)
                .onSuccess { _uiState.update { it.copy(snackbarMessage = "Deleted ${cat.name}") } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun toggleDirectChatUnlock(chat: DealChat, unlock: Boolean, requestId: String? = null) {
        val creatorContact = getPrivateContactForAdmin(chat.creatorUserId)
        val shopContact = getPrivateContactForAdmin(chat.shopUserId)
        val creatorSummary = if (unlock) {
            buildString {
                append(chat.creatorName)
                if (!creatorContact?.phone.isNullOrBlank()) append(" · ${creatorContact?.phone}")
                if (!creatorContact?.socialUrl.isNullOrBlank()) append(" · ${creatorContact?.socialUrl}")
            }
        } else null
        val shopSummary = if (unlock) {
            buildString {
                append(chat.shopName)
                if (!shopContact?.phone.isNullOrBlank()) append(" · ${shopContact?.phone}")
                if (!shopContact?.socialUrl.isNullOrBlank()) append(" · ${shopContact?.socialUrl}")
            }
        } else null

        if (isDemoMode) {
            _uiState.update { current ->
                current.copy(
                    chats = current.chats.map {
                        if (it.id == chat.id) {
                            it.copy(
                                unlocked = unlock,
                                unlockStatus = if (unlock) "unlocked" else "locked",
                                unlockedCreatorContact = creatorSummary,
                                unlockedShopContact = shopSummary,
                                lastMessage = if (unlock) "Direct chat unlocked by Admin!" else "Direct chat locked by Admin.",
                                updatedAt = Timestamp.now(),
                            )
                        } else it
                    },
                    unlockRequests = current.unlockRequests.map { req ->
                        if ((requestId != null && req.id == requestId) || (requestId == null && req.chatId == chat.id && req.status == "pending")) {
                            req.copy(status = if (unlock) "approved" else "rejected")
                        } else req
                    },
                    snackbarMessage = if (unlock) "Unlocked! Contacts revealed inside deal chat." else "Chat locked again.",
                )
            }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.toggleChatUnlock(chat, unlock, creatorSummary, shopSummary, requestId)
                .onSuccess {
                    _uiState.update {
                        it.copy(snackbarMessage = if (unlock) "Direct chat unlocked!" else "Direct chat locked.")
                    }
                }.onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun sendBroadcast(title: String, body: String, targetCity: String, targetRole: String) {
        if (title.isBlank() || body.isBlank()) {
            _uiState.update { it.copy(errorMessage = "Enter notification title and message.") }
            return
        }
        if (isDemoMode) {
            val notif = CityNotification(
                id = "n_${System.currentTimeMillis()}",
                title = title.trim(),
                body = body.trim(),
                targetCity = targetCity,
                targetRole = targetRole,
                fcmTopic = cityToFcmTopic(targetCity),
                createdBy = DemoDataStore.DEMO_ADMIN_UID,
                createdAt = Timestamp.now(),
            )
            _uiState.update {
                it.copy(
                    notifications = listOf(notif) + it.notifications,
                    snackbarMessage = "Broadcast queued for FCM topic '${notif.fcmTopic}'!",
                )
            }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.sendBroadcastNotification(title, body, targetCity, targetRole)
                .onSuccess {
                    _uiState.update { it.copy(snackbarMessage = "Broadcast sent to Firestore & FCM hook ready!") }
                }.onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun saveSettings(unlockFee: Long, upiId: String, displayName: String, refundPolicy: String, fcmEnabled: Boolean) {
        if (upiId.trim().length < 3) {
            _uiState.update { it.copy(errorMessage = "Please enter a valid Admin UPI ID.") }
            return
        }
        val updated = AppSettings(
            id = "global",
            unlockFee = unlockFee.coerceIn(0L, 10000L),
            adminUpiId = upiId.trim(),
            adminDisplayName = displayName.trim().ifBlank { "CityCollab Escrow" },
            refundPolicyText = refundPolicy.trim().ifBlank { "100% Verified · Refund Guarantee." },
            fcmEnabled = fcmEnabled,
            updatedAt = Timestamp.now(),
        )
        if (isDemoMode) {
            _uiState.update { it.copy(settings = updated, snackbarMessage = "App settings updated live (₹${updated.unlockFee} fee)!") }
            return
        }
        val repo = repository ?: return
        viewModelScope.launch {
            repo.saveAppSettings(updated.unlockFee, updated.adminUpiId, updated.adminDisplayName, updated.refundPolicyText, updated.fcmEnabled)
                .onSuccess { _uiState.update { it.copy(snackbarMessage = "App settings saved to Firestore!") } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }
}
