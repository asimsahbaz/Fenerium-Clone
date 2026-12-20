import { defineStore } from 'pinia'
import type { AppUser, DataMode, LoginCredentials, RegisterInput, UserProfile } from '~/types'

export type AuthStatus = 'idle' | 'loading' | 'ready'

type AuthListener = (user: AppUser | null, previous: AppUser | null) => void | Promise<void>

/** Kimlik doğrulama durumu (Firebase Auth veya yerel demo servis) */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<AppUser | null>(null)
  const profile = ref<UserProfile | null>(null)
  const status = ref<AuthStatus>('idle')
  const mode = ref<DataMode>('local')

  let resolveReady: () => void = () => {}
  const readyPromise = new Promise<void>((resolve) => {
    resolveReady = resolve
  })

  const isLoggedIn = computed(() => user.value !== null)
  const isReady = computed(() => status.value === 'ready')
  const firstName = computed(() => profile.value?.firstName || user.value?.displayName.split(' ')[0] || user.value?.email.split('@')[0] || '')
  const fullName = computed(() => (profile.value ? `${profile.value.firstName} ${profile.value.lastName}`.trim() : user.value?.displayName ?? ''))

  async function loadProfile(uid: string) {
    try {
      profile.value = await useServices().data.getProfile(uid)
    }
    catch {
      profile.value = null
    }
  }

  /** Servise abone olur. Kullanıcı değiştiğinde listener çağrılır (sepet/favori senkronu için). */
  function init(listener?: AuthListener) {
    if (status.value !== 'idle') return
    status.value = 'loading'
    const services = useServices()
    mode.value = services.mode
    services.auth.onChange(async (next) => {
      const previous = user.value
      user.value = next
      if (next) await loadProfile(next.uid)
      else profile.value = null
      if (status.value !== 'ready') {
        status.value = 'ready'
        resolveReady()
      }
      if (listener && previous?.uid !== next?.uid) await listener(next, previous)
    })
  }

  /** Route middleware'leri ilk oturum kontrolünü bekler */
  function whenReady(): Promise<void> {
    return readyPromise
  }

  async function login(credentials: LoginCredentials) {
    const signedIn = await useServices().auth.signIn(credentials.email, credentials.password, credentials.remember)
    user.value = signedIn
    await loadProfile(signedIn.uid)
    return signedIn
  }

  async function register(input: RegisterInput) {
    const services = useServices()
    const created = await services.auth.signUp(input)
    const now = new Date().toISOString()
    const newProfile: UserProfile = {
      uid: created.uid,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.replace(/\D/g, ''),
      birthDate: input.birthDate || null,
      gender: input.gender,
      branch: input.branch,
      newsletter: input.marketingConsent,
      createdAt: now,
      updatedAt: now,
    }
    await services.data.saveProfile(newProfile)
    user.value = created
    profile.value = newProfile
    return created
  }

  async function logout() {
    await useServices().auth.signOut()
    user.value = null
    profile.value = null
  }

  function resetPassword(email: string) {
    return useServices().auth.sendPasswordReset(email)
  }

  async function updateProfile(patch: Partial<Omit<UserProfile, 'uid' | 'email' | 'createdAt'>>) {
    if (!user.value) return
    const services = useServices()
    const base: UserProfile = profile.value ?? {
      uid: user.value.uid,
      firstName: '',
      lastName: '',
      email: user.value.email,
      phone: '',
      birthDate: null,
      gender: null,
      branch: null,
      newsletter: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const next: UserProfile = { ...base, ...patch, updatedAt: new Date().toISOString() }
    await services.data.saveProfile(next)
    const displayName = `${next.firstName} ${next.lastName}`.trim()
    if (displayName && displayName !== user.value.displayName) {
      await services.auth.updateDisplayName(displayName)
      user.value = { ...user.value, displayName }
    }
    profile.value = next
  }

  return {
    user,
    profile,
    status,
    mode,
    isLoggedIn,
    isReady,
    firstName,
    fullName,
    init,
    whenReady,
    login,
    register,
    logout,
    resetPassword,
    updateProfile,
  }
})
