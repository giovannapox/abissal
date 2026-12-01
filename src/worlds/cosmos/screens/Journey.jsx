import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, useVelocity } from 'framer-motion'
import { stops } from '../data/journey'
import { lightTime, splitKm } from '../utils/format'
import Planet from '../components/Planet'
import Probe from '../components/Probe'
import { setWarp } from '../components/Starfield'

const EASE = [0.2, 0.8, 0.2, 1]
const N = stops.length
const logOf = (km) => Math.log10(km + 1)

// Distância numa posição da rolagem: entre duas paradas, interpola em escala logarítmica
// (cada parada ocupa a mesma altura de tela, seja o salto de 100 km ou de 2 milhões de anos-luz).
function kmAt(progress) {
  const f = Math.min(Math.max(progress, 0), 1) * (N - 1)
  const i = Math.min(Math.floor(f), N - 2)
  const t = f - i
  const a = logOf(stops[i].km)
  const b = logOf(stops[i + 1].km)
  // Segura um pouco em cada parada antes de seguir viagem.
  const eased = t < 0.25 ? 0 : t > 0.75 ? 1 : (t - 0.25) / 0.5
  return 10 ** (a + (b - a) * eased) - 1
}

function StopArt({ art }) {
  if (art.planet) return <Planet id={art.planet} />
  const { probe, ...props } = art
  return <Probe probe={probe} {...props} />
}

export default function Journey({ navigate, logKm }) {
  const ref = useRef(null)
  const [index, setIndex] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const velocity = useVelocity(scrollYProgress)

  const value = useTransform(scrollYProgress, (p) => splitKm(kmAt(p))[0])
  const unit = useTransform(scrollYProgress, (p) => splitKm(kmAt(p))[1])
  const light = useTransform(scrollYProgress, (p) => {
    const km = kmAt(p)
    return km < 1 ? 'a luz chegaria instantaneamente' : `a luz levaria ${lightTime(km)}`
  })
  const railY = useTransform(scrollYProgress, (p) => `${p * 100}%`)
  const hintOpacity = useTransform(scrollYProgress, [0, 0.02], [1, 0])

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    logKm.set(logOf(kmAt(p)))
    const i = Math.round(Math.min(Math.max(p, 0), 1) * (N - 1))
    if (i !== index) setIndex(i)
  })

  // Rolar rápido acelera a nave: as estrelas viram riscos.
  useMotionValueEvent(velocity, 'change', (v) => setWarp(Math.min(2.5, Math.abs(v) * 6)))

  const goTo = (i) => {
    const el = ref.current
    const top = el.offsetTop + (i / (N - 1)) * (el.offsetHeight - window.innerHeight)
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const stop = stops[index]
  const last = index === N - 1

  return (
    <main className="cz-journey" ref={ref} style={{ height: `${N * 85}vh` }}>
      <div className="cz-journey-stage">
        <ol className="cz-rail" aria-label="Paradas da viagem">
          <motion.span className="cz-rail-ship" style={{ top: railY }} aria-hidden="true" />
          {stops.map((s, i) => (
            <li key={s.id} style={{ top: `${(i / (N - 1)) * 100}%` }}>
              <button className={i === index ? 'is-here' : i < index ? 'is-past' : ''} onClick={() => goTo(i)}>
                <span className="cz-rail-dot" />
                <span className="cz-rail-name">{s.name}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="cz-journey-readout">
          <span className="cz-eyebrow">Distância da Terra</span>
          <p className="cz-journey-distance">
            <motion.span>{value}</motion.span> <motion.small>{unit}</motion.small>
          </p>
          <motion.p className="cz-journey-light">{light}</motion.p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={stop.id}
            className="cz-journey-stop"
            initial={{ opacity: 0, scale: 0.6, filter: 'blur(12px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.5, filter: 'blur(14px)' }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="cz-journey-art">
              <StopArt art={stop.art} />
            </div>
            <div className="cz-journey-card">
              <span className="cz-eyebrow">
                Parada {index + 1} de {N} · {stop.kind}
              </span>
              <h2>{stop.name}</h2>
              <p>{stop.text}</p>
              {last && (
                <div className="cz-actions">
                  <button className="cz-btn cz-btn-primary" onClick={() => goTo(0)}>
                    Voltar para a Terra <span aria-hidden="true">↓</span>
                  </button>
                  <button className="cz-btn cz-btn-ghost" onClick={() => navigate('sistema')}>
                    Ver o sistema solar
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <motion.p className="cz-journey-hint" style={{ opacity: hintOpacity }}>
          Role para decolar <span aria-hidden="true">↓</span>
        </motion.p>
      </div>
    </main>
  )
}
