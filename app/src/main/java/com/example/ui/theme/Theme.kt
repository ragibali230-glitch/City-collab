package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp

private val CityCollabLightColorScheme = lightColorScheme(
    primary = EmeraldPrimary,
    onPrimary = PureWhite,
    primaryContainer = EmeraldContainer,
    onPrimaryContainer = EmeraldDeep,
    secondary = Slate900,
    onSecondary = PureWhite,
    secondaryContainer = Slate100,
    onSecondaryContainer = Slate800,
    tertiary = IndigoAccent,
    onTertiary = PureWhite,
    tertiaryContainer = IndigoSoft,
    onTertiaryContainer = IndigoAccent,
    background = Slate50,
    onBackground = Slate900,
    surface = PureWhite,
    onSurface = Slate900,
    surfaceVariant = Slate100,
    onSurfaceVariant = Slate600,
    outline = Slate300,
    outlineVariant = Slate200,
    error = RoseAlert,
    onError = PureWhite,
    errorContainer = RoseSoft,
    onErrorContainer = RoseAlert,
)

val CityCollabShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp),
)

@Composable
fun CityCollabTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = CityCollabLightColorScheme,
        typography = Typography,
        shapes = CityCollabShapes,
        content = content
    )
}
