import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { findBody, orbiters } from '../data/bodies'
import { nf } from '../utils/format'
import Planet from '../components/Planet'
import SplitText from '../../../core/components/SplitText'

const EASE = [0.2, 0.8, 0.2, 1]
const J2000 = Date.UTC(2000, 0, 1, 12)
const DAY = 86400000
const TILT = 0.42 // achatamento das órbitas: o sistema visto de cima, um pouco inclinado

// Distâncias comprimidas: na escala real, Mercúrio e Netuno não caberiam na mesma tela.
const orbitRadius = (au) => 80 + 80 * au ** 0.42

const SPEEDS = [
  { days: 1, label: '1 dia/s' },
  { days: 10, label: '10 dias/s' },
  { days: 60, label: '2 meses/s' },
  { days: 365, label: '1 ano/s' },
]

// Longitude média do planeta num dia (contado desde J2000): onde ele está na órbita.
const angleAt = (b, days) => ((b.orbit.l0 + (360 * days) / b.orbit.period) * Math.PI) / 180

export default function SolarSystem({ navigate }) {
  const [speed, setSpeed] = useState(1)
  const [paused, setPaused] = useState(false)
  const [focus, setFocus] = useState(null)
  const [date, setDate] = useState(() => new Date())
  const refs = useRef({})
  const sim = useRef((Date.now() - J2000) / DAY) // dias desde J2000, avançando no ritmo escolhido
  const control = useRef({ speed: SPEEDS[1].days, paused: false })

  control.current = { speed: SPEEDS[speed].days, paused }

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let lastDate = 0
    const place = () => {
      for (const b of orbiters) {
        const el = refs.current[b.id]
        if (!el) continue
        const a = angleAt(b, sim.current)
        const r = orbitRadius(b.orbit.au)
        el.setAttribute('transform', `translate(${r * Math.cos(a)} ${-r * TILT * Math.sin(a)})`)
      }
    }
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (!control.current.paused) sim.current += dt * control.current.speed
      place()
      if (now - lastDate > 200) {
        lastDate = now
        setDate(new Date(J2000 + sim.current * DAY))
      }
      raf = requestAnimationFrame(tick)
    }
    place()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true)
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const focused = focus && findBody(focus)
  const reset = () => {
    sim.current = (Date.now() - J2000) / DAY
  }

  return (
    <main className="cz-system">
      <header className="cz-system-head">
        <span className="cz-eyebrow">Sistema Solar</span>
        <h1 className="cz-display">
          <SplitText text="Oito planetas e um anão" delay={0.2} stagger={0.025} />
        </h1>
        <p className="cz-lead">
          Posições aproximadas de hoje. Acelere o tempo para ver Mercúrio correr enquanto Netuno quase não sai do lugar.
        </p>
      </header>

      <div className="cz-system-stage">
        <svg className="cz-system-map" viewBox="-560 -250 1120 500" role="group" aria-label="Mapa do Sistema Solar">
          <defs>
            <radialGradient id="cz-sun-glow">
              <stop offset="30%" stopColor="#ffd06a" stopOpacity=".7" />
              <stop offset="100%" stopColor="#ff8a1f" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cz-dot-shade" cx="35%" cy="30%" r="80%">
              <stop offset="0%" stopColor="#fff" stopOpacity=".5" />
              <stop offset="45%" stopColor="#fff" stopOpacity="0" />
              <stop offset="100%" stopColor="#000" stopOpacity=".65" />
            </radialGradient>
          </defs>

          {orbiters.map((b) => {
            const r = orbitRadius(b.orbit.au)
            return (
              <ellipse
                key={b.id}
                rx={r}
                ry={r * TILT}
                className={`cz-orbit ${focus === b.id ? 'is-focus' : ''}`}
                style={{ '--accent': b.accent }}
              />
            )
          })}

          <g className="cz-system-sun" onClick={() => navigate('astro/sol')} role="button" tabIndex={0} aria-label="Sol"
            onKeyDown={(e) => e.key === 'Enter' && navigate('astro/sol')}
            onPointerEnter={() => setFocus('sol')} onPointerLeave={() => setFocus(null)} onFocus={() => setFocus('sol')} onBlur={() => setFocus(null)}>
            <circle r="70" fill="url(#cz-sun-glow)" className="cz-corona" />
            <circle r="30" fill="#ffc24a" />
            <circle r="30" fill="url(#cz-dot-shade)" opacity=".4" />
          </g>

          {orbiters.map((b) => (
            <g
              key={b.id}
              ref={(el) => (refs.current[b.id] = el)}
              className={`cz-system-body ${focus === b.id ? 'is-focus' : ''}`}
              style={{ '--accent': b.accent }}
              role="button"
              tabIndex={0}
              aria-label={b.name}
              onClick={() => navigate(`astro/${b.id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`astro/${b.id}`)}
              onPointerEnter={() => setFocus(b.id)}
              onPointerLeave={() => setFocus(null)}
              onFocus={() => setFocus(b.id)}
              onBlur={() => setFocus(null)}
            >
              <circle r={b.dot + 12} className="cz-system-hit" />
              {b.id === 'saturno' && <ellipse rx={b.dot * 2} ry={b.dot * 0.6} className="cz-system-ring" />}
              {b.id === 'urano' && <ellipse rx={b.dot * 0.45} ry={b.dot * 1.7} className="cz-system-ring" />}
              <circle r={b.dot} fill={b.accent} />
              <circle r={b.dot} fill="url(#cz-dot-shade)" />
              <text y={-b.dot - 8} className="cz-system-label">{b.name}</text>
            </g>
          ))}
        </svg>

        <AnimatePresence>
          {focused && (
            <motion.aside
              key={focused.id}
              className="cz-system-card"
              style={{ '--accent': focused.accent }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <span className="cz-system-card-art">
                <Planet id={focused.id} />
              </span>
              <span>
                <span className="cz-eyebrow">{focused.kind}</span>
                <strong>{focused.name}</strong>
                <small>
                  {focused.orbit
                    ? `${nf(focused.orbit.au, focused.orbit.au < 10 ? 2 : 1)} UA do Sol · ano de ${focused.yearLabel}`
                    : focused.tagline}
                </small>
                <em>Clique para visitar →</em>
              </span>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      <div className="cz-system-controls">
        <div className="cz-system-date">
          <span className="cz-eyebrow">Data simulada</span>
          <strong>{date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
        </div>
        <div className="cz-segmented" role="radiogroup" aria-label="Velocidade do tempo">
          {SPEEDS.map((s, i) => (
            <button key={s.label} role="radio" aria-checked={speed === i} className={speed === i ? 'is-on' : ''} onClick={() => setSpeed(i)}>
              {s.label}
            </button>
          ))}
        </div>
        <button className="cz-btn cz-btn-ghost cz-btn-small" onClick={() => setPaused((p) => !p)}>
          {paused ? '▶ Continuar' : '❚❚ Pausar'}
        </button>
        <button className="cz-btn cz-btn-ghost cz-btn-small" onClick={reset}>
          Voltar para hoje
        </button>
      </div>

      <p className="cz-system-note">
        Distâncias fora de escala para caber na tela. Na escala real, se o Sol fosse uma bola de futebol, a Terra seria
        um grão de pimenta a 24 metros dela, e Netuno estaria a 700 metros.
      </p>
    </main>
  )
}
