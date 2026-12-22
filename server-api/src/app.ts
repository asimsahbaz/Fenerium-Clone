import cors from 'cors'
import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import { runWithLang } from './lib/data'
import { errorHandler, notFoundHandler } from './lib/http'
import { brandsRouter, campaignsRouter, categoriesRouter } from './routes/catalog'
import { contentRouter } from './routes/content'
import { productsRouter } from './routes/products'

export interface AppOptions {
  corsOrigins: string[]
  /** localhost'un her portuna izin ver (üretimde kapalı) */
  allowLocalhost?: boolean
  /** Yükleme durumlarını göstermek için yapay gecikme (ms) */
  delayMs?: number
  logRequests?: boolean
}

/** Geliştirmede 3000 doluysa Nuxt başka porta geçer (3002...); yerel adresler porttan bağımsız kabul edilir */
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/

export function createApp(options: AppOptions) {
  const app = express()
  app.disable('x-powered-by')

  app.use(cors({
    origin: options.corsOrigins.includes('*') ? true : [...options.corsOrigins, ...(options.allowLocalhost ? [LOCAL_ORIGIN] : [])],
    methods: ['GET', 'OPTIONS'],
  }))

  if (options.logRequests) {
    app.use((req: Request, res: Response, next: NextFunction) => {
      const started = Date.now()
      res.on('finish', () => console.info(`[api] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - started} ms)`))
      next()
    })
  }

  if (options.delayMs && options.delayMs > 0) {
    const delay = options.delayMs
    app.use((_req: Request, _res: Response, next: NextFunction) => {
      setTimeout(next, delay)
    })
  }

  // İçerik dili: ?lang=en → İngilizce veri (ürün adları, kategoriler, kampanyalar...). Varsayılan Türkçe.
  app.use((req: Request, _res: Response, next: NextFunction) => {
    runWithLang(req.query.lang === 'en' ? 'en' : 'tr', next)
  })

  // Katalog verisi kısa süre önbelleğe alınabilir
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.set('Cache-Control', 'public, max-age=60')
    next()
  })

  app.use('/api/products', productsRouter)
  app.use('/api/categories', categoriesRouter)
  app.use('/api/brands', brandsRouter)
  app.use('/api/campaigns', campaignsRouter)
  app.use('/api', contentRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
