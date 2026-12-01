import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { liveCounters, YEAR_MS } from '../data/live'

const EASE = [0.2, 0.8, 0.2, 1]
const fmt = (n) => Math.floor(n).toLocaleString('pt-BR')

function elapsed(ms) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  return m ? `${m} min ${String(s % 60).padStart(2, '0')} s` : `${s} s`
}

// Intervalo médio entre dois eventos, para os contadores lentos ("uma a cada ~4 h").
function every(perYear) {
  const min = YEAR_MS / perYear / 60000
  if (min < 60) return `${Math.round(min)} min`
  const h = Math.floor(min / 60)
  return `${h} h ${String(Math.round(min % 60)).padStart(2, '0')} min`
}

export default function LiveNumbers() {
  const [opened] = useState(() => Date.now())
  const [now, setNow] = useState(opened)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(id)
  }, [])

  const session = now - opened
  const yearStart = new Date(new Date(now).getFullYear(), 0, 1).getTime()
  const thisYear = now - yearStart

  return (
    <section className="detail-section">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 1, ease: EASE }}
      >
        <p className="eyebrow">
          <span className="live-dot" aria-hidden="true" /> Capítulo II · Agora mesmo
        </p>
        <h3 className="section-title">
          O oceano <em>ao vivo</em>
        </h3>
        <p className="live-intro">
          Você está nesta página há <strong>{elapsed(session)}</strong>. Enquanto isso, no mundo inteiro:
        </p>
      </motion.div>

      <div className="live-grid">
        {liveCounters.map((c, i) => {
          const year = c.mode === 'year'
          const value = (c.perYear * (year ? thisYear : session)) / YEAR_MS
          return (
            <motion.article
              key={c.id}
              className="live-card"
              style={{ '--accent': c.accent }}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.9, delay: (i % 3) * 0.1, ease: EASE }}
            >
              <span className="live-when">{year ? `Em ${new Date(now).getFullYear()}, até agora` : 'Desde que você chegou'}</span>
              <span className="live-value">
                {fmt(value)} <small>{c.unit}</small>
              </span>
              <h4 className="fact-title">{c.title}</h4>
              <p className="live-note">{c.note}</p>
              <span className="live-foot">
                {year ? (
                  <>Uma nova a cada ~{every(c.perYear)}</>
                ) : (
                  <>Em {new Date(now).getFullYear()}: ~{fmt((c.perYear * thisYear) / YEAR_MS)} {c.unit}</>
                )}
                {' · '}
                <a href={c.source.href} target="_blank" rel="noreferrer">
                  {c.source.label}
                </a>
              </span>
            </motion.article>
          )
        })}
      </div>

      <p className="live-disclaimer">
        Estimativas médias anuais divididas pelo tempo. Na vida real esses números não correm tão certinhos, mas a escala é essa.
      </p>
    </section>
  )
}
