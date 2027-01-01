package com.example.util

/**
 * Client-side chat filter that detects @handles, Instagram/YouTube links, or
 * 10-digit phone/WhatsApp numbers while a deal chat is still locked.
 */
object ContactFilter {

    private val PHONE_REGEX = Regex("""(?<!\d)(?:\+?91[\s\-]?)?[6-9]\d{4}[\s\-]?\d{5}(?!\d)|\b\d{10}\b""")
    private val HANDLE_REGEX = Regex("""@[a-zA-Z0-9_.]{3,}""")
    private val LINK_REGEX = Regex("""(?:instagram\.com|instagr\.am|youtu\.be|youtube\.com|wa\.me|t\.me)/\S+""", RegexOption.IGNORE_CASE)

    data class FilterResult(
        val containsBlockedContact: Boolean,
        val reason: String? = null,
    )

    fun inspect(message: String): FilterResult {
        val trimmed = message.trim()
        if (trimmed.isEmpty()) return FilterResult(false)
        if (PHONE_REGEX.containsMatchIn(trimmed)) {
            return FilterResult(
                containsBlockedContact = true,
                reason = "10-digit phone/WhatsApp number detected"
            )
        }
        if (HANDLE_REGEX.containsMatchIn(trimmed)) {
            return FilterResult(
                containsBlockedContact = true,
                reason = "@username handle detected"
            )
        }
        if (LINK_REGEX.containsMatchIn(trimmed)) {
            return FilterResult(
                containsBlockedContact = true,
                reason = "Direct social profile link detected"
            )
        }
        return FilterResult(false)
    }

    fun redactPreview(message: String): String {
        return message
            .replace(PHONE_REGEX, "[hidden phone]")
            .replace(HANDLE_REGEX, "[hidden @handle]")
            .replace(LINK_REGEX, "[hidden link]")
    }
}
