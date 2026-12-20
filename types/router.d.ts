// Sayfa meta alanları için tip genişletmesi (definePageMeta({ checkoutStep: 'kargo' }))
declare module '#app' {
  interface PageMeta {
    checkoutStep?: 'adres' | 'kargo' | 'odeme-yontemi'
  }
}

export {}
