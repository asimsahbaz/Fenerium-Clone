import type { ThemeMode } from '~/types'

/**
 * Açık/koyu tema (bonus).
 * Tema sınıfı <html> üzerine, sayfa boyanmadan önce çalışan küçük bir head betiğiyle eklenir
 * (app.vue -> THEME_INIT_SCRIPT). Simge seçimi CSS ile yapıldığı için hidrasyon uyuşmazlığı olmaz.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('${STORAGE_KEYS.theme}');var t=s?JSON.parse(s):null;if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}})()`

export function useTheme() {
  const ui = useUiStore()

  function current(): ThemeMode {
    if (!import.meta.client) return ui.theme
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  }

  function setTheme(mode: ThemeMode) {
    ui.theme = mode
    if (!import.meta.client) return
    document.documentElement.classList.toggle('dark', mode === 'dark')
    writeStorage(STORAGE_KEYS.theme, mode)
  }

  function toggle() {
    setTheme(current() === 'dark' ? 'light' : 'dark')
  }

  return { theme: computed(() => ui.theme), setTheme, toggle, current }
}
