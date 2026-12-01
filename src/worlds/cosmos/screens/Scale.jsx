import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion } from 'framer-motion'
import Planet from '../components/Planet'
import { nf } from '../utils/format'
import SplitText from '../../../core/components/SplitText'

const EASE = [0.2, 0.8, 0.2, 1]
const EARTH_R = 6371
const AU = 1.496e8
const SUN_R = 696000

// Raios em km. Estrelas gigantes têm medidas incertas: são valores arredondados de estimativas recentes.
const LINEUP = [
  { id: 'plutao', name: 'Plutão', r: 1188, planet: 'plutao', text: 'Menor que a nossa Lua. A Rússia, de ponta a ponta, não caberia nele.' },
  { id: 'lua', name: 'Lua', r: 1737, planet: 'lua', text: 'Um quarto do tamanho da Terra. É grande demais para ser só uma lua: é a quinta maior do Sistema Solar.' },
  { id: 'mercurio', name: 'Mercúrio', r: 2440, planet: 'mercurio', text: 'O menor planeta. Só um pouco maior que a Lua.' },
  { id: 'marte', name: 'Marte', r: 3390, planet: 'marte', text: 'Metade da largura da Terra, mas a área de terra firme é parecida com a de todos os nossos continentes juntos.' },
  { id: 'venus', name: 'Vênus', r: 6052, planet: 'venus', text: 'Quase gêmeo da Terra no tamanho. Só no tamanho: lá fora faz 465 °C.' },
  { id: 'terra', name: 'Terra', r: EARTH_R, planet: 'terra', text: 'Nossa régua. Daqui para frente, tudo é comparado a ela.' },
  { id: 'netuno', name: 'Netuno', r: 24622, planet: 'netuno', text: 'Quase 4 Terras de ponta a ponta.' },
  { id: 'urano', name: 'Urano', r: 25362, planet: 'urano', text: 'Um pouquinho maior que Netuno, mas com menos massa.' },
  { id: 'saturno', name: 'Saturno', r: 58232, planet: 'saturno', text: 'Os anéis medem uns 280 mil km de ponta a ponta, mas têm em geral só uns 10 metros de espessura.' },
  { id: 'jupiter', name: 'Júpiter', r: 69911, planet: 'jupiter', text: 'O maior planeta. Tem mais que o dobro da massa de todos os outros planetas juntos.' },
  { id: 'sol', name: 'Sol', r: SUN_R, planet: 'sol', text: 'Tem 99,8% de toda a massa do Sistema Solar. E é uma estrela média.' },
  { id: 'sirius', name: 'Sírius A', r: 1.19e6, star: ['#f4f8ff', '#a9c6ff'], text: 'A estrela mais brilhante do céu noturno, a 8,6 anos-luz. Brilha 25 vezes mais que o Sol.' },
  { id: 'pollux', name: 'Pólux', r: 6.1e6, star: ['#fff1d6', '#ffb36b'], text: 'A estrela gigante mais próxima de nós, a 34 anos-luz, na constelação de Gêmeos.' },
  { id: 'arcturus', name: 'Arcturus', r: 1.77e7, star: ['#ffe3bd', '#ff9a4a'], text: 'Uma gigante laranja a 37 anos-luz. É uma prévia do Sol daqui a uns 5 bilhões de anos.' },
  { id: 'aldebaran', name: 'Aldebaran', r: 3.1e7, star: ['#ffd9b0', '#ff7a3d'], text: 'O olho vermelho do Touro, a 65 anos-luz. A sonda Pioneer 10 viaja na direção dela.' },
  { id: 'rigel', name: 'Rigel', r: 5.5e7, star: ['#f0f5ff', '#7aa6ff'], text: 'O pé de Órion. Uma supergigante azul que brilha dezenas de milhares de vezes mais que o Sol.' },
  { id: 'antares', name: 'Antares', r: 4.7e8, star: ['#ffc4a0', '#e0401c'], text: 'O coração do Escorpião, a uns 550 anos-luz. Uma supergigante vermelha perto do fim da vida.' },
  { id: 'betelgeuse', name: 'Betelgeuse', r: 5.3e8, star: ['#ffcaa0', '#e8501f'], text: 'O ombro de Órion. Vai explodir como supernova em algum momento dos próximos 100 mil anos.' },
  { id: 'vy', name: 'VY Canis Majoris', r: 9.9e8, star: ['#ffbe96', '#c8301a'], text: 'Uma das maiores estrelas conhecidas, a uns 3.900 anos-luz. É tão grande e tão rarefeita que a borda dela é difícil de definir.' },
]

// Posição de cada astro na fila (km): um do lado do outro, com um respiro proporcional ao tamanho.
let acc = 0
const XS = LINEUP.map((o, i) => {
  if (i > 0) acc += LINEUP[i - 1].r + o.r * 0.35 + LINEUP[i - 1].r * 0.35 + o.r
  return acc
})

const ORBITS = [
  ['Mercúrio', 0.39],
  ['Vênus', 0.72],
  ['Terra', 1],
  ['Marte', 1.52],
  ['Júpiter', 5.2],
  ['Saturno', 9.5],
]

const NAMES = [
  [1e15, 'quatrilhões de'],
  [1e12, 'trilhões de'],
  [1e9, 'bilhões de'],
  [1e6, 'milhões de'],
]
function bigNum(v) {
  for (const [n, name] of NAMES) if (v >= n) return `${nf(v / n, v < n * 10 ? 1 : 0)} ${name}`
  return nf(v, v < 10 ? 1 : 0)
}

function compare(o) {
  const ratio = o.r / EARTH_R
  const vol = ratio ** 3
  const lines = []
  if (ratio >= 1.05) lines.push(`Cabem ${bigNum(vol)} Terras dentro`)
  else if (ratio < 0.95) lines.push(`${nf(1 / ratio, 1)} vezes menor que a Terra`)
  if (o.r > SUN_R * 1.2) lines.push(`${nf(o.r / SUN_R, o.r < SUN_R * 10 ? 1 : 0)} vezes a largura do Sol`)
  const au = o.r / AU
  const passed = ORBITS.filter(([, a]) => a < au).pop()
  if (passed) lines.push(`No lugar do Sol, engoliria até a órbita de ${passed[0]}`)
  return lines
}

const lerp = (a, b, t) => a + (b - a) * t

export default function Scale() {
  const [t, setT] = useState(5)
  const anim = useRef(null)
  const stage = useRef(null)
  const [W, setW] = useState(1000)
  const [H, setH] = useState(520)
  const tRef = useRef(t)
  tRef.current = t

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      setW(e.contentRect.width)
      setH(e.contentRect.height)
    })
    ro.observe(stage.current)
    return () => ro.disconnect()
  }, [])

  const [playing, setPlaying] = useState(false)
  const timer = useRef(0)

  const stopAll = () => {
    anim.current?.stop()
    clearTimeout(timer.current)
    setPlaying(false)
  }

  const go = (target, duration = 2.6) => {
    stopAll()
    const to = Math.min(Math.max(target, 0), LINEUP.length - 1)
    anim.current = animate(tRef.current, to, { duration, ease: [0.65, 0, 0.35, 1], onUpdate: setT })
  }

  // Ver tudo: vai de astro em astro e para um pouco em cada um, para dar tempo de ler.
  const playAll = () => {
    if (playing) return stopAll()
    stopAll()
    setPlaying(true)
    const last = LINEUP.length - 1
    let i = tRef.current >= last - 0.01 ? 0 : Math.floor(tRef.current)
    if (i === 0) setT(0)
    const step = () => {
      if (i >= last) return setPlaying(false)
      i++
      anim.current = animate(tRef.current, i, {
        duration: 2.6,
        ease: [0.65, 0, 0.35, 1],
        onUpdate: setT,
        onComplete: () => {
          timer.current = setTimeout(step, 1600)
        },
      })
    }
    timer.current = setTimeout(step, 600)
  }

  // Rolar o mouse sobre o palco dá zoom: para baixo, coisas maiores.
  useEffect(() => {
    const el = stage.current
    const onWheel = (e) => {
      e.preventDefault()
      anim.current?.stop()
      clearTimeout(timer.current)
      setPlaying(false)
      setT((v) => Math.min(Math.max(v + e.deltaY * 0.001, 0), LINEUP.length - 1))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  useEffect(
    () => () => {
      anim.current?.stop()
      clearTimeout(timer.current)
    },
    []
  )

  const i = Math.min(Math.floor(t), LINEUP.length - 2)
  const f = t - i
  const ease = f * f * (3 - 2 * f)
  const center = lerp(XS[i], XS[i + 1], ease)
  const span = Math.exp(lerp(Math.log(LINEUP[i].r * 7), Math.log(LINEUP[i + 1].r * 7), f)) // largura da vista em km
  const s = W / span
  const ground = H * 0.78
  const current = LINEUP[Math.round(t)]

  return (
    <main className="cz-page">
      <header className="cz-page-head">
        <span className="cz-eyebrow">Comparar tamanhos</span>
        <h1 className="cz-display">
          <SplitText text="Do pequeno" delay={0.2} /> <em><SplitText text="ao inimaginável" delay={0.45} /></em>
        </h1>
        <p className="cz-lead">
          Da Lua até uma das maiores estrelas conhecidas, lado a lado e na mesma escala. Role o mouse sobre o palco ou use os
          controles para ir se afastando.
        </p>
      </header>

      <section className="cz-section">
        <div className="cz-scale-stage" ref={stage}>
          <div className="cz-scale-ground" style={{ top: ground }} />
          {LINEUP.map((o, k) => {
            const size = 2 * o.r * s
            const left = (XS[k] - o.r - center) * s + W / 2
            if (size < 0.4 || left > W + 10 || left + size < -10 || size > W * 60) return null
            return (
              <div key={o.id} className="cz-scale-obj" style={{ left, top: ground - size, width: size, height: size }}>
                {o.planet ? (
                  <Planet id={o.planet} spin={size > 40} />
                ) : (
                  <span className="cz-scale-star" style={{ '--c1': o.star[0], '--c2': o.star[1] }} />
                )}
                {/* Nome só nos astros grandes na tela (ou no atual), para os pequenos não se encavalarem. */}
                {(size > W * 0.04 || k === Math.round(t)) && size < W * 2.5 && (
                  <span className="cz-scale-name" style={{ top: size + 10 }}>
                    {o.name}
                  </span>
                )}
              </div>
            )
          })}
          <div className="cz-scale-ruler">
            <span>
              {span >= 1e6 ? `${nf(span / 1e6, span < 1e7 ? 1 : 0)} milhões de km` : `${nf(span)} km`}
            </span>
            <i />
          </div>
        </div>

        <div className="cz-scale-controls">
          <button className="cz-btn cz-btn-ghost cz-btn-small" onClick={() => go(Math.round(t) - 1)} disabled={t <= 0}>
            ← Menor
          </button>
          <input type="range" min="0" max={LINEUP.length - 1} step="0.001" value={t} aria-label="Zoom" onChange={(e) => { stopAll(); setT(+e.target.value) }} />
          <button className="cz-btn cz-btn-ghost cz-btn-small" onClick={() => go(Math.round(t) + 1)} disabled={t >= LINEUP.length - 1}>
            Maior →
          </button>
          <button className="cz-btn cz-btn-primary cz-btn-small" onClick={playAll}>
            {playing ? '❚❚ Pausar' : '▶ Ver tudo'}
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            className="cz-scale-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <div>
              <span className="cz-eyebrow">{nf(current.r * 2)} km de diâmetro</span>
              <h2>{current.name}</h2>
              <p>{current.text}</p>
            </div>
            <ul>
              {compare(current).map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </section>
    </main>
  )
}
