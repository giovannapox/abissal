// Texturas da nave, desenhadas em canvas a partir das mesmas receitas dos astros em SVG (components/planetArt.js).
// A receita desenha um disco de raio 60 (meia volta do astro); aqui vira um mapa equirretangular da volta inteira.
import * as THREE from 'three'
import { rng } from '../../utils/sky'

const W = 1024
const H = 512

function canvas(w = W, h = H) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

function toTexture(c) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Desenha uma elipse que dá a volta na emenda (x perto de 0 ou de W).
function wrapEllipse(g, x, y, rx, ry) {
  for (const dx of [-W, 0, W]) {
    if (x + dx + rx < 0 || x + dx - rx > W) continue
    g.beginPath()
    g.ellipse(x + dx, y, rx, ry, 0, 0, Math.PI * 2)
    g.fill()
  }
}

function drawFeatures(g, features, seed, art = {}) {
  const sx = W / 2 / 120 // a receita cobre meia volta
  const sy = H / 120
  // Repete as marcas nas duas metades, com um deslocamento para não parecer espelhado.
  for (const [half, shift] of [
    [0, 0],
    [1, 0.37],
  ]) {
    for (const f of features) {
      const ox = half * (W / 2) + shift * 60 * sx
      if (f[0] === 'crater') {
        const [, x, y, r] = f
        const cx = (x + 60) * sx + ox
        const cy = (y + 60) * sy
        g.fillStyle = 'rgba(0,0,0,0.22)'
        wrapEllipse(g, cx, cy, r * sx, r * sy)
        g.fillStyle = 'rgba(255,255,255,0.12)'
        wrapEllipse(g, cx - r * sx * 0.25, cy - r * sy * 0.25, r * sx * 0.6, r * sy * 0.6)
      } else {
        const [, x, y, rx, ry, color, opacity] = f
        g.globalAlpha = opacity
        g.fillStyle = color
        wrapEllipse(g, (x + 60) * sx + ox, (y + 60) * sy, rx * sx, ry * sy)
        g.globalAlpha = 1
      }
    }
  }
  // Textura fina, para a superfície não parecer plástico: correntes de vento nos gasosos, grânulos nas estrelas,
  // manchas nos rochosos.
  const r = rng(seed)
  const gas = !!art.bands
  const n = art.star ? 5000 : gas ? 1400 : 2200
  for (let i = 0; i < n; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.045)'
    const s = art.star ? 2 + r() * 4 : gas ? 12 + r() * 40 : 2 + r() * 8
    wrapEllipse(g, r() * W, r() * H, s, gas ? 1 + r() * 2 : s * 0.7)
  }
}

const seedOf = (s) => [...s].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0

/** Mapa de superfície de um astro. */
export function surfaceTexture(id, art) {
  const c = canvas()
  const g = c.getContext('2d')
  g.fillStyle = art.base
  g.fillRect(0, 0, W, H)
  for (const [y, h, color, opacity] of art.bands || []) {
    g.globalAlpha = opacity
    g.fillStyle = color
    g.fillRect(0, ((y + 60) / 120) * H, W, (h / 120) * H)
  }
  g.globalAlpha = 1
  drawFeatures(g, art.features || [], seedOf(id), art)
  if (art.caps) {
    g.fillStyle = art.caps
    g.globalAlpha = 0.9
    g.fillRect(0, 0, W, H * 0.07)
    g.fillRect(0, H * 0.94, W, H * 0.06)
    g.globalAlpha = 1
  }
  return toTexture(c)
}

/** Camada de nuvens (Terra), transparente fora das nuvens. */
export function cloudTexture(id, clouds) {
  const c = canvas()
  const g = c.getContext('2d')
  const sx = W / 2 / 120
  const sy = H / 120
  const r = rng(seedOf(id) + 5)
  for (let half = 0; half < 2; half++) {
    for (const [, x, y, rx, ry, , opacity] of clouds.features) {
      g.globalAlpha = opacity
      g.fillStyle = '#fff'
      wrapEllipse(g, (x + 60) * sx + half * (W / 2) + half * 70, (y + 60) * sy, rx * sx, ry * sy)
    }
  }
  for (let i = 0; i < 90; i++) {
    g.globalAlpha = 0.25 + r() * 0.4
    wrapEllipse(g, r() * W, r() * H, 10 + r() * 50, 3 + r() * 8)
  }
  return toTexture(c)
}

/** Faixa radial dos anéis: u vai da borda de dentro (0) à de fora (1). */
export function ringTexture(rings, inner, outer) {
  const c = canvas(512, 8)
  const g = c.getContext('2d')
  for (const [rad, width, color, opacity] of rings.list) {
    const u0 = (rad - width / 2 - inner) / (outer - inner)
    const u1 = (rad + width / 2 - inner) / (outer - inner)
    g.globalAlpha = opacity
    g.fillStyle = color
    g.fillRect(u0 * 512, 0, (u1 - u0) * 512, 8)
  }
  return toTexture(c)
}

/** Halo macio em volta de estrelas. */
export function glowTexture(color) {
  const c = canvas(256, 256)
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, hexA(color, 0.8))
  grad.addColorStop(0.2, hexA(color, 0.4))
  grad.addColorStop(0.5, hexA(color, 0.1))
  grad.addColorStop(1, hexA(color, 0))
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  return toTexture(c)
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

/** Ponto redondo e macio para nuvens de estrelas. */
export function dotTexture() {
  const c = canvas(64, 64)
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}
