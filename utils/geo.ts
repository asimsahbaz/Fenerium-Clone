/**
 * Mağazalar sayfasındaki ŞEMATİK Türkiye haritası için yardımcılar.
 * Basit eşdikdörtgen izdüşüm: boylam/enlem → kutu içinde yüzde (0-100).
 * Sınır çizgisi kaba bir yaklaşımdır; gerçek bir harita verisi değildir.
 */
export const TR_BOUNDS = { minLon: 25.5, maxLon: 45.0, minLat: 35.6, maxLat: 42.3 } as const

/** Kutunun en/boy oranı (39° enlemde boylam derecesi ≈ 0,777 enlem derecesi) */
export const TR_MAP_RATIO = ((TR_BOUNDS.maxLon - TR_BOUNDS.minLon) * 0.777) / (TR_BOUNDS.maxLat - TR_BOUNDS.minLat)

export function projectTR(lon: number, lat: number): { x: number, y: number } {
  const x = ((lon - TR_BOUNDS.minLon) / (TR_BOUNDS.maxLon - TR_BOUNDS.minLon)) * 100
  const y = ((TR_BOUNDS.maxLat - lat) / (TR_BOUNDS.maxLat - TR_BOUNDS.minLat)) * 100
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }
}

type LonLat = readonly [number, number]

const THRACE: LonLat[] = [
  [26.05, 40.73], [26.2, 40.07], [26.75, 40.45], [27.55, 40.98], [28.6, 41.0], [29.05, 41.22],
  [28.0, 41.98], [27.2, 42.07], [26.56, 41.94], [26.35, 41.7], [26.6, 41.35], [26.32, 41.0],
]

const ANATOLIA: LonLat[] = [
  [29.1, 41.2], [30.0, 41.15], [31.4, 41.3], [32.4, 41.75], [33.4, 42.0], [35.1, 42.0], [35.95, 41.7],
  [36.8, 41.35], [38.0, 40.95], [39.7, 41.0], [40.6, 41.05], [41.55, 41.5], [42.6, 41.55], [43.45, 41.1],
  [43.65, 40.4], [44.8, 39.7], [44.25, 39.05], [44.4, 38.4], [44.25, 37.9], [44.8, 37.3], [44.3, 37.05],
  [42.35, 37.1], [41.2, 37.07], [40.0, 36.85], [38.9, 36.7], [37.6, 36.6], [36.65, 36.82], [36.6, 36.2],
  [36.15, 35.82], [35.9, 36.3], [36.15, 36.6], [35.5, 36.55], [34.65, 36.8], [33.9, 36.3], [32.8, 36.03],
  [32.0, 36.55], [30.7, 36.88], [30.5, 36.3], [29.65, 36.2], [28.9, 36.7], [28.25, 36.75], [27.4, 37.0],
  [27.25, 37.85], [26.35, 38.3], [26.9, 38.75], [26.65, 39.3], [26.07, 39.48], [26.2, 40.0], [26.7, 40.35],
  [27.5, 40.3], [28.8, 40.4], [29.9, 40.75], [29.05, 40.95],
]

/** Verilen genişlik/yükseklikteki viewBox için SVG path verisi */
export function turkeyOutlinePath(width: number, height: number): string {
  return [THRACE, ANATOLIA].map((ring) => {
    const points = ring.map(([lon, lat]) => {
      const p = projectTR(lon, lat)
      return `${((p.x / 100) * width).toFixed(1)},${((p.y / 100) * height).toFixed(1)}`
    })
    return `M${points.join('L')}Z`
  }).join(' ')
}
