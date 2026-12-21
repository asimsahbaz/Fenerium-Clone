import type { LoginCredentials, RegisterInput } from '~/types'

/**
 * Kimlik doğrulama işlemlerinin arayüz tarafı: store eylemleri + bildirim + yönlendirme.
 * Hatalar çağırana geri fırlatılır; formlar mesajı `useErrorMessage()` ile gösterir.
 */
export function useAuth() {
  const auth = useAuthStore()
  const ui = useUiStore()
  const toast = useToast()
  const { t } = useLocale()

  async function login(credentials: LoginCredentials, redirect?: string | null) {
    await auth.login(credentials)
    toast.success(t('auth.welcomeBack', { name: auth.firstName }))
    ui.closeModal()
    if (redirect) await navigateTo(safeRedirect(redirect))
  }

  async function register(input: RegisterInput, redirect?: string | null) {
    await auth.register(input)
    toast.success(t('auth.registered'))
    ui.closeModal()
    await navigateTo(safeRedirect(redirect))
  }

  async function logout() {
    await auth.logout()
    toast.info(t('auth.loggedOut'))
    await navigateTo('/')
  }

  /** Giriş gerektiren bir eylemden önce: giriş yoksa giriş modalını açar ve false döner */
  function requireAuth(redirect?: string): boolean {
    if (auth.isLoggedIn) return true
    ui.openLogin(redirect ?? null)
    return false
  }

  return {
    user: computed(() => auth.user),
    isLoggedIn: computed(() => auth.isLoggedIn),
    isReady: computed(() => auth.isReady),
    mode: computed(() => auth.mode),
    login,
    register,
    logout,
    requireAuth,
  }
}
