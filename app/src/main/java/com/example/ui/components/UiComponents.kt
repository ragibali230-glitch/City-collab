package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.Public
import androidx.compose.material.icons.rounded.Storefront
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.ALL_CITIES_LABEL
import com.example.data.CityItem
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
import com.example.ui.theme.Slate500
import com.example.ui.theme.Slate600
import com.example.ui.theme.Slate800
import com.example.ui.theme.Slate900
import com.example.ui.theme.Slate950
import com.example.util.ImageCompressor

/**
 * Custom vector bridge/handshake nodes mark in Emerald Green (#10B981).
 */
@Composable
fun CityCollabLogoMark(
    modifier: Modifier = Modifier,
    sizeDp: Int = 38,
) {
    Box(
        modifier = modifier
            .size(sizeDp.dp)
            .clip(RoundedCornerShape((sizeDp * 0.28f).dp))
            .background(Brush.linearGradient(listOf(Color(0xFF064E3B), Slate900))),
        contentAlignment = Alignment.Center,
    ) {
        Canvas(modifier = Modifier.fillMaxSize().padding((sizeDp * 0.18f).dp)) {
            val w = size.width
            val h = size.height
            val leftNode = Offset(w * 0.18f, h * 0.54f)
            val rightNode = Offset(w * 0.82f, h * 0.54f)
            val peak = Offset(w * 0.50f, h * 0.20f)
            val strokePx = w * 0.11f

            // Bridge arc linking creator and shop nodes
            val bridgePath = Path().apply {
                moveTo(leftNode.x, leftNode.y)
                quadraticTo(peak.x, peak.y - h * 0.08f, rightNode.x, rightNode.y)
            }
            drawPath(
                path = bridgePath,
                color = EmeraldPrimary,
                style = Stroke(width = strokePx, cap = StrokeCap.Round),
            )
            // Lower handshake arc
            val claspPath = Path().apply {
                moveTo(leftNode.x, leftNode.y)
                quadraticTo(w * 0.50f, h * 0.86f, rightNode.x, rightNode.y)
            }
            drawPath(
                path = claspPath,
                color = Color(0xFF6EE7B7),
                style = Stroke(width = strokePx * 0.72f, cap = StrokeCap.Round),
            )
            // Left & right nodes
            drawCircle(color = PureWhite, radius = w * 0.13f, center = leftNode)
            drawCircle(color = EmeraldPrimary, radius = w * 0.075f, center = leftNode)
            drawCircle(color = PureWhite, radius = w * 0.13f, center = rightNode)
            drawCircle(color = EmeraldPrimary, radius = w * 0.075f, center = rightNode)
            // Center verified spark
            drawCircle(color = EmeraldContainer, radius = w * 0.085f, center = Offset(w * 0.50f, h * 0.52f))
        }
    }
}

@Composable
fun BrandHeaderTitle(
    tagline: String = "Verified Local Collabs",
    logoSizeDp: Int = 36,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        CityCollabLogoMark(sizeDp = logoSizeDp)
        Column {
            Text(
                text = "CityCollab",
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.ExtraBold,
                color = PureWhite,
                maxLines = 1,
            )
            Text(
                text = tagline,
                style = MaterialTheme.typography.labelSmall,
                color = EmeraldContainer,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

/**
 * If a Shop uploads a photo (`avatarBase64`), displays it cleanly; otherwise
 * renders a sharp emerald-and-slate gradient storefront banner with shop icon + name.
 */
@Composable
fun AutoStorefrontBanner(
    shopName: String,
    city: String,
    category: String,
    photoBase64: String?,
    approved: Boolean,
    modifier: Modifier = Modifier,
) {
    val bitmap = remember(photoBase64) { ImageCompressor.decodeBase64ToBitmap(photoBase64) }
    val gradientColors = remember(category) {
        when {
            category.contains("Food", true) || category.contains("Cafe", true) ->
                listOf(Slate950, Color(0xFF065F46), Color(0xFF0F766E))
            category.contains("Tech", true) || category.contains("Mobile", true) ->
                listOf(Slate950, Slate800, Color(0xFF064E3B))
            else ->
                listOf(Color(0xFF064E3B), Slate900, Slate950)
        }
    }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .aspectRatio(16f / 7.5f)
            .clip(RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp))
            .background(Brush.linearGradient(gradientColors)),
    ) {
        if (bitmap != null) {
            Image(
                bitmap = bitmap.asImageBitmap(),
                contentDescription = "$shopName storefront photo",
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize(),
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            listOf(Color.Transparent, Slate950.copy(alpha = 0.65f))
                        )
                    )
            )
        } else {
            // Decorative fintech grid dots / radial highlight
            Canvas(modifier = Modifier.fillMaxSize()) {
                drawCircle(
                    color = EmeraldPrimary.copy(alpha = 0.16f),
                    radius = size.minDimension * 0.72f,
                    center = Offset(size.width * 0.85f, size.height * 0.2f),
                )
                drawCircle(
                    color = EmeraldContainer.copy(alpha = 0.08f),
                    radius = size.minDimension * 0.55f,
                    center = Offset(size.width * 0.12f, size.height * 0.9f),
                )
            }
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 20.dp, vertical = 16.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Surface(
                    shape = CircleShape,
                    color = EmeraldPrimary.copy(alpha = 0.2f),
                    border = BorderStroke(1.dp, EmeraldPrimary.copy(alpha = 0.45f)),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Storefront,
                        contentDescription = null,
                        tint = EmeraldContainer,
                        modifier = Modifier.padding(10.dp).size(26.dp),
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = shopName.ifBlank { "Verified Local Shop" },
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.ExtraBold,
                    color = PureWhite,
                    textAlign = TextAlign.Center,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        if (approved) {
            VerifiedGreenBadge(
                label = "Admin Approved",
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(12.dp),
            )
        }
        Surface(
            shape = RoundedCornerShape(50),
            color = Slate950.copy(alpha = 0.82f),
            border = BorderStroke(1.dp, Color(0xFF334155)),
            modifier = Modifier
                .align(Alignment.BottomStart)
                .padding(12.dp),
        ) {
            Text(
                text = "$city · $category",
                style = MaterialTheme.typography.labelSmall,
                color = PureWhite,
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
            )
        }
    }
}

@Composable
fun AvatarCircle(
    name: String,
    avatarBase64: String?,
    sizeDp: Int = 52,
    accentEmerald: Boolean = true,
) {
    val bitmap = remember(avatarBase64) { ImageCompressor.decodeBase64ToBitmap(avatarBase64) }
    val initials = remember(name) {
        name.trim().split(Regex("\\s+")).take(2).mapNotNull { it.firstOrNull()?.uppercaseChar() }.joinToString("").ifEmpty { "C" }
    }
    Box(
        modifier = Modifier
            .size(sizeDp.dp)
            .clip(CircleShape)
            .background(
                if (accentEmerald) Brush.linearGradient(listOf(EmeraldPrimary, EmeraldDeep))
                else Brush.linearGradient(listOf(Slate900, Slate600))
            ),
        contentAlignment = Alignment.Center,
    ) {
        if (bitmap != null) {
            Image(
                bitmap = bitmap.asImageBitmap(),
                contentDescription = "$name photo",
                contentScale = ContentScale.Crop,
                modifier = Modifier.size(sizeDp.dp).clip(CircleShape),
            )
        } else {
            Text(
                text = initials,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = PureWhite,
            )
        }
    }
}

@Composable
fun VerifiedGreenBadge(
    label: String = "Admin Approved",
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(50),
        color = EmeraldSoft,
        border = BorderStroke(1.dp, EmeraldContainer),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Icon(
                imageVector = Icons.Rounded.Verified,
                contentDescription = label,
                tint = EmeraldDark,
                modifier = Modifier.size(14.dp),
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = EmeraldDeep,
                maxLines = 1,
            )
        }
    }
}

@Composable
fun StatusPill(
    text: String,
    tone: String,
    modifier: Modifier = Modifier,
) {
    val (bg, border, fg) = when (tone) {
        "emerald" -> Triple(EmeraldSoft, EmeraldContainer, EmeraldDeep)
        "amber" -> Triple(AmberSoft, AmberBorder, AmberAccent)
        "rose" -> Triple(RoseSoft, RoseBorder, RoseAlert)
        else -> Triple(Slate100, Slate200, Slate600)
    }
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(50),
        color = bg,
        border = BorderStroke(1.dp, border),
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.SemiBold,
            color = fg,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
        )
    }
}

@Composable
fun CityPickerPill(
    selectedCity: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    darkSurface: Boolean = false,
) {
    Surface(
        onClick = onClick,
        modifier = modifier.testTag("city_picker_pill"),
        shape = RoundedCornerShape(50),
        color = if (darkSurface) Color(0xFF1E293B) else PureWhite,
        border = BorderStroke(1.dp, if (darkSurface) Color(0xFF334155) else Slate200),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            Icon(
                imageVector = Icons.Rounded.LocationOn,
                contentDescription = "Selected city",
                tint = EmeraldPrimary,
                modifier = Modifier.size(16.dp),
            )
            Text(
                text = selectedCity,
                style = MaterialTheme.typography.labelLarge,
                color = if (darkSurface) PureWhite else Slate900,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Icon(
                imageVector = Icons.Rounded.KeyboardArrowDown,
                contentDescription = "Switch city",
                tint = if (darkSurface) Slate400 else Slate500,
                modifier = Modifier.size(18.dp),
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CityPickerBottomSheet(
    cities: List<CityItem>,
    selectedCity: String,
    allowAllCities: Boolean = false,
    onSelectCity: (String) -> Unit,
    onDismiss: () -> Unit,
) {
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
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
        ) {
            Text(
                text = "Choose Your City",
                style = MaterialTheme.typography.headlineSmall,
                color = Slate900,
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = if (allowAllCities) {
                    "Admin view: filter any Bihar city or view All Cities."
                } else {
                    "All 19 major Bihar cities — strict local city matching."
                },
                style = MaterialTheme.typography.bodySmall,
                color = Slate500,
            )
            Spacer(modifier = Modifier.height(16.dp))

            val cityNames = cities.filter { it.active }.map { it.name }
            val itemsList = if (allowAllCities) listOf(ALL_CITIES_LABEL) + cityNames else cityNames
            LazyColumn(
                contentPadding = PaddingValues(vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                items(itemsList, key = { it }) { cityName ->
                    val isSelected = cityName.equals(selectedCity, ignoreCase = true)
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .clickable {
                                onSelectCity(cityName)
                                onDismiss()
                            }
                            .testTag("city_option_${cityName.lowercase().replace(" ", "_")}"),
                        shape = RoundedCornerShape(14.dp),
                        color = if (isSelected) EmeraldSoft else Slate100.copy(alpha = 0.65f),
                        border = BorderStroke(1.dp, if (isSelected) EmeraldPrimary else Slate200),
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                imageVector = if (cityName == ALL_CITIES_LABEL) Icons.Rounded.Public else Icons.Rounded.LocationOn,
                                contentDescription = null,
                                tint = if (isSelected) EmeraldDark else Slate500,
                                modifier = Modifier.size(20.dp),
                            )
                            Spacer(modifier = Modifier.width(12.dp))
                            Text(
                                text = cityName,
                                style = MaterialTheme.typography.titleMedium,
                                color = if (isSelected) EmeraldDeep else Slate900,
                                modifier = Modifier.weight(1f),
                            )
                            if (isSelected) {
                                Icon(
                                    imageVector = Icons.Rounded.Check,
                                    contentDescription = "Selected",
                                    tint = EmeraldDark,
                                    modifier = Modifier.size(20.dp),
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
fun StatTile(
    label: String,
    value: String,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(12.dp),
        color = Slate100.copy(alpha = 0.78f),
        border = BorderStroke(1.dp, Slate200),
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = Slate500,
                maxLines = 1,
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = value,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                color = Slate900,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
fun PrivacyLockStrip(
    text: String,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        color = Color(0xFFF8FAFC),
        border = BorderStroke(1.dp, Slate200),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Icon(
                imageVector = Icons.Rounded.Lock,
                contentDescription = "Privacy locked",
                tint = Slate600,
                modifier = Modifier.size(16.dp),
            )
            Text(
                text = text,
                style = MaterialTheme.typography.bodySmall,
                color = Slate600,
            )
        }
    }
}
