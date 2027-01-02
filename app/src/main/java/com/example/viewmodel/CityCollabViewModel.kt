package com.example.viewmodel

import android.content.Context
import android.net.Uri
import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.ALL_CATEGORIES_LABEL
import com.example.data.ALL_CITIES_LABEL
import com.example.data.AppSettings
import com.example.data.CategoryItem
import com.example.data.ChatMessage
import com.example.data.CityCollabRepository
import com.example.data.CityItem
import com.example.data.CityNotification
import com.example.data.CreatorProfile
import com.example.data.DEFAULT_SEED_CITIES
import com.example.data.DealChat
import com.example.data.PrivateContact
import com.example.data.ShopProfile
import com.example.data.UnlockRequest
import com.example.data.UserRole
import com.example.data.formatCompactCount
import com.example.data.maskSocialHandle
import com.example.util.ContactFilter
import com.example.util.ImageCompressor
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
    val currentUserId: String = "",
    val userDisplayName: String = "",
    val userEmail: String = "",
    val accountRoleRaw: String = "",
    val activeRole: UserRole = UserRole.SHOP,
    val roleSelected: Boolean = false,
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
    val isLoading: Boolean = true,
    val snackbarMessage: String? = null,
    val errorMessage: String? = null,
    val contactWarning: String? = null,
    val lastCompressedKb: Int? = null,
) {
    /** Strictly true ONLY when Firestore users/{uid}.role == "admin". */
    val isAdmin: Boolean get() = accountRoleRaw == "admin"

    val activeCities: List<CityItem>
        get() {
            val defaults = DEFAULT_SEED_CITIES.map { (id, name, order) ->
                CityItem(id = id, name = name, active = true, order = order)
            }
            if (cities.isEmpty()) return defaults
            val byKey = linkedMapOf<String, CityItem>()
            defaults.forEach { byKey[it.name.lowercase()] = it }
            cities.forEach { item ->
                if (item.name.isNotBlank()) {
                    byKey[item.name.trim().lowercase()] = item
                }
            }
            return byKey.values.filter { it.active }.sortedBy { it.order }
        }

    val effectiveCity: String
        get() = when {
            isAdmin -> selectedCity.ifBlank { ALL_CITIES_LABEL }
            selectedCity.isNotBlank() && selectedCity != ALL_CITIES_LABEL -> selectedCity
            activeRole == UserRole.SHOP && !myShopProfile?.city.isNullOrBlank() -> myShopProfile!!.city
            activeRole == UserRole.CREATOR && !myCreatorProfile?.city.isNullOrBlank() -> myCreatorProfile!!.city
            else -> activeCities.firstOrNull()?.name ?: "Bettiah"
        }

    val activeCategories: List<CategoryItem> get() = categories.filter { it.active }

    val filteredCreatorsForShop: List<CreatorProfile>
        get() = creators.filter { creator ->
            val cityOk = (isAdmin && effectiveCity == ALL_CITIES_LABEL) ||
                creator.city.trim().equals(effectiveCity.trim(), ignoreCase = true)
            creator.approved &&
                cityOk &&
                (selectedCategory == ALL_CATEGORIES_LABEL || creator.category.equals(selectedCategory, ignoreCase = true)) &&
                (searchQuery.isBlank() ||
                    creator.displayName.contains(searchQuery, ignoreCase = true) ||
                    creator.category.contains(searchQuery, ignoreCase = true) ||
                    creator.city.contains(searchQuery, ignoreCase = true) ||
                    creator.bio.contains(searchQuery, ignoreCase = true))
        }

    val filteredShopsForCreator: List<ShopProfile>
        get() = shops.filter { shop ->
            val cityOk = (isAdmin && effectiveCity == ALL_CITIES_LABEL) ||
                shop.city.trim().equals(effectiveCity.trim(), ignoreCase = true)
            shop.approved &&
                cityOk &&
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
                (isAdmin && effectiveCity == ALL_CITIES_LABEL) ||
                notif.targetCity.trim().equals(effectiveCity.trim(), ignoreCase = true)
            val roleMatch = isAdmin || notif.targetRole == "all" || notif.targetRole == activeRole.key
            cityMatch && roleMatch
        }

    val activeChat: DealChat? get() = openChatId?.let { id -> chats.firstOrNull { it.id == id } }
}

class CityCollabViewModel(
    private val repository: CityCollabRepository,
    private val currentUserId: String,
    private val userDisplayName: String,
    private val userEmail: String,
) : ViewModel() {

    private val _uiState = MutableStateFlow(
        CityCollabUiState(
            currentUserId = currentUserId,
            userDisplayName = userDisplayName.ifBlank { "CityCollab User" },
            userEmail = userEmail,
            isLoading = true,
        )
    )
    val uiState: StateFlow<CityCollabUiState> = _uiState.asStateFlow()

    private var messagesJob: Job? = null
    private var roleScopedJobs: MutableList<Job> = mutableListOf()
    private var activePrivilegeMode: Boolean? = null

    init {
        if (currentUserId.isNotBlank()) {
            startBaseObservers()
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

    private fun startBaseObservers() {
        val uid = currentUserId

        repository.observeUserAccount(uid).collectSafely("account") { account ->
            if (account != null) {
                val isAdminRole = account.role == "admin"
                val displayRole = if (isAdminRole) _uiState.value.activeRole else UserRole.fromKey(account.role)
                _uiState.update { state ->
                    val safeTab = if (state.activeTab == MainTab.ADMIN && !isAdminRole) MainTab.FEED else state.activeTab
                    state.copy(
                        accountRoleRaw = account.role,
                        activeRole = displayRole,
                        roleSelected = true,
                        selectedCity = if (isAdminRole) {
                            account.selectedCity.ifBlank { ALL_CITIES_LABEL }
                        } else {
                            account.selectedCity.takeIf { it.isNotBlank() && it != ALL_CITIES_LABEL } ?: "Bettiah"
                        },
                        userDisplayName = account.displayName.ifBlank { state.userDisplayName },
                        activeTab = safeTab,
                        isLoading = false,
                    )
                }
                bindRoleScopedStreams(isAdminRole)
            } else {
                _uiState.update {
                    it.copy(
                        accountRoleRaw = "",
                        roleSelected = false,
                        activeTab = MainTab.FEED,
                        isLoading = false,
                    )
                }
                bindRoleScopedStreams(false)
            }
        }

        repository.observeCities(uid).collectSafely("cities") { list ->
            _uiState.update { state ->
                val validCity = if (
                    state.selectedCity == ALL_CITIES_LABEL ||
                    list.isEmpty() ||
                    list.any { it.name.equals(state.selectedCity, true) }
                ) {
                    state.selectedCity
                } else {
                    list.firstOrNull { it.active }?.name ?: ALL_CITIES_LABEL
                }
                state.copy(cities = list, selectedCity = validCity)
            }
        }

        repository.observeCategories(uid).collectSafely("categories") { list ->
            _uiState.update { it.copy(categories = list) }
        }

        repository.observeSettings(uid).collectSafely("settings") { settings ->
            _uiState.update { it.copy(settings = settings) }
        }

        repository.observeNotifications(uid).collectSafely("notifications") { list ->
            _uiState.update { it.copy(notifications = list) }
        }

        repository.observeMyCreatorProfile(uid).collectSafely("my_creator") { profile ->
            _uiState.update { it.copy(myCreatorProfile = profile) }
        }

        repository.observeMyShopProfile(uid).collectSafely("my_shop") { profile ->
            _uiState.update { it.copy(myShopProfile = profile) }
        }

        repository.observePrivateContact(uid).collectSafely("private_contact") { contact ->
            _uiState.update { it.copy(myPrivateContact = contact) }
        }
    }

    private fun bindRoleScopedStreams(isAdmin: Boolean) {
        if (activePrivilegeMode == isAdmin) return
        activePrivilegeMode = isAdmin
        roleScopedJobs.forEach { it.cancel() }
        roleScopedJobs.clear()

        val uid = currentUserId
        if (isAdmin) {
            viewModelScope.launch { repository.ensureAdminDefaults() }
            roleScopedJobs += repository.observeAllCreatorsForAdmin(uid).collectSafely("all_creators") { list ->
                _uiState.update { it.copy(creators = list) }
            }
            roleScopedJobs += repository.observeAllShopsForAdmin(uid).collectSafely("all_shops") { list ->
                _uiState.update { it.copy(shops = list) }
            }
            roleScopedJobs += repository.observeAllPrivateContactsForAdmin(uid).collectSafely("all_contacts") { map ->
                _uiState.update { it.copy(adminPrivateContacts = map) }
            }
        } else {
            _uiState.update { it.copy(adminPrivateContacts = emptyMap()) }
            roleScopedJobs += repository.observeApprovedCreators(uid).collectSafely("creators") { list ->
                _uiState.update { it.copy(creators = list) }
            }
            roleScopedJobs += repository.observeApprovedShops(uid).collectSafely("shops") { list ->
                _uiState.update { it.copy(shops = list) }
            }
        }

        roleScopedJobs += repository.observeMyChats(uid, isAdmin).collectSafely("chats") { list ->
            _uiState.update { it.copy(chats = list) }
        }
        roleScopedJobs += repository.observeUnlockRequests(uid, isAdmin).collectSafely("unlockRequests") { list ->
            _uiState.update { it.copy(unlockRequests = list) }
        }
    }

    // --- NAVIGATION & FILTERS ---

    fun selectTab(tab: MainTab) {
        if (tab == MainTab.ADMIN && !_uiState.value.isAdmin) {
            _uiState.update { it.copy(activeTab = MainTab.FEED, openChatId = null, contactWarning = null) }
            return
        }
        _uiState.update { it.copy(activeTab = tab, openChatId = null, contactWarning = null) }
    }

    fun selectCity(city: String) {
        _uiState.update { it.copy(selectedCity = city) }
        if (_uiState.value.roleSelected) {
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
        if (state.isAdmin) {
            // Admin switches feed preview role locally without overwriting Firestore role == "admin".
            _uiState.update {
                it.copy(
                    activeRole = role,
                    selectedCategory = ALL_CATEGORIES_LABEL,
                    snackbarMessage = "Admin previewing ${role.displayLabel} feed",
                )
            }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            repository.upsertUserAccount(name, role, state.selectedCity)
                .onSuccess {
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

    // --- ON-DEVICE IMAGE COMPRESSION (80-120KB JPEG) ---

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
        )
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            repository.saveCreatorProfileAndContact(profile, phone, socialUrl, viewsScreenshotBase64)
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
        )
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            repository.saveShopProfileAndContact(profile, phone, socialUrl)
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

    // --- DEAL CHAT & MANUAL UPI PROOF WORKFLOW ---

    fun hireCreator(creator: CreatorProfile) {
        val state = _uiState.value
        val dealTitle = "Hire ${creator.displayName} · ${creator.category}"
        viewModelScope.launch {
            repository.startOrOpenDealChat(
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
        viewModelScope.launch {
            repository.startOrOpenDealChat(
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
        val isAdmin = _uiState.value.isAdmin
        _uiState.update {
            it.copy(
                openChatId = chatId,
                activeTab = MainTab.CHATS,
                contactWarning = null,
                activeMessages = emptyList(),
            )
        }
        messagesJob = repository.observeMessages(chatId, currentUserId, isAdmin)
            .collectSafely("messages") { msgs ->
                _uiState.update { it.copy(activeMessages = msgs) }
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
        val safeAsAdmin = asAdmin && state.isAdmin

        val filter = if (!chat.unlocked && !safeAsAdmin) ContactFilter.inspect(text) else ContactFilter.FilterResult(false)
        if (filter.containsBlockedContact) {
            _uiState.update {
                it.copy(
                    contactWarning = "Blocked: ${filter.reason}. Do not share @usernames or 10-digit phone numbers while chat is locked."
                )
            }
            return
        }

        val senderRole = if (safeAsAdmin) "admin" else state.activeRole.key
        val senderName = if (safeAsAdmin) "CityCollab Admin" else state.userDisplayName
        viewModelScope.launch {
            repository.sendChatMessage(chat, senderName, senderRole, text, false)
                .onSuccess { _uiState.update { it.copy(contactWarning = null) } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message ?: "Message failed") } }
        }
    }

    fun submitPaymentProofUnlock(
        chat: DealChat,
        utrNumber: String,
        screenshotBase64: String?,
    ) {
        val cleanUtr = utrNumber.filter(Char::isDigit).take(12)
        val hasUtr = cleanUtr.length == 12
        val hasScreenshot = !screenshotBase64.isNullOrBlank() && screenshotBase64.length >= 100
        if (!hasUtr && !hasScreenshot) {
            _uiState.update {
                it.copy(errorMessage = "Upload a payment screenshot or enter a valid 12-digit UTR number.")
            }
            return
        }
        val state = _uiState.value
        val fee = state.settings.unlockFee
        viewModelScope.launch {
            repository.submitPaymentProofUnlockRequest(
                chat = chat,
                requesterName = state.userDisplayName,
                requesterRole = state.activeRole,
                utrNumber = cleanUtr,
                screenshotBase64 = screenshotBase64,
                amount = fee,
            ).onSuccess {
                _uiState.update {
                    it.copy(
                        snackbarMessage = "Proof submitted! Direct chat stays locked until Admin verifies ₹$fee in bank/PhonePe."
                    )
                }
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = err.message ?: "Failed to submit payment proof") }
            }
        }
    }

    // --- ADMIN CONTROLS (Guarded by state.isAdmin) ---

    fun getPrivateContactForAdmin(userId: String): PrivateContact? =
        if (_uiState.value.isAdmin) _uiState.value.adminPrivateContacts[userId] else null

    fun approveOrRejectCreator(profile: CreatorProfile, approve: Boolean) {
        if (!_uiState.value.isAdmin) return
        val status = if (approve) "approved" else "rejected"
        viewModelScope.launch {
            repository.setCreatorApproval(profile.id, approve, status)
                .onSuccess {
                    _uiState.update {
                        it.copy(snackbarMessage = if (approve) "Approved with Green Tick!" else "Profile rejected.")
                    }
                }.onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun approveOrRejectShop(profile: ShopProfile, approve: Boolean) {
        if (!_uiState.value.isAdmin) return
        val status = if (approve) "approved" else "rejected"
        viewModelScope.launch {
            repository.setShopApproval(profile.id, approve, status)
                .onSuccess {
                    _uiState.update {
                        it.copy(snackbarMessage = if (approve) "Shop approved with Green Tick!" else "Shop rejected.")
                    }
                }.onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun addOrUpdateCity(existingId: String?, name: String, active: Boolean) {
        if (!_uiState.value.isAdmin) return
        val clean = name.trim()
        if (clean.isEmpty()) return
        val order = (_uiState.value.cities.size + 1).toLong()
        viewModelScope.launch {
            repository.saveCity(existingId, clean, active, order)
                .onSuccess { _uiState.update { it.copy(snackbarMessage = "City '$clean' saved to Firestore!") } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun toggleCityActive(city: CityItem) {
        addOrUpdateCity(city.id, city.name, !city.active)
    }

    fun deleteCity(city: CityItem) {
        if (!_uiState.value.isAdmin) return
        viewModelScope.launch {
            repository.deleteCity(city.id)
                .onSuccess { _uiState.update { it.copy(snackbarMessage = "Deleted ${city.name}") } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun addOrUpdateCategory(existingId: String?, name: String, active: Boolean) {
        if (!_uiState.value.isAdmin) return
        val clean = name.trim()
        if (clean.isEmpty()) return
        val order = (_uiState.value.categories.size + 1).toLong()
        viewModelScope.launch {
            repository.saveCategory(existingId, clean, active, order)
                .onSuccess { _uiState.update { it.copy(snackbarMessage = "Category '$clean' saved!") } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun toggleCategoryActive(cat: CategoryItem) {
        addOrUpdateCategory(cat.id, cat.name, !cat.active)
    }

    fun deleteCategory(cat: CategoryItem) {
        if (!_uiState.value.isAdmin) return
        viewModelScope.launch {
            repository.deleteCategory(cat.id)
                .onSuccess { _uiState.update { it.copy(snackbarMessage = "Deleted ${cat.name}") } }
                .onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun toggleDirectChatUnlock(chat: DealChat, unlock: Boolean, requestId: String? = null) {
        if (!_uiState.value.isAdmin) return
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

        viewModelScope.launch {
            repository.toggleChatUnlock(chat, unlock, creatorSummary, shopSummary, requestId)
                .onSuccess {
                    _uiState.update {
                        it.copy(snackbarMessage = if (unlock) "Approved & direct chat unlocked!" else "Direct chat locked.")
                    }
                }.onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun sendBroadcast(title: String, body: String, targetCity: String, targetRole: String) {
        if (!_uiState.value.isAdmin) return
        if (title.isBlank() || body.isBlank()) {
            _uiState.update { it.copy(errorMessage = "Enter notification title and message.") }
            return
        }
        viewModelScope.launch {
            repository.sendBroadcastNotification(title, body, targetCity, targetRole)
                .onSuccess {
                    _uiState.update { it.copy(snackbarMessage = "Broadcast sent to Firestore & FCM hook ready!") }
                }.onFailure { err -> _uiState.update { it.copy(errorMessage = err.message) } }
        }
    }

    fun saveSettings(
        unlockFee: Long,
        upiId: String,
        displayName: String,
        refundPolicy: String,
        qrCodeBase64: String?,
        fcmEnabled: Boolean,
    ) {
        if (!_uiState.value.isAdmin) return
        if (upiId.trim().length < 3) {
            _uiState.update { it.copy(errorMessage = "Please enter a valid Admin UPI ID.") }
            return
        }
        viewModelScope.launch {
            repository.saveAppSettings(
                unlockFee = unlockFee.coerceIn(0L, 10000L),
                upiId = upiId.trim(),
                adminDisplayName = displayName.trim().ifBlank { "CityCollab" },
                refundPolicyText = refundPolicy.trim().ifBlank { "₹${unlockFee} Unlock · Refund Guarantee if creator cancels" },
                qrCodeBase64 = qrCodeBase64,
                fcmEnabled = fcmEnabled,
            ).onSuccess {
                _uiState.update { it.copy(snackbarMessage = "settings/app saved to Firestore!") }
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = err.message) }
            }
        }
    }
}
