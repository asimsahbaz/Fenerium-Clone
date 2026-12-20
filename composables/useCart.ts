import type { AddToCartInput } from '~/stores/cart'

/**
 * Sepet işlemlerinin arayüz tarafı: store'u çağırır, sonuca göre toast gösterir ve mini sepeti açar.
 */
export function useCart() {
  const cart = useCartStore()
  const ui = useUiStore()
  const toast = useToast()
  const { t } = useLocale()

  function add(input: AddToCartInput, options: { openMiniCart?: boolean } = {}): boolean {
    const result = cart.addItem(input)
    if (!result.ok) {
      if (result.reason === 'size-required') toast.warning(t('product.selectSize'))
      else if (result.reason === 'max-quantity') toast.warning(t('cart.maxQuantity', { n: MAX_ITEM_QUANTITY }))
      else toast.error(t('product.outOfStock'))
      return false
    }
    ui.closeModal()
    if (options.openMiniCart ?? true) ui.openDrawer('miniCart')
    toast.success(t('product.added'), input.product.name, { label: t('cart.viewCart'), to: '/sepet' })
    return true
  }

  /** Satırı kaldırır ve "Geri Al" eylemli bildirim gösterir */
  function remove(id: string) {
    const removed = cart.removeItem(id)
    if (!removed) return
    toast.show({
      type: 'info',
      title: t('cart.removed'),
      message: removed.item.name,
      duration: 5000,
      action: { label: t('cart.undo'), handler: () => cart.restoreItem(removed.item, removed.index) },
    })
  }

  return {
    cart,
    add,
    remove,
    totals: computed(() => cart.totals),
    count: computed(() => cart.count),
  }
}
