import { defineAsyncComponent, defineComponent, h, type Component, type HydrationStrategy } from 'vue'

/**
 * Tembel hidrasyonlu (hydrate-on-visible / on-interaction) bileşenler için dil güvenli sarmalayıcı.
 *
 * Sorun: SSG sayfaları Türkçe üretilir; çerezdeki dil İngilizce ise dil hidrasyondan SONRA değişir.
 * Henüz hidrasyonu yapılmamış tembel bir bileşen (footer, mega menü, vitrin bölümleri) bu değişikliği
 * göremez; sonradan hidrasyonu yapılınca da Türkçe DOM ile İngilizce sanal DOM uyuşmaz.
 * Çözüm: dil değişmeden önce `hydrateLocaleLazy()` bu bileşenleri (hâlâ eski dildeyken) hemen
 * hidrasyona zorlar ve bitmelerini bekler; normal durumda verilen strateji aynen çalışır.
 */
const pending = new Set<() => Promise<void>>()

export function defineLocaleLazy(loader: () => Promise<Component | { default: Component }>, strategy: HydrationStrategy) {
  return defineComponent({
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      // Örnek başına durum: Vue stratejiyi ancak bileşen kodu yüklendikten sonra çağırır,
      // bu yüzden "zorla" isteği o ana kadar bayrakta bekletilir.
      let forced = false
      let runHydrate: (() => void) | null = null
      let resolveMounted: () => void = () => {}
      const mounted = new Promise<void>((resolve) => { resolveMounted = resolve })

      const force = () => {
        forced = true
        runHydrate?.()
        return mounted
      }
      if (import.meta.client) pending.add(force)

      const inner = defineAsyncComponent({
        loader: loader as () => Promise<Component>,
        hydrate: (hydrate, forEach) => {
          // Strateji (görünme/etkileşim) ve zorlama aynı anda tetiklenebilir; hidrasyon yalnızca bir kez yapılmalı
          let started = false
          const once = () => {
            if (started) return
            started = true
            pending.delete(force)
            hydrate()
          }
          if (forced) {
            once()
            return
          }
          runHydrate = once
          return strategy(once, forEach)
        },
      })

      const onMounted = () => {
        pending.delete(force)
        resolveMounted()
      }
      onBeforeUnmount(onMounted)
      return () => h(inner, { ...attrs, onVnodeMounted: onMounted }, slots)
    },
  })
}

/** Bekleyen tüm dil-güvenli tembel bileşenleri hidrasyona zorlar ve bitmelerini bekler (en fazla 3 sn) */
export async function hydrateLocaleLazy() {
  const list = [...pending].map(fn => fn())
  if (!list.length) return
  await Promise.race([Promise.all(list), new Promise(r => setTimeout(r, 3000))])
}
