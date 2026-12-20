/**
 * guest: Yalnızca misafirlerin görmesi gereken sayfalar (giriş, kayıt, şifre sıfırlama).
 * Kullanıcı zaten girişliyse hesabına (veya redirect parametresine) yönlendirilir.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.whenReady()
  if (auth.isLoggedIn) {
    const redirect = typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/') ? to.query.redirect : '/hesabim'
    return navigateTo(redirect)
  }
})
