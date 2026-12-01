// Cenários de perto da nave: o Sistema Solar e as estrelas vizinhas.
// As distâncias são comprimidas (senão os planetas seriam pontos invisíveis), mas a ordem, as direções e as proporções
// entre os tamanhos seguem os dados reais. `distance(r)` converte a posição da nave de volta para a distância real.
import { bodies, findBody } from './bodies'
import { STARS } from './stars'
import { ART } from '../components/planetArt'
import { nf } from '../utils/format'
import { rng } from '../utils/sky'

const EARTH_R = 6371
const J2000 = Date.UTC(2000, 0, 1, 12)

/* ---------- Sistema Solar ---------- */
// Distância real ao Sol, para mostrar quando a nave está em órbita (a da cena é comprimida).
function whereSolar(x) {
  if (x.id === 'sol') return 'No centro do Sistema Solar'
  const b = findBody(x.kind === 'moon' ? x.parent : x.id)
  return `${nf(b.orbit.au, b.orbit.au < 10 ? 1 : 0)} UA do Sol (${nf(b.orbit.au * 149.6, 0)} milhões de km)`
}

export const orbitRadius = (au) => 22 + 34 * Math.log(1 + au)
const auAt = (r) => Math.exp((r - 22) / 34) - 1
const planetSize = (km) => 0.9 * (km / EARTH_R) ** 0.45

function solarSystem() {
  const days = (Date.now() - J2000) / 86400000
  const list = [{ id: 'sol', kind: 'sun', size: 6, pos: [0, 0, 0], art: ART.sol, glow: '#ffb43c' }]
  const orbits = []
  for (const b of bodies.filter((x) => x.orbit)) {
    const r = orbitRadius(b.orbit.au)
    const L = ((b.orbit.l0 + (360 / b.orbit.period) * days) * Math.PI) / 180
    list.push({ id: b.id, kind: 'planet', size: planetSize(b.radiusKm), pos: [r * Math.cos(L), 0, -r * Math.sin(L)], art: ART[b.id] })
    orbits.push(r)
  }
  // Luas: giram em volta do planeta, mais rápido as de dentro.
  const byParent = {}
  for (const b of bodies) {
    const p = b.id === 'lua' ? 'terra' : b.parent
    if (!p || !ART[b.id]) continue
    ;(byParent[p] ||= []).push(b)
  }
  const r = rng(3)
  for (const [p, moons] of Object.entries(byParent)) {
    const parent = list.find((x) => x.id === p)
    if (!parent) continue
    moons.forEach((m, i) => {
      list.push({
        id: m.id,
        kind: 'moon',
        parent: p,
        size: Math.max(planetSize(m.radiusKm) * 0.8, 0.14),
        orbit: parent.size * 2.2 + i * parent.size * 0.9 + 0.6,
        period: 18 + i * 9,
        phase: r() * Math.PI * 2,
        art: ART[m.id],
      })
    })
  }
  const earth = list.find((x) => x.id === 'terra')
  const [ex, , ez] = earth.pos
  return {
    bodies: list,
    orbits,
    start: { pos: [ex + 4, 1.6, ez + 5], look: earth.pos },
    targets: list.map((x) => {
      const b = findBody(x.id)
      return {
        id: x.id,
        name: b.name,
        sub: x.kind === 'moon' ? `Lua de ${findBody(x.parent).name}` : b.kind,
        info: b.intro,
        radius: x.size,
        page: x.id,
        where: whereSolar(x),
        parent: x.parent,
        home: x.id === 'terra',
        moons: list.filter((m) => m.parent === x.id).map((m) => m.id),
      }
    }),
  }
}

/* ---------- Estrelas vizinhas ---------- */
// Ascensão reta (h) e declinação (°): a direção real de cada estrela vista daqui.
const SKY = {
  proxima: [14.495, -62.68],
  'alfa-centauri': [14.66, -60.83],
  sirius: [6.752, -16.72],
  vega: [18.616, 38.78],
  canopus: [6.399, -52.7],
  arcturus: [14.261, 19.18],
  aldebaran: [4.599, 16.51],
  polaris: [2.53, 89.26],
  acrux: [12.443, -63.1],
  rigel: [5.242, -8.2],
  antares: [16.49, -26.43],
  betelgeuse: [5.919, 7.41],
  'vy-canis-majoris': [7.383, -25.77],
}
const radial = (ly) => 30 * Math.log10(1 + ly)
const lyAt = (r) => 10 ** (r / 30) - 1
const starSize = (radiusSun) => 0.35 + 0.55 * Math.log10(1 + radiusSun)

export function equatorial(raH, decDeg, r) {
  const ra = (raH * 15 * Math.PI) / 180
  const dec = (decDeg * Math.PI) / 180
  return [r * Math.cos(dec) * Math.cos(ra), r * Math.sin(dec), -r * Math.cos(dec) * Math.sin(ra)]
}

function neighborhood() {
  const list = [{ id: 'sol', kind: 'star', size: starSize(1), pos: [0, 0, 0], art: ART.sol, glow: '#ffb43c' }]
  for (const s of STARS) {
    const [ra, dec] = SKY[s.id]
    list.push({ id: s.id, kind: 'star', size: starSize(s.radiusSun), pos: equatorial(ra, dec, radial(s.ly)), art: s.art, glow: s.art.glow })
  }
  // Milhares de outras estrelas, para o espaço não ficar vazio.
  const r = rng(17)
  const pos = []
  const col = []
  const tints = [
    [1, 0.75, 0.55],
    [1, 0.9, 0.7],
    [0.85, 0.9, 1],
    [0.7, 0.8, 1],
    [1, 0.6, 0.45],
  ]
  for (let i = 0; i < 4000; i++) {
    const ly = 3 + r() ** 2 * 3000
    const p = equatorial(r() * 24, Math.asin(r() * 2 - 1) * (180 / Math.PI), radial(ly))
    pos.push(...p)
    const t = tints[(r() * tints.length) | 0]
    const k = 0.35 + r() * 0.5
    col.push(t[0] * k, t[1] * k, t[2] * k)
  }
  return {
    bodies: list,
    layers: [{ positions: new Float32Array(pos), colors: new Float32Array(col), size: 0.5 }],
    start: { pos: [3, 2.5, 7], look: [0, 0, 0] },
    targets: list.map((x) => {
      const b = findBody(x.id)
      return {
        id: x.id,
        name: x.id === 'sol' ? 'Sol (nós)' : b.name,
        sub: b.type || 'Estrela',
        info: x.id === 'sol' ? 'Daqui de longe, o Sol é só mais uma estrela. Entre para voltar ao Sistema Solar.' : b.intro,
        radius: x.size,
        page: x.id,
        where: x.id === 'sol' ? 'Aqui é o Sol' : `${nf(findBody(x.id).ly, findBody(x.id).ly < 10 ? 2 : 0)} anos-luz do Sol`,
        home: x.id === 'sol',
        enter: x.id === 'sol' ? 'sistema-solar' : undefined,
      }
    }),
  }
}

export const NEAR_LEVELS = {
  'sistema-solar': {
    name: 'Sistema Solar',
    scale: 'Distâncias comprimidas para caber; tamanhos dos planetas em proporção',
    parent: 'vizinhanca',
    exitRadius: 230,
    speed: 14,
    distance: (r) => (r < 22 ? 'pertinho do Sol' : `${nf(auAt(r), auAt(r) < 10 ? 1 : 0)} UA do Sol (${nf(auAt(r) * 149.6, 0)} milhões de km)`),
    build: solarSystem,
  },
  vizinhanca: {
    name: 'Estrelas vizinhas',
    scale: 'Estrelas até 4 mil anos-luz, nas direções reais do céu',
    parent: 'via-lactea',
    exitRadius: 135,
    speed: 9,
    distance: (r) => `${nf(lyAt(r), lyAt(r) < 10 ? 1 : 0)} anos-luz do Sol`,
    build: neighborhood,
  },
}
