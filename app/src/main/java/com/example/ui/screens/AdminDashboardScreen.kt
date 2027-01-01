package com.example.ui.screens

import android.net.Uri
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.AddPhotoAlternate
import androidx.compose.material.icons.rounded.AdminPanelSettings
import androidx.compose.material.icons.rounded.Campaign
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Link
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.LockOpen
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material.icons.rounded.Phone
import androidx.compose.material.icons.rounded.QrCode2
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.ALL_CITIES_LABEL
import com.example.data.CategoryItem
import com.example.data.CityItem
import com.example.data.CreatorProfile
import com.example.data.DealChat
import com.example.data.PrivateContact
import com.example.data.ShopProfile
import com.example.ui.components.StatusPill
import com.example.ui.components.VerifiedGreenBadge
import com.example.ui.theme.EmeraldContainer
import com.example.ui.theme.EmeraldDark
import com.example.ui.theme.EmeraldDeep
import com.example.ui.theme.EmeraldPrimary
import com.example.ui.theme.PureWhite
import com.example.ui.theme.RoseAlert
import com.example.ui.theme.RoseBorder
import com.example.ui.theme.Slate100
import com.example.ui.theme.Slate200
import com.example.ui.theme.Slate50
import com.example.ui.theme.Slate500
import com.example.ui.theme.Slate600
import com.example.ui.theme.Slate900
import com.example.util.ImageCompressor
import com.example.viewmodel.CityCollabUiState

@Composable
fun AdminDashboardScreen(
    state: CityCollabUiState,
    getPrivateContact: (String) -> PrivateContact?,
    onPickAndCompressImage: (Uri, (String, Int) -> Unit) -> Unit,
    onApproveCreator: (CreatorProfile, Boolean) -> Unit,
    onApproveShop: (ShopProfile, Boolean) -> Unit,
    onAddCity: (String) -> Unit,
    onToggleCity: (CityItem) -> Unit,
    onDeleteCity: (CityItem) -> Unit,
    onAddCategory: (String) -> Unit,
    onToggleCategory: (CategoryItem) -> Unit,
    onDeleteCategory: (CategoryItem) -> Unit,
    onToggleChatUnlock: (DealChat, Boolean, String?) -> Unit,
    onOpenChat: (String) -> Unit,
    onSendBroadcast: (String, String, String, String) -> Unit,
    onSaveSettings: (Long, String, String, String, String?, Boolean) -> Unit,
) {
    // Hard defense-in-depth guard: inaccessible unless Firestore users/{uid}.role === "admin".
    if (!state.isAdmin) return

    var selectedTab by remember { mutableIntStateOf(0) }
    val tabs = listOf(
        "Approvals (${state.pendingCreatorsCount + state.pendingShopsCount})",
        "Cities & Tags",
        "Unlocks (${state.pendingUnlockCount})",
        "Chats & Push",
        "Settings",
    )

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
                .padding(horizontal = 20.dp, vertical = 14.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(EmeraldPrimary),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(Icons.Rounded.AdminPanelSettings, contentDescription = "Admin", tint = PureWhite, modifier = Modifier.size(22.dp))
                }
                Column {
                    Text("Admin Dashboard", style = MaterialTheme.typography.headlineSmall, color = PureWhite)
                    Text(
                        text = "Live Firestore Admin · role === \"admin\"",
                        style = MaterialTheme.typography.labelSmall,
                        color = EmeraldContainer,
                    )
                }
            }
        }

        ScrollableTabRow(
            selectedTabIndex = selectedTab,
            containerColor = PureWhite,
            contentColor = EmeraldDeep,
            edgePadding = 12.dp,
        ) {
            tabs.forEachIndexed { index, title ->
                Tab(
                    selected = selectedTab == index,
                    onClick = { selectedTab = index },
                    text = {
                        Text(
                            text = title,
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = if (selectedTab == index) FontWeight.Bold else FontWeight.Medium,
                            maxLines = 1,
                        )
                    },
                    modifier = Modifier.testTag("admin_tab_$index"),
                )
            }
        }

        when (selectedTab) {
            0 -> AdminApprovalsTab(state, getPrivateContact, onApproveCreator, onApproveShop)
            1 -> AdminCitiesCategoriesTab(state, onAddCity, onToggleCity, onDeleteCity, onAddCategory, onToggleCategory, onDeleteCategory)
            2 -> AdminUnlocksTab(state, onToggleChatUnlock)
            3 -> AdminChatsBroadcastTab(state, onOpenChat, onSendBroadcast)
            4 -> AdminSettingsTab(state, onPickAndCompressImage, onSaveSettings)
        }
    }
}

@Composable
private fun AdminApprovalsTab(
    state: CityCollabUiState,
    getPrivateContact: (String) -> PrivateContact?,
    onApproveCreator: (CreatorProfile, Boolean) -> Unit,
    onApproveShop: (ShopProfile, Boolean) -> Unit,
) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("Creators (${state.creators.size})", style = MaterialTheme.typography.titleMedium, color = Slate900)
            Text("Private Instagram/YouTube link & phone visible ONLY here.", style = MaterialTheme.typography.bodySmall, color = Slate500)
        }
        items(state.creators, key = { "c_${it.id.ifBlank { it.userId }}" }) { creator ->
            val contact = getPrivateContact(creator.userId)
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = PureWhite,
                border = BorderStroke(1.dp, if (creator.approved) EmeraldContainer else Slate200),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(creator.displayName, style = MaterialTheme.typography.titleMedium, color = Slate900)
                            Text("${creator.city} · ${creator.category} · ${creator.followersLabel} / ${creator.avgViewsLabel}", style = MaterialTheme.typography.labelSmall, color = Slate500)
                        }
                        if (creator.approved) VerifiedGreenBadge("Admin Approved") else StatusPill(creator.approvalStatus.uppercase(), if (creator.approvalStatus == "rejected") "rose" else "amber")
                    }
                    if (contact != null) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Surface(shape = RoundedCornerShape(10.dp), color = Slate100, modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Icon(Icons.Rounded.Phone, null, tint = EmeraldDark, modifier = Modifier.size(14.dp))
                                    Text(contact.phone, style = MaterialTheme.typography.labelSmall, color = Slate900)
                                }
                                if (contact.socialUrl.isNotBlank()) {
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Icon(Icons.Rounded.Link, null, tint = EmeraldDark, modifier = Modifier.size(14.dp))
                                        Text(contact.socialUrl, style = MaterialTheme.typography.labelSmall, color = EmeraldDeep, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    }
                                }
                                val proofBmp = remember(contact.viewsScreenshotBase64) { ImageCompressor.decodeBase64ToBitmap(contact.viewsScreenshotBase64) }
                                if (proofBmp != null) {
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Image(
                                        bitmap = proofBmp.asImageBitmap(),
                                        contentDescription = "Views proof",
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier.fillMaxWidth().height(90.dp).clip(RoundedCornerShape(8.dp)),
                                    )
                                }
                            }
                        }
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = { onApproveCreator(creator, true) },
                            colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.weight(1f).height(48.dp).testTag("approve_creator_${creator.id}"),
                        ) {
                            Icon(Icons.Rounded.Check, null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Approve ✓")
                        }
                        OutlinedButton(
                            onClick = { onApproveCreator(creator, false) },
                            border = BorderStroke(1.dp, RoseBorder),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = RoseAlert),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.weight(0.7f).height(48.dp),
                        ) {
                            Icon(Icons.Rounded.Close, null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Reject")
                        }
                    }
                }
            }
        }

        item {
            Spacer(modifier = Modifier.height(6.dp))
            Text("Shops & Campaigns (${state.shops.size})", style = MaterialTheme.typography.titleMedium, color = Slate900)
        }
        items(state.shops, key = { "s_${it.id.ifBlank { it.userId }}" }) { shop ->
            val contact = getPrivateContact(shop.userId)
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = PureWhite,
                border = BorderStroke(1.dp, if (shop.approved) EmeraldContainer else Slate200),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(shop.shopName, style = MaterialTheme.typography.titleMedium, color = Slate900)
                            Text("${shop.campaignTitle} · ${shop.city} · ${shop.budgetLabel}", style = MaterialTheme.typography.labelSmall, color = Slate500)
                        }
                        if (shop.approved) VerifiedGreenBadge("Admin Approved") else StatusPill(shop.approvalStatus.uppercase(), if (shop.approvalStatus == "rejected") "rose" else "amber")
                    }
                    if (contact != null) {
                        Spacer(modifier = Modifier.height(6.dp))
                        Text("Private: ${contact.phone} · ${contact.socialUrl}", style = MaterialTheme.typography.labelSmall, color = Slate600, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = { onApproveShop(shop, true) },
                            colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.weight(1f).height(48.dp).testTag("approve_shop_${shop.id}"),
                        ) {
                            Text("Approve ✓")
                        }
                        OutlinedButton(
                            onClick = { onApproveShop(shop, false) },
                            border = BorderStroke(1.dp, RoseBorder),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = RoseAlert),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.weight(0.7f).height(48.dp),
                        ) {
                            Text("Reject")
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AdminCitiesCategoriesTab(
    state: CityCollabUiState,
    onAddCity: (String) -> Unit,
    onToggleCity: (CityItem) -> Unit,
    onDeleteCity: (CityItem) -> Unit,
    onAddCategory: (String) -> Unit,
    onToggleCategory: (CategoryItem) -> Unit,
    onDeleteCategory: (CategoryItem) -> Unit,
) {
    var newCity by remember { mutableStateOf("") }
    var newCategory by remember { mutableStateOf("") }

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item {
            Text("Unlimited Cities", style = MaterialTheme.typography.titleMedium, color = Slate900)
            Spacer(modifier = Modifier.height(6.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(
                    value = newCity,
                    onValueChange = { newCity = it },
                    placeholder = { Text("Add city (e.g. Muzaffarpur)") },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.weight(1f).testTag("admin_add_city_input"),
                )
                Button(
                    onClick = {
                        if (newCity.isNotBlank()) {
                            onAddCity(newCity)
                            newCity = ""
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.height(52.dp).testTag("admin_add_city_button"),
                ) {
                    Icon(Icons.Rounded.Add, contentDescription = "Add city")
                }
            }
        }
        items(state.cities, key = { "city_${it.id}" }) { city ->
            Surface(shape = RoundedCornerShape(14.dp), color = PureWhite, border = BorderStroke(1.dp, Slate200)) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(city.name, style = MaterialTheme.typography.titleSmall, color = Slate900)
                        Text(if (city.active) "Active in picker" else "Hidden", style = MaterialTheme.typography.labelSmall, color = if (city.active) EmeraldDark else Slate500)
                    }
                    Switch(
                        checked = city.active,
                        onCheckedChange = { onToggleCity(city) },
                        colors = SwitchDefaults.colors(checkedTrackColor = EmeraldPrimary),
                    )
                    IconButton(onClick = { onDeleteCity(city) }) {
                        Icon(Icons.Rounded.Delete, contentDescription = "Delete ${city.name}", tint = RoseAlert, modifier = Modifier.size(20.dp))
                    }
                }
            }
        }

        item {
            Spacer(modifier = Modifier.height(10.dp))
            Text("Categories", style = MaterialTheme.typography.titleMedium, color = Slate900)
            Spacer(modifier = Modifier.height(6.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(
                    value = newCategory,
                    onValueChange = { newCategory = it },
                    placeholder = { Text("Add category (e.g. Fitness)") },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.weight(1f).testTag("admin_add_category_input"),
                )
                Button(
                    onClick = {
                        if (newCategory.isNotBlank()) {
                            onAddCategory(newCategory)
                            newCategory = ""
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Slate900),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.height(52.dp).testTag("admin_add_category_button"),
                ) {
                    Icon(Icons.Rounded.Add, contentDescription = "Add category")
                }
            }
        }
        items(state.categories, key = { "cat_${it.id}" }) { cat ->
            Surface(shape = RoundedCornerShape(14.dp), color = PureWhite, border = BorderStroke(1.dp, Slate200)) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(cat.name, style = MaterialTheme.typography.titleSmall, color = Slate900)
                        Text(if (cat.active) "Active chip" else "Hidden", style = MaterialTheme.typography.labelSmall, color = if (cat.active) EmeraldDark else Slate500)
                    }
                    Switch(
                        checked = cat.active,
                        onCheckedChange = { onToggleCategory(cat) },
                        colors = SwitchDefaults.colors(checkedTrackColor = EmeraldPrimary),
                    )
                    IconButton(onClick = { onDeleteCategory(cat) }) {
                        Icon(Icons.Rounded.Delete, contentDescription = "Delete ${cat.name}", tint = RoseAlert, modifier = Modifier.size(20.dp))
                    }
                }
            }
        }
    }
}

@Composable
private fun AdminUnlocksTab(
    state: CityCollabUiState,
    onToggleChatUnlock: (DealChat, Boolean, String?) -> Unit,
) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("UPI Payment Unlock Requests (unlockRequests)", style = MaterialTheme.typography.titleMedium, color = Slate900)
            Text("Verify money in your bank / PhonePe app before tapping Approve & Unlock Direct Chat.", style = MaterialTheme.typography.bodySmall, color = Slate500)
        }
        if (state.unlockRequests.isEmpty()) {
            item {
                Surface(shape = RoundedCornerShape(14.dp), color = PureWhite, border = BorderStroke(1.dp, Slate200), modifier = Modifier.fillMaxWidth()) {
                    Text("No unlock requests submitted yet.", style = MaterialTheme.typography.bodySmall, color = Slate500, modifier = Modifier.padding(18.dp))
                }
            }
        } else {
            items(state.unlockRequests, key = { it.id }) { req ->
                val matchingChat = state.chats.firstOrNull { it.id == req.chatId }
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = PureWhite,
                    border = BorderStroke(1.dp, if (req.status == "approved") EmeraldContainer else Slate200),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("${req.requesterName} → ${req.targetName}", style = MaterialTheme.typography.titleSmall, color = Slate900, modifier = Modifier.weight(1f))
                            StatusPill(
                                text = req.status.uppercase(),
                                tone = when (req.status) {
                                    "approved" -> "emerald"
                                    "rejected" -> "rose"
                                    else -> "amber"
                                },
                            )
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = buildString {
                                append("₹${req.amount} · ${req.city} · Proof: ${req.proofType.uppercase()}")
                                if (req.utrNumber.isNotBlank()) append(" · UTR: ${req.utrNumber}")
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = Slate600,
                        )
                        val shotBmp = remember(req.screenshotBase64) {
                            ImageCompressor.decodeBase64ToBitmap(req.screenshotBase64)
                        }
                        if (shotBmp != null) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Image(
                                bitmap = shotBmp.asImageBitmap(),
                                contentDescription = "Payment screenshot proof",
                                contentScale = ContentScale.Fit,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(170.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Slate100),
                            )
                        }
                        if (matchingChat != null) {
                            Spacer(modifier = Modifier.height(10.dp))
                            Button(
                                onClick = { onToggleChatUnlock(matchingChat, true, req.id) },
                                colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.fillMaxWidth().height(48.dp).testTag("unlock_approve_${req.id}"),
                            ) {
                                Icon(Icons.Rounded.LockOpen, null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Approve & Unlock Direct Chat", fontWeight = FontWeight.Bold)
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                            OutlinedButton(
                                onClick = { onToggleChatUnlock(matchingChat, false, req.id) },
                                border = BorderStroke(1.dp, RoseBorder),
                                colors = ButtonDefaults.outlinedButtonColors(contentColor = RoseAlert),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.fillMaxWidth().height(48.dp),
                            ) {
                                Icon(Icons.Rounded.Lock, null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Reject / Keep Locked")
                            }
                        }
                    }
                }
            }
        }

        item {
            Spacer(modifier = Modifier.height(8.dp))
            Text("All Deal Threads (Quick Lock / Unlock Toggle)", style = MaterialTheme.typography.titleMedium, color = Slate900)
        }
        items(state.chats, key = { "toggle_${it.id}" }) { chat ->
            Surface(shape = RoundedCornerShape(14.dp), color = PureWhite, border = BorderStroke(1.dp, Slate200)) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(chat.dealTitle, style = MaterialTheme.typography.titleSmall, color = Slate900, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(if (chat.unlocked) "Direct Chat Unlocked" else "Admin-First Locked", style = MaterialTheme.typography.labelSmall, color = if (chat.unlocked) EmeraldDark else Slate500)
                    }
                    Switch(
                        checked = chat.unlocked,
                        onCheckedChange = { onToggleChatUnlock(chat, it, null) },
                        colors = SwitchDefaults.colors(checkedTrackColor = EmeraldPrimary),
                    )
                }
            }
        }
    }
}

@Composable
private fun AdminChatsBroadcastTab(
    state: CityCollabUiState,
    onOpenChat: (String) -> Unit,
    onSendBroadcast: (String, String, String, String) -> Unit,
) {
    var title by remember { mutableStateOf("") }
    var body by remember { mutableStateOf("") }
    var targetCity by remember { mutableStateOf(ALL_CITIES_LABEL) }
    var targetRole by remember { mutableStateOf("all") }

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Surface(shape = RoundedCornerShape(18.dp), color = PureWhite, border = BorderStroke(1.dp, EmeraldContainer)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(Icons.Rounded.NotificationsActive, null, tint = EmeraldDark)
                        Text("City-Wise Notification Broadcast", style = MaterialTheme.typography.titleMedium, color = Slate900)
                    }
                    Text(
                        text = "Writes to Firestore notifications collection with FCM topic hook (e.g. city_bettiah).",
                        style = MaterialTheme.typography.bodySmall,
                        color = Slate500,
                    )
                    OutlinedTextField(
                        value = title,
                        onValueChange = { title = it },
                        label = { Text("Alert Title") },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().testTag("broadcast_title_input"),
                    )
                    OutlinedTextField(
                        value = body,
                        onValueChange = { body = it },
                        label = { Text("Broadcast Message") },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().testTag("broadcast_body_input"),
                    )
                    val cityChoices = listOf(ALL_CITIES_LABEL) + state.activeCities.map { it.name }
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(cityChoices, key = { it }) { c ->
                            FilterChip(
                                selected = targetCity == c,
                                onClick = { targetCity = c },
                                label = { Text(c) },
                                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = EmeraldPrimary, selectedLabelColor = PureWhite),
                            )
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("all" to "All Users", "creator" to "Creators", "shop" to "Shops").forEach { (k, lbl) ->
                            FilterChip(
                                selected = targetRole == k,
                                onClick = { targetRole = k },
                                label = { Text(lbl) },
                                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = Slate900, selectedLabelColor = PureWhite),
                            )
                        }
                    }
                    Button(
                        onClick = {
                            onSendBroadcast(title, body, targetCity, targetRole)
                            title = ""
                            body = ""
                        },
                        enabled = title.isNotBlank() && body.isNotBlank(),
                        colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().height(48.dp).testTag("send_broadcast_button"),
                    ) {
                        Icon(Icons.Rounded.Campaign, null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Send Broadcast")
                    }
                }
            }
        }

        item {
            Text("Active Deal Chats (Tap to Reply as Admin)", style = MaterialTheme.typography.titleMedium, color = Slate900)
        }
        items(state.chats, key = { "adm_chat_${it.id}" }) { chat ->
            Surface(
                onClick = { onOpenChat(chat.id) },
                shape = RoundedCornerShape(14.dp),
                color = PureWhite,
                border = BorderStroke(1.dp, Slate200),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(chat.dealTitle, style = MaterialTheme.typography.titleSmall, color = Slate900)
                        Text("${chat.shopName} ↔ ${chat.creatorName}", style = MaterialTheme.typography.labelSmall, color = Slate500)
                    }
                    StatusPill(if (chat.unlocked) "Unlocked" else "Locked", if (chat.unlocked) "emerald" else "amber")
                }
            }
        }
    }
}

@Composable
private fun AdminSettingsTab(
    state: CityCollabUiState,
    onPickAndCompressImage: (Uri, (String, Int) -> Unit) -> Unit,
    onSaveSettings: (Long, String, String, String, String?, Boolean) -> Unit,
) {
    var feeText by remember(state.settings) { mutableStateOf(state.settings.unlockFee.toString()) }
    var upiId by remember(state.settings) { mutableStateOf(state.settings.upiId) }
    var displayName by remember(state.settings) { mutableStateOf(state.settings.adminDisplayName) }
    var refundPolicy by remember(state.settings) { mutableStateOf(state.settings.refundPolicyText) }
    var qrCodeBase64 by remember(state.settings) { mutableStateOf(state.settings.qrCodeBase64) }
    var qrKb by remember { mutableStateOf<Int?>(null) }
    var fcmEnabled by remember(state.settings) { mutableStateOf(state.settings.fcmEnabled) }

    val qrPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            onPickAndCompressImage(uri) { b64, kb ->
                qrCodeBase64 = b64
                qrKb = kb
            }
        }
    }

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Surface(shape = RoundedCornerShape(18.dp), color = PureWhite, border = BorderStroke(1.dp, Slate200)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Live settings/app Configuration", style = MaterialTheme.typography.titleMedium, color = Slate900)

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("49", "99", "149").forEach { preset ->
                            FilterChip(
                                selected = feeText == preset,
                                onClick = { feeText = preset },
                                label = { Text("₹$preset") },
                                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = EmeraldPrimary, selectedLabelColor = PureWhite),
                            )
                        }
                    }

                    OutlinedTextField(
                        value = feeText,
                        onValueChange = { feeText = it.filter(Char::isDigit) },
                        label = { Text("Direct Contact Unlock Fee (₹)") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().testTag("settings_fee_input"),
                    )

                    OutlinedTextField(
                        value = upiId,
                        onValueChange = { upiId = it },
                        label = { Text("Admin UPI ID (default: 7361904475@ybl)") },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().testTag("settings_upi_input"),
                    )

                    OutlinedTextField(
                        value = displayName,
                        onValueChange = { displayName = it },
                        label = { Text("UPI Payee Name") },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    OutlinedTextField(
                        value = refundPolicy,
                        onValueChange = { refundPolicy = it },
                        label = { Text("Trust Micro-copy / Refund Guarantee") },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    // Upload Admin QR Code Image
                    OutlinedButton(
                        onClick = { qrPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, EmeraldPrimary),
                        modifier = Modifier.fillMaxWidth().height(50.dp).testTag("upload_qr_code_button"),
                    ) {
                        Icon(
                            imageVector = if (qrCodeBase64.isNullOrBlank()) Icons.Rounded.AddPhotoAlternate else Icons.Rounded.QrCode2,
                            contentDescription = null,
                            tint = EmeraldDark,
                            modifier = Modifier.size(18.dp),
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = when {
                                qrKb != null -> "QR Code Uploaded (${qrKb} KB)"
                                !qrCodeBase64.isNullOrBlank() -> "Replace Uploaded UPI QR Code"
                                else -> "Upload Admin UPI QR Image"
                            },
                            color = EmeraldDeep,
                        )
                    }

                    val qrBmp = remember(qrCodeBase64) { ImageCompressor.decodeBase64ToBitmap(qrCodeBase64) }
                    if (qrBmp != null) {
                        Image(
                            bitmap = qrBmp.asImageBitmap(),
                            contentDescription = "Uploaded UPI QR preview",
                            contentScale = ContentScale.Fit,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(160.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(Slate100),
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("FCM Push Hooks Ready", style = MaterialTheme.typography.bodyMedium, color = Slate900)
                            Text("Attach Firebase Cloud Messaging server key when ready.", style = MaterialTheme.typography.labelSmall, color = Slate500)
                        }
                        Switch(
                            checked = fcmEnabled,
                            onCheckedChange = { fcmEnabled = it },
                            colors = SwitchDefaults.colors(checkedTrackColor = EmeraldPrimary),
                        )
                    }

                    Button(
                        onClick = {
                            onSaveSettings(
                                feeText.toLongOrNull() ?: 49L,
                                upiId,
                                displayName,
                                refundPolicy,
                                qrCodeBase64,
                                fcmEnabled,
                            )
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth().height(52.dp).testTag("save_settings_button"),
                    ) {
                        Text("Save settings/app", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}
