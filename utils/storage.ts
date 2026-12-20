/**
 * localStorage için güvenli sarmalayıcı — SSR'da ve gizli sekmede (erişim engelli) hata fırlatmaz.
 */
export function readStorage<T>(key: string, fallback: T, isValid?: (value: unknown) => value is T): T {
  if (!import.meta.client) return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (isValid && !isValid(parsed)) return fallback
    // isValid verilmediyse çağıran taraf şekilden sorumludur (yalnızca uygulamanın kendi yazdığı anahtarlar okunur)
    return parsed as T
  }
  catch {
    return fallback
  }
}

export function writeStorage(key: string, value: unknown): void {
  if (!import.meta.client) return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  }
  catch {
    // kota dolu / erişim yok — sessizce geç
  }
}

export function removeStorage(key: string): void {
  if (!import.meta.client) return
  try {
    window.localStorage.removeItem(key)
  }
  catch {
    // yoksay
  }
}

export const STORAGE_KEYS = {
  cart: 'tribun:cart',
  favorites: 'tribun:favorites',
  coupon: 'tribun:coupon',
  recent: 'tribun:recently-viewed',
  theme: 'tribun:theme',
  cookieConsent: 'tribun:cookie-consent',
  checkout: 'tribun:checkout',
  localDb: 'tribun:local-db',
  localSession: 'tribun:local-session',
} as const
