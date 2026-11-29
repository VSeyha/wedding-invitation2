const MAX_TELEGRAM_ENCODED_TEXT_LEN = 750

/**
 * Opens Telegram's share dialog safely without triggering 400 Bad Request on long Khmer messages.
 * When the URL-encoded text exceeds Telegram's nginx query limit, it copies the full message + link
 * to the clipboard and opens t.me/share/url with the invite link only.
 */
export function openTelegramShare(inviteUrl: string, message: string): { copiedFallback: boolean } {
  const encodedUrl = encodeURIComponent(inviteUrl)
  const encodedText = encodeURIComponent(message)

  if (encodedText.length <= MAX_TELEGRAM_ENCODED_TEXT_LEN) {
    window.open(`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`, '_blank')
    return { copiedFallback: false }
  }

  if (import.meta.client && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(`${message}\n\n${inviteUrl}`).catch(() => {})
  }

  window.open(`https://t.me/share/url?url=${encodedUrl}`, '_blank')
  return { copiedFallback: true }
}
