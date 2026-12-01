import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Creature } from '../components/creatures'
import { findSpecies, species } from '../data/animals'

// Gera a imagem de "post" (1080×1350, formato 4:5 do feed) com as espécies do aquário.
const W = 1080
const H = 1350
const TANK = { x: 70, y: 400, w: 940, h: 700 }

// Bichos que vivem no fundo ficam apoiados no chão do aquário.
const ON_FLOOR = new Set(['echino'])

function svgImage(art) {
  const markup = renderToStaticMarkup(createElement(Creature, { art })).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
  const [, , vw, vh] = (markup.match(/viewBox="([^"]+)"/)?.[1] || '0 0 400 200').split(/\s+/).map(Number)
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve({ img, ratio: vh / vw })
    img.onerror = () => resolve(null)
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`
  })
}

// Embaralhamento estável: o mesmo aquário gera sempre a mesma imagem.
function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function background(ctx) {
  const sea = ctx.createLinearGradient(0, 0, 0, H)
  sea.addColorStop(0, '#0d4a78')
  sea.addColorStop(0.45, '#062645')
  sea.addColorStop(1, '#020a16')
  ctx.fillStyle = sea
  ctx.fillRect(0, 0, W, H)

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ;[[180, 70], [420, 110], [700, 60], [900, 90]].forEach(([x, w]) => {
    const ray = ctx.createLinearGradient(0, 0, 0, H * 0.8)
    ray.addColorStop(0, 'rgba(160, 225, 255, 0.10)')
    ray.addColorStop(1, 'rgba(160, 225, 255, 0)')
    ctx.fillStyle = ray
    ctx.beginPath()
    ctx.moveTo(x - w / 2, 0)
    ctx.lineTo(x + w / 2, 0)
    ctx.lineTo(x + w * 1.6, H * 0.8)
    ctx.lineTo(x - w * 0.6, H * 0.8)
    ctx.fill()
  })
  ctx.restore()

  const rand = seeded(7)
  ctx.strokeStyle = 'rgba(200, 235, 255, 0.35)'
  ctx.lineWidth = 2
  for (let i = 0; i < 40; i++) {
    ctx.beginPath()
    ctx.arc(rand() * W, rand() * H, 2 + rand() * 7, 0, Math.PI * 2)
    ctx.stroke()
  }
}

function tank(ctx) {
  const { x, y, w, h } = TANK
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 36)
  ctx.fillStyle = 'rgba(95, 212, 255, 0.06)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(150, 205, 255, 0.28)'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.clip()
  // Areia no fundo do aquário.
  ctx.fillStyle = 'rgba(240, 214, 160, 0.16)'
  ctx.beginPath()
  ctx.moveTo(x, y + h - 60)
  ctx.quadraticCurveTo(x + w * 0.3, y + h - 90, x + w * 0.55, y + h - 66)
  ctx.quadraticCurveTo(x + w * 0.8, y + h - 44, x + w, y + h - 76)
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x, y + h)
  ctx.fill()
  ctx.restore()
}

/** Desenha o post e devolve um Blob PNG. */
export async function renderAquariumCard(ids, { link, title = 'Meu aquário' }) {
  await document.fonts?.ready
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  background(ctx)

  ctx.fillStyle = '#5fd4ff'
  ctx.font = '600 26px Manrope, sans-serif'
  ctx.textAlign = 'center'
  ctx.letterSpacing = '10px'
  ctx.fillText('ABISSAL', W / 2, 110)
  ctx.letterSpacing = '0px'

  ctx.fillStyle = '#e8f4ff'
  ctx.font = 'italic 500 112px "Cormorant Garamond", Georgia, serif'
  ctx.fillText(title, W / 2, 230)

  const total = species.length
  ctx.fillStyle = 'rgba(214, 233, 255, 0.75)'
  ctx.font = '500 34px Manrope, sans-serif'
  ctx.fillText(`${ids.length} de ${total} espécies descobertas`, W / 2, 296)

  const barW = 520
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)'
  ctx.beginPath()
  ctx.roundRect((W - barW) / 2, 324, barW, 12, 6)
  ctx.fill()
  ctx.fillStyle = '#ffd36b'
  ctx.beginPath()
  ctx.roundRect((W - barW) / 2, 324, Math.max(12, (barW * ids.length) / total), 12, 6)
  ctx.fill()

  tank(ctx)

  // Até 12 bichos; com mais que isso, um selo "+N" no canto.
  const shown = ids.slice(-12)
  const rand = seeded(ids.length * 31 + 11)
  const cols = shown.length > 6 ? 3 : 2
  const swimmers = shown.filter((id) => !ON_FLOOR.has(findSpecies(id).art[0]))
  const floor = shown.filter((id) => ON_FLOOR.has(findSpecies(id).art[0]))
  const rows = Math.max(1, Math.ceil(swimmers.length / cols))
  const cellW = TANK.w / cols
  const cellH = (TANK.h - (floor.length ? 150 : 40)) / rows

  const images = await Promise.all(shown.map((id) => svgImage(findSpecies(id).art)))
  const imgOf = Object.fromEntries(shown.map((id, i) => [id, images[i]]))

  swimmers.forEach((id, i) => {
    const pic = imgOf[id]
    if (!pic) return
    const col = i % cols
    const row = Math.floor(i / cols)
    const w = Math.min(cellW * 0.82, (cellH * 0.82) / pic.ratio)
    const cx = TANK.x + cellW * (col + 0.5) + (rand() - 0.5) * cellW * 0.15
    const cy = TANK.y + 30 + cellH * (row + 0.5) + (rand() - 0.5) * cellH * 0.12
    ctx.drawImage(pic.img, cx - w / 2, cy - (w * pic.ratio) / 2, w, w * pic.ratio)
  })

  floor.forEach((id, i) => {
    const pic = imgOf[id]
    if (!pic) return
    const w = Math.min(220, TANK.w / (floor.length + 1))
    const cx = TANK.x + (TANK.w * (i + 1)) / (floor.length + 1)
    const bottom = TANK.y + TANK.h - 24
    ctx.drawImage(pic.img, cx - w / 2, bottom - w * pic.ratio, w, w * pic.ratio)
  })

  if (ids.length > shown.length) {
    ctx.fillStyle = 'rgba(2, 12, 24, 0.75)'
    ctx.beginPath()
    ctx.roundRect(TANK.x + TANK.w - 150, TANK.y + 24, 126, 56, 28)
    ctx.fill()
    ctx.fillStyle = '#ffd36b'
    ctx.font = '700 30px Manrope, sans-serif'
    ctx.fillText(`+${ids.length - shown.length}`, TANK.x + TANK.w - 87, TANK.y + 63)
  }

  ctx.fillStyle = '#e8f4ff'
  ctx.font = 'italic 500 50px "Cormorant Garamond", Georgia, serif'
  ctx.fillText('Monte o seu aquário também', W / 2, 1190)
  ctx.fillStyle = '#5fd4ff'
  ctx.font = '600 30px Manrope, sans-serif'
  ctx.fillText(link.replace(/^https?:\/\//, '').replace(/#.*$/, '').replace(/\/$/, ''), W / 2, 1250)

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}
