export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: number
  type: ToastType
  title: string
  message?: string
  /** ms — 0 ise otomatik kapanmaz */
  duration: number
  /** Bağlantı (to) veya geri çağırma (handler) içeren eylem düğmesi, ör. "Sepete Git", "Geri Al" */
  action?: { label: string, to?: string, handler?: () => void }
}

export type ToastInput = Omit<Toast, 'id' | 'duration'> & { duration?: number }

export type ModalName = 'login' | 'quickView' | 'sizeGuide' | 'search'

export type DrawerName = 'miniCart' | 'mobileMenu' | 'filters'

export type ThemeMode = 'light' | 'dark'

export type Locale = 'tr' | 'en'

export interface StepItem {
  key: string
  label: string
  to: string
}

export interface SelectOption<T extends string | number = string> {
  value: T
  label: string
  disabled?: boolean
}

/** Statik navigasyon (header mega menü / mobil menü) */
export interface NavLink {
  label: string
  to: string
}

export interface NavGroup {
  title: string
  to: string
  links: NavLink[]
}

export interface NavItem {
  id: string
  label: string
  to: string
  highlight?: boolean
  image?: string
  groups: NavGroup[]
}
