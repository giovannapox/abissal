import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { species } from '../data/animals'
import { COAST, ecosystems, pins, timeline } from '../data/brasil'
import { findStory } from '../data/stories'
import { Creature } from './creatures'
import FactCard from './FactCard'
import StoryModal from './StoryModal'

const EASE = [0.2, 0.8, 0.2, 1]
const bySpecies = Object.fromEntries(species.map((s) => [s.id, s]))

const reveal = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 1, ease: EASE },
}

// Curva suave passando pelos pontos do litoral.
function smoothPath(points) {
  let d = `M${points[0][0]} ${points[0][1]}`
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]
    const [x1, y1] = points[i]
    d += ` Q${x0} ${y0} ${(x0 + x1) / 2} ${(y0 + y1) / 2}`
  }
  const [lx, ly] = points[points.length - 1]
  return `${d} L${lx} ${ly}`
}

const coast = smoothPath(COAST)
const land = `${coast} L0 620 L0 0 Z`

function CoastMap({ active, onSelect }) {
  return (
    <svg className="br-map" viewBox="0 0 420 620" aria-label="Mapa ilustrativo do litoral brasileiro">
      <defs>
        <linearGradient id="br-sea" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d4f86" />
          <stop offset="1" stopColor="#041a33" />
        </linearGradient>
        <linearGradient id="br-land" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0f3a2c" />
          <stop offset="1" stopColor="#1d5a40" />
        </linearGradient>
      </defs>
      <rect width="420" height="620" fill="url(#br-sea)" />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          className="br-wave"
          d={coast}
          transform={`translate(${10 + i * 14} 0)`}
          stroke="#7fd8ff"
          strokeOpacity={0.22 - i * 0.045}
          fill="none"
          style={{ animationDelay: `${-i * 0.8}s` }}
        />
      ))}
      <path d={land} fill="url(#br-land)" />
      <motion.path
        d={coast}
        stroke="#e8d9a8"
        strokeWidth="2.5"
        fill="none"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2.4, ease: 'easeInOut' }}
      />
      <text x="40" y="300" className="br-map-label">BRASIL</text>
      <text x="330" y="560" className="br-map-label sea">OCEANO ATLÂNTICO</text>
      <text x="36" y="16" className="br-map-small">Oiapoque</text>
      <text x="64" y="614" className="br-map-small">Chuí</text>

      {pins.map((p, i) => (
        <g
          key={p.id}
          className={`br-pin ${active === p.id ? 'is-active' : ''} ${p.offshore ? 'offshore' : ''}`}
          transform={`translate(${p.x} ${p.y})`}
          onClick={() => onSelect(p.id)}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(p.id)}
          tabIndex={0}
          role="button"
          aria-label={p.name}
        >
          <circle className="br-pin-ring" r="12" style={{ animationDelay: `${-i * 0.3}s` }} />
          <circle className="br-pin-dot" r="6" />
        </g>
      ))}
    </svg>
  )
}

export default function BrazilOcean({ navigate }) {
  const [active, setActive] = useState('abrolhos')
  const [story, setStory] = useState(null)
  const closeStory = useCallback(() => setStory(null), [])
  const pin = pins.find((p) => p.id === active)

  return (
    <>
      <section className="detail-section">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo II · Do Oiapoque ao Chuí</p>
          <h3 className="section-title">
            Onde o mar brasileiro <em>ganha vida</em>
          </h3>
          <p className="lead small">Toque nos pontos do mapa. Mapa ilustrativo, fora de escala.</p>
        </motion.div>

        <div className="br-layout">
          <motion.div className="br-map-wrap" {...reveal}>
            <CoastMap active={active} onSelect={setActive} />
          </motion.div>

          <div className="br-panel-wrap">
            <AnimatePresence mode="wait">
              <motion.article
                key={pin.id}
                className="br-panel"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <p className="eyebrow">{pin.region}</p>
                <h4 className="br-panel-title">{pin.name}</h4>
                <p className="br-panel-text">{pin.text}</p>
                {pin.species.length > 0 && (
                  <>
                    <p className="zone-sub">Quem você encontra aqui</p>
                    <div className="br-species">
                      {pin.species.map((id) => {
                        const s = bySpecies[id]
                        return (
                          <button key={id} className="br-species-card" style={{ '--accent': s.accent }} onClick={() => navigate(`animal/${id}`)}>
                            <span className="br-species-art">
                              <Creature art={s.art} />
                            </span>
                            <span>
                              {s.fullName}
                              <small>Ver espécie →</small>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </>
                )}
                {pin.story && (
                  <button className="btn-primary br-story" onClick={() => setStory(pin.story)}>
                    Ler a história do naufrágio <span className="btn-icon">→</span>
                  </button>
                )}
              </motion.article>
            </AnimatePresence>

            <div className="br-pin-list">
              {pins.map((p) => (
                <button key={p.id} className={`br-pin-chip ${p.id === active ? 'is-active' : ''}`} onClick={() => setActive(p.id)}>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="detail-section">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo III · Paisagens</p>
          <h3 className="section-title">
            Ecossistemas <em>brasileiros</em>
          </h3>
        </motion.div>
        <div className="facts-grid">
          {ecosystems.map((f, i) => (
            <FactCard key={f.title} fact={f} index={i} />
          ))}
        </div>
      </section>

      <section className="detail-section">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo IV · Linha do tempo</p>
          <h3 className="section-title">
            O Brasil <em>e o mar</em>
          </h3>
        </motion.div>
        <ol className="br-timeline">
          {timeline.map((t, i) => (
            <motion.li
              key={t.when}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.7, delay: (i % 4) * 0.08, ease: EASE }}
            >
              <span className="timeline-when">{t.when}</span>
              <strong>{t.title}</strong>
              <p>{t.text}</p>
            </motion.li>
          ))}
        </ol>
      </section>

      <AnimatePresence>{story && <StoryModal story={findStory(story)} onClose={closeStory} />}</AnimatePresence>
    </>
  )
}
