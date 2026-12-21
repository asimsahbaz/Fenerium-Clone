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
  cart: 'fener:cart',
  favorites: 'fener:favorites',
  coupon: 'fener:coupon',
  recent: 'fener:recently-viewed',
  theme: 'fener:theme',
  cookieConsent: 'fener:cookie-consent',
  checkout: 'fener:checkout',
  localDb: 'fener:local-db',
  localSession: 'fener:local-session',
} as const
