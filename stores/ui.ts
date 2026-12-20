import { defineStore } from 'pinia'
import type { DrawerName, ModalName, ThemeMode, Toast, ToastInput } from '~/types'

/** Arayüz durumu: modal/çekmece yönetimi, toast kuyruğu, tema */
export const useUiStore = defineStore('ui', () => {
  const toasts = ref<Toast[]>([])
  const activeDrawer = ref<DrawerName | null>(null)
  const activeModal = ref<ModalName | null>(null)
  const quickViewSlug = ref<string | null>(null)
  const loginRedirect = ref<string | null>(null)
  const loginTab = ref<'login' | 'register'>('login')
  const theme = ref<ThemeMode>('light')
  /** Header arama kutusu ile arama paneli arasında paylaşılan metin */
  const searchDraft = ref('')
  let nextToastId = 1
  const timers = new Map<number, ReturnType<typeof setTimeout>>()

  const isOverlayOpen = computed(() => activeDrawer.value !== null || activeModal.value !== null)

  function dismissToast(id: number) {
    toasts.value = toasts.value.filter(t => t.id !== id)
    const timer = timers.get(id)
    if (timer) clearTimeout(timer)
    timers.delete(id)
  }

  function pushToast(input: ToastInput): number {
    const toast: Toast = { duration: 3500, ...input, id: nextToastId++ }
    toasts.value = [...toasts.value.slice(-3), toast]
    if (toast.duration > 0 && import.meta.client) {
      timers.set(toast.id, setTimeout(() => dismissToast(toast.id), toast.duration))
    }
    return toast.id
  }

  function openDrawer(name: DrawerName) {
    activeModal.value = null
    activeDrawer.value = name
  }

  function closeDrawer() {
    activeDrawer.value = null
  }

  function toggleDrawer(name: DrawerName) {
    if (activeDrawer.value === name) closeDrawer()
    else openDrawer(name)
  }

  function openModal(name: ModalName) {
    activeDrawer.value = null
    activeModal.value = name
  }

  function closeModal() {
    activeModal.value = null
    quickViewSlug.value = null
  }

  function openQuickView(slug: string) {
    quickViewSlug.value = slug
    openModal('quickView')
  }

  function openLogin(redirect: string | null = null, tab: 'login' | 'register' = 'login') {
    loginRedirect.value = redirect
    loginTab.value = tab
    openModal('login')
  }

  function closeAll() {
    activeDrawer.value = null
    activeModal.value = null
  }

  return {
    toasts,
    activeDrawer,
    activeModal,
    quickViewSlug,
    loginRedirect,
    loginTab,
    theme,
    searchDraft,
    isOverlayOpen,
    pushToast,
    dismissToast,
    openDrawer,
    closeDrawer,
    toggleDrawer,
    openModal,
    closeModal,
    openQuickView,
    openLogin,
    closeAll,
  }
})
