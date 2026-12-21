import { defineStore } from 'pinia'
import type { CardBrand, Order, OrderInput, OrderItem, PaymentMethod, ShippingMethod, ShippingOption } from '~/types'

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

  const cart = useCartStore()

  const selectedShipping = computed(() => shippingOptions.value.find(o => o.id === shippingMethod.value) ?? null)
  const totals = computed(() => computeCartTotals(
    cart.items,
    cart.coupon,
    selectedShipping.value ? { price: selectedShipping.value.price, freeThreshold: selectedShipping.value.freeThreshold } : DEFAULT_SHIPPING,
  ))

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

  /** Siparişi oluşturur. Kart bilgisi parametre olarak bile alınmaz; yalnızca özet (marka, taksit) kaydedilir. */
  async function placeOrder(payment: { method: PaymentMethod, cardBrand: CardBrand | null, installments: number }): Promise<Order> {
    const auth = useAuthStore()
    const account = useAccountStore()
    if (!auth.user) throw new AppError('data/permission-denied')
    const address = account.addresses.find(a => a.id === addressId.value)
    if (!address || !shippingMethod.value) throw new AppError('data/not-found')

    placing.value = true
    try {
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
        lineTotal: Math.round(i.price * i.quantity * 100) / 100,
      }))
      const now = new Date().toISOString()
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
        shippingMethod: shippingMethod.value,
        payment,
        totals: totals.value,
        couponCode: cart.coupon?.code ?? null,
        status: 'received',
        timeline: [{ status: 'received', date: now, note: 'Sipariş alındı.' }],
        trackingNo: orderNumber,
      }
      const order = await useServices().data.createOrder(input)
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
    if (import.meta.client) window.sessionStorage.removeItem(DRAFT_KEY)
  }

  return { addressId, shippingMethod, shippingOptions, selectedShipping, totals, placing, lastOrder, loadShippingOptions, placeOrder, reset }
})
