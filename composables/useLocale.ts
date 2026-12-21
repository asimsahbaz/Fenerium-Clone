import { translate } from '~/locales'
import { PHRASES_EN } from '~/locales/phrases'
import { sizeLabel } from '~/utils/sizes'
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

  async function setLocale(next: Locale) {
    cookie.value = next
    // Henüz hidrasyonu yapılmamış tembel bileşenler (footer, mega menü) eski dilde hidrasyona girsin, sonra dil değişsin
    await hydrateLocaleLazy()
    locale.value = next
  }

  const price = (value: number) => formatPrice(value, locale.value)
  const date = (iso: string, withTime = false) => formatDate(iso, locale.value, withTime)
  const number = (value: number) => formatNumber(value, locale.value)
  /** Statik iskelet etiketleri (menü, footer) — Türkçe kaynak metni seçili dile çevirir */
  const tp = (phrase: string) => (locale.value === 'en' ? PHRASES_EN[phrase] ?? phrase : phrase)
  /** Beden etiketi ("5-6 Yaş" → "5-6 yrs") */
  const size = (value: string) => sizeLabel(value, locale.value)

  return { locale, t, tp, size, setLocale, price, date, number, cookieLocale: cookie }
}
