// Cenários do voo pela nave. Cada nível tem a própria escala: `unitLy` diz quantos anos-luz vale 1 unidade da cena.
// Os pontos são gerados aqui (posições e cores); quem desenha é screens/Flight.jsx.
import { rng } from '../utils/sky'
import { NEAR_LEVELS } from './spaceScenes'

function cloud() {
  const pos = []
  const col = []
  return {
    pos,
    col,
    add(x, y, z, [r, g, b], k = 1) {
      pos.push(x, y, z)
      col.push(r * k, g * k, b * k)
    },
  }
}

const gaussian = (r) => () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r())

const YELLOW = [1, 0.86, 0.6]
const WHITE = [0.9, 0.92, 1]
const BLUE = [0.6, 0.75, 1]
const PINK = [1, 0.5, 0.75]

/** Galáxia espiral: núcleo amarelado, braços azulados com regiões rosadas onde nascem estrelas. */
function spiral(c, { n, radius, arms, twist, seed, at = [0, 0, 0], tilt = 0, thick = 0.03, bright = 1 }) {
  const r = rng(seed)
  const g = gaussian(r)
  const ct = Math.cos(tilt)
  const st = Math.sin(tilt)
  const put = (x, y, z, color, k) => {
    // Inclina a galáxia em torno do eixo x.
    const y2 = y * ct - z * st
    const z2 = y * st + z * ct
    c.add(at[0] + x, at[1] + y2, at[2] + z2, color, k * bright)
  }
  for (let i = 0; i < n; i++) {
    const u = r()
    if (u < 0.12) {
      // Bojo central
      const d = Math.abs(g()) * radius * 0.13
      const a = r() * Math.PI * 2
      const e = g() * 0.6
      put(Math.cos(a) * d, Math.sin(e) * d * 0.7, Math.sin(a) * d, YELLOW, 0.16)
    } else {
      const d = Math.pow(r(), 0.8) * radius
      const arm = (r() * arms) | 0
      const spread = (g() * 0.35) / (0.4 + d / radius)
      const a = (arm / arms) * Math.PI * 2 + Math.log(1 + d) * twist + spread
      const color = r() < 0.04 ? PINK : d < radius * 0.3 ? YELLOW : r() < 0.6 ? BLUE : WHITE
      put(Math.cos(a) * d, g() * radius * thick, Math.sin(a) * d, color, 0.3 + r() * 0.4)
    }
  }
}

/** Galáxia irregular ou anã: uma nuvem achatada. */
function blob(c, { n, radius, seed, at, color = WHITE, squash = 0.5 }) {
  const r = rng(seed)
  const g = gaussian(r)
  for (let i = 0; i < n; i++) {
    c.add(at[0] + g() * radius, at[1] + g() * radius * squash, at[2] + g() * radius, color, 0.4 + r() * 0.6)
  }
}

/** Galáxia elíptica: uma bola de estrelas mais densa no meio. */
function elliptical(c, { n, radius, seed, at }) {
  const r = rng(seed)
  for (let i = 0; i < n; i++) {
    const d = radius * Math.pow(r(), 2.2)
    const th = r() * Math.PI * 2
    const ph = Math.acos(2 * r() - 1)
    c.add(at[0] + d * Math.sin(ph) * Math.cos(th), at[1] + d * Math.cos(ph) * 0.8, at[2] + d * Math.sin(ph) * Math.sin(th), YELLOW, 0.22 + r() * 0.3)
  }
}

function finish(c) {
  return { positions: new Float32Array(c.pos), colors: new Float32Array(c.col) }
}

/* ---------- Níveis ---------- */

function viaLactea() {
  const stars = cloud()
  spiral(stars, { n: 140000, radius: 50, arms: 4, twist: 2.6, seed: 7 })
  const far = cloud()
  blob(far, { n: 4000, radius: 5, seed: 31, at: [110, -90, 60], color: WHITE })
  blob(far, { n: 1800, radius: 3, seed: 32, at: [130, -120, 110], color: WHITE })
  return {
    layers: [{ ...finish(stars), size: 0.32 }, { ...finish(far), size: 0.6 }],
    home: [26, 0.1, 0],
    start: { pos: [0, 70, 95], look: [0, 0, 0] },
    targets: [
      { id: 'vizinhanca', name: 'Sol e estrelas vizinhas (nós)', at: [26, 0.1, 0], radius: 2, enter: 'vizinhanca', home: true, info: 'O Sol fica num braço menor, o Braço de Órion, a uns 26 mil anos-luz do centro. Leva uns 230 milhões de anos para dar uma volta na galáxia.' },
      { id: 'centro', name: 'Centro da galáxia', at: [0, 0, 0], radius: 6, info: 'No meio do bojo amarelado está Sagitário A*, um buraco negro de 4 milhões de sóis.' },
      { id: 'grande-nuvem', name: 'Grande Nuvem de Magalhães', at: [110, -90, 60], radius: 12, info: 'Uma galáxia anã que gira em volta da nossa, a uns 160 mil anos-luz. Do Brasil dá para ver a olho nu, longe das cidades.' },
      { id: 'pequena-nuvem', name: 'Pequena Nuvem de Magalhães', at: [130, -120, 110], radius: 8, info: 'A irmã menor, a uns 200 mil anos-luz.' },
    ],
  }
}

function andromeda() {
  const stars = cloud()
  spiral(stars, { n: 160000, radius: 65, arms: 2, twist: 3.2, seed: 21, tilt: 0.25 })
  const sats = cloud()
  elliptical(sats, { n: 3000, radius: 4, seed: 22, at: [14, 6, 22] })
  elliptical(sats, { n: 4000, radius: 6, seed: 23, at: [-30, -14, -50] })
  return {
    layers: [{ ...finish(stars), size: 0.4 }, { ...finish(sats), size: 0.45 }],
    home: [0, 0, -2500],
    start: { pos: [0, 60, 130], look: [0, 0, 0] },
    targets: [
      { id: 'centro-m31', name: 'Centro de Andrômeda', at: [0, 0, 0], radius: 8, info: 'Andrômeda tem uns 220 mil anos-luz de largura e cerca de 1 trilhão de estrelas, o dobro ou mais da Via Láctea.' },
      { id: 'm32', name: 'M32', at: [14, 6, 22], radius: 5, info: 'Uma galáxia elíptica anã colada em Andrômeda. Talvez seja o que sobrou de uma galáxia maior que ela engoliu.' },
      { id: 'm110', name: 'M110', at: [-30, -14, -50], radius: 7, info: 'Outra satélite de Andrômeda, com algumas regiões de poeira e estrelas jovens.' },
    ],
  }
}

function grupoLocal() {
  const stars = cloud()
  spiral(stars, { n: 14000, radius: 5, arms: 4, twist: 2.6, seed: 7, bright: 1.2 })
  spiral(stars, { n: 18000, radius: 11, arms: 2, twist: 3.2, seed: 21, at: [250, 20, -40], tilt: 0.9, bright: 1.2 })
  spiral(stars, { n: 6000, radius: 3, arms: 2, twist: 2.4, seed: 41, at: [235, -60, 60], tilt: -0.5, bright: 1.1 })
  const dwarfs = cloud()
  const r = rng(99)
  for (let i = 0; i < 70; i++) {
    const host = r() < 0.5 ? [0, 0, 0] : [250, 20, -40]
    const d = 15 + r() * 70
    const th = r() * Math.PI * 2
    const ph = Math.acos(2 * r() - 1)
    blob(dwarfs, { n: 90, radius: 0.4 + r() * 0.8, seed: 200 + i, at: [host[0] + d * Math.sin(ph) * Math.cos(th), host[1] + d * Math.cos(ph), host[2] + d * Math.sin(ph) * Math.sin(th)] })
  }
  return {
    layers: [{ ...finish(stars), size: 0.5 }, { ...finish(dwarfs), size: 0.45 }],
    home: [2.6, 0, 0],
    start: { pos: [-60, 90, 230], look: [125, 0, 0] },
    targets: [
      { id: 'mw', name: 'Via Láctea (nós)', at: [0, 0, 0], radius: 6, enter: 'via-lactea', home: true, info: 'A nossa galáxia, com uns 100 mil anos-luz de largura e algumas centenas de bilhões de estrelas.' },
      { id: 'm31', name: 'Andrômeda', at: [250, 20, -40], radius: 12, enter: 'andromeda', info: 'A galáxia grande mais próxima, a 2,5 milhões de anos-luz. Vem na nossa direção e deve se fundir com a Via Láctea daqui a uns 4 a 5 bilhões de anos.' },
      { id: 'm33', name: 'Galáxia do Triângulo', at: [235, -60, 60], radius: 4, info: 'A terceira maior do Grupo Local, a uns 2,7 milhões de anos-luz.' },
    ],
  }
}

function virgem() {
  const gals = cloud()
  const r = rng(5)
  const g = gaussian(r)
  for (let i = 0; i < 1600; i++) {
    // Mais galáxias perto do centro do aglomerado; elípticas (amarelas) no miolo, espirais (azuladas) na periferia.
    const d = Math.abs(g()) * 28 + r() * 8
    const th = r() * Math.PI * 2
    const ph = Math.acos(2 * r() - 1)
    const color = d < 25 && r() < 0.7 ? YELLOW : BLUE
    gals.add(d * Math.sin(ph) * Math.cos(th), d * Math.cos(ph) * 0.75, d * Math.sin(ph) * Math.sin(th), color, 0.5 + r() * 0.6)
  }
  const m87 = cloud()
  elliptical(m87, { n: 5000, radius: 3, seed: 87, at: [0, 0, 0] })
  const home = cloud()
  // O Grupo Local, lá longe, a 54 milhões de anos-luz.
  blob(home, { n: 400, radius: 0.6, seed: 11, at: [540, 40, 30], color: BLUE })
  return {
    layers: [{ ...finish(gals), size: 1.3 }, { ...finish(m87), size: 0.35 }, { ...finish(home), size: 1.1 }],
    home: [540, 40, 30],
    start: { pos: [70, 40, 110], look: [0, 0, 0] },
    targets: [
      { id: 'm87', name: 'M87', at: [0, 0, 0], radius: 8, info: 'A galáxia gigante no centro do aglomerado, onde fica o buraco negro M87*, o da primeira foto.' },
      { id: 'local', name: 'Grupo Local (nós)', at: [540, 40, 30], radius: 6, enter: 'grupo-local', home: true, info: 'O nosso grupo de galáxias, a uns 54 milhões de anos-luz de Virgem. Estamos na periferia, sendo puxados aos poucos para cá.' },
    ],
  }
}

function laniakea() {
  const pts = cloud()
  const r = rng(13)
  const g = gaussian(r)
  const center = [0, 0, 0]
  // Correntes de galáxias que escorrem de todos os lados em direção ao Grande Atrator.
  for (let s = 0; s < 120; s++) {
    let x = (r() - 0.5) * 500
    let y = (r() - 0.5) * 260
    let z = (r() - 0.5) * 500
    const steps = 110 + ((r() * 60) | 0)
    for (let k = 0; k < steps; k++) {
      const dx = center[0] - x
      const dy = center[1] - y
      const dz = center[2] - z
      const d = Math.hypot(dx, dy, dz) + 1e-6
      x += (dx / d) * 2 + g() * 1.6
      y += (dy / d) * 2 + g() * 1.6
      z += (dz / d) * 2 + g() * 1.6
      for (let j = 0; j < 4; j++) pts.add(x + g() * 2.5, y + g() * 2.5, z + g() * 2.5, r() < 0.3 ? YELLOW : BLUE, 0.35 + r() * 0.5)
      if (d < 4) break
    }
  }
  for (let i = 0; i < 4000; i++) pts.add(g() * 10, g() * 7, g() * 10, YELLOW, 0.22)
  return {
    layers: [{ ...finish(pts), size: 1.6 }],
    home: [-90, 20, 120],
    start: { pos: [0, 260, 420], look: [0, 0, 0] },
    targets: [
      { id: 'atrator', name: 'Grande Atrator', at: [0, 0, 0], radius: 25, info: 'Uma região com tanta massa que puxa dezenas de milhares de galáxias, incluindo a nossa, a uns 250 milhões de anos-luz.' },
      { id: 'virgem', name: 'Aglomerado de Virgem', at: [-90, 20, 120], radius: 15, enter: 'virgem', info: 'O aglomerado vizinho, com mais de mil galáxias. A Via Láctea fica na periferia dele.' },
    ],
  }
}

function universo() {
  const pts = cloud()
  const r = rng(77)
  const g = gaussian(r)
  const R = 440
  // Nós da teia: aglomerados de galáxias. Ligados aos vizinhos por filamentos; entre eles ficam os vazios.
  const nodes = []
  while (nodes.length < 150) {
    const p = [(r() * 2 - 1) * R, (r() * 2 - 1) * R, (r() * 2 - 1) * R]
    if (Math.hypot(...p) < R) nodes.push(p)
  }
  nodes[0] = [0, 0, 0]
  for (const a of nodes) {
    const near = nodes
      .filter((b) => b !== a)
      .map((b) => [b, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])])
      .sort((p, q) => p[1] - q[1])
      .slice(0, 3)
    for (const [b, d] of near) {
      const n = Math.floor(d * 2.2)
      for (let k = 0; k < n; k++) {
        const t = r()
        pts.add(a[0] + (b[0] - a[0]) * t + g() * 4, a[1] + (b[1] - a[1]) * t + g() * 4, a[2] + (b[2] - a[2]) * t + g() * 4, r() < 0.4 ? PINK : BLUE, 0.3 + r() * 0.4)
      }
    }
    for (let k = 0; k < 140; k++) pts.add(a[0] + g() * 6, a[1] + g() * 6, a[2] + g() * 6, YELLOW, 0.6)
  }
  // A borda: a luz mais antiga que dá para ver, a radiação cósmica de fundo.
  const edge = cloud()
  for (let i = 0; i < 9000; i++) {
    const th = r() * Math.PI * 2
    const ph = Math.acos(2 * r() - 1)
    const hot = r()
    edge.add(R * Math.sin(ph) * Math.cos(th), R * Math.cos(ph), R * Math.sin(ph) * Math.sin(th), hot < 0.5 ? [1, 0.55, 0.3] : [0.4, 0.55, 1], 0.35)
  }
  const voidAt = [140, -60, 90]
  return {
    layers: [{ ...finish(pts), size: 2.2 }, { ...finish(edge), size: 5 }],
    home: [0, 0, 0],
    edge: R,
    start: { pos: [0, 380, 900], look: [0, 0, 0] },
    targets: [
      { id: 'laniakea', name: 'Laniakea (nós)', at: [0, 0, 0], radius: 20, enter: 'laniakea', home: true, info: 'O superaglomerado onde moramos: uns 100 mil galáxias, espalhadas por 520 milhões de anos-luz.' },
      { id: 'vazio', name: 'Um vazio', at: voidAt, radius: 40, info: 'Entre os filamentos ficam bolhas quase sem galáxias, com centenas de milhões de anos-luz de largura.' },
      { id: 'borda', name: 'Borda do universo observável', at: [0, 0, R], radius: 60, info: 'A luz mais antiga que dá para ver, emitida 380 mil anos depois do Big Bang. Por causa da expansão, essa borda está hoje a uns 46 bilhões de anos-luz em todas as direções. Para além dela, o universo continua, mas a luz ainda não teve tempo de chegar.' },
    ],
  }
}

// parent: para onde vai o botão "Afastar" (e a saída automática, ao passar de exitRadius).
// arrive: onde a nave aparece ao chegar vindo do nível de dentro. speed: aceleração da nave nesse nível.
export const LEVELS = {
  ...NEAR_LEVELS,
  'via-lactea': { name: 'Via Láctea', unitLy: 1000, parent: 'grupo-local', exitRadius: 230, speed: 22, arrive: { pos: [34, 22, 34], look: [26, 0.1, 0] }, scale: 'Uma galáxia: 100 mil anos-luz de largura', build: viaLactea },
  andromeda: { name: 'Andrômeda', unitLy: 1000, parent: 'grupo-local', exitRadius: 260, speed: 28, scale: 'A galáxia vizinha: 220 mil anos-luz de largura', build: andromeda },
  'grupo-local': { name: 'Grupo Local', unitLy: 10000, parent: 'virgem', exitRadius: 650, speed: 60, arrive: { pos: [8, 6, 14], look: [0, 0, 0] }, scale: 'Mais de 80 galáxias em 10 milhões de anos-luz', build: grupoLocal },
  virgem: { name: 'Aglomerado de Virgem', unitLy: 100000, parent: 'laniakea', exitRadius: 950, speed: 90, arrive: { pos: [548, 46, 42], look: [540, 40, 30] }, scale: 'Mais de mil galáxias, a 54 milhões de anos-luz', build: virgem },
  laniakea: { name: 'Superaglomerado Laniakea', unitLy: 1e6, parent: 'universo', exitRadius: 800, speed: 120, arrive: { pos: [-70, 35, 150], look: [-90, 20, 120] }, scale: '100 mil galáxias em 520 milhões de anos-luz', build: laniakea },
  universo: { name: 'Universo observável', unitLy: 1e8, parent: null, speed: 220, arrive: { pos: [0, 40, 100], look: [0, 0, 0] }, scale: 'A teia cósmica: 93 bilhões de anos-luz de ponta a ponta', build: universo },
}

export const LEVEL_ORDER = ['sistema-solar', 'vizinhanca', 'via-lactea', 'grupo-local', 'virgem', 'laniakea', 'universo']
