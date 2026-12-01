import { useEffect, useRef } from 'react'
import { STARS, FIGURES, FUZZY, BORTLE } from '../data/sky'
import { extinction, galacticToEquatorial, localSidereal, rng, toHorizontal } from '../utils/sky'

const TINTS = ['255,255,255', '255,255,255', '214,228,255', '255,244,224', '255,226,196']
const WARM = { Betelgeuse: '255,176,120', Antares: '255,150,110', Aldebaran: '255,196,140', Arcturus: '255,214,160', Pollux: '255,222,180' }

// Céu procedural, gerado uma vez: estrelas fracas (mais densas perto da Via Láctea) e a própria Via Láctea.
let field = null
function getField() {
  if (field) return field
  const r = rng(2026)
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r())
  // Contagem de estrelas cresce ~10^(0,47·m): poucas fortes, muitas fracas.
  const k = 0.47
  const lo = 10 ** (k * 2.3)
  const hi = 10 ** (k * 6.8)
  const stars = []
  for (let i = 0; i < 8600; i++) {
    let ra
    let dec
    if (r() < 0.4) {
      const p = galacticToEquatorial(r() * 360, gauss() * 14)
      ra = p.ra
      dec = p.dec
    } else {
      ra = r() * 360
      dec = Math.asin(r() * 2 - 1) * (180 / Math.PI)
    }
    stars.push({ ra, dec, mag: Math.log10(lo + r() * (hi - lo)) / k, tint: TINTS[(r() * TINTS.length) | 0] })
  }
  const milky = []
  for (let i = 0; i < 9000; i++) {
    const l = r() * 360 - 180
    const near = Math.exp(-((l / 55) ** 2))
    const b = gauss() * (3.5 + 7 * Math.exp(-((l / 25) ** 2)))
    let w = 0.3 + 0.7 * near
    // A Grande Fenda: nuvens de poeira que cortam a Via Láctea de Cisne a Sagitário.
    if (l > -12 && l < 80 && Math.abs(b - 1) < 1.8) w *= 0.3
    const p = galacticToEquatorial(l, b)
    milky.push({ ra: p.ra, dec: p.dec, w })
  }
  field = { stars, milky }
  return field
}

const lerp = (a, b, t) => a + (b - a) * t
const mix = (c1, c2, t) => c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(',')

/** Interpola a escala de Bortle para valores quebrados (a animação de apagar as luzes passa por eles). */
export function bortleAt(b) {
  const i = Math.min(Math.max(Math.floor(b) - 1, 0), 7)
  const t = Math.min(Math.max(b - 1 - i, 0), 1)
  return { lim: lerp(BORTLE[i].lim, BORTLE[i + 1].lim, t), glow: lerp(BORTLE[i].glow, BORTLE[i + 1].glow, t) }
}

/** Quantas estrelas estão acima do horizonte e visíveis com esse limite de magnitude. */
export function countVisible(lat, lon, ms, lim) {
  const lst = localSidereal(ms, lon)
  let n = 0
  const test = (ra, dec, mag) => {
    const h = toHorizontal(ra, dec, lat, lst)
    if (h.alt > 0 && mag + extinction(h.alt) <= lim) n++
  }
  for (const s of STARS) test(s[1] * 15, s[2], s[3])
  for (const s of getField().stars) test(s.ra, s.dec, s.mag)
  return n
}

/**
 * O céu inteiro visto deitado no chão: o centro é o ponto bem acima da cabeça (zênite) e a borda é o horizonte.
 * Norte em cima e leste à esquerda, como num mapa do céu.
 */
export default function SkyDome({ lat, lon, ms, bortle, lines, names }) {
  const ref = useRef(null)
  const size = useRef(0)
  const props = useRef(null)
  props.current = { lat, lon, ms, bortle, lines, names }

  useEffect(() => {
    const cv = ref.current
    const draw = () => {
      const S = size.current
      if (!S) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (cv.width !== S * dpr) {
        cv.width = S * dpr
        cv.height = S * dpr
      }
      paint(cv.getContext('2d'), S, dpr, props.current)
    }
    const ro = new ResizeObserver(([e]) => {
      size.current = Math.round(e.contentRect.width)
      draw()
    })
    ro.observe(cv)
    cv.__draw = draw
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    ref.current.__draw?.()
  }, [lat, lon, ms, bortle, lines, names])

  return <canvas ref={ref} className="cz-dome" role="img" aria-label="Mapa do céu inteiro visto do lugar escolhido" />
}

function paint(ctx, S, dpr, { lat, lon, ms, bortle, lines, names }) {
  const { lim, glow } = bortleAt(bortle)
  const lst = localSidereal(ms, lon)
  const R = S / 2 - 1
  const c = S / 2
  const px = R / 90 // pixels por grau
  const project = (ra, dec) => {
    const h = toHorizontal(ra, dec, lat, lst)
    const rr = (90 - h.alt) * px
    const a = (h.az * Math.PI) / 180
    return { x: c - rr * Math.sin(a), y: c - rr * Math.cos(a), alt: h.alt }
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, S, S)
  ctx.save()
  ctx.beginPath()
  ctx.arc(c, c, R, 0, Math.PI * 2)
  ctx.clip()

  // Fundo: quanto mais luz artificial, mais o céu fica cinza-alaranjado, principalmente perto do horizonte.
  const bg = ctx.createRadialGradient(c, c, 0, c, c, R)
  bg.addColorStop(0, `rgb(${mix([3, 4, 14], [58, 50, 58], glow)})`)
  bg.addColorStop(0.7, `rgb(${mix([6, 8, 22], [96, 72, 62], glow)})`)
  bg.addColorStop(1, `rgb(${mix([14, 16, 36], [168, 112, 70], glow)})`)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, S, S)

  ctx.globalCompositeOperation = 'lighter'

  // Via Láctea: some entre Bortle 4 e 6.
  const mw = Math.min(Math.max((5.6 - bortle) / 3.6, 0), 1)
  if (mw > 0.01) {
    const dot = Math.max(1.6, px * 1.3)
    for (const p of getField().milky) {
      const q = project(p.ra, p.dec)
      if (q.alt < 0) continue
      const fade = Math.min(q.alt / 25, 1)
      ctx.fillStyle = `rgba(205,210,255,${(p.w * mw * 0.16 * (0.35 + 0.65 * fade)).toFixed(3)})`
      ctx.fillRect(q.x - dot / 2, q.y - dot / 2, dot, dot)
    }
  }

  // Nuvens de Magalhães, Andrômeda e companhia: manchas que somem antes das estrelas.
  for (const f of FUZZY) {
    const vis = Math.min(Math.max(f.maxBortle + 0.5 - bortle, 0), 1)
    if (!vis) continue
    const q = project(f.ra * 15, f.dec)
    if (q.alt < 2) continue
    const rad = f.size * px
    ctx.save()
    ctx.translate(q.x, q.y)
    if (f.squash) ctx.scale(1, f.squash)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rad)
    g.addColorStop(0, `rgba(${f.color},${0.32 * vis})`)
    g.addColorStop(1, `rgba(${f.color},0)`)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(0, 0, rad, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  const scale = Math.max(0.7, S / 620)
  const star = (x, y, eff, tint) => {
    const d = lim - eff
    const a = Math.min(Math.max(d / 1.2, 0.1), 1)
    const rad = (0.45 + Math.max(d, 0) * 0.36) * scale
    if (eff < 1.2) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad * 4)
      g.addColorStop(0, `rgba(${tint},${0.35 * a})`)
      g.addColorStop(1, `rgba(${tint},0)`)
      ctx.fillStyle = g
      ctx.fillRect(x - rad * 4, y - rad * 4, rad * 8, rad * 8)
    }
    ctx.fillStyle = `rgba(${tint},${a.toFixed(3)})`
    if (rad < 1) {
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2)
    } else {
      ctx.beginPath()
      ctx.arc(x, y, rad, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  for (const s of getField().stars) {
    if (s.mag > lim) continue
    const q = project(s.ra, s.dec)
    if (q.alt <= 0) continue
    const eff = s.mag + extinction(q.alt)
    if (eff <= lim) star(q.x, q.y, eff, s.tint)
  }

  const pos = {}
  for (const [name, ra, dec, mag] of STARS) {
    const q = project(ra * 15, dec)
    pos[name] = q
    if (q.alt <= 0) continue
    q.eff = mag + extinction(q.alt)
    if (q.eff <= lim) star(q.x, q.y, q.eff, WARM[name] || '240,244,255')
  }

  ctx.globalCompositeOperation = 'source-over'
  const fontPx = Math.max(10, Math.round(S / 58))

  if (lines) {
    ctx.strokeStyle = 'rgba(178,140,255,0.5)'
    ctx.lineWidth = 1
    ctx.font = `500 ${fontPx}px "IBM Plex Mono", monospace`
    ctx.fillStyle = 'rgba(217,199,255,0.9)'
    for (const f of FIGURES) {
      ctx.beginPath()
      let any = false
      for (const [a, b] of f.lines) {
        const p = pos[a]
        const q = pos[b]
        if (p.alt <= 0 || q.alt <= 0) continue
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(q.x, q.y)
        any = true
      }
      ctx.stroke()
      const at = pos[f.at]
      if (any && at.alt > 3) {
        // Rótulo deslocado para o lado de fora do centro, longe dos nomes das estrelas.
        const w = ctx.measureText(f.name.toUpperCase()).width
        const left = at.x < c
        ctx.fillText(f.name.toUpperCase(), left ? at.x - w - 14 : at.x + 14, at.y + fontPx * 2.2)
      }
    }
  }

  if (names) {
    ctx.font = `${fontPx}px Manrope, sans-serif`
    ctx.fillStyle = 'rgba(243,236,255,0.75)'
    for (const [name, , , mag] of STARS) {
      const q = pos[name]
      if (mag < 1.3 && q.alt > 3 && q.eff <= lim) ctx.fillText(name, q.x + 7, q.y - 6)
    }
  }
  ctx.restore()

  // Borda do horizonte e pontos cardeais.
  ctx.strokeStyle = 'rgba(178,140,255,0.35)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(c, c, R - 0.5, 0, Math.PI * 2)
  ctx.stroke()
  ctx.font = `600 ${fontPx + 1}px "IBM Plex Mono", monospace`
  ctx.fillStyle = 'rgba(217,199,255,0.85)'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const m = fontPx * 1.1
  ctx.fillText('N', c, m)
  ctx.fillText('S', c, S - m)
  ctx.fillText('L', m, c)
  ctx.fillText('O', S - m, c)
  ctx.textAlign = 'start'
  ctx.textBaseline = 'alphabetic'
}
