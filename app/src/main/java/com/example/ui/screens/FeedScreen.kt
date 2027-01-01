package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Campaign
import androidx.compose.material.icons.rounded.Clear
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Storefront
import androidx.compose.material.icons.rounded.VerifiedUser
import androidx.compose.material.icons.rounded.Videocam
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.ALL_CATEGORIES_LABEL
import com.example.data.CreatorProfile
import com.example.data.ShopProfile
import com.example.data.UserRole
import com.example.ui.components.AutoStorefrontBanner
import com.example.ui.components.AvatarCircle
import com.example.ui.components.BrandHeaderTitle
import com.example.ui.components.CityPickerPill
import com.example.ui.components.PrivacyLockStrip
import com.example.ui.components.StatTile
import com.example.ui.components.StatusPill
import com.example.ui.components.VerifiedGreenBadge
import com.example.ui.theme.EmeraldDark
import com.example.ui.theme.EmeraldDeep
import com.example.ui.theme.EmeraldPrimary
import com.example.ui.theme.EmeraldSoft
import com.example.ui.theme.PureWhite
import com.example.ui.theme.Slate200
import com.example.ui.theme.Slate400
import com.example.ui.theme.Slate50
import com.example.ui.theme.Slate500
import com.example.ui.theme.Slate600
import com.example.ui.theme.Slate900
import com.example.ui.theme.Slate950
import com.example.viewmodel.CityCollabUiState

@Composable
fun FeedScreen(
    state: CityCollabUiState,
    onOpenCityPicker: () -> Unit,
    onSelectCategory: (String) -> Unit,
    onSearchChange: (String) -> Unit,
    onHireCreator: (CreatorProfile) -> Unit,
    onApplyShop: (ShopProfile) -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Slate50),
    ) {
        // Dark Charcoal Fintech Top Header with CityCollab vector mark
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Brush.verticalGradient(listOf(Slate950, Slate900)))
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 14.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                BrandHeaderTitle(
                    tagline = "Verified Local Collabs",
                    logoSizeDp = 36,
                    modifier = Modifier.weight(1f),
                )
                Spacer(modifier = Modifier.width(8.dp))
                CityPickerPill(
                    selectedCity = state.selectedCity,
                    onClick = onOpenCityPicker,
                    darkSurface = true,
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            OutlinedTextField(
                value = state.searchQuery,
                onValueChange = onSearchChange,
                placeholder = {
                    Text(
                        text = if (state.activeRole == UserRole.SHOP) {
                            "Search verified creators in ${state.selectedCity}..."
                        } else {
                            "Search shop campaigns in ${state.selectedCity}..."
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = Slate400,
                    )
                },
                leadingIcon = {
                    Icon(
                        imageVector = Icons.Rounded.Search,
                        contentDescription = null,
                        tint = Slate400,
                    )
                },
                trailingIcon = {
                    if (state.searchQuery.isNotEmpty()) {
                        IconButton(onClick = { onSearchChange("") }) {
                            Icon(
                                imageVector = Icons.Rounded.Clear,
                                contentDescription = "Clear search",
                                tint = Slate400,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = PureWhite,
                    unfocusedContainerColor = PureWhite,
                    focusedBorderColor = EmeraldPrimary,
                    unfocusedBorderColor = Color.Transparent,
                    focusedTextColor = Slate900,
                    unfocusedTextColor = Slate900,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("feed_search_input"),
            )
        }

        // Dynamic Category Chips
        val categories = listOf(ALL_CATEGORIES_LABEL) + state.activeCategories.map { it.name }
        LazyRow(
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            items(categories, key = { it }) { cat ->
                val selected = cat.equals(state.selectedCategory, ignoreCase = true)
                FilterChip(
                    selected = selected,
                    onClick = { onSelectCategory(cat) },
                    label = {
                        Text(
                            text = cat,
                            style = MaterialTheme.typography.labelMedium,
                            maxLines = 1,
                        )
                    },
                    shape = RoundedCornerShape(50),
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = EmeraldPrimary,
                        selectedLabelColor = PureWhite,
                        containerColor = PureWhite,
                        labelColor = Slate600,
                    ),
                    border = FilterChipDefaults.filterChipBorder(
                        enabled = true,
                        selected = selected,
                        borderColor = Slate200,
                        selectedBorderColor = EmeraldPrimary,
                    ),
                )
            }
        }

        // Strictly Separated Role Feed
        if (state.activeRole == UserRole.SHOP) {
            val creators = state.filteredCreatorsForShop
            LazyColumn(
                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                item {
                    SectionBannerHeader(
                        icon = Icons.Rounded.Videocam,
                        title = "${creators.size} Verified Creators",
                        subtitle = "Shops only see Admin-approved micro-creators.",
                    )
                }
                if (creators.isEmpty()) {
                    item {
                        EmptyFeedCard(
                            title = "No verified creators in ${state.selectedCity} yet",
                            subtitle = "Switch cities or invite local creators to submit profiles for Admin approval.",
                        )
                    }
                } else {
                    items(creators, key = { it.id.ifBlank { it.userId } }) { creator ->
                        CreatorProfileCard(
                            creator = creator,
                            unlockFee = state.settings.unlockFee,
                            trustCopy = state.settings.trustMicroCopy(),
                            onHireClick = { onHireCreator(creator) },
                        )
                    }
                }
            }
        } else {
            val shops = state.filteredShopsForCreator
            LazyColumn(
                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                item {
                    SectionBannerHeader(
                        icon = Icons.Rounded.Storefront,
                        title = "${shops.size} Active Brand Campaigns",
                        subtitle = "Creators only see Admin-approved shops & offers.",
                    )
                }
                if (shops.isEmpty()) {
                    item {
                        EmptyFeedCard(
                            title = "No active campaigns in ${state.selectedCity} yet",
                            subtitle = "Try selecting 'All Cities' or check Alerts for upcoming store launches.",
                        )
                    }
                } else {
                    items(shops, key = { it.id.ifBlank { it.userId } }) { shop ->
                        ShopProfileCard(
                            shop = shop,
                            onApplyClick = { onApplyShop(shop) },
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SectionBannerHeader(
    icon: ImageVector,
    title: String,
    subtitle: String,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 2.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Box(
            modifier = Modifier
                .size(34.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(EmeraldSoft),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = EmeraldDark,
                modifier = Modifier.size(18.dp),
            )
        }
        Column {
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium,
                color = Slate900,
            )
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = Slate500,
            )
        }
    }
}

@Composable
private fun CreatorProfileCard(
    creator: CreatorProfile,
    unlockFee: Long,
    trustCopy: String,
    onHireClick: () -> Unit,
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .testTag("creator_card_${creator.id}"),
        shape = RoundedCornerShape(20.dp),
        color = PureWhite,
        border = BorderStroke(1.dp, Slate200),
        shadowElevation = 2.dp,
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                AvatarCircle(
                    name = creator.displayName,
                    avatarBase64 = creator.avatarBase64,
                    sizeDp = 54,
                    accentEmerald = true,
                )
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = creator.displayName,
                        style = MaterialTheme.typography.titleLarge,
                        color = Slate900,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = "${creator.handleMasked} · Locked until verified",
                        style = MaterialTheme.typography.labelSmall,
                        color = Slate500,
                    )
                }
                if (creator.approved) {
                    VerifiedGreenBadge(label = "Admin Approved")
                }
            }

            if (creator.bio.isNotBlank()) {
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = creator.bio,
                    style = MaterialTheme.typography.bodyMedium,
                    color = Slate600,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                StatTile(label = "Followers", value = creator.followersLabel, modifier = Modifier.weight(1f))
                StatTile(label = "Avg. Views", value = creator.avgViewsLabel, modifier = Modifier.weight(1f))
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                StatTile(label = "Category", value = creator.category, modifier = Modifier.weight(1.3f))
                StatTile(label = "City", value = creator.city, modifier = Modifier.weight(0.9f))
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                StatusPill(text = "Starting ₹${creator.startingPrice}", tone = "emerald")
                if (creator.barterAccepted) {
                    StatusPill(text = "Barter Accepted", tone = "slate")
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            PrivacyLockStrip(
                text = "Instagram/YouTube URL & WhatsApp number stay hidden until Admin unlocks."
            )

            Spacer(modifier = Modifier.height(14.dp))

            Button(
                onClick = onHireClick,
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = EmeraldPrimary,
                    contentColor = PureWhite,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
                    .testTag("hire_creator_button_${creator.id}"),
            ) {
                Icon(
                    imageVector = Icons.Rounded.VerifiedUser,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp),
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Hire / Connect — ₹$unlockFee",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
            }
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = trustCopy,
                style = MaterialTheme.typography.labelSmall,
                color = EmeraldDeep,
                modifier = Modifier.align(Alignment.CenterHorizontally),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
private fun ShopProfileCard(
    shop: ShopProfile,
    onApplyClick: () -> Unit,
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .testTag("shop_card_${shop.id}"),
        shape = RoundedCornerShape(20.dp),
        color = PureWhite,
        border = BorderStroke(1.dp, Slate200),
        shadowElevation = 2.dp,
    ) {
        Column {
            // Optional image auto-storefront: shows uploaded photo OR sharp gradient storefront banner
            AutoStorefrontBanner(
                shopName = shop.shopName,
                city = shop.city,
                category = shop.category,
                photoBase64 = shop.avatarBase64,
                approved = shop.approved,
            )

            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = shop.shopName,
                    style = MaterialTheme.typography.labelMedium,
                    color = EmeraldDark,
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = shop.campaignTitle,
                    style = MaterialTheme.typography.titleLarge,
                    color = Slate900,
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = shop.campaignOffer,
                    style = MaterialTheme.typography.bodyMedium,
                    color = Slate600,
                )

                Spacer(modifier = Modifier.height(12.dp))
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    StatusPill(
                        text = shop.budgetLabel,
                        tone = if (shop.barterOffer && shop.budgetAmount == 0L) "amber" else "emerald",
                    )
                    StatusPill(text = "Escrow Protected", tone = "slate")
                }

                Spacer(modifier = Modifier.height(14.dp))
                Button(
                    onClick = onApplyClick,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = EmeraldPrimary,
                        contentColor = PureWhite,
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp)
                        .testTag("apply_shop_button_${shop.id}"),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Campaign,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Apply / Talk to Admin",
                        style = MaterialTheme.typography.titleMedium,
                    )
                }
            }
        }
    }
}

@Composable
private fun EmptyFeedCard(
    title: String,
    subtitle: String,
) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        color = PureWhite,
        border = BorderStroke(1.dp, Slate200),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Icon(
                imageVector = Icons.Rounded.LocationOn,
                contentDescription = null,
                tint = Slate400,
                modifier = Modifier.size(36.dp),
            )
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium,
                color = Slate900,
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = Slate500,
            )
        }
    }
}
