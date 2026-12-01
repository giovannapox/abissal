import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, useVelocity } from 'framer-motion'
import { epochs, NOW } from '../data/timeline'
import TimeArt from '../components/TimeArt'
import { setWarp } from '../components/Starfield'
import { nf } from '../utils/format'
import { travel } from '../../../core/router'

const EASE = [0.2, 0.8, 0.2, 1]
const N = epochs.length
const YEAR_S = 31557600
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }
const sup = (n) => String(n).replace(/./g, (c) => SUP[c] ?? c)

// Tempo numa posição da rolagem: entre duas épocas, interpola em escala logarítmica e segura um pouco em cada uma.
function yearsAt(progress) {
  const f = Math.min(Math.max(progress, 0), 1) * (N - 1)
  const i = Math.min(Math.floor(f), N - 2)
  const t = f - i
  const a = Math.log10(epochs[i].years)
  const b = Math.log10(epochs[i + 1].years)
  const eased = t < 0.25 ? 0 : t > 0.75 ? 1 : (t - 0.25) / 0.5
  return 10 ** (a + (b - a) * eased)
}

/** Duração em palavras: de 10⁻³² segundo a 10¹⁰⁰ anos. */
export function formatSpan(years) {
  const s = years * YEAR_S
  if (s < 1e-40) return '0'
  if (s < 0.001) return `10${sup(Math.round(Math.log10(s)))} segundo`
  if (s < 1) return `${nf(s * 1000, 0)} milésimos de segundo`
  if (s < 60) return `${nf(s, 0)} segundo${s < 2 ? '' : 's'}`
  if (s < 3600) return `${nf(s / 60, 0)} minuto${s < 120 ? '' : 's'}`
  if (s < 86400) return `${nf(s / 3600, 0)} hora${s < 7200 ? '' : 's'}`
  if (years < 1) return `${nf(s / 86400, 0)} dias`
  if (years < 1e3) return `${nf(years, 0)} anos`
  if (years < 1e6) return `${nf(years / 1e3, years < 1e4 ? 1 : 0)} mil anos`
  if (years < 1e9) return `${nf(years / 1e6, years < 1e7 ? 1 : 0)} milhões de anos`
  if (years < 1e12) return `${nf(years / 1e9, years < 1e10 ? 2 : 1)} bilhões de anos`
  if (years < 1e15) return `${nf(years / 1e12, 0)} trilhões de anos`
  return `10${sup(Math.round(Math.log10(years)))} anos`
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** Calendário cósmico: os 13,8 bilhões de anos espremidos em um ano. */
function cosmicDate(years) {
  if (years > NOW * 1.000001) return 'o ano cósmico já acabou: é o futuro'
  const ms = (years / NOW) * 365 * 86400000
  const d = new Date(Date.UTC(2001, 0, 1) + Math.min(ms, 365 * 86400000 - 1))
  const day = `${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}`
  const hh = String(d.getUTCHours()).padStart(2, '0')
  const mm = String(d.getUTCMinutes()).padStart(2, '0')
  const ss = String(d.getUTCSeconds()).padStart(2, '0')
  return d.getUTCMonth() === 11 && d.getUTCDate() === 31 ? `${day}, ${hh}:${mm}:${ss}` : `${day}, ${hh}:${mm}`
}

export default function Timeline({ navigate }) {
  const ref = useRef(null)
  const [index, setIndex] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const velocity = useVelocity(scrollYProgress)

  const age = useTransform(scrollYProgress, (p) => formatSpan(yearsAt(p)))
  const when = useTransform(scrollYProgress, (p) => {
    const y = yearsAt(p)
    const diff = Math.abs(NOW - y)
    if (diff < NOW * 1e-6) return 'hoje'
    return y < NOW ? `há ${formatSpan(diff)}` : `daqui a ${formatSpan(diff)}`
  })
  const calendar = useTransform(scrollYProgress, (p) => cosmicDate(yearsAt(p)))
  const railY = useTransform(scrollYProgress, (p) => `${p * 100}%`)
  const hintOpacity = useTransform(scrollYProgress, [0, 0.02], [1, 0])
  const future = epochs[index].years > NOW * 1.000001

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const i = Math.round(Math.min(Math.max(p, 0), 1) * (N - 1))
    if (i !== index) setIndex(i)
  })

  // Rolar rápido faz o céu correr, como na Viagem.
  useMotionValueEvent(velocity, 'change', (v) => setWarp(Math.min(2, Math.abs(v) * 5)))

  const goTo = (i) => {
    const el = ref.current
    const top = el.offsetTop + (i / (N - 1)) * (el.offsetHeight - window.innerHeight)
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const e = epochs[index]
  const last = index === N - 1

  return (
    <main className={`cz-journey cz-epochs ${future ? 'is-future' : ''}`} ref={ref} style={{ height: `${N * 80}vh` }}>
      <div className="cz-journey-stage">
        <ol className="cz-rail" aria-label="Épocas">
          <motion.span className="cz-rail-ship" style={{ top: railY }} aria-hidden="true" />
          {epochs.map((s, i) => (
            <li key={s.id} style={{ top: `${(i / (N - 1)) * 100}%` }}>
              <button className={`${i === index ? 'is-here' : i < index ? 'is-past' : ''} ${s.id === 'hoje' ? 'is-now' : ''}`} onClick={() => goTo(i)}>
                <span className="cz-rail-dot" />
                <span className="cz-rail-name">{s.name}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="cz-journey-readout">
          <span className="cz-eyebrow">Idade do universo</span>
          <p className="cz-journey-distance">
            <motion.span>{age}</motion.span>
          </p>
          <motion.p className="cz-journey-light">{when}</motion.p>
          <div className="cz-time-calendar">
            <span className="cz-eyebrow">Calendário cósmico</span>
            <motion.strong>{calendar}</motion.strong>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={e.id}
            className="cz-journey-stop"
            initial={{ opacity: 0, scale: 0.6, filter: 'blur(12px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.4, filter: 'blur(14px)' }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="cz-journey-art cz-time-art">
              <TimeArt art={e.art} />
            </div>
            <div className="cz-journey-card">
              <span className="cz-eyebrow">
                {index + 1} de {N} · {e.kind}
              </span>
              <h2>{e.name}</h2>
              <p>{e.text}</p>
              {e.link && (
                <button className="cz-btn cz-btn-ghost cz-btn-small" onClick={(ev) => travel(e.link.world, { x: ev.clientX, y: ev.clientY })}>
                  Visitar o capítulo Abissal →
                </button>
              )}
              {last && (
                <div className="cz-actions">
                  <button className="cz-btn cz-btn-primary" onClick={() => goTo(0)}>
                    Voltar ao Big Bang <span aria-hidden="true">↑</span>
                  </button>
                  <button className="cz-btn cz-btn-ghost" onClick={() => navigate('ese')}>
                    E se…?
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <motion.p className="cz-journey-hint" style={{ opacity: hintOpacity }}>
          Role para o tempo passar <span aria-hidden="true">↓</span>
        </motion.p>
      </div>
    </main>
  )
}
