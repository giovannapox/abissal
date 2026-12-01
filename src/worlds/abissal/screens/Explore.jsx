import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion'
import { groupsByDepth as groups, maxDepth, depthPct, MAX_DEPTH } from '../data/animals'
import { Creature } from '../components/creatures'
import Seabed from '../components/Seabed'
import SplitText from '../../../core/components/SplitText'
import TopicArt from '../components/TopicArt'
import { topics } from '../data/topics'

const EASE = [0.2, 0.8, 0.2, 1]

function GroupCard({ group, index, onOpen, onHover }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(0)
  const rx = useSpring(0, { stiffness: 160, damping: 16 })
  const ry = useSpring(0, { stiffness: 160, damping: 16 })
  const mx = useMotionValue(50)
  const my = useMotionValue(50)
  const shine = useMotionTemplate`radial-gradient(420px circle at ${mx}% ${my}%, rgba(255,255,255,.14), transparent 55%)`
  const current = group.species[shown]

  // Alterna entre as espécies do grupo, cada card no seu próprio ritmo.
  useEffect(() => {
    const t = setInterval(() => setShown((i) => (i + 1) % group.species.length), 3200 + index * 350)
    return () => clearInterval(t)
  }, [group.species.length, index])

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    ry.set((px - 0.5) * 14)
    rx.set(-(py - 0.5) * 14)
    mx.set(px * 100)
    my.set(py * 100)
  }

  const onLeave = () => {
    rx.set(0)
    ry.set(0)
    onHover(null)
  }

  return (
    <motion.article
      className="species-card-wrap"
      initial={{ opacity: 0, y: 80 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.5 + index * 0.1, ease: EASE }}
    >
      <motion.button
        ref={ref}
        className="species-card"
        style={{ rotateX: rx, rotateY: ry, '--accent': group.accent }}
        onPointerMove={onMove}
        onPointerEnter={() => onHover(group.id)}
        onPointerLeave={onLeave}
        onFocus={() => onHover(group.id)}
        onBlur={() => onHover(null)}
        onClick={() => onOpen(group.id)}
        whileTap={{ scale: 0.97 }}
      >
        <motion.span className="species-shine" style={{ background: shine }} />
        <span className="species-index">{String(index + 1).padStart(2, '0')}</span>
        <span className="species-status">{group.species.length} espécies</span>

        <span className="species-creature">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={current.id}
              className="species-creature-inner"
              initial={{ opacity: 0, x: 50, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -50, filter: 'blur(6px)' }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <span className="float" style={{ animationDelay: `${-index * 1.3}s` }}>
                <Creature art={current.art} />
              </span>
            </motion.span>
          </AnimatePresence>
        </span>

        <span className="species-body">
          <span className="species-tagline">{group.tagline}</span>
          <span className="species-name">{group.name}</span>
          <span className="species-list">
            {group.species.map((s, i) => (
              <span key={s.id} className={i === shown ? 'is-current' : ''}>
                {s.fullName}
              </span>
            ))}
          </span>
          <span className="species-foot">
            <span className="badge">até −{maxDepth(group).toLocaleString('pt-BR')} m</span>
            <span className="species-cta">
              Explorar <span>→</span>
            </span>
          </span>
        </span>
      </motion.button>
    </motion.article>
  )
}

/** Afasta rótulos muito próximos para não se sobreporem na régua. */
function spreadLabels(items, minGap = 4.5) {
  const out = {}
  let last = -Infinity
  for (const s of [...items].sort((a, b) => a.depth - b.depth)) {
    const p = Math.max(depthPct(s.depth), last + minGap)
    out[s.id] = p
    last = p
  }
  return out
}

function DepthRuler({ active }) {
  const group = groups.find((g) => g.id === active)
  const items = group
    ? group.species.map((s) => ({ ...s, accent: group.accent }))
    : groups.map((g) => ({ id: g.id, depth: maxDepth(g), accent: g.accent, label: g.name }))
  const labels = spreadLabels(items)
  const zones = [
    { from: 0, to: 200, label: 'Luz' },
    { from: 200, to: 1000, label: 'Crepúsculo' },
    { from: 1000, to: 4000, label: 'Meia-noite' },
    { from: 4000, to: 6000, label: 'Abismo' },
    { from: 6000, to: MAX_DEPTH, label: 'Fossas' },
  ]
  return (
    <motion.aside
      className="ruler"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 1, delay: 1, ease: EASE }}
      aria-label="Profundidade de cada espécie"
    >
      <p className="eyebrow ruler-title">{group ? group.name : 'Mergulho máximo por grupo'}</p>
      <div className="ruler-track">
        {zones.map((z) => (
          <div
            key={z.label}
            className="ruler-zone"
            style={{ top: `${depthPct(z.from)}%`, height: `${depthPct(z.to) - depthPct(z.from)}%` }}
          >
            <span>{z.label}</span>
          </div>
        ))}
        <AnimatePresence>
          {items.map((s, i) => (
            <motion.div key={`${active}-${s.id}`} className="ruler-item" style={{ '--accent': s.accent }} exit={{ opacity: 0 }}>
              <motion.span
                className="ruler-dot"
                initial={{ top: '0%' }}
                animate={{ top: `${depthPct(s.depth)}%` }}
                transition={{ duration: 1.4, delay: i * 0.06, ease: [0.65, 0, 0.35, 1] }}
              />
              <motion.span
                className="ruler-label"
                initial={{ top: '0%', opacity: 0 }}
                animate={{ top: `${labels[s.id]}%`, opacity: 1 }}
                transition={{ duration: 1.4, delay: i * 0.06, ease: [0.65, 0, 0.35, 1] }}
              >
                <i className="ruler-bullet" />
                {s.label || s.fullName} <b>{s.depth.toLocaleString('pt-BR')} m</b>
              </motion.span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="ruler-scale">
        <span>0 m</span>
        <span>{MAX_DEPTH.toLocaleString('pt-BR')} m</span>
      </div>
    </motion.aside>
  )
}

export default function Explore({ navigate }) {
  const [hovered, setHovered] = useState(null)

  return (
    <main className="screen explore">
      <header className="explore-head">
        <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          Capítulo I · Escolha um grupo
        </motion.p>
        <h2 className="display display-md">
          <SplitText text="Quem você quer" delay={0.2} stagger={0.025} />{' '}
          <em>
            <SplitText text="conhecer?" delay={0.6} stagger={0.03} />
          </em>
        </h2>
        <motion.p
          className="lead"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.9, ease: EASE }}
        >
          {groups.length} grupos, {groups.reduce((n, g) => n + g.species.length, 0)} espécies, das poças de maré ao
          abismo. Passe o cursor num grupo para ver até onde cada espécie mergulha.
        </motion.p>
      </header>

      <div className="explore-layout">
        <div className="card-grid">
          {groups.map((g, i) => (
            <GroupCard key={g.id} group={g} index={i} onOpen={(id) => navigate(`grupo/${id}`)} onHover={setHovered} />
          ))}
        </div>
        <DepthRuler active={hovered} />
      </div>

      <section className="explore-topics">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1, ease: EASE }}
        >
          <p className="eyebrow">Capítulo II · Além dos animais</p>
          <h3 className="section-title">
            O mar <em>por inteiro</em>
          </h3>
        </motion.div>
        <div className="topic-next">
          {topics.map((t, i) => (
            <motion.button
              key={t.id}
              className="topic-card"
              style={{ '--accent': t.accent }}
              onClick={() => navigate(`tema/${t.id}`)}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.9, delay: i * 0.1, ease: EASE }}
              whileHover={{ y: -6 }}
            >
              <span className="topic-card-art">
                <TopicArt id={t.id} />
              </span>
              <span className="species-tagline">{t.tagline}</span>
              <span className="species-name">
                {t.name} <em>{t.epithet}</em>
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      <Seabed className="seabed-dim" />
    </main>
  )
}
