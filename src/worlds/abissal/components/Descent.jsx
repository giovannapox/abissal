import { useCallback, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { findGroup, species } from '../data/animals'
import { BOTTOM, landmarks, markers, titanic } from '../data/descent'
import { Creature } from './creatures'
import Titanic from './Titanic'
import StoryModal from './StoryModal'
import { findStory } from '../data/stories'
import { useAmbientDepth } from '../audio/ambient'

// Escala da descida: pixels por metro. 10.935 m viram ~8.200 px de rolagem.
const SCALE = 0.75
const H = BOTTOM * SCALE
const y = (depth) => depth * SCALE
const pct = (depth) => `${((depth / BOTTOM) * 100).toFixed(2)}%`
const fmt = (n) => n.toLocaleString('pt-BR')

const EVEREST_TOP = BOTTOM - landmarks.find((l) => l.id === 'everest').height
const lightAt = (d) => (d < 200 ? 'Luz do sol' : d < 1000 ? 'Penumbra azul' : 'Escuridão total')

const abyss = findGroup('abismo').species.map((s) => ({ ...s, accent: '#8fffe0' }))
const surfaceSpecies = species.filter((s) => s.group.id !== 'abismo')

// Etiquetas das espécies: começam na profundidade real e descem só o necessário para não se sobreporem.
const CALLOUT_GAP = 44
const callouts = (() => {
  let last = -Infinity
  return [...surfaceSpecies]
    .sort((a, b) => a.depth - b.depth)
    .map((s) => {
      const labelY = Math.max(y(s.depth) - 18, last + CALLOUT_GAP, 6)
      last = labelY
      return { s, labelY }
    })
})()

// Pontinhos bioluminescentes espalhados abaixo de 1.000 m.
const SPARKS = Array.from({ length: 90 }, (_, i) => ({
  top: 1000 + ((i * 7919) % (BOTTOM - 1100)),
  left: (i * 37) % 100,
  delay: -(i % 9) * 0.7,
  color: i % 5 === 0 ? '#ff9ad5' : i % 3 === 0 ? '#7fd8ff' : '#8fffe0',
}))

function SpeciesChip({ s, navigate }) {
  return (
    <button className="species-chip" style={{ '--accent': s.accent }} onClick={() => navigate(`animal/${s.id}`)}>
      <span className="species-chip-art">
        <Creature art={s.art} />
      </span>
      {s.fullName}
    </button>
  )
}

function Callouts({ navigate }) {
  return (
    <div className="descent-callouts">
      <svg className="callout-lines" width="40" height={H} aria-hidden="true">
        {callouts.map(({ s, labelY }) => (
          <path
            key={s.id}
            d={`M0 ${y(s.depth)} C20 ${y(s.depth)} 20 ${labelY + 17} 40 ${labelY + 17}`}
            stroke={s.accent}
            strokeOpacity="0.55"
            fill="none"
          />
        ))}
        {callouts.map(({ s }) => (
          <circle key={s.id} cx="0" cy={y(s.depth)} r="3.5" fill={s.accent} />
        ))}
      </svg>
      {callouts.map(({ s, labelY }) => (
        <button
          key={s.id}
          className="callout"
          style={{ top: labelY, '--accent': s.accent }}
          onClick={() => navigate(`animal/${s.id}`)}
          title={`Ver ${s.fullName}`}
        >
          <span className="callout-art">
            <Creature art={s.art} />
          </span>
          <span className="callout-text">
            {s.fullName}
            <small>até {fmt(s.depth)} m</small>
          </span>
        </button>
      ))}
    </div>
  )
}

function DeepCreature({ s, open, onToggle, navigate }) {
  return (
    <div className={`deep-item ${open ? 'is-open' : ''}`} style={{ top: y(s.depth) }}>
      <motion.button
        className="deep-btn"
        onClick={onToggle}
        initial={{ opacity: 0, x: 40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.9 }}
        aria-expanded={open}
      >
        <span className="deep-art">
          <Creature art={s.art} />
        </span>
        <span className="deep-name">
          {s.fullName}
          <small>−{fmt(s.depth)} m · toque para saber mais</small>
        </span>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="deep-card"
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.3 }}
          >
            <em>{s.scientific}</em>
            <ul>
              {s.facts.slice(0, 3).map((f) => (
                <li key={f.title}>{f.text}</li>
              ))}
            </ul>
            <button className="btn-small" onClick={() => navigate(`animal/${s.id}`)}>
              Ver página da espécie →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Descent({ zones, navigate }) {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start center', 'end center'] })
  const depthMV = useTransform(scrollYProgress, [0, 1], [0, BOTTOM])
  const [depth, setDepth] = useState(0)
  const [openCreature, setOpenCreature] = useState(null)
  const [titanicOpen, setTitanicOpen] = useState(false)
  const closeTitanic = useCallback(() => setTitanicOpen(false), [])
  useMotionValueEvent(depthMV, 'change', (v) => setDepth(Math.min(BOTTOM, Math.max(0, Math.round(v)))))
  useAmbientDepth(depth, inView)

  const zone = zones.find((z) => depth >= z.from && depth < z.to) || zones[zones.length - 1]
  const living = species.filter((s) => s.depth >= zone.from && s.depth < zone.to)

  const jump = (d) => {
    const top = ref.current.getBoundingClientRect().top + window.scrollY + y(d) - window.innerHeight / 2
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const water = `linear-gradient(180deg, #1b7fc4 0%, #0d3f73 ${pct(200)}, #061c38 ${pct(1000)}, #030d1d ${pct(4000)}, #020812 ${pct(6000)}, #000 100%)`

  return (
    <section className="descent">
      <div className="descent-intro">
        <p className="eyebrow">Capítulo II · Em escala real</p>
        <h3 className="section-title">
          Uma descida de <em>10.935 metros</em>
        </h3>
        <p className="lead">
          Cada metro de profundidade aqui vale um pouco menos de um pixel. Role devagar — ou pule direto para o fundo — e
          sinta o tamanho do oceano.
        </p>
        <div className="cta-row">
          <button className="btn-primary" onClick={() => jump(0)}>
            Começar a descida <span className="btn-icon">↓</span>
          </button>
          <button className="btn-ghost" onClick={() => jump(titanic.depth)}>
            <span className="play-icon">⚓</span> Ir até o Titanic
          </button>
        </div>
      </div>

      <div className="descent-body">
        <div className="descent-track" ref={ref} style={{ height: H, background: water }}>
          <div className="descent-sparks" aria-hidden="true">
            {SPARKS.map((s, i) => (
              <span key={i} style={{ top: y(s.top), left: `${s.left}%`, background: s.color, color: s.color, animationDelay: `${s.delay}s` }} />
            ))}
          </div>

          <div className="descent-ruler" aria-hidden="true">
            {Array.from({ length: Math.floor(BOTTOM / 500) + 1 }, (_, i) => i * 500).map((d) => (
              <span key={d} className={`tick ${d % 1000 === 0 ? 'major' : ''}`} style={{ top: y(d) }}>
                {d % 1000 === 0 && <em>{fmt(d)} m</em>}
              </span>
            ))}
          </div>

          {zones.map((z) => (
            <div key={z.id} className="descent-zone" style={{ top: y(z.from) }}>
              <span>{z.name}</span>
            </div>
          ))}

          <div className="descent-everest-line" style={{ top: y(EVEREST_TOP) }} aria-hidden="true">
            <span>
              ▲ Topo do Everest
              <small>se ele estivesse no fundo da Fossa das Marianas, o cume ficaria aqui: {fmt(EVEREST_TOP)} m abaixo da superfície</small>
            </span>
          </div>

          <Callouts navigate={navigate} />

          <div className="descent-lane">
            {markers.map((m) => (
              <motion.div
                key={m.depth}
                className="descent-marker"
                style={{ top: y(m.depth) }}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.8 }}
              >
                <b>−{fmt(m.depth)} m</b>
                <strong>{m.title}</strong>
                <small>{m.text}</small>
              </motion.div>
            ))}

            {abyss.map((s) => (
              <DeepCreature
                key={s.id}
                s={s}
                navigate={navigate}
                open={openCreature === s.id}
                onToggle={() => setOpenCreature((o) => (o === s.id ? null : s.id))}
              />
            ))}

            <motion.button
              className="descent-titanic"
              style={{ top: y(titanic.depth) - 150 }}
              onClick={() => setTitanicOpen(true)}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 1.2 }}
            >
              <Titanic />
              <span className="descent-titanic-label">
                <b>−3.800 m</b>
                <strong>Destroços do Titanic</strong>
                <small>Clique para ver a história →</small>
              </span>
            </motion.button>
          </div>

          <div className="descent-landmarks" aria-hidden="true">
            {landmarks.map((l) => (
              <div
                key={l.id}
                className={`landmark landmark-${l.id}`}
                style={l.fromBottom ? { bottom: 0, height: y(l.height) } : { top: 0, height: y(l.height) }}
              >
                {!l.fromBottom && (
                  <span className="landmark-label">
                    {l.name}
                    <small>{fmt(l.height)} m</small>
                  </span>
                )}
              </div>
            ))}
            <span className="everest-name" style={{ top: y(EVEREST_TOP) + 90 }}>
              Monte Everest
              <small>{fmt(8849)} m de altura</small>
            </span>
          </div>
        </div>

        <aside className={`descent-hud ${inView ? 'is-visible' : ''}`}>
          <div className="hud-inner">
            <span className="eyebrow">Profundidade</span>
            <span className="hud-depth">−{fmt(depth)} m</span>
            <span className="hud-bar">
              <span style={{ width: `${(depth / BOTTOM) * 100}%` }} />
            </span>
            <dl className="hud-grid">
              <div>
                <dt>Pressão</dt>
                <dd>{fmt(Math.round(1 + depth / 10))} atm</dd>
              </div>
              <div>
                <dt>Luz</dt>
                <dd>{lightAt(depth)}</dd>
              </div>
              <div>
                <dt>Temperatura</dt>
                <dd>{zone.temp}</dd>
              </div>
            </dl>
            <AnimatePresence mode="wait">
              <motion.div
                key={zone.id}
                className="hud-zone"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <strong>{zone.name}</strong>
                <small>
                  {zone.scientific} · {fmt(zone.from)}–{fmt(zone.to)} m
                </small>
                <p>{zone.text}</p>
                {living.length > 0 && (
                  <div className="hud-chips">
                    {living.slice(0, 6).map((s) => (
                      <SpeciesChip key={s.id} s={s} navigate={navigate} />
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="hud-actions">
              <button className="btn-small" onClick={() => jump(0)}>
                ↑ Superfície
              </button>
              <button className="btn-small" onClick={() => jump(BOTTOM)}>
                Fundo ↓
              </button>
            </div>
          </div>
        </aside>
      </div>

      <AnimatePresence>{titanicOpen && <StoryModal story={findStory('titanic')} onClose={closeTitanic} />}</AnimatePresence>
    </section>
  )
}
