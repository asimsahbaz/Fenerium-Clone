import { translate } from '~/locales'
import type { MessageKey, MessageParams } from '~/locales'
import type { Locale } from '~/types'

const COOKIE = 'tribun_locale'

/**
 * Hafif, tip güvenli i18n (bonus: çoklu dil).
 * - Dil tercihi çerezde tutulur; SSR sayfaları sunucuda doğru dilde üretilir.
 * - SSG (prerender) sayfalar varsayılan dilde (tr) üretilir; tercih farklıysa
 *   `plugins/locale.client.ts` hidrasyondan SONRA dili günceller (hidrasyon uyuşmazlığı oluşmaz).
 */
export function useLocale() {
  const cookie = useCookie<Locale | null>(COOKIE, { sameSite: 'lax', maxAge: 60 * 60 * 24 * 365, default: () => null })
  const locale = useState<Locale>('locale', () => (cookie.value === 'en' ? 'en' : 'tr'))

  const t = (key: MessageKey, params?: MessageParams): string => translate(locale.value, key, params)

  function setLocale(next: Locale) {
    locale.value = next
    cookie.value = next
  }

  const price = (value: number) => formatPrice(value, locale.value)
  const date = (iso: string, withTime = false) => formatDate(iso, locale.value, withTime)
  const number = (value: number) => formatNumber(value, locale.value)

  return { locale, t, setLocale, price, date, number, cookieLocale: cookie }
}
