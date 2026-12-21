interface ErrorLike {
  statusCode?: number
  message?: string
  statusMessage?: string
}

/**
 * useAsyncData hatasını sayfa hatasına çevirir (404 → 404 sayfası, API kapalı → genel hata sayfası).
 * SSR'da doğru HTTP durum kodunun dönmesini sağlar.
 */
export function throwPageError(error: ErrorLike | null | undefined): void {
  if (!error) return
  const statusCode = error.statusCode && error.statusCode >= 400 ? error.statusCode : 503
  // HTTP durum satırı (statusMessage) yalnızca ASCII olmalı; Türkçe açıklama `message` alanında taşınır
  throw createError({
    statusCode,
    statusMessage: statusCode === 404 ? 'Not Found' : 'Service Unavailable',
    message: error.message || error.statusMessage || 'Hata',
    fatal: true,
  })
}
