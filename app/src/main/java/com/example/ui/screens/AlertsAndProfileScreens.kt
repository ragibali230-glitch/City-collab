package com.example.ui.screens

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Logout
import androidx.compose.material.icons.rounded.AddPhotoAlternate
import androidx.compose.material.icons.rounded.Campaign
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material.icons.rounded.Storefront
import androidx.compose.material.icons.rounded.Videocam
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.example.data.CityNotification
import com.example.data.UserRole
import com.example.ui.components.AvatarCircle
import com.example.ui.components.StatusPill
import com.example.ui.components.VerifiedGreenBadge
import com.example.ui.theme.EmeraldContainer
import com.example.ui.theme.EmeraldDark
import com.example.ui.theme.EmeraldDeep
import com.example.ui.theme.EmeraldPrimary
import com.example.ui.theme.EmeraldSoft
import com.example.ui.theme.PureWhite
import com.example.ui.theme.RoseAlert
import com.example.ui.theme.RoseBorder
import com.example.ui.theme.Slate100
import com.example.ui.theme.Slate200
import com.example.ui.theme.Slate400
import com.example.ui.theme.Slate50
import com.example.ui.theme.Slate500
import com.example.ui.theme.Slate600
import com.example.ui.theme.Slate900
import com.example.util.ImageCompressor
import com.example.viewmodel.CityCollabUiState

@Composable
fun AlertsScreen(state: CityCollabUiState) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Slate50),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Slate900)
                .statusBarsPadding()
                .padding(horizontal = 20.dp, vertical = 18.dp),
        ) {
            Text(
                text = "City Alerts",
                style = MaterialTheme.typography.headlineMedium,
                color = PureWhite,
            )
            Text(
                text = "FCM-ready topic broadcasts filtered for ${state.selectedCity}",
                style = MaterialTheme.typography.bodySmall,
                color = Slate400,
            )
        }

        val alerts = state.filteredNotifications
        if (alerts.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(28.dp),
                contentAlignment = Alignment.Center,
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        imageVector = Icons.Rounded.NotificationsActive,
                        contentDescription = null,
                        tint = Slate400,
                        modifier = Modifier.size(44.dp),
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Text("No alerts for ${state.selectedCity} yet", style = MaterialTheme.typography.titleMedium, color = Slate900)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text("Admin city-wise broadcasts appear here instantly.", style = MaterialTheme.typography.bodySmall, color = Slate500)
                }
            }
        } else {
            LazyColumn(
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(alerts, key = { it.id }) { notif ->
                    AlertCard(notif = notif)
                }
            }
        }
    }
}

@Composable
private fun AlertCard(notif: CityNotification) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        color = PureWhite,
        border = BorderStroke(1.dp, Slate200),
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(EmeraldSoft),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = Icons.Rounded.Campaign,
                    contentDescription = null,
                    tint = EmeraldDark,
                    modifier = Modifier.size(22.dp),
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = notif.title,
                    style = MaterialTheme.typography.titleMedium,
                    color = Slate900,
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = notif.body,
                    style = MaterialTheme.typography.bodySmall,
                    color = Slate600,
                )
                Spacer(modifier = Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    StatusPill(text = notif.targetCity, tone = "emerald")
                    StatusPill(text = "Topic: ${notif.fcmTopic}", tone = "slate")
                }
            }
        }
    }
}

@Composable
fun ProfileScreen(
    state: CityCollabUiState,
    onSwitchRole: (UserRole) -> Unit,
    onPickAndCompressImage: (android.net.Uri, (String, Int) -> Unit) -> Unit,
    onSaveCreator: (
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
    ) -> Unit,
    onSaveShop: (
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
    ) -> Unit,
    onSignOut: () -> Unit,
) {
    val existingCreator = state.myCreatorProfile
    val existingShop = state.myShopProfile
    val existingContact = state.myPrivateContact

    var displayName by remember(state.activeRole, existingCreator, existingShop) {
        mutableStateOf(
            when (state.activeRole) {
                UserRole.CREATOR -> existingCreator?.displayName ?: state.userDisplayName
                UserRole.SHOP -> existingShop?.shopName ?: state.userDisplayName
            }
        )
    }
    var city by remember(state.activeRole, existingCreator, existingShop) {
        mutableStateOf(
            existingCreator?.city ?: existingShop?.city
                ?: state.activeCities.firstOrNull()?.name ?: "Bettiah"
        )
    }
    var category by remember(state.activeRole, existingCreator, existingShop) {
        mutableStateOf(
            when (state.activeRole) {
                UserRole.CREATOR -> existingCreator?.category ?: state.activeCategories.firstOrNull()?.name ?: "Vlog & Lifestyle"
                UserRole.SHOP -> existingShop?.category ?: state.activeCategories.firstOrNull()?.name ?: "Clothing & Fashion"
            }
        )
    }
    var bioOrTitle by remember(state.activeRole, existingCreator, existingShop) {
        mutableStateOf(
            when (state.activeRole) {
                UserRole.CREATOR -> existingCreator?.bio.orEmpty()
                UserRole.SHOP -> existingShop?.campaignTitle.orEmpty()
            }
        )
    }
    var offerText by remember(existingShop) { mutableStateOf(existingShop?.campaignOffer ?: "1 Reel + 1 Story") }
    var followersText by remember(existingCreator) { mutableStateOf(existingCreator?.followersCount?.toString() ?: "12500") }
    var viewsText by remember(existingCreator) { mutableStateOf(existingCreator?.avgViewsCount?.toString() ?: "4800") }
    var priceText by remember(state.activeRole, existingCreator, existingShop) {
        mutableStateOf(
            when (state.activeRole) {
                UserRole.CREATOR -> existingCreator?.startingPrice?.toString() ?: "500"
                UserRole.SHOP -> existingShop?.budgetAmount?.toString() ?: "800"
            }
        )
    }
    var barterFlag by remember(state.activeRole, existingCreator, existingShop) {
        mutableStateOf(
            when (state.activeRole) {
                UserRole.CREATOR -> existingCreator?.barterAccepted ?: true
                UserRole.SHOP -> existingShop?.barterOffer ?: false
            }
        )
    }
    var phone by remember(existingContact) { mutableStateOf(existingContact?.phone.orEmpty()) }
    var socialUrl by remember(existingContact) { mutableStateOf(existingContact?.socialUrl.orEmpty()) }
    var avatarBase64 by remember(state.activeRole, existingCreator, existingShop) {
        mutableStateOf(if (state.activeRole == UserRole.CREATOR) existingCreator?.avatarBase64 else existingShop?.avatarBase64)
    }
    var avatarKb by remember { mutableStateOf<Int?>(null) }
    var screenshotBase64 by remember(existingContact) { mutableStateOf(existingContact?.viewsScreenshotBase64) }
    var screenshotKb by remember { mutableStateOf<Int?>(null) }

    val avatarPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            onPickAndCompressImage(uri) { b64, kb ->
                avatarBase64 = b64
                avatarKb = kb
            }
        }
    }
    val proofPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            onPickAndCompressImage(uri) { b64, kb ->
                screenshotBase64 = b64
                screenshotKb = kb
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Slate50)
            .verticalScroll(rememberScrollState()),
    ) {
        // Header
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Slate900)
                .statusBarsPadding()
                .padding(horizontal = 20.dp, vertical = 18.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                AvatarCircle(name = displayName.ifBlank { "U" }, avatarBase64 = avatarBase64, sizeDp = 52)
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = if (state.activeRole == UserRole.CREATOR) "Creator Profile" else "Shop / Brand Profile",
                        style = MaterialTheme.typography.headlineSmall,
                        color = PureWhite,
                    )
                    Text(
                        text = if (state.isDemoMode) "Interactive Demo Account" else state.userEmail.ifBlank { "Signed in with Google" },
                        style = MaterialTheme.typography.bodySmall,
                        color = Slate400,
                    )
                }
            }
            Spacer(modifier = Modifier.height(12.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = state.activeRole == UserRole.SHOP,
                    onClick = { onSwitchRole(UserRole.SHOP) },
                    leadingIcon = { Icon(Icons.Rounded.Storefront, null, modifier = Modifier.size(16.dp)) },
                    label = { Text("Shop Mode") },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = EmeraldPrimary,
                        selectedLabelColor = PureWhite,
                        selectedLeadingIconColor = PureWhite,
                        containerColor = Slate100.copy(alpha = 0.14f),
                        labelColor = PureWhite,
                        iconColor = Slate400,
                    ),
                )
                FilterChip(
                    selected = state.activeRole == UserRole.CREATOR,
                    onClick = { onSwitchRole(UserRole.CREATOR) },
                    leadingIcon = { Icon(Icons.Rounded.Videocam, null, modifier = Modifier.size(16.dp)) },
                    label = { Text("Creator Mode") },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = EmeraldPrimary,
                        selectedLabelColor = PureWhite,
                        selectedLeadingIconColor = PureWhite,
                        containerColor = Slate100.copy(alpha = 0.14f),
                        labelColor = PureWhite,
                        iconColor = Slate400,
                    ),
                )
            }
        }

        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // Current Approval Status Card
            val approved = if (state.activeRole == UserRole.CREATOR) existingCreator?.approved == true else existingShop?.approved == true
            val status = if (state.activeRole == UserRole.CREATOR) existingCreator?.approvalStatus else existingShop?.approvalStatus
            if (status != null) {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = if (approved) EmeraldSoft else PureWhite,
                    border = BorderStroke(1.dp, if (approved) EmeraldContainer else Slate200),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        if (approved) {
                            VerifiedGreenBadge("Green Tick Active")
                        } else {
                            StatusPill(text = status.replaceFirstChar { it.uppercase() }, tone = if (status == "rejected") "rose" else "amber")
                        }
                        Text(
                            text = if (approved) "Visible to opposite role feed." else "Admin reviews link & proof before publishing.",
                            style = MaterialTheme.typography.bodySmall,
                            color = Slate600,
                            modifier = Modifier.weight(1f),
                        )
                    }
                }
            }

            // Public Listing Fields
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = PureWhite,
                border = BorderStroke(1.dp, Slate200),
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Text(
                        text = if (state.activeRole == UserRole.CREATOR) "Public Creator Card" else "Public Shop / Campaign Card",
                        style = MaterialTheme.typography.titleMedium,
                        color = Slate900,
                    )

                    OutlinedButton(
                        onClick = {
                            avatarPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                        },
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, EmeraldPrimary),
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                    ) {
                        Icon(Icons.Rounded.AddPhotoAlternate, contentDescription = null, tint = EmeraldDark, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = if (avatarKb != null) "Photo Compressed (${avatarKb} KB)" else "Upload Profile Photo (Auto ≤120KB)",
                            color = EmeraldDeep,
                        )
                    }

                    OutlinedTextField(
                        value = displayName,
                        onValueChange = { displayName = it },
                        label = { Text(if (state.activeRole == UserRole.CREATOR) "Creator Display Name" else "Shop / Brand Name") },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    Text("Select City", style = MaterialTheme.typography.labelMedium, color = Slate600)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(state.activeCities, key = { it.id }) { item ->
                            FilterChip(
                                selected = city.equals(item.name, true),
                                onClick = { city = item.name },
                                label = { Text(item.name) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = EmeraldPrimary,
                                    selectedLabelColor = PureWhite,
                                ),
                            )
                        }
                    }

                    Text("Select Category", style = MaterialTheme.typography.labelMedium, color = Slate600)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(state.activeCategories, key = { it.id }) { item ->
                            FilterChip(
                                selected = category.equals(item.name, true),
                                onClick = { category = item.name },
                                label = { Text(item.name) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = Slate900,
                                    selectedLabelColor = PureWhite,
                                ),
                            )
                        }
                    }

                    OutlinedTextField(
                        value = bioOrTitle,
                        onValueChange = { bioOrTitle = it },
                        label = { Text(if (state.activeRole == UserRole.CREATOR) "Short Bio & Niche" else "Campaign Title (e.g. Store Opening)") },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    if (state.activeRole == UserRole.CREATOR) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(
                                value = followersText,
                                onValueChange = { followersText = it.filter(Char::isDigit) },
                                label = { Text("Followers") },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                singleLine = true,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.weight(1f),
                            )
                            OutlinedTextField(
                                value = viewsText,
                                onValueChange = { viewsText = it.filter(Char::isDigit) },
                                label = { Text("Avg Views") },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                singleLine = true,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.weight(1f),
                            )
                        }
                    } else {
                        OutlinedTextField(
                            value = offerText,
                            onValueChange = { offerText = it },
                            label = { Text("Deliverables (e.g. 1 Reel + 1 Story)") },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }

                    OutlinedTextField(
                        value = priceText,
                        onValueChange = { priceText = it.filter(Char::isDigit) },
                        label = { Text(if (state.activeRole == UserRole.CREATOR) "Starting Rate (₹)" else "Budget Amount (₹)") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Text(
                            text = if (state.activeRole == UserRole.CREATOR) "Barter Accepted" else "Free Product Barter Offer",
                            style = MaterialTheme.typography.bodyMedium,
                            color = Slate900,
                        )
                        Switch(
                            checked = barterFlag,
                            onCheckedChange = { barterFlag = it },
                            colors = SwitchDefaults.colors(checkedTrackColor = EmeraldPrimary),
                        )
                    }
                }
            }

            // Private Admin-Only Contact Vault
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = PureWhite,
                border = BorderStroke(1.dp, EmeraldContainer),
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Rounded.Lock, contentDescription = null, tint = EmeraldDark, modifier = Modifier.size(18.dp))
                        Text(
                            text = "Private Admin-Only Verification Vault",
                            style = MaterialTheme.typography.titleSmall,
                            color = EmeraldDeep,
                        )
                    }
                    Text(
                        text = "Phone/WhatsApp & real social URL are strictly hidden from public listings and visible ONLY to Admin.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Slate600,
                    )
                    OutlinedTextField(
                        value = phone,
                        onValueChange = { phone = it },
                        label = { Text("Phone / WhatsApp Number") },
                        placeholder = { Text("+91 98XXXXXXXX") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = socialUrl,
                        onValueChange = { socialUrl = it },
                        label = { Text("Instagram / YouTube URL") },
                        placeholder = { Text("https://instagram.com/yourhandle") },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    if (state.activeRole == UserRole.CREATOR) {
                        OutlinedButton(
                            onClick = {
                                proofPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                            },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth().height(48.dp),
                        ) {
                            Icon(
                                imageVector = if (screenshotBase64 != null) Icons.Rounded.CheckCircle else Icons.Rounded.AddPhotoAlternate,
                                contentDescription = null,
                                tint = EmeraldDark,
                                modifier = Modifier.size(18.dp),
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = when {
                                    screenshotKb != null -> "Views Proof Attached (${screenshotKb} KB)"
                                    screenshotBase64 != null -> "Views Proof Uploaded (Tap to replace)"
                                    else -> "Attach Views Screenshot Proof"
                                },
                                color = Slate900,
                            )
                        }
                        val proofBmp = remember(screenshotBase64) { ImageCompressor.decodeBase64ToBitmap(screenshotBase64) }
                        if (proofBmp != null) {
                            Image(
                                bitmap = proofBmp.asImageBitmap(),
                                contentDescription = "Views proof preview",
                                contentScale = ContentScale.Crop,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(120.dp)
                                    .clip(RoundedCornerShape(12.dp)),
                            )
                        }
                    }
                }
            }

            Button(
                onClick = {
                    if (state.activeRole == UserRole.CREATOR) {
                        onSaveCreator(
                            displayName,
                            city,
                            category,
                            bioOrTitle,
                            followersText.toLongOrNull() ?: 0L,
                            viewsText.toLongOrNull() ?: 0L,
                            priceText.toLongOrNull() ?: 500L,
                            barterFlag,
                            phone,
                            socialUrl,
                            avatarBase64,
                            screenshotBase64,
                        )
                    } else {
                        onSaveShop(
                            displayName,
                            city,
                            category,
                            bioOrTitle,
                            offerText,
                            priceText.toLongOrNull() ?: 800L,
                            barterFlag,
                            phone,
                            socialUrl,
                            avatarBase64,
                        )
                    }
                },
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .testTag("save_profile_button"),
            ) {
                Text("Submit for Green Tick Verification", style = MaterialTheme.typography.titleMedium)
            }

            OutlinedButton(
                onClick = onSignOut,
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, RoseBorder),
                colors = ButtonDefaults.outlinedButtonColors(contentColor = RoseAlert),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp)
                    .testTag("sign_out_button"),
            ) {
                Icon(Icons.AutoMirrored.Rounded.Logout, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text(if (state.isDemoMode) "Exit Demo Mode" else "Sign Out")
            }

            Spacer(modifier = Modifier.height(16.dp))
        }
    }
}
