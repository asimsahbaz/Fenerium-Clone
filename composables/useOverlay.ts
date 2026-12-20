import type { Ref } from 'vue'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Modal ve çekmeceler için erişilebilirlik yardımcıları (bonus: a11y):
 * - açılınca odağı panelin içine taşır, Tab ile dışarı çıkmayı engeller (focus trap)
 * - Esc ile kapatır
 * - kapanınca odağı açan öğeye geri verir
 * - arka plan kaydırmasını kilitler
 */
export function useOverlay(open: Ref<boolean>, panel: Ref<HTMLElement | null>, onClose: () => void) {
  let previouslyFocused: HTMLElement | null = null

  function onKeydown(event: KeyboardEvent) {
    if (!open.value) return
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key !== 'Tab' || !panel.value) return
    const focusable = [...panel.value.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(el => el.offsetParent !== null)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    }
    else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  let active = false

  watch(open, async (isOpen) => {
    if (!import.meta.client) return
    if (isOpen && !active) {
      active = true
      previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
      document.documentElement.style.overflow = 'hidden'
      document.addEventListener('keydown', onKeydown)
      await nextTick()
      const target = panel.value?.querySelector<HTMLElement>('[autofocus], [data-autofocus] input, [data-autofocus]') ?? panel.value?.querySelector<HTMLElement>(FOCUSABLE)
      target?.focus()
    }
    else if (!isOpen && active) {
      active = false
      document.documentElement.style.overflow = ''
      document.removeEventListener('keydown', onKeydown)
      previouslyFocused?.focus()
    }
  }, { immediate: true })

  onBeforeUnmount(() => {
    if (!import.meta.client || !active) return
    document.removeEventListener('keydown', onKeydown)
    document.documentElement.style.overflow = ''
  })
}

/** Basit medya sorgusu takibi (yalnızca istemcide anlamlı; SSR'da varsayılan döner) */
export function useMediaQuery(query: string, ssrDefault = false) {
  const matches = ref(ssrDefault)
  onMounted(() => {
    const mql = window.matchMedia(query)
    const update = () => {
      matches.value = mql.matches
    }
    update()
    mql.addEventListener('change', update)
    onBeforeUnmount(() => mql.removeEventListener('change', update))
  })
  return matches
}
