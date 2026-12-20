/**
 * Regresyon testi: Vue scoped stillerde `:global(x) .y` yazımı `.y` kısmını DÜŞÜRÜR ve kural `x` için derlenir.
 * Bu hata karanlık temada `html.dark { display: none }` üretip tüm sayfayı gizlemişti.
 * Doğru kullanım: `html.dark .y { ... }` (scoped özniteliği son seçiciye eklenir).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

function vueFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return vueFiles(path)
    return path.endsWith('.vue') ? [path] : []
  })
}

describe('scoped stiller', () => {
  it(':global(...) ardından başka seçici içermez', () => {
    const offenders: string[] = []
    for (const file of ['components', 'layouts', 'pages'].flatMap(d => vueFiles(join(process.cwd(), d)))) {
      const source = readFileSync(file, 'utf8')
      const style = source.slice(source.indexOf('<style'))
      for (const line of style.split('\n')) {
        if (/:global\([^)]*\)\s*[.#\w[]/.test(line)) offenders.push(`${file.replace(process.cwd(), '')}: ${line.trim()}`)
      }
    }
    expect(offenders).toEqual([])
  })
})
