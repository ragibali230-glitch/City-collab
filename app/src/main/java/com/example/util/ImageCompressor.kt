package com.example.util

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Base64
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import kotlin.math.max
import kotlin.math.min

/**
 * Compresses user-selected images on-device via Canvas/Bitmap scaling into
 * compact JPEG/WebP payloads (~60-110 KB) so Firebase stays well inside the free tier.
 */
object ImageCompressor {

    private const val MAX_DIMENSION_PX = 640
    private const val TARGET_MAX_BYTES = 105 * 1024 // ~105 KB (stays inside 80-120 KB budget)

    data class CompressedImage(
        val base64DataUrl: String,
        val sizeKb: Int,
        val width: Int,
        val height: Int,
    )

    suspend fun compressUriToBase64(context: Context, uri: Uri): Result<CompressedImage> =
        withContext(Dispatchers.IO) {
            try {
                val resolver = context.contentResolver
                val boundsOpts = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                resolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, boundsOpts) }
                    ?: return@withContext Result.failure(IllegalArgumentException("Unable to read image stream"))

                val rawWidth = boundsOpts.outWidth.coerceAtLeast(1)
                val rawHeight = boundsOpts.outHeight.coerceAtLeast(1)
                val sampleSize = calculateInSampleSize(rawWidth, rawHeight, MAX_DIMENSION_PX)

                val decodeOpts = BitmapFactory.Options().apply { inSampleSize = sampleSize }
                val decoded = resolver.openInputStream(uri)?.use {
                    BitmapFactory.decodeStream(it, null, decodeOpts)
                } ?: return@withContext Result.failure(IllegalArgumentException("Failed to decode image"))

                val scaled = scaleBitmapDown(decoded, MAX_DIMENSION_PX)
                if (scaled !== decoded) decoded.recycle()

                val output = ByteArrayOutputStream()
                var quality = 78
                val format = Bitmap.CompressFormat.JPEG
                scaled.compress(format, quality, output)

                while (output.size() > TARGET_MAX_BYTES && quality > 28) {
                    output.reset()
                    quality -= 10
                    scaled.compress(format, quality, output)
                }

                val bytes = output.toByteArray()
                val w = scaled.width
                val h = scaled.height
                scaled.recycle()

                val encoded = Base64.encodeToString(bytes, Base64.NO_WRAP)
                Result.success(
                    CompressedImage(
                        base64DataUrl = encoded,
                        sizeKb = max(1, bytes.size / 1024),
                        width = w,
                        height = h
                    )
                )
            } catch (e: Exception) {
                Result.failure(e)
            }
        }

    fun decodeBase64ToBitmap(base64: String?): Bitmap? {
        if (base64.isNullOrBlank()) return null
        return try {
            val clean = base64.substringAfter("base64,", base64)
            val bytes = Base64.decode(clean, Base64.DEFAULT)
            BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
        } catch (_: Exception) {
            null
        }
    }

    private fun calculateInSampleSize(width: Int, height: Int, maxDim: Int): Int {
        var inSample = 1
        val largest = max(width, height)
        while (largest / inSample > maxDim * 2) {
            inSample *= 2
        }
        return inSample
    }

    private fun scaleBitmapDown(bitmap: Bitmap, maxDim: Int): Bitmap {
        val largest = max(bitmap.width, bitmap.height)
        if (largest <= maxDim) return bitmap
        val ratio = min(maxDim.toFloat() / bitmap.width, maxDim.toFloat() / bitmap.height)
        val newW = (bitmap.width * ratio).toInt().coerceAtLeast(1)
        val newH = (bitmap.height * ratio).toInt().coerceAtLeast(1)
        return Bitmap.createScaledBitmap(bitmap, newW, newH, true)
    }
}
