import { defineAsyncComponent, defineComponent, h, type Component, type HydrationStrategy } from 'vue'

/**
 * Tembel hidrasyonlu (hydrate-on-visible / on-interaction) bileşenler için dil güvenli sarmalayıcı.
 *
 * Sorun: SSG sayfaları Türkçe üretilir; çerezdeki dil İngilizce ise dil hidrasyondan SONRA değişir.
 * Henüz hidrasyonu yapılmamış tembel bir bileşen (footer, mega menü, vitrin bölümleri) bu değişikliği
 * göremez; sonradan hidrasyonu yapılınca da Türkçe DOM ile İngilizce sanal DOM uyuşmaz.
 * Çözüm: dil değişmeden önce `hydrateLocaleLazy()` bu bileşenleri (hâlâ eski dildeyken) hemen
 * hidrasyona zorlar ve bitmelerini bekler; normal durumda verilen strateji aynen çalışır.
 * Aynı sorun rota değişiminde de vardır: menü/footer bağlantılarının `router-link-active` sınıfı sunucudaki
 * rotaya göredir. `plugins/lazy-hydration.client.ts` rota değişmeden önce `hydrateLayoutLazy()` çağırır.
 */
const pending = new Map<() => Promise<void>, string>()

/** Sayfa değişse de ekranda kalan (layout'a ait) tembel bileşenler */
const LAYOUT_IDS = ['components/organisms/MegaMenu.vue', 'components/organisms/SiteFooter.vue']

/**
 * @param id Bileşen dosyasının proje köküne göre yolu (ör. `components/organisms/SiteFooter.vue`).
 *   Nuxt'ın kendi `Lazy*` bileşenleri gibi, bu modül sunucu HTML'inde `modulepreload` edilmez —
 *   kodu ancak hidrasyon gerektiğinde indirilir (aksi hâlde ilk yüklemede fazladan JS çalışır).
 */
export function defineLocaleLazy(id: string, loader: () => Promise<Component | { default: Component }>, strategy: HydrationStrategy) {
  return defineComponent({
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      if (import.meta.server) {
        useNuxtApp().hook('app:rendered', ({ ssrContext }) => {
          if (!ssrContext) return
          ssrContext['~lazyHydratedModules'] ||= new Set()
          ssrContext['~lazyHydratedModules'].add(id)
        })
      }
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
      if (import.meta.client) pending.set(force, id)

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
export function hydrateLocaleLazy() {
  return forceHydrate([...pending.keys()], 3000)
}

/** Yalnızca menü ve footer'ı hidrasyona zorlar (rota değişiminden önce; en fazla 1 sn bekler) */
export function hydrateLayoutLazy() {
  return forceHydrate([...pending].filter(([, id]) => LAYOUT_IDS.includes(id)).map(([fn]) => fn), 1000)
}

async function forceHydrate(list: (() => Promise<void>)[], timeout: number) {
  if (!list.length) return
  await Promise.race([Promise.all(list.map(fn => fn())), new Promise(r => setTimeout(r, timeout))])
}
