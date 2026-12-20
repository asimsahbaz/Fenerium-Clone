// Nuxt yapılandırması — render stratejisi (routeRules), runtimeConfig ve modüller burada.
// Render modu seçimlerinin gerekçeleri README.md > "Render Stratejisi" bölümündedir.

/** SSG (build sırasında HTML üretilen) bilgilendirme sayfaları */
const staticPages = [
  '/hakkimizda',
  '/sss',
  '/iletisim',
  '/gizlilik-politikasi',
  '/iade-ve-degisim',
  '/kullanim-kosullari',
  '/hediye-karti',
  '/kargo-takip',
  '/bilgi/kargo-ve-teslimat',
  '/bilgi/odeme-secenekleri',
  '/bilgi/siparis-kosullari',
  '/bilgi/uyelik-sozlesmesi',
  '/bilgi/kvkk-aydinlatma-metni',
  '/bilgi/on-bilgilendirme-formu',
]

/** CSR (ssr: false) — kullanıcıya özel, giriş gerektiren, SEO gerektirmeyen sayfalar */
const clientOnlyPages = [
  '/sepet',
  '/odeme',
  '/odeme/**',
  '/siparis-onay/**',
  '/hesabim',
  '/hesabim/**',
  '/giris',
  '/kayit',
  '/sifremi-unuttum',
]

/** SSR — herkese açık, SEO ve ilk yükleme hızı gereken, içeriği sık değişen sayfalar */
const ssrPages = [
  '/',
  '/kategori/**',
  '/urun/**',
  '/arama',
  '/marka/**',
  '/markalar',
  '/kampanyalar',
  '/kampanyalar/**',
  '/outlet',
  '/magazalar',
  '/kisiye-ozel',
]

type RouteRule = { ssr?: boolean, prerender?: boolean }

const routeRules: Record<string, RouteRule> = {
  ...Object.fromEntries(ssrPages.map(p => [p, { ssr: true }])),
  ...Object.fromEntries(staticPages.map(p => [p, { prerender: true }])),
  ...Object.fromEntries(clientOnlyPages.map(p => [p, { ssr: false }])),
}

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  modules: ['@pinia/nuxt', '@nuxt/eslint'],

  devtools: { enabled: false },

  // Bileşenler klasör adı öneki olmadan kayıt edilir: components/atoms/AppButton.vue -> <AppButton>
  components: [{ path: '~/components', pathPrefix: false }],

  imports: {
    dirs: ['stores', 'composables', 'utils'],
  },

  css: [
    '@fontsource/rubik/300.css',
    '@fontsource/rubik/400.css',
    '@fontsource/rubik/500.css',
    '@fontsource/rubik/700.css',
    '@fontsource/bebas-neue/400.css',
    '~/assets/css/main.css',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'tr' },
      titleTemplate: '%s | Tribün Store',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#1d3075' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  runtimeConfig: {
    public: {
      // .env: NUXT_PUBLIC_API_BASE
      apiBase: 'http://localhost:3001/api',
      // .env: NUXT_PUBLIC_SITE_URL (Open Graph mutlak adresleri için)
      siteUrl: 'http://localhost:3000',
      // .env: NUXT_PUBLIC_NOINDEX — klon olduğu için yayında arama motorlarına kapalı tutulur
      noindex: 'true',
      // .env: NUXT_PUBLIC_FIREBASE_* — boşsa uygulama "yerel demo modu"nda çalışır
      firebase: {
        apiKey: '',
        authDomain: '',
        projectId: '',
        storageBucket: '',
        messagingSenderId: '',
        appId: '',
        useEmulator: 'false',
      },
    },
  },

  routeRules,

  nitro: {
    prerender: {
      routes: staticPages,
      crawlLinks: false,
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  eslint: {
    config: {
      stylistic: false,
    },
  },
})
