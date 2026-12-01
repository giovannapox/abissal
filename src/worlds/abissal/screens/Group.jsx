import { useEffect } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { depthPct } from '../data/animals'
import { Creature } from '../components/creatures'
import SplitText from '../../../core/components/SplitText'
import Counter from '../../../core/components/Counter'
import FactCard from '../components/FactCard'
import { usePointerParallax } from '../../../core/hooks/usePointer'

const EASE = [0.2, 0.8, 0.2, 1]

const reveal = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 1, ease: EASE },
}

// Posições do "cardume" de espécies na abertura da página.
const FORMATION = [
  { top: '8%', left: '28%', width: '62%', z: 3 },
  { top: '46%', left: '4%', width: '44%', z: 2 },
  { top: '52%', left: '54%', width: '40%', z: 2 },
  { top: '0%', left: '0%', width: '30%', z: 1 },
]

function SpeciesCard({ s, index, onOpen }) {
  return (
    <motion.button
      className="group-species"
      style={{ '--accent': s.accent }}
      onClick={onOpen}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.9, delay: index * 0.1, ease: EASE }}
      whileHover={{ y: -8 }}
    >
      <span className="group-species-depth">
        <span className="group-species-bar">
          <motion.span
            initial={{ height: 0 }}
            whileInView={{ height: `${depthPct(s.depth)}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, delay: 0.3 + index * 0.1, ease: [0.65, 0, 0.35, 1] }}
          />
        </span>
        <b>−{s.depth.toLocaleString('pt-BR')} m</b>
      </span>
      <span className="group-species-art">
        <span className="float" style={{ animationDelay: `${-index * 1.1}s` }}>
          <Creature art={s.art} />
        </span>
      </span>
      <span className="group-species-body">
        <span className="species-tagline">{s.tagline}</span>
        <span className="species-name">
          {s.name} {s.epithet && <em>{s.epithet}</em>}
        </span>
        <span className="species-sci">{s.scientific}</span>
        <span className={`status-chip status-${s.status.code.toLowerCase()}`}>
          <i />
          {s.status.label}
        </span>
        <span className="group-species-foot">
          <span className="species-cta">
            Ver espécie <span>→</span>
          </span>
        </span>
      </span>
    </motion.button>
  )
}

export default function Group({ group, navigate }) {
  const byDepth = [...group.species].sort((a, b) => a.depth - b.depth)
  const { x, y } = usePointerParallax()
  const px = useTransform(x, (v) => v * -24)
  const py = useTransform(y, (v) => v * -14)
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 700], [0, 160])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && navigate('explorar')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <main className="screen detail group" style={{ '--accent': group.accent, '--accent-soft': group.accentSoft }}>
      <section className="detail-hero group-hero">
        <div className="detail-glow" />
        <motion.span
          className="detail-bigname"
          initial={{ opacity: 0, x: 120 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 2, ease: EASE }}
          aria-hidden="true"
        >
          {group.name}
        </motion.span>

        <div className="detail-copy">
          <motion.button
            className="back"
            onClick={() => navigate('explorar')}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            ← Todos os grupos
          </motion.button>
          <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <b>{group.species.length} espécies aqui</b>
            <span>·</span>
            <span>{group.worldCount}</span>
          </motion.p>
          <h1 className="display display-detail">
            <SplitText text={group.name} delay={0.4} />
          </h1>
          <motion.p className="scientific" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            {group.tagline}
          </motion.p>
          <motion.p
            className="lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.9, ease: EASE }}
          >
            {group.intro}
          </motion.p>
          <motion.button
            className="btn-primary group-cta"
            onClick={() => document.getElementById('especies')?.scrollIntoView({ behavior: 'smooth' })}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4, duration: 0.8, ease: EASE }}
          >
            Conhecer as espécies
            <span className="btn-icon">↓</span>
          </motion.button>
        </div>

        <motion.div className="group-stage" style={{ y: heroY }}>
          <motion.div className="group-formation" style={{ x: px, y: py }}>
            {group.species.slice(0, FORMATION.length).map((s, i) => (
              <motion.div
                key={s.id}
                className="group-formation-item"
                style={{ top: FORMATION[i].top, left: FORMATION[i].left, width: FORMATION[i].width, zIndex: FORMATION[i].z }}
                initial={{ x: '60vw', opacity: 0 }}
                animate={{ x: 0, opacity: i === 0 ? 1 : 0.75 }}
                transition={{ duration: 2.4, delay: 0.3 + i * 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="swim" style={{ animationDelay: `${-i * 1.7}s` }}>
                  <Creature art={s.art} />
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        <div className="stats-row">
          {group.stats.map((s, i) => (
            <motion.div
              key={s.label}
              className="stat-box"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5 + i * 0.1, duration: 0.8, ease: EASE }}
            >
              <span className="stat-label">{s.label}</span>
              <span className="stat-value">
                {s.prefix && <small className="pre">{s.prefix}</small>}
                <Counter value={s.value} decimals={s.decimals} delay={1.6 + i * 0.1} />
                <small>{s.unit}</small>
              </span>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo II · Sobre os {group.name.toLowerCase()}</p>
          <h3 className="section-title">
            Curiosidades <em>gerais</em>
          </h3>
        </motion.div>
        <div className="facts-grid">
          {group.facts.map((f, i) => (
            <FactCard key={f.title} fact={f} index={i} />
          ))}
        </div>
      </section>

      <section className="detail-section" id="especies">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo III · Da superfície ao fundo</p>
          <h3 className="section-title">
            Escolha uma <em>espécie</em>
          </h3>
        </motion.div>
        <div className="group-species-grid">
          {byDepth.map((s, i) => (
            <SpeciesCard key={s.id} s={s} index={i} onOpen={() => navigate(`animal/${s.id}`)} />
          ))}
        </div>
      </section>

      <footer className="footer">
        <span>Abissal · projeto de estudo de frontend</span>
        <span>Esc para voltar aos grupos</span>
      </footer>
    </main>
  )
}
