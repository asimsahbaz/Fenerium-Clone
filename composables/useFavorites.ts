/** Favori ekle/çıkar + bildirim. Misafir kullanıcılar da favori ekleyebilir (giriş yapınca hesaba taşınır). */
export function useFavorites() {
  const favorites = useFavoritesStore()
  const toast = useToast()
  const { t } = useLocale()

  function toggle(productId: string, productName?: string) {
    const added = favorites.toggle(productId)
    if (added) toast.success(t('product.favoriteAdded'), productName, { label: t('header.favorites'), to: '/hesabim/favorilerim' })
    else toast.info(t('product.favoriteRemoved'), productName)
    return added
  }

  return { favorites, toggle, isFavorite: (id: string) => favorites.has(id) }
}
