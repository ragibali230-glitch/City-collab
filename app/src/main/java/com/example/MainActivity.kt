package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AdminPanelSettings
import androidx.compose.material.icons.outlined.ChatBubbleOutline
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.rounded.AdminPanelSettings
import androidx.compose.material.icons.rounded.ChatBubble
import androidx.compose.material.icons.rounded.Explore
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.credentials.CredentialManager
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.auth.signOutUser
import com.example.data.CityCollabRepository
import com.example.ui.components.CityPickerBottomSheet
import com.example.ui.screens.AdminDashboardScreen
import com.example.ui.screens.AlertsScreen
import com.example.ui.screens.AuthScreen
import com.example.ui.screens.ChatsScreen
import com.example.ui.screens.FeedScreen
import com.example.ui.screens.ProfileScreen
import com.example.ui.screens.RoleSelectionScreen
import com.example.ui.theme.CityCollabTheme
import com.example.ui.theme.EmeraldDeep
import com.example.ui.theme.EmeraldSoft
import com.example.ui.theme.PureWhite
import com.example.ui.theme.Slate500
import com.example.viewmodel.CityCollabViewModel
import com.example.viewmodel.MainTab
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            CityCollabTheme {
                CityCollabRoot()
            }
        }
    }
}

@Composable
private fun CityCollabRoot() {
    var currentUser by remember { mutableStateOf(Firebase.auth.currentUser) }
    var isDemoMode by remember { mutableStateOf(false) }

    DisposableEffect(Unit) {
        val listener = FirebaseAuth.AuthStateListener { auth ->
            currentUser = auth.currentUser
            if (auth.currentUser != null) isDemoMode = false
        }
        Firebase.auth.addAuthStateListener(listener)
        onDispose { Firebase.auth.removeAuthStateListener(listener) }
    }

    val user = currentUser
    when {
        user != null -> {
            val uid = user.uid
            key(uid) {
                AuthenticatedAppShell(
                    isDemoMode = false,
                    userId = uid,
                    displayName = user.displayName.orEmpty(),
                    email = user.email.orEmpty(),
                    isEmailVerified = user.isEmailVerified,
                    onExitDemo = { },
                )
            }
        }
        isDemoMode -> {
            key("demo_session") {
                AuthenticatedAppShell(
                    isDemoMode = true,
                    userId = "demo_session",
                    displayName = "Demo Fashion Store",
                    email = "",
                    isEmailVerified = false,
                    onExitDemo = { isDemoMode = false },
                )
            }
        }
        else -> {
            AuthScreen(
                onAuthSuccess = { currentUser = Firebase.auth.currentUser },
                onEnterDemoMode = { isDemoMode = true },
            )
        }
    }
}

@Composable
private fun AuthenticatedAppShell(
    isDemoMode: Boolean,
    userId: String,
    displayName: String,
    email: String,
    isEmailVerified: Boolean,
    onExitDemo: () -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }

    val vm: CityCollabViewModel = viewModel(
        key = userId,
        factory = viewModelFactory {
            initializer {
                val app = checkNotNull(this[APPLICATION_KEY])
                val repo = if (isDemoMode) {
                    null
                } else {
                    val dbId = app.getString(R.string.firestore_database_id)
                    CityCollabRepository(FirebaseFirestore.getInstance(dbId))
                }
                CityCollabViewModel(
                    repository = repo,
                    isDemoMode = isDemoMode,
                    currentUserId = userId,
                    userDisplayName = displayName,
                    userEmail = email,
                    isEmailVerified = isEmailVerified,
                )
            }
        },
    )

    val state by vm.uiState.collectAsStateWithLifecycle()
    val snackbarHostState = remember { SnackbarHostState() }
    var showCitySheet by remember { mutableStateOf(false) }

    LaunchedEffect(state.snackbarMessage) {
        state.snackbarMessage?.let { msg ->
            snackbarHostState.showSnackbar(msg)
            vm.clearSnackbar()
        }
    }
    LaunchedEffect(state.errorMessage) {
        state.errorMessage?.let { msg ->
            snackbarHostState.showSnackbar(msg)
            vm.clearError()
        }
    }

    if (!state.roleSelected) {
        RoleSelectionScreen(
            displayName = state.userDisplayName,
            onSelectRole = { role -> vm.chooseRole(role) },
        )
        return
    }

    val navItems = buildList {
        add(Triple(MainTab.FEED, "Explore", Icons.Rounded.Explore to Icons.Outlined.Explore))
        add(Triple(MainTab.CHATS, "Chats", Icons.Rounded.ChatBubble to Icons.Outlined.ChatBubbleOutline))
        add(Triple(MainTab.ALERTS, "Alerts", Icons.Rounded.Notifications to Icons.Outlined.Notifications))
        add(Triple(MainTab.PROFILE, "Profile", Icons.Rounded.Person to Icons.Outlined.Person))
        if (state.isAdmin) {
            add(Triple(MainTab.ADMIN, "Admin", Icons.Rounded.AdminPanelSettings to Icons.Outlined.AdminPanelSettings))
        }
    }

    Scaffold(
        snackbarHost = { SnackbarHost(snackbarHostState) },
        bottomBar = {
            NavigationBar(containerColor = PureWhite) {
                navItems.forEach { (tab, label, icons) ->
                    val selected = state.activeTab == tab
                    NavigationBarItem(
                        selected = selected,
                        onClick = { vm.selectTab(tab) },
                        icon = {
                            if (tab == MainTab.ADMIN && state.totalPendingAdminCount > 0) {
                                BadgedBox(badge = { Badge { Text(state.totalPendingAdminCount.toString()) } }) {
                                    Icon(if (selected) icons.first else icons.second, contentDescription = label)
                                }
                            } else {
                                Icon(if (selected) icons.first else icons.second, contentDescription = label)
                            }
                        },
                        label = { Text(label) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = EmeraldDeep,
                            selectedTextColor = EmeraldDeep,
                            indicatorColor = EmeraldSoft,
                            unselectedIconColor = Slate500,
                            unselectedTextColor = Slate500,
                        ),
                        modifier = Modifier.testTag("nav_${tab.name.lowercase()}"),
                    )
                }
            }
        },
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(bottom = innerPadding.calculateBottomPadding()),
        ) {
            when (state.activeTab) {
                MainTab.FEED -> FeedScreen(
                    state = state,
                    onOpenCityPicker = { showCitySheet = true },
                    onSelectCategory = vm::selectCategory,
                    onSearchChange = vm::updateSearchQuery,
                    onHireCreator = vm::hireCreator,
                    onApplyShop = vm::applyToShop,
                    onQuickSwitchDemoRole = { role -> vm.chooseRole(role) },
                )
                MainTab.CHATS -> ChatsScreen(
                    state = state,
                    onOpenChat = vm::openChat,
                    onCloseChat = vm::closeChat,
                    onSendMessage = vm::sendMessage,
                    onSubmitUtr = vm::submitUtrUnlock,
                    onDismissWarning = vm::clearContactWarning,
                )
                MainTab.ALERTS -> AlertsScreen(state = state)
                MainTab.PROFILE -> ProfileScreen(
                    state = state,
                    onSwitchRole = { role -> vm.chooseRole(role) },
                    onPickAndCompressImage = { uri, onReady ->
                        vm.compressSelectedImage(context, uri, onReady)
                    },
                    onSaveCreator = vm::saveCreatorProfile,
                    onSaveShop = vm::saveShopProfile,
                    onSignOut = {
                        if (isDemoMode) onExitDemo()
                        else signOutUser(credentialManager, scope)
                    },
                )
                MainTab.ADMIN -> AdminDashboardScreen(
                    state = state,
                    getPrivateContact = vm::getPrivateContactForAdmin,
                    onApproveCreator = vm::approveOrRejectCreator,
                    onApproveShop = vm::approveOrRejectShop,
                    onAddCity = { name -> vm.addOrUpdateCity(null, name, true) },
                    onToggleCity = vm::toggleCityActive,
                    onDeleteCity = vm::deleteCity,
                    onAddCategory = { name -> vm.addOrUpdateCategory(null, name, true) },
                    onToggleCategory = vm::toggleCategoryActive,
                    onDeleteCategory = vm::deleteCategory,
                    onToggleChatUnlock = vm::toggleDirectChatUnlock,
                    onOpenChat = vm::openChat,
                    onSendBroadcast = vm::sendBroadcast,
                    onSaveSettings = vm::saveSettings,
                )
            }
        }
    }

    if (showCitySheet) {
        CityPickerBottomSheet(
            cities = state.cities,
            selectedCity = state.selectedCity,
            onSelectCity = vm::selectCity,
            onDismiss = { showCitySheet = false },
        )
    }
}
