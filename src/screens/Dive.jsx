import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { species } from '../data/animals'
import { BOTTOM, titanic } from '../data/descent'
import { findTopic } from '../data/topics'
import { discover, useCollection } from '../data/collection'
import { rarityOf } from '../data/rarity'
import { Creature } from '../components/creatures'
import Titanic from '../components/Titanic'
import { useAmbientDepth } from '../audio/ambient'

// O mergulho anda em "pixels de rolagem" (u). A profundidade cresce com o quadrado de u:
// os primeiros metros passam devagar e as fossas, rápido, sem deixar a viagem interminável.
const K = 130
const toU = (d) => K * Math.sqrt(d)
const toD = (u) => (u / K) ** 2
const MAX_U = toU(BOTTOM)
const fmt = (n) => Math.round(n).toLocaleString('pt-BR')
const EASE = [0.2, 0.8, 0.2, 1]

const GEAR = [
  {
    id: 'livre',
    name: 'Mergulho livre',
    limit: 30,
    gate: {
      title: 'Seu fôlego acabou!',
      text: 'Sem equipamento, a maioria das pessoas aguenta 1 ou 2 minutos sem respirar e mal passa dos 10 metros. Para continuar, você precisa de um traje de mergulho com cilindro de ar.',
      fact: 'Recorde de apneia: 214 m, de Herbert Nitsch, em 2007, com um trenó lastreado.',
      action: 'Vestir o traje de mergulho',
      done: 'Traje vestido, cilindro cheio. Pode descer!',
    },
  },
  {
    id: 'traje',
    name: 'Traje de mergulho',
    limit: 330,
    gate: {
      title: 'Agora só de submarino!',
      text: 'Aqui a pressão é 34 vezes maior que na superfície. Nem o melhor traje aguenta: o recorde humano com cilindros é de 332 m. Daqui para baixo, só dentro de um submarino.',
      fact: 'Ahmed Gabr levou cerca de 12 minutos para descer até 332 m — e quase 14 horas para subir em segurança.',
      action: 'Entrar no submarino',
      done: 'Escotilha fechada. Faróis ligados!',
    },
  },
  {
    id: 'sub',
    name: 'Submarino',
    limit: 600,
    light: true,
    gate: {
      title: 'O casco não aguenta mais!',
      text: 'Submarinos comuns, compridos como um charuto, operam até uns 300 a 600 m. Mais fundo, a pressão pode esmagar o casco. Para chegar às fossas, só um submersível de profundidade total, com a cabine em forma de esfera.',
      fact: 'A esfera é o formato que melhor distribui a pressão. O Limiting Factor, que foi ao fundo de todos os oceanos, tem uma esfera de titânio de cerca de 9 cm de espessura.',
      action: 'Entrar no submersível',
      done: 'Esfera de titânio fechada. Rumo às fossas!',
    },
  },
  { id: 'esfera', name: 'Submersível de profundidade total', limit: BOTTOM, light: true },
]

// Curiosidades que aparecem conforme a profundidade (também marcadas como linhas na água).
const FACTS = [
  { depth: 10, title: 'Pressão dobrada', text: 'A cada 10 m a pressão aumenta 1 atmosfera. Aqui ela já é o dobro da superfície — é por isso que os ouvidos doem.' },
  { depth: 15, title: 'Adeus, vermelho', text: 'A água absorve primeiro a luz vermelha. A partir daqui, um peixe vermelho parece cinza ou verde-escuro.' },
  { depth: 40, title: 'Mergulho recreativo', text: 'É o limite usual para mergulhadores amadores com cilindro.' },
  { depth: 200, title: 'Fim da luz do sol', text: 'Daqui para baixo não há luz suficiente para as algas fazerem fotossíntese.' },
  { depth: 332, title: 'Recorde humano', text: 'Ahmed Gabr chegou a 332 m com cilindros, em 2014. Nenhuma pessoa desceu tanto só de traje.' },
  { depth: 500, title: 'A maior migração do planeta', text: 'Toda noite, trilhões de animais sobem desta zona para comer perto da superfície e voltam ao amanhecer.' },
  { depth: 1000, title: 'Escuridão total', text: 'Nenhum raio de sol chega aqui. A única luz vem dos próprios animais, que brilham no escuro.' },
  { depth: 2086, title: 'O topo do Everest', text: 'Se o Monte Everest estivesse no fundo da Fossa das Marianas, o pico dele ficaria aqui, ainda a 2 km da superfície.' },
  { depth: 1500, title: 'Território do cachalote', text: 'Cachalotes mergulham por aqui — e até além dos 2.000 m — caçando lulas no escuro, prendendo a respiração por mais de uma hora.' },
  { depth: 3700, title: 'Profundidade média do oceano', text: 'Metade do fundo do mar fica ainda mais longe da superfície do que este ponto.' },
  { depth: 3800, title: 'O Titanic', text: 'Em 1986, o submersível Alvin levou pesquisadores até os destroços, que estão aqui desde 1912.' },
  { depth: 4000, title: 'Neve marinha', text: 'Restos que caem da superfície levam semanas para chegar aqui e alimentam quase toda a vida do fundo.' },
  { depth: 6000, title: 'Começam as fossas', text: 'Fendas na crosta da Terra. Cada fossa é isolada como uma ilha e pode ter animais que só existem nela.' },
  { depth: 6500, title: 'Limite do Alvin', text: 'Mesmo depois de reformado, o famoso Alvin só desce até aqui. Daqui para baixo, pouquíssimos veículos no mundo conseguem ir.' },
  { depth: 8336, title: 'O peixe mais fundo', text: 'Um peixe-caracol foi filmado aqui em 2022. Cientistas acham que nenhum peixe vive muito mais fundo.' },
  { depth: 10000, title: 'Mais de 1.000 atmosferas', text: 'É como ter o peso de um carro apoiado na ponta de cada dedo.' },
  { depth: 10900, title: 'Quem já esteve aqui', text: 'O Trieste (1960), James Cameron (2012) e Victor Vescovo (2019) pousaram neste fundo. Cada um mediu uma profundidade diferente.' },
]

const zones = findTopic('zonas').zones

const STOPS = [
  [0, [27, 127, 196]],
  [200, [13, 63, 115]],
  [1000, [6, 28, 56]],
  [4000, [3, 13, 29]],
  [6000, [2, 8, 18]],
  [BOTTOM, [0, 0, 0]],
]

function waterAt(d) {
  const i = Math.max(0, STOPS.findIndex(([at]) => at > d) - 1)
  const [a, ca] = STOPS[i]
  const [b, cb] = STOPS[Math.min(i + 1, STOPS.length - 1)]
  const t = b === a ? 0 : Math.min(1, (d - a) / (b - a))
  return `rgb(${ca.map((c, k) => Math.round(c + (cb[k] - c) * t)).join(',')})`
}

// Os animais ficam na profundidade real, alternando lados; se dois ficam colados, o de baixo desce um pouco.
const LANES = (() => {
  const last = { l: -Infinity, r: -Infinity }
  return [...species]
    .sort((a, b) => a.depth - b.depth)
    .map((s, i) => {
      const side = i % 2 ? 'r' : 'l'
      const top = Math.max(toU(s.depth), last[side] + 130)
      last[side] = top
      return { s, side, top, x: side === 'l' ? 3 + ((i * 7) % 14) : 64 + ((i * 11) % 14) }
    })
})()

function Avatar({ gear }) {
  if (gear === 'sub') {
    return (
      <svg viewBox="0 0 220 120" className="dive-avatar-svg sub" aria-hidden="true">
        <path d="M24 60 L6 44 L6 76 Z" fill="#c99a1c" />
        <ellipse className="dive-prop" cx="10" cy="60" rx="4" ry="18" fill="#8a6a10" />
        <rect x="92" y="12" width="44" height="28" rx="10" fill="#e0b02a" />
        <ellipse cx="112" cy="62" rx="90" ry="38" fill="#f2c230" />
        <ellipse cx="112" cy="46" rx="70" ry="10" fill="#ffffff" opacity="0.25" />
        {[80, 112, 144].map((x) => (
          <circle key={x} cx={x} cy="62" r="11" fill="#7fd8ff" stroke="#8a6a10" strokeWidth="4" />
        ))}
        <circle cx="196" cy="80" r="6" fill="#fff6c8" />
        <path d="M60 98 L50 112 M164 98 L174 112" stroke="#8a6a10" strokeWidth="5" strokeLinecap="round" />
      </svg>
    )
  }
  if (gear === 'esfera') {
    // Bloco de flutuação em cima e a esfera de titânio onde vai o piloto embaixo.
    return (
      <svg viewBox="0 0 160 180" className="dive-avatar-svg esfera" aria-hidden="true">
        <rect x="22" y="6" width="116" height="84" rx="16" fill="#eef1f4" />
        <rect x="22" y="34" width="116" height="14" fill="#ff7a2a" />
        <rect x="30" y="12" width="100" height="10" rx="5" fill="#ffffff" opacity="0.6" />
        {[8, 136].map((x) => (
          <g key={x}>
            <rect x={x} y="56" width="16" height="24" rx="5" fill="#3a4450" />
            <ellipse className="dive-prop" cx={x + 8} cy="84" rx="9" ry="3" fill="#5a6470" />
          </g>
        ))}
        <path d="M50 90 L46 104 M110 90 L114 104" stroke="#5a6470" strokeWidth="6" strokeLinecap="round" />
        <circle cx="80" cy="128" r="40" fill="#8f9ba6" />
        <circle cx="80" cy="128" r="40" fill="none" stroke="#5a6470" strokeWidth="4" />
        <ellipse cx="68" cy="112" rx="16" ry="9" fill="#ffffff" opacity="0.3" />
        {[[64, 134], [96, 134], [80, 150]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="7" fill="#7fd8ff" stroke="#3a4450" strokeWidth="3" />
        ))}
        <circle cx="122" cy="160" r="5" fill="#fff6c8" />
        <circle cx="38" cy="160" r="5" fill="#fff6c8" />
      </svg>
    )
  }
  const scuba = gear === 'traje'
  const skin = '#e8b48a'
  const suit = scuba ? '#1a1f2a' : '#1d4f8a'
  const fins = scuba ? '#f2c230' : '#2a9df4'
  // Mergulhador de cabeça para baixo, visto de costas.
  return (
    <svg viewBox="0 0 80 170" className="dive-avatar-svg" aria-hidden="true">
      <path d="M30 4 L20 44 L38 44 Z" fill={fins} />
      <path d="M50 4 L42 44 L60 44 Z" fill={fins} />
      <rect x="29" y="38" width="10" height="42" rx="5" fill={scuba ? suit : skin} />
      <rect x="41" y="38" width="10" height="42" rx="5" fill={scuba ? suit : skin} />
      <rect x="26" y="74" width="28" height="48" rx="11" fill={suit} />
      {scuba && (
        <>
          <path d="M26 98 H54" stroke="#f2c230" strokeWidth="3" />
          <rect x="31" y="70" width="18" height="44" rx="8" fill="#d9dde3" />
          <rect x="37" y="112" width="6" height="8" rx="2" fill="#5a6470" />
          <path d="M40 118 C52 124 52 132 46 136" stroke="#222" strokeWidth="2" fill="none" />
        </>
      )}
      <path d="M29 84 L34 160 M51 84 L46 160" stroke={scuba ? suit : skin} strokeWidth="8" strokeLinecap="round" />
      <circle cx="40" cy="134" r="12" fill={scuba ? suit : skin} />
      <rect x="30" y="134" width="20" height="8" rx="3" fill="#7fd8ff" stroke="#222" strokeWidth="2" />
    </svg>
  )
}

function Gate({ gear, suiting, onSuit, onBack }) {
  const g = gear.gate
  return (
    <motion.div className="dive-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        className="dive-gate"
        initial={{ scale: 0.8, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <AnimatePresence mode="wait">
          {suiting ? (
            <motion.div key="done" className="dive-gate-done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <span className="dive-gate-check">✓</span>
              <strong>{g.done}</strong>
            </motion.div>
          ) : (
            <motion.div key="ask" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="dive-gate-ops">OPS!</p>
              <p className="eyebrow">Limite do {gear.name.toLowerCase()} · −{fmt(gear.limit)} m</p>
              <h3>{g.title}</h3>
              <p className="dive-gate-text">{g.text}</p>
              <p className="dive-gate-fact">{g.fact}</p>
              <div className="dive-gate-actions">
                <button className="btn-primary" onClick={onSuit}>
                  {g.action}
                </button>
                <button className="btn-small" onClick={onBack}>
                  Subir um pouco
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}

export default function Dive({ navigate }) {
  const [u, setU] = useState(0)
  const [stage, setStage] = useState(0)
  const [gate, setGate] = useState(null) // índice do equipamento cujo limite foi atingido
  const [suiting, setSuiting] = useState(false)
  const [started, setStarted] = useState(false)
  const [card, setCard] = useState(null)
  const [stayed, setStayed] = useState(false)
  const [seen, setSeen] = useState(0)
  const [vh, setVh] = useState(() => window.innerHeight)
  const ctrl = useRef({ u: 0, target: 0, dir: 0, held: 0, locked: true, gated: false, stage: 0 })
  const seenRef = useRef(new Set())
  const collection = useCollection()
  const stageEl = useRef(null)

  const raw = toD(u)
  const depth = BOTTOM - raw < 2 ? BOTTOM : raw
  const gear = GEAR[stage]
  const playerY = vh * 0.4
  const zone = zones.find((z) => depth >= z.from && depth < z.to) || zones[zones.length - 1]
  const atBottom = stage === GEAR.length - 1 && u >= MAX_U - 3
  useAmbientDepth(depth)

  useEffect(() => {
    const onResize = () => setVh(window.innerHeight)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Laço de animação: aproxima a posição do alvo e trava no limite do equipamento.
  useEffect(() => {
    let raf
    const tick = () => {
      const c = ctrl.current
      if (c.dir && !c.locked) {
        c.held += 1
        c.target += c.dir * Math.min(26, 5 + c.held * 0.06)
      } else c.held = 0
      const limit = toU(GEAR[c.stage].limit)
      c.target = Math.min(Math.max(c.target, 0), limit)
      const next = c.u + (c.target - c.u) * 0.12
      if (Math.abs(next - c.u) > 0.05) {
        c.u = next
        setU(next)
      }
      if (c.stage < GEAR.length - 1) {
        if (!c.gated && c.target >= limit - 0.5) {
          c.gated = true
          setGate(c.stage)
        } else if (c.gated && c.target < limit - 60) c.gated = false
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Rodinha, teclado e arrasto no celular.
  useEffect(() => {
    const c = ctrl.current
    const onWheel = (e) => {
      e.preventDefault()
      if (!c.locked) c.target += Math.max(-150, Math.min(150, e.deltaY))
    }
    const keys = { ArrowDown: 1, PageDown: 1, s: 1, ' ': 1, ArrowUp: -1, PageUp: -1, w: -1 }
    const onKey = (e) => {
      if (!(e.key in keys)) return
      e.preventDefault()
      c.dir = keys[e.key]
    }
    const onKeyUp = (e) => {
      if (keys[e.key] === c.dir) c.dir = 0
    }
    let lastY = null
    const onTouchStart = (e) => (lastY = e.touches[0].clientY)
    const onTouchMove = (e) => {
      if (lastY === null) return
      e.preventDefault()
      const y = e.touches[0].clientY
      if (!c.locked) c.target += (lastY - y) * 1.6
      lastY = y
    }
    const el = stageEl.current
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKeyUp)
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKeyUp)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
    }
  }, [])

  // Só vai para o aquário quem a pessoa realmente conhece: tocar no animal abre o cartão e o registra.
  const meet = (id) => {
    setCard((c) => (c === id ? null : id))
    discover(id)
    if (!seenRef.current.has(id)) {
      seenRef.current.add(id)
      setSeen(seenRef.current.size)
    }
  }

  const fact = [...FACTS].reverse().find((f) => depth >= f.depth)

  const start = () => {
    setStarted(true)
    ctrl.current.locked = false
  }

  const suitUp = () => {
    setSuiting(true)
    ctrl.current.locked = true
    setTimeout(() => {
      ctrl.current.stage += 1
      setStage(ctrl.current.stage)
    }, 500)
    setTimeout(() => {
      setGate(null)
      setSuiting(false)
      ctrl.current.gated = false
      ctrl.current.locked = false
    }, 1800)
  }

  const goTo = (d) => {
    ctrl.current.target = toU(d)
    setGate(null)
  }

  const restart = () => {
    Object.assign(ctrl.current, { target: 0, stage: 0, gated: false })
    setStage(0)
    setStayed(false)
  }

  const hold = (dir) => ({
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture?.(e.pointerId)
      ctrl.current.dir = dir
    },
    onPointerUp: () => (ctrl.current.dir = 0),
    onPointerCancel: () => (ctrl.current.dir = 0),
  })

  const near = (top) => Math.abs(top - u) < vh * 1.4
  const darkness = Math.min(0.62, Math.max(0, (depth - 150) / 1200))
  const lightR = gear.light ? 380 : 190

  return (
    <main className="dive" ref={stageEl} style={{ background: waterAt(depth) }}>
      <div className="dive-rays" style={{ opacity: Math.max(0, 1 - depth / 220) }} />
      <div className="dive-snow" style={{ backgroundPositionY: `${-u * 0.5}px`, opacity: Math.min(0.9, 0.2 + depth / 1500) }} />

      <div className="dive-world" style={{ transform: `translateY(${playerY - u}px)` }}>
        <div className="dive-sky" />

        {FACTS.map((m) =>
          near(toU(m.depth)) ? (
            <div key={m.depth} className="dive-marker" style={{ top: toU(m.depth) }}>
              <b>−{fmt(m.depth)} m</b> {m.title}
            </div>
          ) : null,
        )}

        {near(toU(titanic.depth)) && (
          <div className="dive-titanic" style={{ top: toU(titanic.depth) - 80 }}>
            <Titanic />
            <span>Destroços do Titanic · −3.800 m</span>
          </div>
        )}

        {LANES.map(({ s, side, top, x }) =>
          near(top) ? (
            <div key={s.id} className={`dive-animal side-${side}`} style={{ top, left: `${x}%`, '--accent': s.accent }}>
              <button className="dive-animal-btn" onClick={() => meet(s.id)}>
                <span className="float" style={{ animationDelay: `${-(top % 7)}s` }}>
                  <Creature art={s.art} />
                </span>
                <span className="dive-animal-name">
                  {s.fullName}
                  <small>{collection.includes(s.id) ? '✓ no seu aquário' : 'toque para conhecer'}</small>
                </span>
              </button>
              <AnimatePresence>
                {card === s.id && (
                  <motion.div className="dive-card" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <em>{s.tagline}</em>
                    <span className="dive-card-depth">
                      Vive até {fmt(s.depth)} m ·{' '}
                      <b style={{ color: rarityOf(s.id).color }}>✦ {rarityOf(s.id).label}</b>
                    </span>
                    <p>{s.facts[0].text}</p>
                    <button className="btn-small" onClick={() => navigate(`animal/${s.id}`)}>
                      Ver espécie →
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : null,
        )}

        <div className="dive-floor" style={{ top: MAX_U + 70 }}>
          <span>Abismo Challenger · Fossa das Marianas</span>
        </div>
      </div>

      <div
        className="dive-dark"
        style={{
          background: `radial-gradient(circle at 50% ${playerY + (gear.light ? 120 : 0)}px, rgba(0,0,0,0) ${lightR * 0.4}px, rgba(0,0,0,${darkness}) ${lightR * 1.6}px)`,
        }}
      />
      {gear.light && depth > 150 && <div className="dive-beam" style={{ top: playerY + 20, opacity: Math.min(1, (depth - 150) / 600) }} />}

      <div className={`dive-player gear-${gear.id}`} style={{ top: playerY }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={gear.id}
            className="dive-avatar"
            initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.4, filter: 'blur(8px)' }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <Avatar gear={gear.id} />
          </motion.div>
        </AnimatePresence>
        <span className="dive-bubbles" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>

      <aside className="dive-hud">
        <span className="eyebrow">Profundidade</span>
        <strong className="dive-depth">−{fmt(depth)} m</strong>
        <dl>
          <div>
            <dt>Pressão</dt>
            <dd>{fmt(1 + depth / 10)} atm</dd>
          </div>
          <div>
            <dt>Zona</dt>
            <dd>{zone.name}</dd>
          </div>
          <div>
            <dt>Temperatura</dt>
            <dd>{zone.temp}</dd>
          </div>
          <div>
            <dt>Animais conhecidos</dt>
            <dd>{seen}</dd>
          </div>
        </dl>
        <div className="dive-gear">
          <span>{gear.name}</span>
          <small>limite −{fmt(gear.limit)} m</small>
          <i style={{ '--p': `${Math.min(100, (depth / gear.limit) * 100)}%` }} />
        </div>
      </aside>

      <AnimatePresence mode="wait">
        {started && fact && (
          <motion.aside
            key={fact.depth}
            className="dive-fact"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <span className="eyebrow">Curiosidade · −{fmt(fact.depth)} m</span>
            <strong>{fact.title}</strong>
            <p>{fact.text}</p>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="dive-controls">
        <button className="btn-small" {...hold(-1)} disabled={!started}>
          ↑ Subir
        </button>
        <button className="btn-primary dive-down" {...hold(1)} disabled={!started}>
          <span className="dive-down-long">Segure para mergulhar</span>
          <span className="dive-down-short">Mergulhar</span> ↓
        </button>
      </div>

      <AnimatePresence>
        {!started && (
          <motion.div className="dive-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="dive-gate" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease: EASE }}>
              <p className="eyebrow">Mergulho interativo</p>
              <h3>Até onde você consegue ir?</h3>
              <p className="dive-gate-text">
                Você começa só de máscara, prendendo a respiração. Quando o corpo não aguentar mais, vai precisar trocar de equipamento — até chegar
                ao ponto mais fundo da Terra.
              </p>
              <p className="dive-gate-fact">Role, use as setas ou segure o botão para descer. Toque nos animais para conhecê-los — só quem você conhecer vai para o seu aquário.</p>
              <div className="dive-gate-actions">
                <button className="btn-primary" onClick={start}>
                  Pular na água
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
        {gate !== null && <Gate key="gate" gear={GEAR[gate]} suiting={suiting} onSuit={suitUp} onBack={() => goTo(GEAR[gate].limit * 0.6)} />}
        {atBottom && !stayed && (
          <motion.div key="end" className="dive-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="dive-gate" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: EASE }}>
              <p className="eyebrow">Abismo Challenger · Fossa das Marianas</p>
              <h3>Você chegou ao fundo do mundo!</h3>
              <p className="dive-gate-text">
                A pressão aqui passa de 1.000 vezes a da superfície. Só algumas pessoas estiveram neste lugar — menos do que as que já foram ao espaço.
              </p>
              <p className="dive-gate-fact">
                Ninguém sabe a profundidade exata: cada expedição mediu um valor diferente, entre 10.908 e 10.935 m. E a maioria dos animais das fossas
                ainda nem tem nome — quase toda expedição encontra espécies novas. Talvez um dia você descubra uma delas.
              </p>
              <p className="dive-gate-text">
                {seen ? `Você conheceu ${seen} ${seen === 1 ? 'animal' : 'animais'} neste mergulho.` : 'Você não parou para conhecer nenhum animal — que tal subir devagar e tocar neles?'}
              </p>
              <div className="dive-gate-actions">
                <button className="btn-primary" onClick={() => navigate('aquario')}>
                  Ver meu aquário
                </button>
                <button className="btn-small" onClick={() => setStayed(true)}>
                  Ficar mais um pouco
                </button>
                <button className="btn-small" onClick={restart}>
                  Mergulhar de novo
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
