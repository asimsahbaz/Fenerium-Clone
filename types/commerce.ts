import type { ShippingMethod } from './content'
import type { SportBranch } from './product'

/** Forma kişiselleştirme (isim + numara baskısı) */
export interface Customization {
  name: string
  number: string
  fee: number
}

export type GiftCardDesign = 'lacivert' | 'sari' | 'cubuklu'

/** Hediye kartı satırının ayrıntıları (sepette ve siparişte) */
export interface GiftCardDetails {
  amount: number
  design: GiftCardDesign
  recipient: string
  sender: string
  message: string
}

/**
 * Satın alınmış hediye kartı (Firestore "giftCards/{code}").
 * Kod yalnızca ödeme tamamlanınca üretilir; ödemede kullanıldıkça bakiye düşer.
 */
export interface GiftCard extends GiftCardDetails {
  code: string
  balance: number
  purchaserId: string
  orderId: string
  createdAt: string
  expiresAt: string
}

export interface CartItem {
  /** productId + beden + kişiselleştirme birleşiminden üretilen anahtar */
  id: string
  productId: string
  slug: string
  name: string
  image: string
  brandName: string
  price: number
  oldPrice: number | null
  cartDiscountRate: number
  /** Sepet kurallarını (ör. 3 al 2 öde) uygulamak için ürünün kampanyaları */
  campaignSlugs: string[]
  size: string | null
  colorName: string
  quantity: number
  maxQuantity: number
  customization: Customization | null
  /** Yalnızca hediye kartı satırlarında dolu (dijital ürün: kargo ve kupon dışı) */
  giftCard?: GiftCardDetails | null
  addedAt: string
}

export interface CartTotals {
  itemCount: number
  subtotal: number
  campaignDiscount: number
  couponDiscount: number
  customizationTotal: number
  shipping: number
  total: number
  /** Ücretsiz kargoya kalan tutar (0 ise ücretsiz) */
  freeShippingRemaining: number
  /** Ödemede kullanılan hediye kartı tutarı (total bundan sonra kalan ödenecek tutardır) */
  giftCardPayment?: number
}

export interface AppUser {
  uid: string
  email: string
  displayName: string
  emailVerified: boolean
}

export type GenderPreference = 'kadin' | 'erkek' | 'belirtmek-istemiyorum'

export interface UserProfile {
  uid: string
  firstName: string
  lastName: string
  email: string
  phone: string
  birthDate: string | null
  gender: GenderPreference | null
  branch: SportBranch | null
  newsletter: boolean
  createdAt: string
  updatedAt: string
}

export interface Address {
  id: string
  userId: string
  title: string
  firstName: string
  lastName: string
  phone: string
  city: string
  district: string
  neighborhood: string
  line: string
  postalCode: string
  isDefault: boolean
  createdAt: string
}

export type AddressInput = Omit<Address, 'id' | 'userId' | 'createdAt'>

export interface LoginCredentials {
  email: string
  password: string
  remember: boolean
}

export interface RegisterInput {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
  gender: GenderPreference | null
  birthDate: string | null
  branch: SportBranch | null
  acceptTerms: boolean
  marketingConsent: boolean
}

export type OrderStatus = 'received' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderItem {
  productId: string
  slug: string
  name: string
  image: string
  size: string | null
  colorName: string
  quantity: number
  unitPrice: number
  customization: Customization | null
  /** Hediye kartı satırı: ödemeden sonra üretilen kodlarla birlikte */
  giftCard?: (GiftCardDetails & { codes: string[] }) | null
  lineTotal: number
}

export type CardBrand = 'visa' | 'mastercard' | 'troy' | 'amex' | 'other'

/** gift-card: tutarın tamamı hediye kartıyla ödendi */
export type PaymentMethod = 'card' | 'transfer' | 'gift-card'

/** Siparişe kaydedilen ödeme özeti — kart numarası / CVV ASLA saklanmaz */
export interface PaymentSummary {
  method: PaymentMethod
  cardBrand: CardBrand | null
  installments: number
}

export type AddressSnapshot = Omit<Address, 'id' | 'userId' | 'createdAt' | 'isDefault'>

export interface OrderTimelineEvent {
  status: OrderStatus
  date: string
  note: string
}

export interface Order {
  id: string
  orderNumber: string
  userId: string
  items: OrderItem[]
  shippingAddress: AddressSnapshot
  shippingMethod: ShippingMethod
  payment: PaymentSummary
  totals: CartTotals
  couponCode: string | null
  /** Ödemede kullanılan hediye kartı kodu (varsa) */
  giftCardCode?: string | null
  status: OrderStatus
  timeline: OrderTimelineEvent[]
  trackingNo: string | null
  createdAt: string
}

export type OrderInput = Omit<Order, 'id' | 'createdAt'>

/** Ödeme formu — yalnızca istemcide doğrulama için kullanılır, hiçbir yere kaydedilmez */
export interface CardFormInput {
  holder: string
  number: string
  expiry: string
  cvv: string
  installments: number
  accept: boolean
}

export interface Review {
  id: string
  productId: string
  productSlug: string
  productName: string
  userId: string
  userName: string
  rating: number
  title: string
  comment: string
  size: string | null
  createdAt: string
}

export interface ReviewInput {
  rating: number
  title: string
  comment: string
  size: string | null
}

export interface RatingSummary {
  average: number
  count: number
  /** [1 yıldız, 2 yıldız, ... 5 yıldız] adetleri */
  distribution: [number, number, number, number, number]
}
