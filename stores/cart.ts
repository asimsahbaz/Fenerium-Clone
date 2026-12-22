import { defineStore } from 'pinia'
import type { CartItem, Coupon, Customization, GiftCardDetails, Product, ProductListResult } from '~/types'

export interface AddToCartInput {
  product: Pick<Product, 'id' | 'slug' | 'name' | 'image' | 'brandName' | 'price' | 'oldPrice' | 'cartDiscountRate' | 'campaignSlugs' | 'color' | 'sizes'>
  size: string | null
  quantity?: number
  customization?: Customization | null
}

export type AddToCartResult =
  | { ok: true, item: CartItem }
  | { ok: false, reason: 'max-quantity' | 'out-of-stock' | 'size-required' }

export type CouponResult = 'applied' | 'invalid' | 'min-total' | 'first-order' | 'gift-card'

function isCartItemArray(value: unknown): value is CartItem[] {
  return Array.isArray(value) && value.every(v => typeof v === 'object' && v !== null && 'id' in v && 'quantity' in v && 'campaignSlugs' in v)
}

export function cartLineId(productId: string, size: string | null, customization: Customization | null | undefined): string {
  const custom = customization ? `${customization.name.toLocaleUpperCase('tr-TR')}#${customization.number}` : '-'
  return `${productId}|${size ?? '-'}|${custom}`
}

/** Sepet: satırlar, kupon ve toplamlar (toplam hesabı utils/pricing.ts'deki saf fonksiyonla) */
export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const coupon = ref<Coupon | null>(null)
  const restored = ref(false)

  const totals = computed(() => computeCartTotals(items.value, coupon.value))
  const count = computed(() => totals.value.itemCount)
  const isEmpty = computed(() => items.value.length === 0)

  function addItem(input: AddToCartInput): AddToCartResult {
    const { product, size } = input
    const quantity = input.quantity ?? 1
    const sizeStock = size ? product.sizes.find(s => s.size === size) : product.sizes[0]
    if (product.sizes.length > 1 && !size) return { ok: false, reason: 'size-required' }
    if (!sizeStock || sizeStock.stock <= 0) return { ok: false, reason: 'out-of-stock' }

    const maxQuantity = Math.min(MAX_ITEM_QUANTITY, sizeStock.stock)
    const id = cartLineId(product.id, size, input.customization)
    const existing = items.value.find(i => i.id === id)
    if (existing) {
      if (existing.quantity + quantity > maxQuantity) return { ok: false, reason: 'max-quantity' }
      existing.quantity += quantity
      return { ok: true, item: existing }
    }
    if (quantity > maxQuantity) return { ok: false, reason: 'max-quantity' }
    const item: CartItem = {
      id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      brandName: product.brandName,
      price: product.price,
      oldPrice: product.oldPrice,
      cartDiscountRate: product.cartDiscountRate,
      campaignSlugs: product.campaignSlugs,
      size,
      colorName: product.color.name,
      quantity,
      maxQuantity,
      customization: input.customization ?? null,
      addedAt: new Date().toISOString(),
    }
    items.value.push(item)
    return { ok: true, item }
  }

  /**
   * Hediye kartını sepete ekler. Kod burada ÜRETİLMEZ: kart dijital bir üründür ve kodu ancak ödeme
   * tamamlanınca (checkout.placeOrder) oluşturulup siparişe yazılır.
   */
  function addGiftCard(details: GiftCardDetails, quantity = 1): AddToCartResult {
    const clean: GiftCardDetails = {
      amount: details.amount,
      design: details.design,
      recipient: details.recipient.trim(),
      sender: details.sender.trim(),
      message: details.message.trim(),
    }
    const id = `${GIFT_CARD_PRODUCT_ID}|${clean.amount}|${clean.design}|${clean.recipient.toLocaleLowerCase('tr-TR')}|${clean.sender.toLocaleLowerCase('tr-TR')}|${clean.message}`
    const existing = items.value.find(i => i.id === id)
    if (existing) {
      if (existing.quantity + quantity > existing.maxQuantity) return { ok: false, reason: 'max-quantity' }
      existing.quantity += quantity
      return { ok: true, item: existing }
    }
    const item: CartItem = {
      id,
      productId: GIFT_CARD_PRODUCT_ID,
      slug: 'hediye-karti',
      name: 'Hediye Kartı',
      image: giftCardImage(clean.design),
      brandName: 'Fener Store',
      price: clean.amount,
      oldPrice: null,
      cartDiscountRate: 0,
      campaignSlugs: [],
      size: null,
      colorName: '',
      quantity,
      maxQuantity: 5,
      customization: null,
      giftCard: clean,
      addedAt: new Date().toISOString(),
    }
    items.value.push(item)
    return { ok: true, item }
  }

  function updateQuantity(id: string, quantity: number) {
    const item = items.value.find(i => i.id === id)
    if (!item) return
    item.quantity = Math.max(1, Math.min(item.maxQuantity, Math.round(quantity)))
  }

  /** Satırı kaldırır; "Geri Al" için kaldırılan satırı ve konumunu döndürür */
  function removeItem(id: string): { item: CartItem, index: number } | null {
    const index = items.value.findIndex(i => i.id === id)
    if (index === -1) return null
    const [item] = items.value.splice(index, 1)
    return item ? { item, index } : null
  }

  function restoreItem(item: CartItem, index: number) {
    if (items.value.some(i => i.id === item.id)) return
    items.value.splice(Math.min(index, items.value.length), 0, item)
  }

  function clear() {
    items.value = []
    coupon.value = null
  }

  async function applyCoupon(code: string): Promise<{ status: CouponResult, minTotal?: number }> {
    // Hediye kartı kodu kupon değildir; ödeme adımındaki kendi alanında kullanılır
    if (isGiftCode(code)) return { status: 'gift-card' }
    const api = useApi()
    try {
      const found = await api.get<Coupon>(`/coupons/${encodeURIComponent(code.trim())}`)
      // Kupon yalnızca fiziksel ürünlere uygulanır (hediye kartı satırları hariç)
      const giftLines = items.value.reduce((s, i) => s + (i.giftCard ? i.price * i.quantity : 0), 0)
      const afterCampaign = totals.value.subtotal - giftLines - totals.value.campaignDiscount
      if (afterCampaign < found.minTotal) return { status: 'min-total', minTotal: found.minTotal }
      if (found.firstOrderOnly && (await hasPreviousOrders())) return { status: 'first-order' }
      coupon.value = found
      return { status: 'applied' }
    }
    catch {
      return { status: 'invalid' }
    }
  }

  /** "İlk siparişe özel" kupon kontrolü — misafirse ödeme adımında (girişten sonra) tekrar denetlenir */
  async function hasPreviousOrders(): Promise<boolean> {
    const auth = useAuthStore()
    if (!auth.isLoggedIn) return false
    const orders = await useAccountStore().loadOrders()
    return orders.length > 0
  }

  function removeCoupon() {
    coupon.value = null
  }

  /** Giriş yapınca uzak (Firestore) sepetle birleştir: aynı satırda büyük adet korunur (çift sayımı önler) */
  function merge(remote: CartItem[]) {
    for (const r of remote) {
      const local = items.value.find(i => i.id === r.id)
      if (local) local.quantity = Math.min(local.maxQuantity, Math.max(local.quantity, r.quantity))
      else items.value.push({ ...r, campaignSlugs: r.campaignSlugs ?? [] })
    }
  }

  // --- Kalıcılık (yerel) ---
  function persistLocal() {
    writeStorage(STORAGE_KEYS.cart, items.value)
    writeStorage(STORAGE_KEYS.coupon, coupon.value)
  }

  /** localStorage'dan bir kez geri yükler. SSR sayfalarında hidrasyondan SONRA çağrılır. */
  function ensureRestored() {
    if (restored.value || !import.meta.client) return
    restored.value = true
    const stored = readStorage<CartItem[]>(STORAGE_KEYS.cart, [], isCartItemArray)
    if (stored.length && items.value.length === 0) items.value = stored
    coupon.value = readStorage<Coupon | null>(STORAGE_KEYS.coupon, null)
  }

  /** Dil değişince sepetteki ürün adı/marka/renk metinlerini yeni dilde günceller (fiyat ve adet dokunulmaz) */
  async function relocalize() {
    if (coupon.value) {
      const code = coupon.value.code
      useApi().get<Coupon>(`/coupons/${encodeURIComponent(code)}`).then((c) => {
        if (coupon.value?.code === code) coupon.value = c
      }).catch(() => {})
    }
    const products = items.value.filter(i => !i.giftCard)
    if (!products.length) return
    const ids = [...new Set(products.map(i => i.productId))]
    const res = await useApi().get<ProductListResult>('/products', { ids: ids.join(','), limit: 60 })
    const byId = new Map(res.items.map(p => [p.id, p]))
    for (const item of items.value) {
      const p = byId.get(item.productId)
      if (!p) continue
      item.name = p.name
      item.brandName = p.brandName
      item.colorName = p.color.name
    }
    persistLocal()
  }

  return {
    items,
    coupon,
    relocalize,
    restored,
    totals,
    count,
    isEmpty,
    addItem,
    updateQuantity,
    removeItem,
    restoreItem,
    addGiftCard,
    clear,
    applyCoupon,
    removeCoupon,
    merge,
    hasPreviousOrders,
    persistLocal,
    ensureRestored,
  }
})
