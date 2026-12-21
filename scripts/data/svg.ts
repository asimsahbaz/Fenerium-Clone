/**
 * Ürün görseli üretici.
 * Hedef sitenin fotoğrafları KULLANILMAZ; her ürün türü için basit, özgün vektör çizimler üretilir.
 * Görseller 600x800 (3:4) oranındadır — hedef sitedeki ürün kartı oranıyla aynı.
 */
import type { ProductKind } from '../../types'

export interface Palette {
  base: string
  trim: string
  accent: string
  stripe: string | null
  stroke: string
}

export const NAVY = '#1D3075'
export const YELLOW = '#FFED00'

export const PALETTES: Record<string, Palette> = {
  cubuklu: { base: YELLOW, trim: NAVY, accent: YELLOW, stripe: NAVY, stroke: '#c9b900' },
  lacivert: { base: NAVY, trim: YELLOW, accent: YELLOW, stripe: null, stroke: '#121f52' },
  sari: { base: YELLOW, trim: NAVY, accent: NAVY, stripe: null, stroke: '#d6c700' },
  beyaz: { base: '#FFFFFF', trim: NAVY, accent: YELLOW, stripe: null, stroke: '#cfd5e3' },
  siyah: { base: '#202128', trim: YELLOW, accent: YELLOW, stripe: null, stroke: '#0d0d10' },
  gri: { base: '#A4AAB7', trim: NAVY, accent: YELLOW, stripe: null, stroke: '#878d9a' },
  ekru: { base: '#EFE6D2', trim: NAVY, accent: NAVY, stripe: null, stroke: '#d6c9ad' },
}

const FONT = `'Bebas Neue','Arial Narrow',Impact,'Arial Black',sans-serif`

export function shade(hex: string, amount: number): string {
  const n = Number.parseInt(hex.slice(1), 16)
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  const out = channels.map((c) => {
    const v = amount < 0 ? c * (1 + amount) : c + (255 - c) * amount
    return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  })
  return `#${out.join('')}`
}

function contrastOn(p: Palette): string {
  return p.trim === YELLOW ? NAVY : YELLOW
}

function starPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45
    const angle = (Math.PI / 5) * i - Math.PI / 2
    pts.push(`${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`)
  }
  return pts.join(' ')
}

/** Kurgusal arma: kalkan + yıldız (gerçek bir kulüp logosu değildir) */
export function shield(cx: number, cy: number, scale: number, fill: string, starFill: string): string {
  return `<g transform="translate(${cx} ${cy}) scale(${scale})">
  <path d="M0 -22 L19 -15 L17 6 Q13 19 0 25 Q-13 19 -17 6 L-19 -15 Z" fill="${fill}" stroke="${starFill}" stroke-width="2.5"/>
  <polygon points="${starPoints(0, 1, 10)}" fill="${starFill}"/>
</g>`
}

/** Kurgusal teknik sponsor "Arena Pro" işareti */
function brandMark(cx: number, cy: number, fill: string): string {
  return `<g transform="translate(${cx} ${cy})"><path d="M-15 9 L-6 -9 L0 -9 L-9 9 Z M-3 9 L6 -9 L12 -9 L3 9 Z" fill="${fill}"/></g>`
}

const SHAPES = {
  shortSleeve: 'M232 148 L162 172 L84 262 L146 318 L176 296 L176 682 L424 682 L424 296 L454 318 L516 262 L438 172 L368 148 Q300 196 232 148 Z',
  longSleeve: 'M232 148 L162 172 Q112 214 100 330 L82 612 L138 618 L168 400 L176 360 L176 682 L424 682 L424 360 L432 400 L462 618 L518 612 L500 330 Q488 214 438 172 L368 148 Q300 196 232 148 Z',
  tank: 'M226 146 L196 154 Q194 248 166 292 L170 682 L430 682 L434 292 Q406 248 404 154 L374 146 Q300 236 226 146 Z',
  babybody: 'M236 170 L188 188 L142 258 L186 292 L204 272 L204 520 Q226 600 268 622 L332 622 Q374 600 396 520 L396 272 L414 292 L458 258 L412 188 L364 170 Q300 210 236 170 Z',
}

function stripes(clipId: string, path: string, color: string, x0: number, x1: number, width = 24, gap = 48): string {
  let rects = ''
  for (let x = x0 + 12; x < x1; x += gap) rects += `<rect x="${x}" y="80" width="${width}" height="660" fill="${color}"/>`
  return `<clipPath id="${clipId}"><path d="${path}"/></clipPath><g clip-path="url(#${clipId})">${rects}</g>`
}

interface DrawOptions {
  id: string
  back?: boolean
  name?: string
  number?: string
  variant?: string
}

function topGarment(shape: keyof typeof SHAPES, p: Palette, o: DrawOptions): string {
  const path = SHAPES[shape]
  const long = shape === 'longSleeve'
  let s = `<path d="${path}" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>`
  if (p.stripe) s += stripes(`${o.id}-st`, path, p.stripe, 176, 424)
  if (o.variant === 'quilted') {
    let lines = ''
    for (let y = 210; y < 680; y += 44) lines += `<line x1="60" y1="${y}" x2="540" y2="${y}" stroke="${shade(p.base, -0.18)}" stroke-width="3"/>`
    s += `<clipPath id="${o.id}-q"><path d="${path}"/></clipPath><g clip-path="url(#${o.id}-q)">${lines}</g>`
  }
  // yaka
  if (shape === 'tank') s += `<path d="M226 146 Q300 ${o.back ? 186 : 236} 374 146" fill="none" stroke="${p.trim}" stroke-width="12" stroke-linecap="round"/>`
  else s += `<path d="M232 148 Q300 ${o.back ? 170 : 196} 368 148" fill="none" stroke="${p.trim}" stroke-width="12" stroke-linecap="round"/>`
  // kol uçları
  if (shape === 'shortSleeve') s += `<path d="M84 262 L146 318 M516 262 L454 318" stroke="${p.trim}" stroke-width="12" stroke-linecap="round"/>`
  if (long) s += `<path d="M84 606 L138 612 M516 606 L462 612" stroke="${shade(p.base, -0.2)}" stroke-width="18" stroke-linecap="round"/>`
  if (shape === 'tank') s += `<path d="M196 154 Q194 248 166 292 M404 154 Q406 248 434 292" fill="none" stroke="${p.trim}" stroke-width="10"/>`
  return s
}

function jersey(p: Palette, o: DrawOptions, shape: 'shortSleeve' | 'longSleeve' | 'tank' = 'shortSleeve'): string {
  let s = topGarment(shape, p, o)
  if (!o.back) {
    s += shield(346, 238, 1.25, p.trim, contrastOn(p))
    s += brandMark(254, 238, p.trim)
    if (shape === 'tank') s += `<text x="300" y="430" text-anchor="middle" font-family="${FONT}" font-size="64" font-weight="900" fill="${p.trim}">${o.number ?? '7'}</text>`
  }
  else {
    const numberFill = p.stripe ? '#FFFFFF' : p.trim
    const numberStroke = p.stripe ? NAVY : 'none'
    const label = (o.name ?? 'FENER').toLocaleUpperCase('tr-TR')
    if (p.stripe) {
      const plateWidth = Math.max(150, label.length * 24 + 40)
      s += `<rect x="${300 - plateWidth / 2}" y="262" width="${plateWidth}" height="50" rx="8" fill="${NAVY}"/>`
    }
    s += `<text x="300" y="300" text-anchor="middle" font-family="${FONT}" font-size="40" font-weight="700" letter-spacing="5" fill="${p.stripe ? '#FFFFFF' : numberFill}">${label}</text>`
    s += `<text x="300" y="540" text-anchor="middle" font-family="${FONT}" font-size="220" font-weight="900" fill="${numberFill}" stroke="${numberStroke}" stroke-width="6">${o.number ?? '26'}</text>`
  }
  return s
}

function tshirt(p: Palette, o: DrawOptions): string {
  let s = topGarment('shortSleeve', p, o)
  if (o.variant === 'polo') {
    s += `<path d="M262 152 L300 214 L338 152 L322 150 L300 188 L278 150 Z" fill="${p.trim}"/>`
    s += `<line x1="300" y1="196" x2="300" y2="268" stroke="${shade(p.base, -0.25)}" stroke-width="3"/>`
    s += [216, 240].map(y => `<circle cx="300" cy="${y}" r="5" fill="${p.trim}"/>`).join('')
    if (!o.back) s += shield(352, 250, 1, p.trim, contrastOn(p))
  }
  else if (!o.back) {
    s += shield(300, 268, 1.8, p.trim, contrastOn(p))
    s += `<text x="300" y="348" text-anchor="middle" font-family="${FONT}" font-size="30" letter-spacing="6" fill="${p.trim}">FENER</text>`
  }
  return s
}

function longTop(p: Palette, o: DrawOptions, kind: 'sweatshirt' | 'hoodie' | 'jacket'): string {
  let s = ''
  const sleeveless = o.variant === 'vest'
  if (kind === 'hoodie') s += `<path d="M226 164 Q232 66 300 60 Q368 66 374 164 Q300 200 226 164 Z" fill="${shade(p.base, -0.12)}" stroke="${p.stroke}" stroke-width="3"/>`
  s += topGarment(sleeveless ? 'tank' : 'longSleeve', p, o)
  // bel lastiği
  s += `<rect x="176" y="648" width="248" height="34" fill="${shade(p.base, -0.14)}"/>`
  if (kind === 'hoodie') {
    s += `<path d="M246 162 Q300 116 354 162 Q300 204 246 162 Z" fill="${shade(p.base, -0.32)}"/>`
    if (!o.back) {
      s += `<path d="M282 188 L276 296 M318 188 L324 296" stroke="${p.trim}" stroke-width="6" stroke-linecap="round"/>`
      s += `<path d="M216 516 L384 516 L408 626 L192 626 Z" fill="${shade(p.base, -0.06)}" stroke="${shade(p.base, -0.18)}" stroke-width="3"/>`
      s += shield(300, 380, 1.5, p.trim, contrastOn(p))
    }
  }
  else if (kind === 'jacket') {
    s += `<path d="M236 150 L240 118 Q300 104 360 118 L364 150 Q300 178 236 150 Z" fill="${shade(p.base, -0.1)}" stroke="${p.stroke}" stroke-width="3"/>`
    if (!o.back) {
      s += `<line x1="300" y1="160" x2="300" y2="682" stroke="${shade(p.base, -0.35)}" stroke-width="5"/>`
      s += `<rect x="294" y="176" width="12" height="26" rx="3" fill="${p.trim}"/>`
      s += shield(352, 246, 1.1, p.trim, contrastOn(p))
    }
    if (!sleeveless) s += `<path d="M112 250 L92 600 M488 250 L508 600" stroke="${p.trim}" stroke-width="10" stroke-linecap="round"/>`
  }
  else {
    s += `<path d="M232 148 Q300 196 368 148" fill="none" stroke="${shade(p.base, -0.2)}" stroke-width="18"/>`
    if (!o.back) {
      s += shield(300, 290, 2, p.trim, contrastOn(p))
      if (o.variant === 'college') s += `<text x="300" y="400" text-anchor="middle" font-family="${FONT}" font-size="56" letter-spacing="4" fill="${p.trim}">FENER</text>`
    }
  }
  if (o.back && kind !== 'hoodie') s += `<text x="300" y="320" text-anchor="middle" font-family="${FONT}" font-size="46" letter-spacing="8" fill="${p.trim}">FENER</text>`
  return s
}

function pants(p: Palette, short = false): string {
  const path = short
    ? 'M192 220 L408 220 L432 500 L316 512 L300 380 L284 512 L168 500 Z'
    : 'M204 130 L396 130 L420 700 L322 700 L300 330 L278 700 L180 700 Z'
  const top = short ? 220 : 130
  let s = `<path d="${path}" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>`
  s += `<rect x="${short ? 192 : 204}" y="${top}" width="${short ? 216 : 192}" height="30" fill="${shade(p.base, -0.14)}"/>`
  s += short
    ? `<path d="M196 252 L172 496 M404 252 L428 496" stroke="${p.trim}" stroke-width="9"/>`
    : `<path d="M208 162 L184 696 M392 162 L416 696" stroke="${p.trim}" stroke-width="9"/>`
  s += `<path d="M290 ${top + 30} L284 ${top + 70} M310 ${top + 30} L316 ${top + 70}" stroke="${p.trim}" stroke-width="4"/>`
  s += shield(short ? 372 : 360, short ? 300 : 210, 0.9, p.trim, contrastOn(p))
  return s
}

function scarf(p: Palette, o: DrawOptions): string {
  let blocks = ''
  for (let y = 100; y < 700; y += 120) blocks += `<rect x="248" y="${y}" width="104" height="40" fill="${p.trim}"/>`
  let fringe = ''
  for (let x = 252; x <= 348; x += 12) fringe += `<line x1="${x}" y1="40" x2="${x}" y2="60" stroke="${p.base}" stroke-width="5"/><line x1="${x}" y1="740" x2="${x}" y2="760" stroke="${p.base}" stroke-width="5"/>`
  const text = `<text transform="translate(312 400) rotate(90)" text-anchor="middle" font-family="${FONT}" font-size="46" letter-spacing="8" fill="${p.stripe ? NAVY : p.trim}">${o.variant === 'retro' ? 'EFSANE' : 'FENER'}</text>`
  return `<g transform="rotate(-24 300 400)">${fringe}<rect x="248" y="60" width="104" height="680" rx="6" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>${p.stripe ? `<rect x="262" y="60" width="16" height="680" fill="${p.stripe}"/><rect x="322" y="60" width="16" height="680" fill="${p.stripe}"/>` : ''}${blocks}${text}</g>`
}

function beanie(p: Palette): string {
  let ribs = ''
  for (let x = 176; x <= 424; x += 16) ribs += `<line x1="${x}" y1="506" x2="${x}" y2="596" stroke="${shade(p.base, -0.12)}" stroke-width="4"/>`
  return `<circle cx="300" cy="226" r="52" fill="${p.accent === p.base ? p.trim : p.accent}"/>
<path d="M168 520 Q168 262 300 250 Q432 262 432 520 Z" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>
${p.stripe ? `<path d="M200 330 Q300 290 400 330 L410 370 Q300 330 190 370 Z" fill="${p.stripe}"/>` : `<path d="M196 360 Q300 320 404 360" stroke="${p.trim}" stroke-width="14" fill="none"/>`}
<rect x="160" y="500" width="280" height="100" rx="18" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>${ribs}
${shield(300, 550, 1.3, p.trim, contrastOn(p))}`
}

function cap(p: Palette): string {
  return `<path d="M156 470 Q166 258 300 248 Q434 258 444 470 Z" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>
<path d="M300 250 L300 466 M228 266 Q246 380 240 468 M372 266 Q354 380 360 468" stroke="${shade(p.base, -0.15)}" stroke-width="3" fill="none"/>
<circle cx="300" cy="250" r="10" fill="${p.trim}"/>
<path d="M156 470 Q300 556 524 484 Q478 548 300 552 Q188 548 156 470 Z" fill="${shade(p.base, -0.12)}" stroke="${p.stroke}" stroke-width="3"/>
${shield(300, 380, 2, p.trim, contrastOn(p))}`
}

function mug(p: Palette): string {
  const body = p.base === '#FFFFFF' ? '#FFFFFF' : p.base
  return `<path d="M392 330 Q488 330 488 430 Q488 530 392 530" fill="none" stroke="${shade(body, -0.08)}" stroke-width="30"/>
<path d="M188 262 L392 262 L392 590 Q392 622 360 622 L220 622 Q188 622 188 590 Z" fill="${body}" stroke="${p.stroke}" stroke-width="3"/>
<ellipse cx="290" cy="262" rx="102" ry="22" fill="${shade(body, -0.18)}" stroke="${p.stroke}" stroke-width="3"/>
<rect x="188" y="320" width="204" height="${p.stripe ? 200 : 26}" fill="${p.stripe ? p.base : p.trim}"/>
${p.stripe ? [212, 260, 308, 356].map(x => `<rect x="${x}" y="320" width="20" height="200" fill="${p.stripe}"/>`).join('') : ''}
${shield(290, 446, 2.2, p.trim, contrastOn(p))}`
}

function keychain(p: Palette): string {
  return `<circle cx="300" cy="196" r="58" fill="none" stroke="#C9A227" stroke-width="12"/>
${[268, 290, 312, 334].map(y => `<ellipse cx="300" cy="${y}" rx="9" ry="13" fill="none" stroke="#C9A227" stroke-width="6"/>`).join('')}
<g transform="translate(300 480) scale(5.6)"><path d="M0 -22 L19 -15 L17 6 Q13 19 0 25 Q-13 19 -17 6 L-19 -15 Z" fill="${p.base}" stroke="#C9A227" stroke-width="2"/></g>
${p.stripe ? `<clipPath id="kc"><path transform="translate(300 480) scale(5.6)" d="M0 -22 L19 -15 L17 6 Q13 19 0 25 Q-13 19 -17 6 L-19 -15 Z"/></clipPath><g clip-path="url(#kc)">${[218, 266, 314, 362].map(x => `<rect x="${x}" y="340" width="22" height="300" fill="${p.stripe}"/>`).join('')}</g>` : ''}
<polygon points="${starPoints(300, 480, 46)}" fill="${contrastOn(p)}"/>`
}

function ball(p: Palette): string {
  const fill = p.base === '#FFFFFF' ? NAVY : p.base
  const patches: string[] = []
  for (let k = 0; k < 5; k++) {
    const a = (k * 72 - 90) * Math.PI / 180
    const cx = 300 + Math.cos(a) * 158
    const cy = 420 + Math.sin(a) * 158
    patches.push(`<polygon points="${polygonPoints(cx, cy, 54, k * 72 + 90)}" fill="${fill}"/>`)
  }
  return `<clipPath id="ballc"><circle cx="300" cy="420" r="190"/></clipPath>
<circle cx="300" cy="420" r="190" fill="#FFFFFF" stroke="#d3d7e2" stroke-width="4"/>
<g clip-path="url(#ballc)">${patches.join('')}<polygon points="${polygonPoints(300, 420, 64, -90)}" fill="${fill}"/>
${[0, 1, 2, 3, 4].map((k) => {
  const a = (k * 72 - 90) * Math.PI / 180
  return `<line x1="${300 + Math.cos(a) * 64}" y1="${420 + Math.sin(a) * 64}" x2="${300 + Math.cos(a) * 110}" y2="${420 + Math.sin(a) * 110}" stroke="#c8ccd8" stroke-width="4"/>`
}).join('')}</g>
<ellipse cx="236" cy="340" rx="60" ry="34" fill="#FFFFFF" opacity=".35"/>`
}

function polygonPoints(cx: number, cy: number, r: number, rotationDeg: number): string {
  const pts: string[] = []
  for (let i = 0; i < 5; i++) {
    const a = (rotationDeg + i * 72) * Math.PI / 180
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`)
  }
  return pts.join(' ')
}

function teddy(p: Palette): string {
  const fur = '#C4843E'
  const light = '#E8C18F'
  return `<circle cx="206" cy="190" r="50" fill="${fur}"/><circle cx="394" cy="190" r="50" fill="${fur}"/>
<circle cx="206" cy="190" r="26" fill="${light}"/><circle cx="394" cy="190" r="26" fill="${light}"/>
<ellipse cx="300" cy="520" rx="158" ry="176" fill="${fur}"/>
<ellipse cx="170" cy="640" rx="62" ry="50" fill="${fur}"/><ellipse cx="430" cy="640" rx="62" ry="50" fill="${fur}"/>
<circle cx="300" cy="280" r="116" fill="${fur}"/>
<ellipse cx="300" cy="320" rx="54" ry="40" fill="${light}"/>
<ellipse cx="300" cy="300" rx="20" ry="14" fill="#2b1a10"/>
<circle cx="256" cy="256" r="11" fill="#2b1a10"/><circle cx="344" cy="256" r="11" fill="#2b1a10"/>
<clipPath id="heart"><path d="M300 640 C200 570 170 520 170 470 C170 420 210 392 250 392 C276 392 292 406 300 424 C308 406 324 392 350 392 C390 392 430 420 430 470 C430 520 400 570 300 640 Z"/></clipPath>
<g clip-path="url(#heart)"><rect x="160" y="380" width="140" height="270" fill="${YELLOW}"/><rect x="300" y="380" width="140" height="270" fill="${NAVY}"/></g>
<path d="M300 640 C200 570 170 520 170 470 C170 420 210 392 250 392 C276 392 292 406 300 424 C308 406 324 392 350 392 C390 392 430 420 430 470 C430 520 400 570 300 640 Z" fill="none" stroke="${p.trim === YELLOW ? NAVY : '#14214f'}" stroke-width="3"/>
${shield(360, 470, 1.1, NAVY, YELLOW)}`
}

function flag(p: Palette): string {
  const path = 'M160 150 Q300 104 470 156 L470 440 Q300 390 160 432 Z'
  return `<rect x="146" y="120" width="12" height="600" rx="5" fill="#8a8f9c"/><circle cx="152" cy="116" r="12" fill="#C9A227"/>
<path d="${path}" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>
${p.stripe ? stripes('flag-st', path, p.stripe, 160, 470, 30, 60) : `<path d="M160 230 Q300 190 470 236 L470 280 Q300 236 160 276 Z" fill="${p.trim}"/>`}
${shield(316, 296, 2.6, p.stripe ? NAVY : p.trim, YELLOW)}`
}

function backpack(p: Palette): string {
  return `<path d="M250 200 Q250 150 300 150 Q350 150 350 200" fill="none" stroke="${shade(p.base, -0.2)}" stroke-width="16"/>
<rect x="180" y="190" width="240" height="460" rx="70" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>
<rect x="214" y="420" width="172" height="190" rx="34" fill="${shade(p.base, -0.1)}" stroke="${p.stroke}" stroke-width="3"/>
<path d="M214 470 L386 470" stroke="${p.trim}" stroke-width="6"/>
<path d="M200 300 Q300 270 400 300" fill="none" stroke="${shade(p.base, -0.3)}" stroke-width="5"/>
${shield(300, 350, 1.6, p.trim, contrastOn(p))}`
}

function towel(p: Palette): string {
  const layer = (y: number, w: number, tone: number) => `<rect x="${300 - w / 2}" y="${y}" width="${w}" height="120" rx="20" fill="${shade(p.base, tone)}" stroke="${p.stroke}" stroke-width="3"/>
<rect x="${300 - w / 2}" y="${y + 84}" width="${w}" height="14" fill="${p.trim}"/>`
  return `${layer(520, 360, -0.1)}${layer(400, 340, -0.05)}${layer(280, 320, 0)}${shield(300, 330, 1.4, p.trim, contrastOn(p))}`
}

function phonecase(p: Palette): string {
  const path = 'M226 150 L374 150 Q410 150 410 186 L410 634 Q410 670 374 670 L226 670 Q190 670 190 634 L190 186 Q190 150 226 150 Z'
  return `<path d="${path}" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>
${p.stripe ? stripes('pc-st', path, p.stripe, 190, 410, 26, 52) : ''}
<rect x="210" y="170" width="96" height="104" rx="22" fill="${shade(p.base === YELLOW ? NAVY : '#1f2333', 0)}"/>
<circle cx="236" cy="198" r="16" fill="#3a3f52"/><circle cx="280" cy="198" r="16" fill="#3a3f52"/><circle cx="236" cy="244" r="16" fill="#3a3f52"/>
${shield(300, 450, 2.6, p.stripe ? NAVY : p.trim, YELLOW)}`
}

function notebook(p: Palette): string {
  let rings = ''
  for (let y = 180; y <= 620; y += 40) rings += `<rect x="168" y="${y}" width="40" height="12" rx="6" fill="#9aa0ad"/>`
  return `<rect x="186" y="150" width="262" height="500" rx="10" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>
<rect x="186" y="470" width="262" height="40" fill="${p.trim}"/>${rings}
<rect x="250" y="220" width="148" height="70" rx="6" fill="#FFFFFF" stroke="${p.stroke}" stroke-width="2"/>
<line x1="266" y1="248" x2="382" y2="248" stroke="#c7ccd8" stroke-width="4"/><line x1="266" y1="266" x2="350" y2="266" stroke="#c7ccd8" stroke-width="4"/>
${shield(324, 386, 2, p.trim, contrastOn(p))}`
}

function pet(p: Palette): string {
  const path = 'M160 300 L440 300 L300 580 Z'
  return `<path d="M160 300 Q300 250 440 300" fill="none" stroke="${shade(p.base, -0.2)}" stroke-width="26" stroke-linecap="round"/>
<path d="${path}" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>
${p.stripe ? stripes('pet-st', path, p.stripe, 160, 440, 22, 44) : `<path d="M200 330 L400 330" stroke="${p.trim}" stroke-width="12"/>`}
<path d="M150 300 L110 270 M150 300 L118 336 M450 300 L490 270 M450 300 L482 336" stroke="${shade(p.base, -0.2)}" stroke-width="14" stroke-linecap="round"/>
${shield(300, 410, 1.8, p.stripe ? NAVY : p.trim, YELLOW)}`
}

function slippers(p: Palette): string {
  const one = (x: number) => `<ellipse cx="${x}" cy="440" rx="92" ry="210" fill="${shade(p.base, -0.12)}" stroke="${p.stroke}" stroke-width="3"/>
<path d="M${x - 92} 360 Q${x} 270 ${x + 92} 360 L${x + 92} 430 Q${x} 380 ${x - 92} 430 Z" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>
${shield(x, 360, 1.3, p.trim, contrastOn(p))}`
  return `${one(212)}${one(392)}`
}

function bracelet(p: Palette): string {
  let beads = ''
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2
    beads += `<circle cx="${(300 + Math.cos(a) * 170).toFixed(1)}" cy="${(420 + Math.sin(a) * 110).toFixed(1)}" r="20" fill="${i % 2 ? p.base : p.trim}" stroke="${p.stroke}" stroke-width="2"/>`
  }
  return `<ellipse cx="300" cy="420" rx="170" ry="110" fill="none" stroke="#5b4636" stroke-width="10"/>${beads}${shield(300, 560, 2, p.trim, contrastOn(p))}`
}

function pillow(p: Palette): string {
  const path = 'M170 230 Q300 200 430 230 Q460 400 430 570 Q300 600 170 570 Q140 400 170 230 Z'
  return `<path d="${path}" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>
${p.stripe ? stripes('pl-st', path, p.stripe, 140, 460, 26, 52) : ''}
${shield(300, 400, 3, p.stripe ? NAVY : p.trim, YELLOW)}`
}

function watch(p: Palette): string {
  let marks = ''
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    marks += `<line x1="${(300 + Math.cos(a) * 92).toFixed(1)}" y1="${(400 + Math.sin(a) * 92).toFixed(1)}" x2="${(300 + Math.cos(a) * 104).toFixed(1)}" y2="${(400 + Math.sin(a) * 104).toFixed(1)}" stroke="${p.trim === YELLOW ? YELLOW : NAVY}" stroke-width="${i % 3 === 0 ? 7 : 3}"/>`
  }
  const face = p.base === YELLOW ? NAVY : p.base
  return `<rect x="246" y="120" width="108" height="180" rx="24" fill="${shade(p.base, -0.15)}"/><rect x="246" y="500" width="108" height="190" rx="24" fill="${shade(p.base, -0.15)}"/>
<circle cx="300" cy="400" r="134" fill="#C9CCD6" stroke="#8a8f9c" stroke-width="4"/>
<circle cx="300" cy="400" r="114" fill="${face}"/>${marks}
${shield(300, 360, 1.3, p.trim === YELLOW ? YELLOW : NAVY, face)}
<line x1="300" y1="400" x2="300" y2="322" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
<line x1="300" y1="400" x2="360" y2="430" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
<circle cx="300" cy="400" r="8" fill="#FFFFFF"/>`
}

function babybody(p: Palette, o: DrawOptions): string {
  let s = `<path d="${SHAPES.babybody}" fill="${p.base}" stroke="${p.stroke}" stroke-width="3"/>`
  if (p.stripe) s += stripes('bb-st', SHAPES.babybody, p.stripe, 140, 460, 22, 44)
  s += `<path d="M236 170 Q300 210 364 170" fill="none" stroke="${p.trim}" stroke-width="10"/>`
  if (!o.back) s += shield(300, 330, 1.8, p.stripe ? NAVY : p.trim, YELLOW)
  s += [282, 300, 318].map(x => `<circle cx="${x}" cy="606" r="5" fill="${p.trim}"/>`).join('')
  return s
}

/** Bir ürün türünü verilen paletle çizer (arka plan hariç). */
export function drawItem(kind: ProductKind, p: Palette, o: DrawOptions): string {
  switch (kind) {
    case 'jersey': return jersey(p, o, o.variant === 'long' ? 'longSleeve' : 'shortSleeve')
    case 'tank': return jersey(p, o, 'tank')
    case 'tshirt': return tshirt(p, o)
    case 'sweatshirt': return longTop(p, o, 'sweatshirt')
    case 'hoodie': return longTop(p, o, 'hoodie')
    case 'jacket': return longTop(p, o, 'jacket')
    case 'pants': return pants(p)
    case 'shorts': return pants(p, true)
    case 'scarf': return scarf(p, o)
    case 'beanie': return beanie(p)
    case 'cap': return cap(p)
    case 'mug': return mug(p)
    case 'keychain': return keychain(p)
    case 'ball': return ball(p)
    case 'teddy': return teddy(p)
    case 'flag': return flag(p)
    case 'backpack': return backpack(p)
    case 'towel': return towel(p)
    case 'phonecase': return phonecase(p)
    case 'notebook': return notebook(p)
    case 'pet': return pet(p)
    case 'babybody': return babybody(p, o)
    case 'slippers': return slippers(p)
    case 'bracelet': return bracelet(p)
    case 'pillow': return pillow(p)
    case 'watch': return watch(p)
  }
}

const APPAREL: ProductKind[] = ['jersey', 'tank', 'tshirt', 'sweatshirt', 'hoodie', 'jacket', 'babybody']

/** Detay görselinde yakınlaştırılacak nokta */
const FOCUS: Partial<Record<ProductKind, [number, number]>> = {
  jersey: [340, 250], tank: [330, 260], tshirt: [300, 280], sweatshirt: [300, 300], hoodie: [300, 260],
  jacket: [330, 250], pants: [330, 220], shorts: [340, 300], scarf: [300, 400], beanie: [300, 540],
  cap: [300, 390], mug: [290, 440], keychain: [300, 470], teddy: [320, 470], flag: [316, 300],
  backpack: [300, 380], phonecase: [300, 420], notebook: [310, 380], pillow: [300, 400], watch: [300, 400],
}

export type ImageView = 'front' | 'back' | 'detail'

const BG: Record<ImageView, string> = { front: '#EEF0F5', back: '#E7EAF2', detail: '#F2F3F7' }

/** Tam ürün görseli (SVG dosyası içeriği) */
export function productSvg(kind: ProductKind, p: Palette, view: ImageView, o: Omit<DrawOptions, 'back'>): string {
  const isApparel = APPAREL.includes(kind)
  const back = view === 'back' && isApparel
  let inner = drawItem(kind, p, { ...o, back })
  if (view === 'back' && !isApparel) inner = `<g transform="rotate(-8 300 420) translate(0 10)">${inner}</g>`
  if (view === 'detail') {
    const [fx, fy] = FOCUS[kind] ?? [300, 400]
    const s = 1.9
    inner = `<g transform="translate(${(300 - fx * s).toFixed(1)} ${(400 - fy * s).toFixed(1)}) scale(${s})">${inner}</g>`
  }
  const shadow = view === 'detail' ? '' : '<ellipse cx="300" cy="712" rx="180" ry="16" fill="#0b1640" opacity=".08"/>'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800"><rect width="600" height="800" fill="${BG[view]}"/>${shadow}${inner}</svg>\n`
}

/** Arka planı olmayan (kesik) görsel — hero/banner'larda kullanılır */
export function cutoutSvg(kind: ProductKind, p: Palette, o: DrawOptions): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 30 520 720" width="520" height="720">${drawItem(kind, p, o)}</svg>\n`
}

/** Koleksiyon kartı görseli (dikey poster) */
export function collectionSvg(title: string, kind: ProductKind, p: Palette, bg: [string, string]): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 760" width="600" height="760">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient></defs>
<rect width="600" height="760" fill="url(#g)"/>
<text x="300" y="150" text-anchor="middle" font-family="${FONT}" font-size="120" fill="#FFFFFF" opacity=".14" letter-spacing="6">${title}</text>
<text x="300" y="260" text-anchor="middle" font-family="${FONT}" font-size="120" fill="#FFFFFF" opacity=".08" letter-spacing="6">${title}</text>
<g transform="translate(60 110) scale(.8)">${drawItem(kind, p, { id: `col-${kind}` })}</g>
<rect y="520" width="600" height="240" fill="url(#g)" opacity=".0"/>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
<rect y="460" width="600" height="300" fill="url(#fade)"/>
</svg>\n`
}

/** "Sporcuya Göre Alışveriş" kartı görseli */
export function playerSvg(number: number, name: string, p: Palette): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
<rect width="600" height="800" fill="#E9ECF5"/>
<path d="M220 0 L600 0 L600 800 L60 800 Z" fill="${NAVY}"/>
<path d="M300 0 L330 0 L150 800 L120 800 Z" fill="#2a4196"/>
<g transform="translate(90 120) scale(.82)">${jersey(p, { id: `pl-${number}`, back: true, name, number: String(number) }, 'shortSleeve')}</g>
</svg>\n`
}

/** Mobil menüdeki kategori kartı görseli (yatay) */
export function categoryBannerSvg(kind: ProductKind, p: Palette, bg: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" width="640" height="200">
<defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${bg}"/><stop offset=".55" stop-color="${bg}"/><stop offset=".85" stop-color="#FFFFFF"/></linearGradient></defs>
<rect width="640" height="200" fill="url(#f)"/>
<g transform="translate(40 -30) scale(.34)">${drawItem(kind, p, { id: `cb-${kind}` })}</g>
<g transform="translate(190 -10) scale(.3)">${drawItem(kind, PALETTES.lacivert ?? p, { id: `cb2-${kind}` })}</g>
</svg>\n`
}

/** Kampanya posteri (dikey) */
export function posterSvg(lines: string[], highlight: string, kind: ProductKind, p: Palette, theme: 'navy' | 'royal' | 'yellow' | 'stripes' | 'dark'): string {
  const bg = theme === 'yellow' ? YELLOW : theme === 'royal' ? '#1F3FA8' : theme === 'dark' ? '#0E1533' : NAVY
  const fg = theme === 'yellow' ? NAVY : '#FFFFFF'
  const hl = theme === 'yellow' ? NAVY : YELLOW
  const stripesBg = theme === 'stripes'
    ? Array.from({ length: 13 }, (_, i) => `<rect x="${i * 48}" y="0" width="24" height="800" fill="#FFFFFF" opacity=".06"/>`).join('')
    : ''
  const text = lines.map((l, i) => `<text x="300" y="${150 + i * 54}" text-anchor="middle" font-family="${FONT}" font-size="46" letter-spacing="2" fill="${fg}">${l}</text>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
<rect width="600" height="800" fill="${bg}"/>${stripesBg}
<circle cx="300" cy="560" r="260" fill="#FFFFFF" opacity=".06"/>
${shield(300, 70, 1.6, hl, bg)}
${text}
<text x="300" y="${150 + lines.length * 54 + 70}" text-anchor="middle" font-family="${FONT}" font-size="96" fill="${hl}" letter-spacing="2">${highlight}</text>
<g transform="translate(130 ${290 + lines.length * 30}) scale(.58)">${drawItem(kind, p, { id: `po-${kind}` })}</g>
</svg>\n`
}

/** Favicon — kurgusal kalkan */
export function faviconSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -26 48 54"><path d="M0 -22 L19 -15 L17 6 Q13 19 0 25 Q-13 19 -17 6 L-19 -15 Z" fill="${NAVY}" stroke="${YELLOW}" stroke-width="3"/><polygon points="${starPoints(0, 1, 10)}" fill="${YELLOW}"/></svg>\n`
}
