/** Express API'den gelen yardımcı içerikler (mağazalar, SSS, kargo seçenekleri, kargo takibi) */

export type StoreType = 'magaza' | 'stadyum' | 'avm'

export interface StoreLocation {
  id: string
  name: string
  city: string
  district: string
  address: string
  phone: string
  hours: string
  type: StoreType
  /** Harita yerine kullanılan şematik konum (0-100 arası yüzde) */
  mapX: number
  mapY: number
}

export interface FaqItem {
  id: string
  category: string
  question: string
  answer: string
}

export type ShippingMethod = 'standard' | 'express' | 'store-pickup'

export interface ShippingOption {
  id: ShippingMethod
  title: string
  description: string
  price: number
  /** Bu tutarın üzerinde ücretsiz (null: eşik yok) */
  freeThreshold: number | null
  estimatedDays: string
}

export type ShipmentStepStatus = 'done' | 'current' | 'upcoming'

export interface ShipmentEvent {
  title: string
  description: string
  location: string
  date: string | null
  status: ShipmentStepStatus
}

export interface ShipmentTracking {
  trackingNo: string
  carrier: string
  estimatedDelivery: string
  events: ShipmentEvent[]
}

export interface Coupon {
  code: string
  type: 'percent' | 'fixed'
  value: number
  minTotal: number
  /** Yalnızca hiç siparişi olmayan kullanıcı kullanabilir */
  firstOrderOnly?: boolean
  description: string
}
