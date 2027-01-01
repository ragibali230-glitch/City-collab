package com.example.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.AccountBalanceWallet
import androidx.compose.material.icons.rounded.AddPhotoAlternate
import androidx.compose.material.icons.rounded.ChatBubbleOutline
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.LockOpen
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.QrCode2
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.AppSettings
import com.example.data.ChatMessage
import com.example.data.DealChat
import com.example.data.UserRole
import com.example.data.buildUpiPaymentUri
import com.example.ui.components.StatusPill
import com.example.ui.theme.AmberAccent
import com.example.ui.theme.AmberBorder
import com.example.ui.theme.AmberSoft
import com.example.ui.theme.EmeraldContainer
import com.example.ui.theme.EmeraldDark
import com.example.ui.theme.EmeraldDeep
import com.example.ui.theme.EmeraldPrimary
import com.example.ui.theme.EmeraldSoft
import com.example.ui.theme.PureWhite
import com.example.ui.theme.RoseAlert
import com.example.ui.theme.RoseBorder
import com.example.ui.theme.RoseSoft
import com.example.ui.theme.Slate100
import com.example.ui.theme.Slate200
import com.example.ui.theme.Slate400
import com.example.ui.theme.Slate50
import com.example.ui.theme.Slate500
import com.example.ui.theme.Slate600
import com.example.ui.theme.Slate900
import com.example.util.ContactFilter
import com.example.util.ImageCompressor
import com.example.viewmodel.CityCollabUiState

@Composable
fun ChatsScreen(
    state: CityCollabUiState,
    onOpenChat: (String) -> Unit,
    onCloseChat: () -> Unit,
    onSendMessage: (String, Boolean) -> Unit,
    onPickAndCompressImage: (Uri, (String, Int) -> Unit) -> Unit,
    onSubmitPaymentProof: (DealChat, String, String?) -> Unit,
    onDismissWarning: () -> Unit,
) {
    val openChat = state.activeChat
    if (openChat != null) {
        BackHandler { onCloseChat() }
        ChatThreadView(
            chat = openChat,
            messages = state.activeMessages,
            settings = state.settings,
            currentUserId = state.currentUserId,
            activeRole = state.activeRole,
            isAdmin = state.isAdmin,
            contactWarning = state.contactWarning,
            onBack = onCloseChat,
            onSendMessage = onSendMessage,
            onPickAndCompressImage = onPickAndCompressImage,
            onSubmitPaymentProof = { utr, screenshot ->
                onSubmitPaymentProof(openChat, utr, screenshot)
            },
            onDismissWarning = onDismissWarning,
        )
    } else {
        ChatListView(
            chats = state.chats,
            onOpenChat = onOpenChat,
        )
    }
}

@Composable
private fun ChatListView(
    chats: List<DealChat>,
    onOpenChat: (String) -> Unit,
) {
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
                text = "Deal Chats",
                style = MaterialTheme.typography.headlineMedium,
                color = PureWhite,
            )
            Text(
                text = "Admin-First Escrow threads · Contact unlocks only after manual verification.",
                style = MaterialTheme.typography.bodySmall,
                color = Slate400,
            )
        }

        if (chats.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(28.dp),
                contentAlignment = Alignment.Center,
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        imageVector = Icons.Rounded.ChatBubbleOutline,
                        contentDescription = null,
                        tint = Slate400,
                        modifier = Modifier.size(44.dp),
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = "No deal chats yet",
                        style = MaterialTheme.typography.titleMedium,
                        color = Slate900,
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Tap Hire / Connect or Apply on a card to start an Admin-First deal thread.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Slate500,
                        textAlign = TextAlign.Center,
                    )
                }
            }
        } else {
            LazyColumn(
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(chats, key = { it.id }) { chat ->
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(18.dp))
                            .clickable { onOpenChat(chat.id) }
                            .testTag("chat_item_${chat.id}"),
                        shape = RoundedCornerShape(18.dp),
                        color = PureWhite,
                        border = BorderStroke(1.dp, if (chat.unlocked) EmeraldContainer else Slate200),
                        shadowElevation = 1.dp,
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween,
                            ) {
                                Text(
                                    text = chat.dealTitle,
                                    style = MaterialTheme.typography.titleMedium,
                                    color = Slate900,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.weight(1f),
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                when {
                                    chat.unlocked -> StatusPill("Unlocked", "emerald")
                                    chat.unlockStatus == "pending_verification" -> StatusPill("Proof Pending", "amber")
                                    else -> StatusPill("Locked", "slate")
                                }
                            }
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "${chat.shopName} ↔ ${chat.creatorName} · ${chat.city}",
                                style = MaterialTheme.typography.labelSmall,
                                color = EmeraldDark,
                            )
                            if (!chat.lastMessage.isNullOrBlank()) {
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(
                                    text = chat.lastMessage,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Slate600,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ChatThreadView(
    chat: DealChat,
    messages: List<ChatMessage>,
    settings: AppSettings,
    currentUserId: String,
    activeRole: UserRole,
    isAdmin: Boolean,
    contactWarning: String?,
    onBack: () -> Unit,
    onSendMessage: (String, Boolean) -> Unit,
    onPickAndCompressImage: (Uri, (String, Int) -> Unit) -> Unit,
    onSubmitPaymentProof: (String, String?) -> Unit,
    onDismissWarning: () -> Unit,
) {
    var draft by remember { mutableStateOf("") }
    var sendAsAdmin by remember { mutableStateOf(false) }
    var showPaymentSheet by remember { mutableStateOf(false) }
    val listState = rememberLazyListState()

    LaunchedEffect(messages.size) {
        if (messages.isNotEmpty()) {
            listState.animateScrollToItem(messages.size - 1)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Slate50)
            .imePadding(),
    ) {
        // Header
        Surface(color = Slate900, modifier = Modifier.fillMaxWidth()) {
            Column(
                modifier = Modifier
                    .statusBarsPadding()
                    .padding(horizontal = 8.dp, vertical = 10.dp),
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onBack, modifier = Modifier.testTag("chat_back_button")) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = "Back to chats",
                            tint = PureWhite,
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = chat.dealTitle,
                            style = MaterialTheme.typography.titleMedium,
                            color = PureWhite,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = "${chat.shopName} ↔ ${chat.creatorName} · ${chat.city}",
                            style = MaterialTheme.typography.labelSmall,
                            color = Slate400,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    if (!chat.unlocked) {
                        StatusPill("Locked", "amber", modifier = Modifier.padding(end = 8.dp))
                    } else {
                        StatusPill("Unlocked", "emerald", modifier = Modifier.padding(end = 8.dp))
                    }
                }
            }
        }

        // Lock / Unlock Banner
        if (chat.unlocked) {
            Surface(
                color = EmeraldSoft,
                border = BorderStroke(1.dp, EmeraldContainer),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                shape = RoundedCornerShape(14.dp),
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Rounded.LockOpen, contentDescription = null, tint = EmeraldDark, modifier = Modifier.size(18.dp))
                        Text(
                            text = "Direct Chat Unlocked · Verified Contacts",
                            style = MaterialTheme.typography.labelLarge,
                            color = EmeraldDeep,
                        )
                    }
                    if (!chat.unlockedCreatorContact.isNullOrBlank()) {
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(text = "Creator: ${chat.unlockedCreatorContact}", style = MaterialTheme.typography.bodySmall, color = Slate900)
                    }
                    if (!chat.unlockedShopContact.isNullOrBlank()) {
                        Text(text = "Shop: ${chat.unlockedShopContact}", style = MaterialTheme.typography.bodySmall, color = Slate900)
                    }
                }
            }
        } else {
            Surface(
                color = AmberSoft,
                border = BorderStroke(1.dp, AmberBorder),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                shape = RoundedCornerShape(14.dp),
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Rounded.Lock, contentDescription = null, tint = AmberAccent, modifier = Modifier.size(18.dp))
                        Text(
                            text = if (chat.unlockStatus == "pending_verification") {
                                if (!chat.utrNumber.isNullOrBlank()) "Pending Admin Verification · UTR ${chat.utrNumber}"
                                else "Payment Screenshot Pending Admin Check"
                            } else {
                                "Admin-First Chat Active · Direct Contact Locked"
                            },
                            style = MaterialTheme.typography.labelLarge,
                            color = Color(0xFF92400E),
                        )
                    }
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Pay ₹${settings.unlockFee} via UPI & submit screenshot or 12-digit UTR. Direct messaging never auto-unlocks — Admin verifies every payment manually.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF78350F),
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Button(
                        onClick = { showPaymentSheet = true },
                        shape = RoundedCornerShape(10.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("unlock_payment_button"),
                    ) {
                        Icon(Icons.Rounded.QrCode2, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = if (chat.unlockStatus == "pending_verification") {
                                "View UPI QR / Update Proof"
                            } else {
                                "Hire / Connect — ₹${settings.unlockFee}"
                            },
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                }
            }
        }

        // Messages
        LazyColumn(
            state = listState,
            modifier = Modifier.weight(1f),
            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            items(messages, key = { it.id }) { msg ->
                val isMine = msg.senderId == currentUserId && msg.senderRole != "admin"
                val isAdminMsg = msg.senderRole == "admin"
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = if (isMine) Arrangement.End else Arrangement.Start,
                ) {
                    Surface(
                        shape = RoundedCornerShape(
                            topStart = 16.dp,
                            topEnd = 16.dp,
                            bottomStart = if (isMine) 16.dp else 4.dp,
                            bottomEnd = if (isMine) 4.dp else 16.dp,
                        ),
                        color = when {
                            isAdminMsg -> Slate900
                            isMine -> EmeraldPrimary
                            else -> PureWhite
                        },
                        border = if (!isMine && !isAdminMsg) BorderStroke(1.dp, Slate200) else null,
                        modifier = Modifier.widthIn(max = 290.dp),
                    ) {
                        Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp)) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                if (isAdminMsg) {
                                    Icon(Icons.Rounded.Verified, contentDescription = null, tint = EmeraldPrimary, modifier = Modifier.size(13.dp))
                                }
                                Text(
                                    text = if (isAdminMsg) "CityCollab Admin" else msg.senderName,
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = when {
                                        isAdminMsg -> EmeraldContainer
                                        isMine -> EmeraldSoft
                                        else -> Slate600
                                    },
                                )
                            }
                            Spacer(modifier = Modifier.height(3.dp))
                            Text(
                                text = msg.text,
                                style = MaterialTheme.typography.bodyMedium,
                                color = if (isMine || isAdminMsg) PureWhite else Slate900,
                            )
                        }
                    }
                }
            }
        }

        if (contactWarning != null) {
            Surface(
                color = RoseSoft,
                border = BorderStroke(1.dp, RoseBorder),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 4.dp)
                    .clickable { onDismissWarning() }
                    .testTag("contact_warning_banner"),
            ) {
                Row(
                    modifier = Modifier.padding(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(Icons.Rounded.Warning, contentDescription = null, tint = RoseAlert, modifier = Modifier.size(18.dp))
                    Text(text = contactWarning, style = MaterialTheme.typography.bodySmall, color = RoseAlert, modifier = Modifier.weight(1f))
                }
            }
        }

        if (isAdmin) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 2.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text("Reply as:", style = MaterialTheme.typography.labelSmall, color = Slate500)
                Surface(
                    shape = RoundedCornerShape(50),
                    color = if (!sendAsAdmin) EmeraldSoft else Slate100,
                    modifier = Modifier.clickable { sendAsAdmin = false },
                ) {
                    Text(
                        text = activeRole.displayLabel,
                        style = MaterialTheme.typography.labelSmall,
                        color = if (!sendAsAdmin) EmeraldDeep else Slate600,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                    )
                }
                Surface(
                    shape = RoundedCornerShape(50),
                    color = if (sendAsAdmin) Slate900 else Slate100,
                    modifier = Modifier.clickable { sendAsAdmin = true },
                ) {
                    Text(
                        text = "Admin",
                        style = MaterialTheme.typography.labelSmall,
                        color = if (sendAsAdmin) PureWhite else Slate600,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                    )
                }
            }
        }

        Surface(color = PureWhite, shadowElevation = 4.dp) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    placeholder = {
                        Text(
                            text = if (chat.unlocked) "Message directly..." else "Message Admin (no @handle or phone)...",
                            style = MaterialTheme.typography.bodySmall,
                        )
                    },
                    maxLines = 3,
                    shape = RoundedCornerShape(22.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = EmeraldPrimary,
                        unfocusedBorderColor = Slate200,
                        focusedContainerColor = Slate50,
                        unfocusedContainerColor = Slate50,
                    ),
                    modifier = Modifier
                        .weight(1f)
                        .testTag("chat_message_input"),
                )
                IconButton(
                    onClick = {
                        if (draft.isNotBlank()) {
                            onSendMessage(draft, sendAsAdmin)
                            if (ContactFilter.inspect(draft).containsBlockedContact.not() || chat.unlocked || sendAsAdmin) {
                                draft = ""
                            }
                        }
                    },
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(EmeraldPrimary)
                        .testTag("chat_send_button"),
                ) {
                    Icon(Icons.AutoMirrored.Rounded.Send, contentDescription = "Send message", tint = PureWhite, modifier = Modifier.size(20.dp))
                }
            }
        }
    }

    if (showPaymentSheet) {
        UpiUnlockBottomSheet(
            settings = settings,
            existingUtr = chat.utrNumber.orEmpty(),
            existingScreenshot = chat.proofScreenshotBase64,
            onPickAndCompressImage = onPickAndCompressImage,
            onSubmitProof = { utr, screenshot ->
                onSubmitPaymentProof(utr, screenshot)
                showPaymentSheet = false
            },
            onDismiss = { showPaymentSheet = false },
        )
    }
}

private fun launchUpiIntent(context: Context, specificUri: String, fallbackUri: String, appLabel: String) {
    try {
        val primary = Intent(Intent.ACTION_VIEW, Uri.parse(specificUri)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(primary)
    } catch (_: Exception) {
        try {
            val fallback = Intent(Intent.ACTION_VIEW, Uri.parse(fallbackUri)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(fallback)
        } catch (_: Exception) {
            Toast.makeText(context, "$appLabel not found. Scan the QR code or copy the UPI ID.", Toast.LENGTH_LONG).show()
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun UpiUnlockBottomSheet(
    settings: AppSettings,
    existingUtr: String,
    existingScreenshot: String?,
    onPickAndCompressImage: (Uri, (String, Int) -> Unit) -> Unit,
    onSubmitProof: (String, String?) -> Unit,
    onDismiss: () -> Unit,
) {
    val context = LocalContext.current
    var utrInput by remember { mutableStateOf(existingUtr) }
    var screenshotBase64 by remember { mutableStateOf(existingScreenshot) }
    var screenshotKb by remember { mutableStateOf<Int?>(null) }

    val proofPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            onPickAndCompressImage(uri) { b64, kb ->
                screenshotBase64 = b64
                screenshotKb = kb
            }
        }
    }

    val fee = settings.unlockFee
    val upiId = settings.upiId.ifBlank { "7361904475@ybl" }
    val genericUpiUri = buildUpiPaymentUri(upiId, settings.adminDisplayName, fee, "CityCollabUnlock", "upi://pay")
    val phonePeUri = buildUpiPaymentUri(upiId, settings.adminDisplayName, fee, "CityCollabUnlock", "phonepe://pay")
    val gpayUri = buildUpiPaymentUri(upiId, settings.adminDisplayName, fee, "CityCollabUnlock", "tez://upi/pay")
    val paytmUri = buildUpiPaymentUri(upiId, settings.adminDisplayName, fee, "CityCollabUnlock", "paytmmp://pay")

    val cleanDigits = utrInput.filter(Char::isDigit)
    val canSubmit = cleanDigits.length == 12 || (!screenshotBase64.isNullOrBlank() && screenshotBase64!!.length >= 100)
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = PureWhite,
        shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = "Hire / Connect — ₹$fee",
                style = MaterialTheme.typography.headlineSmall,
                color = Slate900,
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "0% gateway fee · Pay directly via UPI, then submit Screenshot or 12-digit UTR for manual verification.",
                style = MaterialTheme.typography.bodySmall,
                color = Slate500,
                textAlign = TextAlign.Center,
            )

            Spacer(modifier = Modifier.height(14.dp))

            // 1-Tap Direct UPI Deep Links
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    text = "1. Pay ₹$fee via UPI App",
                    style = MaterialTheme.typography.labelLarge,
                    color = Slate900,
                )
                Button(
                    onClick = { launchUpiIntent(context, phonePeUri, genericUpiUri, "PhonePe") },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF5F259F)),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().height(48.dp).testTag("pay_phonepe_button"),
                ) {
                    Icon(Icons.Rounded.AccountBalanceWallet, null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Pay ₹$fee via PhonePe", fontWeight = FontWeight.Bold)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedButton(
                        onClick = { launchUpiIntent(context, gpayUri, genericUpiUri, "Google Pay") },
                        border = BorderStroke(1.dp, Slate200),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.weight(1f).height(48.dp).testTag("pay_gpay_button"),
                    ) {
                        Text("Google Pay", color = Slate900, maxLines = 1, style = MaterialTheme.typography.labelLarge)
                    }
                    OutlinedButton(
                        onClick = { launchUpiIntent(context, paytmUri, genericUpiUri, "Paytm") },
                        border = BorderStroke(1.dp, Slate200),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.weight(1f).height(48.dp).testTag("pay_paytm_button"),
                    ) {
                        Text("Paytm", color = Slate900, maxLines = 1, style = MaterialTheme.typography.labelLarge)
                    }
                }
                OutlinedButton(
                    onClick = { launchUpiIntent(context, genericUpiUri, genericUpiUri, "UPI App") },
                    border = BorderStroke(1.dp, EmeraldPrimary),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().height(48.dp).testTag("pay_any_upi_button"),
                ) {
                    Icon(Icons.Rounded.OpenInNew, null, tint = EmeraldDark, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Pay via Any UPI App", color = EmeraldDeep, style = MaterialTheme.typography.labelLarge)
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Admin Uploaded QR Code + Copy UPI ID
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = Slate50,
                border = BorderStroke(1.5.dp, EmeraldContainer),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    val qrBmp = remember(settings.qrCodeBase64) {
                        ImageCompressor.decodeBase64ToBitmap(settings.qrCodeBase64)
                    }
                    Box(
                        modifier = Modifier
                            .size(144.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(PureWhite),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (qrBmp != null) {
                            Image(
                                bitmap = qrBmp.asImageBitmap(),
                                contentDescription = "Admin UPI QR code",
                                contentScale = ContentScale.Fit,
                                modifier = Modifier.fillMaxSize().padding(6.dp),
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.QrCode2,
                                contentDescription = "UPI QR placeholder",
                                tint = Slate900,
                                modifier = Modifier.size(116.dp),
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = settings.adminDisplayName,
                        style = MaterialTheme.typography.titleSmall,
                        color = Slate900,
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    OutlinedButton(
                        onClick = {
                            val cb = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                            cb.setPrimaryClip(ClipData.newPlainText("UPI ID", upiId))
                            Toast.makeText(context, "Copied UPI: $upiId", Toast.LENGTH_SHORT).show()
                        },
                        shape = RoundedCornerShape(50),
                        border = BorderStroke(1.dp, EmeraldPrimary),
                        modifier = Modifier.testTag("copy_upi_button"),
                    ) {
                        Text(upiId, color = EmeraldDeep, style = MaterialTheme.typography.labelLarge)
                        Spacer(modifier = Modifier.width(6.dp))
                        Icon(Icons.Rounded.ContentCopy, contentDescription = "Copy UPI", tint = EmeraldDark, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Copy UPI", color = EmeraldDark, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // 2. Proof Submission (Screenshot OR 12-digit UTR — zero auto-unlock!)
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    text = "2. Submit Payment Proof (Required before Unlock)",
                    style = MaterialTheme.typography.labelLarge,
                    color = Slate900,
                )

                OutlinedButton(
                    onClick = {
                        proofPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                    },
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(1.dp, if (screenshotBase64 != null) EmeraldPrimary else Slate200),
                    modifier = Modifier.fillMaxWidth().height(50.dp).testTag("upload_payment_screenshot_button"),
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
                            screenshotKb != null -> "Screenshot Attached (${screenshotKb} KB)"
                            screenshotBase64 != null -> "Payment Screenshot Attached (Replace)"
                            else -> "Upload Payment Screenshot (80–120 KB)"
                        },
                        color = Slate900,
                    )
                }

                val shotBmp = remember(screenshotBase64) { ImageCompressor.decodeBase64ToBitmap(screenshotBase64) }
                if (shotBmp != null) {
                    Image(
                        bitmap = shotBmp.asImageBitmap(),
                        contentDescription = "Uploaded payment screenshot",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(110.dp)
                            .clip(RoundedCornerShape(12.dp)),
                    )
                }

                Text(
                    text = "— OR ENTER 12-DIGIT UTR —",
                    style = MaterialTheme.typography.labelSmall,
                    color = Slate500,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth(),
                )

                OutlinedTextField(
                    value = utrInput,
                    onValueChange = { utrInput = it.filter(Char::isDigit).take(12) },
                    label = { Text("12-digit UTR / Reference Number") },
                    placeholder = { Text("e.g. 436812904411") },
                    supportingText = { Text("${cleanDigits.length}/12 digits") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = EmeraldPrimary,
                        focusedLabelColor = EmeraldDark,
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("utr_number_input"),
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            Button(
                onClick = { onSubmitProof(cleanDigits, screenshotBase64) },
                enabled = canSubmit,
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .testTag("submit_utr_button"),
            ) {
                Text("Submit Proof for Admin Verification", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            }

            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Returning from your UPI app never auto-unlocks chat. ${settings.trustMicroCopy()}",
                style = MaterialTheme.typography.labelSmall,
                color = EmeraldDeep,
                textAlign = TextAlign.Center,
            )
        }
    }
}
