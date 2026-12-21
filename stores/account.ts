import { defineStore } from 'pinia'
import type { Address, AddressInput, Order, Review } from '~/types'

/** Hesap verileri: adresler, siparişler, kullanıcının yorumları (Firestore / yerel servis) */
export const useAccountStore = defineStore('account', () => {
  const addresses = ref<Address[]>([])
  const orders = ref<Order[]>([])
  const reviews = ref<Review[]>([])
  const loaded = reactive({ addresses: false, orders: false, reviews: false })
  const loading = reactive({ addresses: false, orders: false, reviews: false })

  const defaultAddress = computed(() => addresses.value.find(a => a.isDefault) ?? addresses.value[0] ?? null)

  function uid(): string {
    const auth = useAuthStore()
    if (!auth.user) throw new AppError('data/permission-denied')
    return auth.user.uid
  }

  async function loadAddresses(force = false) {
    if (loaded.addresses && !force) return addresses.value
    loading.addresses = true
    try {
      addresses.value = await useServices().data.listAddresses(uid())
      loaded.addresses = true
      return addresses.value
    }
    finally {
      loading.addresses = false
    }
  }

  async function saveAddress(input: AddressInput, id?: string): Promise<Address> {
    const saved = await useServices().data.saveAddress(uid(), input, id)
    await loadAddresses(true)
    return saved
  }

  async function deleteAddress(id: string) {
    const wasDefault = addresses.value.find(a => a.id === id)?.isDefault ?? false
    await useServices().data.deleteAddress(uid(), id)
    addresses.value = addresses.value.filter(a => a.id !== id)
    // Varsayılan adres silindiyse kalan ilk adres varsayılan yapılır (hesapta varsayılansız adres kalmaz)
    const next = addresses.value[0]
    if (wasDefault && next) await setDefaultAddress(next.id)
    // Ödeme akışında seçili adres silindiyse seçim temizlenir
    const checkout = useCheckoutStore()
    if (checkout.addressId === id) checkout.addressId = null
  }

  async function setDefaultAddress(id: string) {
    const address = addresses.value.find(a => a.id === id)
    if (!address) return
    const { id: _id, userId: _u, createdAt: _c, ...input } = address
    await saveAddress({ ...input, isDefault: true }, id)
  }

  async function loadOrders(force = false) {
    if (loaded.orders && !force) return orders.value
    loading.orders = true
    try {
      orders.value = await useServices().data.listOrders(uid())
      loaded.orders = true
      return orders.value
    }
    finally {
      loading.orders = false
    }
  }

  async function getOrder(id: string): Promise<Order | null> {
    const cached = orders.value.find(o => o.id === id)
    if (cached) return cached
    return useServices().data.getOrder(uid(), id)
  }

  async function loadReviews(force = false) {
    if (loaded.reviews && !force) return reviews.value
    loading.reviews = true
    try {
      reviews.value = await useServices().data.listUserReviews(uid())
      loaded.reviews = true
      return reviews.value
    }
    finally {
      loading.reviews = false
    }
  }

  async function deleteReview(id: string) {
    await useServices().data.deleteReview(uid(), id)
    reviews.value = reviews.value.filter(r => r.id !== id)
  }

  function clear() {
    addresses.value = []
    orders.value = []
    reviews.value = []
    loaded.addresses = loaded.orders = loaded.reviews = false
  }

  return {
    addresses,
    orders,
    reviews,
    loaded,
    loading,
    defaultAddress,
    loadAddresses,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
    loadOrders,
    getOrder,
    loadReviews,
    deleteReview,
    clear,
  }
})
