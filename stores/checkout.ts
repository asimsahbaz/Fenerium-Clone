import { defineStore } from 'pinia'
import type { CardBrand, GiftCard, Order, OrderInput, OrderItem, PaymentMethod, ShippingMethod, ShippingOption } from '~/types'

interface CheckoutDraft {
  addressId: string | null
  shippingMethod: ShippingMethod | null
}

const DRAFT_KEY = 'tribun:checkout-draft'

function readDraft(): CheckoutDraft {
  if (!import.meta.client) return { addressId: null, shippingMethod: null }
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : null
    if (typeof parsed === 'object' && parsed !== null && 'addressId' in parsed && 'shippingMethod' in parsed) {
      const addressId = typeof parsed.addressId === 'string' ? parsed.addressId : null
      const method = parsed.shippingMethod
      const shippingMethod = method === 'standard' || method === 'express' || method === 'store-pickup' ? method : null
      return { addressId, shippingMethod }
    }
  }
  catch {
    // yoksay
  }
  return { addressId: null, shippingMethod: null }
}

function makeOrderNumber(): string {
  const d = new Date()
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  return `TS${ymd}${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`
}

/** Çok adımlı ödeme akışı: adres -> kargo -> ödeme */
export const useCheckoutStore = defineStore('checkout', () => {
  const draft = readDraft()
  const addressId = ref<string | null>(draft.addressId)
  const shippingMethod = ref<ShippingMethod | null>(draft.shippingMethod)
  const shippingOptions = ref<ShippingOption[]>([])
  const placing = ref(false)
  const lastOrder = ref<Order | null>(null)
  /** Ödemede kullanılacak hediye kartı (kod + o anki bakiye) */
  const appliedGiftCard = ref<{ code: string, balance: number } | null>(null)

  const cart = useCartStore()

  const selectedShipping = computed(() => shippingOptions.value.find(o => o.id === shippingMethod.value) ?? null)
  const totals = computed(() => computeCartTotals(
    cart.items,
    cart.coupon,
    selectedShipping.value ? { price: selectedShipping.value.price, freeThreshold: selectedShipping.value.freeThreshold } : DEFAULT_SHIPPING,
    appliedGiftCard.value?.balance ?? 0,
  ))
  /** Sepette yalnızca hediye kartı varsa kargo adımı gerekmez (dijital teslimat) */
  const digitalOnly = computed(() => cart.items.length > 0 && cart.items.every(i => i.giftCard))

  type GiftCardResult = 'applied' | 'invalid' | 'empty' | 'expired'
  /** Ödeme adımında hediye kartı kodunu doğrular ve uygular (bakiye sipariş anında düşülür) */
  async function applyGiftCard(code: string): Promise<GiftCardResult> {
    if (!isGiftCode(code)) return 'invalid'
    const card = await useServices().data.getGiftCard(code)
    if (!card) return 'invalid'
    if (card.expiresAt < new Date().toISOString()) return 'expired'
    if (card.balance <= 0) return 'empty'
    appliedGiftCard.value = { code: card.code, balance: card.balance }
    return 'applied'
  }

  function removeGiftCard() {
    appliedGiftCard.value = null
  }

  function saveDraft() {
    if (!import.meta.client) return
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ addressId: addressId.value, shippingMethod: shippingMethod.value }))
  }

  watch([addressId, shippingMethod], saveDraft)

  async function loadShippingOptions(force = false) {
    if (shippingOptions.value.length && !force) return shippingOptions.value
    shippingOptions.value = await useApi().get<ShippingOption[]>('/shipping-options')
    return shippingOptions.value
  }

  /**
   * Siparişi oluşturur. Kart bilgisi parametre olarak bile alınmaz; yalnızca özet (marka, taksit) kaydedilir.
   * Sıra: (1) çift tıklama koruması, (2) 3D Secure simülasyonu, (3) kupon/hediye kartı son kontrolü,
   * (4) hediye kartı bakiyesinden düşüm, (5) sipariş kaydı, (6) satın alınan hediye kartlarının kodlarının üretilmesi.
   */
  async function placeOrder(payment: { method: PaymentMethod, cardBrand: CardBrand | null, installments: number }): Promise<Order> {
    if (placing.value) throw new AppError('unknown', 'Sipariş zaten işleniyor')
    const auth = useAuthStore()
    const account = useAccountStore()
    if (!auth.user) throw new AppError('data/permission-denied')
    const address = account.addresses.find(a => a.id === addressId.value)
    const method = digitalOnly.value ? 'standard' : shippingMethod.value
    if (!address || !method) throw new AppError('data/not-found')

    placing.value = true
    try {
      // 3D Secure doğrulama simülasyonu (placing=true iken: ikinci tıklama yeni sipariş açamaz)
      if (payment.method === 'card') await new Promise(resolve => setTimeout(resolve, 900))

      // Misafirken uygulanan "ilk siparişe özel" kupon, giriş yapılmış hesapta tekrar denetlenir
      if (cart.coupon?.firstOrderOnly && (await cart.hasPreviousOrders())) {
        cart.removeCoupon()
        throw new AppError('data/coupon-first-order')
      }

      const finalTotals = totals.value
      const giftCardUsed = appliedGiftCard.value && (finalTotals.giftCardPayment ?? 0) > 0 ? appliedGiftCard.value.code : null
      if (finalTotals.total > 0 && payment.method === 'gift-card') throw new AppError('data/gift-card-balance')
      if (giftCardUsed) {
        await useServices().data.redeemGiftCard(giftCardUsed, finalTotals.giftCardPayment ?? 0)
      }

      const now = new Date()
      const expiresAt = giftCardExpiry(now)
      const items: OrderItem[] = cart.items.map(i => ({
        productId: i.productId,
        slug: i.slug,
        name: i.name,
        image: i.image,
        size: i.size,
        colorName: i.colorName,
        quantity: i.quantity,
        unitPrice: i.price,
        customization: i.customization,
        giftCard: i.giftCard ? { ...i.giftCard, codes: Array.from({ length: i.quantity }, () => generateGiftCode()) } : null,
        lineTotal: Math.round(i.price * i.quantity * 100) / 100,
      }))
      const orderNumber = makeOrderNumber()
      const input: OrderInput = {
        orderNumber,
        userId: auth.user.uid,
        items,
        shippingAddress: {
          title: address.title,
          firstName: address.firstName,
          lastName: address.lastName,
          phone: address.phone,
          city: address.city,
          district: address.district,
          neighborhood: address.neighborhood,
          line: address.line,
          postalCode: address.postalCode,
        },
        shippingMethod: method,
        payment,
        totals: finalTotals,
        couponCode: cart.coupon?.code ?? null,
        giftCardCode: giftCardUsed,
        status: 'received',
        timeline: [{ status: 'received', date: now.toISOString(), note: 'Sipariş alındı.' }],
        trackingNo: digitalOnly.value ? null : orderNumber,
      }
      const order = await useServices().data.createOrder(input)

      const cards: GiftCard[] = items.flatMap(i => (i.giftCard
        ? i.giftCard.codes.map(code => ({
            code,
            amount: i.giftCard!.amount,
            balance: i.giftCard!.amount,
            design: i.giftCard!.design,
            recipient: i.giftCard!.recipient,
            sender: i.giftCard!.sender,
            message: i.giftCard!.message,
            purchaserId: auth.user!.uid,
            orderId: order.id,
            createdAt: now.toISOString(),
            expiresAt,
          }))
        : []))
      if (cards.length) await useServices().data.issueGiftCards(cards)

      lastOrder.value = order
      account.orders = [order, ...account.orders]
      cart.clear()
      reset()
      return order
    }
    finally {
      placing.value = false
    }
  }

  function reset() {
    addressId.value = null
    shippingMethod.value = null
    appliedGiftCard.value = null
    if (import.meta.client) window.sessionStorage.removeItem(DRAFT_KEY)
  }

  return { addressId, shippingMethod, shippingOptions, selectedShipping, totals, digitalOnly, appliedGiftCard, placing, lastOrder, loadShippingOptions, applyGiftCard, removeGiftCard, placeOrder, reset }
})
