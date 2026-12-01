import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { species as allSpecies, IUCN, depthPct } from '../data/animals'
import { Creature } from '../components/creatures'
import SplitText from '../../../core/components/SplitText'
import Counter from '../../../core/components/Counter'
import FactCard from '../components/FactCard'
import SoundPlayer from '../components/SoundPlayer'
import RealPhoto from '../components/RealPhoto'
import { usePointerParallax } from '../../../core/hooks/usePointer'

const EASE = [0.2, 0.8, 0.2, 1]

const reveal = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 1, ease: EASE },
}

function Hotspots({ animal }) {
  const [active, setActive] = useState(null)
  return (
    <>
      {animal.hotspots.map((h, i) => (
        <motion.button
          key={h.title}
          className={`hotspot ${active === i ? 'is-active' : ''}`}
          style={{ left: `${h.x}%`, top: `${h.y}%` }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 2 + i * 0.15, type: 'spring', stiffness: 260, damping: 18 }}
          onPointerEnter={() => setActive(i)}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(i)}
          onBlur={() => setActive(null)}
          onClick={() => setActive(active === i ? null : i)}
          aria-label={h.title}
        >
          <span className="hotspot-ring" />
          <span className="hotspot-core" />
          <AnimatePresence>
            {active === i && (
              <motion.span
                className={`hotspot-tip ${h.x > 60 ? 'left' : ''}`}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.25 }}
              >
                <strong>{h.title}</strong>
                {h.text}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      ))}
    </>
  )
}

function DepthGauge({ animal }) {
  const pct = depthPct(animal.depth)
  const marks = [
    { depth: 40, label: 'Mergulho recreativo' },
    { depth: 200, label: 'Fim da luz solar' },
    { depth: 1000, label: 'Escuridão total' },
  ]
  return (
    <div className="gauge">
      <div className="gauge-column">
        <div className="gauge-water" />
        {marks.map((m) => (
          <div key={m.depth} className="gauge-mark" style={{ top: `${depthPct(m.depth)}%` }}>
            <span>
              {m.depth} m · {m.label}
            </span>
          </div>
        ))}
        <motion.div
          className="gauge-fill"
          initial={{ height: '0%' }}
          whileInView={{ height: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 2.4, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
        />
        <motion.div
          className="gauge-diver"
          initial={{ top: '0%' }}
          whileInView={{ top: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 2.4, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
        >
          <span className="gauge-creature">
            <Creature art={animal.art} />
          </span>
          <span className="gauge-label">
            −<Counter value={animal.depth} duration={2.4} delay={0.2} /> m
          </span>
        </motion.div>
      </div>
    </div>
  )
}

function Conservation({ status }) {
  const idx = IUCN.findIndex((s) => s.code === status.code)
  return (
    <motion.section className="detail-section conservation" {...reveal}>
      <p className="eyebrow">Estado de conservação · IUCN</p>
      <h3 className="section-title">
        {status.label} <em>({status.code})</em>
      </h3>
      {idx === -1 && <p className="lead small iucn-note">Esta espécie está fora da escala de risco: ainda não há dados suficientes para classificá-la.</p>}
      <div className="iucn">
        {IUCN.map((s, i) => (
          <motion.span
            key={s.code}
            className={`iucn-step ${i === idx ? 'is-current' : ''} ${i < idx ? 'is-past' : ''}`}
            title={s.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 + i * 0.08, duration: 0.6 }}
          >
            {s.code}
          </motion.span>
        ))}
        {idx >= 0 && <motion.span
          className="iucn-marker"
          initial={{ left: '0%' }}
          whileInView={{ left: `${((idx + 0.5) / IUCN.length) * 100}%` }}
          viewport={{ once: true }}
          transition={{ delay: 0.8, duration: 1.4, ease: [0.65, 0, 0.35, 1] }}
        />}
      </div>
      <p className="lead small">{status.note}</p>
    </motion.section>
  )
}

function SpeciesTabs({ group, current, navigate }) {
  return (
    <motion.div
      className="species-tabs"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.5, duration: 0.8, ease: EASE }}
    >
      <span className="species-tabs-label">
        {group.species.length} espécies de {group.name.toLowerCase()}
      </span>
      <div className="species-tabs-row">
        {group.species.map((s) => (
          <button
            key={s.id}
            className={`species-tab ${s.id === current ? 'is-active' : ''}`}
            onClick={() => navigate(`animal/${s.id}`, { soft: true })}
            aria-current={s.id === current ? 'page' : undefined}
          >
            {s.id === current && <motion.span layoutId="species-tab" className="species-tab-bg" />}
            <span className="species-tab-thumb">
              <Creature art={s.art} />
            </span>
            <span className="species-tab-name">{s.epithet || s.name}</span>
          </button>
        ))}
      </div>
    </motion.div>
  )
}

export default function AnimalDetail({ animal, navigate }) {
  const index = allSpecies.findIndex((a) => a.id === animal.id)
  const prev = allSpecies[(index - 1 + allSpecies.length) % allSpecies.length]
  const next = allSpecies[(index + 1) % allSpecies.length]
  const group = animal.group

  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 700], [0, 180])
  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0.25])
  const { x, y } = usePointerParallax()
  const creatureX = useTransform(x, (v) => v * -26)
  const creatureY = useTransform(y, (v) => v * -16)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') navigate(`animal/${next.id}`)
      if (e.key === 'ArrowLeft') navigate(`animal/${prev.id}`)
      if (e.key === 'Escape') navigate(`grupo/${group.id}`)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, next.id, prev.id])

  return (
    <main className="screen detail" style={{ '--accent': animal.accent, '--accent-soft': animal.accentSoft }}>
      <section className="detail-hero">
        <div className="detail-glow" />
        <motion.span
          className="detail-bigname"
          initial={{ opacity: 0, x: 120 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 2, ease: EASE }}
          aria-hidden="true"
        >
          {animal.name}
        </motion.span>

        <div className="detail-copy">
          <motion.button
            className="back"
            onClick={() => navigate(`grupo/${group.id}`)}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            ← Todos: {group.name}
          </motion.button>
          <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <b>{group.name}</b>
            <span>·</span>
            <span>{animal.zone}</span>
          </motion.p>
          <h1 className="display display-detail">
            <SplitText text={animal.name} delay={0.4} />
            {animal.epithet && (
              <>
                <br />
                <em>
                  <SplitText text={animal.epithet} delay={0.7} stagger={0.03} />
                </em>
              </>
            )}
          </h1>
          <motion.p className="scientific" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
            {animal.scientific}
          </motion.p>
          <motion.p
            className="lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.9, ease: EASE }}
          >
            {animal.intro}
          </motion.p>
          <SoundPlayer species={animal} />
          <SpeciesTabs group={group} current={animal.id} navigate={navigate} />
        </div>

        <motion.div className="detail-stage" style={{ y: heroY, opacity: heroOpacity }}>
          <motion.div style={{ x: creatureX, y: creatureY }}>
            <motion.div
              className="detail-creature"
              initial={{ x: '50vw', opacity: 0, scale: 0.8 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 2.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="swim">
                <Creature art={animal.art} />
              </div>
              <Hotspots animal={animal} />
            </motion.div>
          </motion.div>
          <motion.p className="stage-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }}>
            Passe o cursor nos pontos luminosos
          </motion.p>
        </motion.div>

        <div className="stats-row">
          {animal.stats.map((s, i) => (
            <motion.div
              key={s.label}
              className="stat-box"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.6 + i * 0.1, duration: 0.8, ease: EASE }}
            >
              <span className="stat-label">{s.label}</span>
              <span className="stat-value">
                {s.prefix && <small className="pre">{s.prefix}</small>}
                <Counter value={s.value} decimals={s.decimals} delay={1.7 + i * 0.1} />
                <small>{s.unit}</small>
              </span>
            </motion.div>
          ))}
        </div>
      </section>

      <RealPhoto species={animal} />

      <section className="detail-section">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo II · {animal.tagline}</p>
          <h3 className="section-title">
            Curiosidades <em>das profundezas</em>
          </h3>
        </motion.div>
        <div className="facts-grid">
          {animal.facts.map((f, i) => (
            <FactCard key={f.title} fact={f} index={i} />
          ))}
        </div>
      </section>

      <section className="detail-section split">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo III · Habitat</p>
          <h3 className="section-title">
            Até onde <em>ele desce</em>
          </h3>
          <DepthGauge animal={animal} />
        </motion.div>

        <div className="detail-side">
          <motion.div className="glass-card" {...reveal}>
            <p className="eyebrow">Dieta</p>
            <div className="chips">
              {animal.diet.map((d, i) => (
                <motion.span
                  key={d}
                  className="chip"
                  initial={{ opacity: 0, scale: 0.6 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.1, type: 'spring', stiffness: 260, damping: 18 }}
                >
                  {d}
                </motion.span>
              ))}
            </div>
          </motion.div>

          <motion.div className="glass-card" {...reveal}>
            <p className="eyebrow">Ficha técnica</p>
            <dl className="info-list">
              {animal.info.map((it) => (
                <div key={it.label}>
                  <dt>{it.label}</dt>
                  <dd>{it.value}</dd>
                </div>
              ))}
            </dl>
          </motion.div>

          {animal.brasil && (
            <motion.div className="glass-card brasil" {...reveal}>
              <p className="eyebrow">🇧🇷 No Brasil</p>
              <p>{animal.brasil}</p>
            </motion.div>
          )}
        </div>
      </section>

      <Conservation status={animal.status} />

      <nav className="pager" aria-label="Outras espécies">
        {[
          { a: prev, dir: 'Anterior', arrow: '←' },
          { a: next, dir: 'Próxima', arrow: '→' },
        ].map(({ a, dir, arrow }) => (
          <motion.button
            key={dir}
            className={`pager-card ${dir === 'Próxima' ? 'next' : ''}`}
            style={{ '--accent': a.accent }}
            onClick={() => navigate(`animal/${a.id}`)}
            whileHover={{ y: -6 }}
            {...reveal}
          >
            <span className="eyebrow">
              {dir === 'Anterior' ? `${arrow} Espécie anterior` : `Próxima espécie ${arrow}`}
            </span>
            <span className="pager-name">
              {a.name} {a.epithet && <em>{a.epithet}</em>}
            </span>
            <span className="pager-creature">
              <Creature art={a.art} />
            </span>
          </motion.button>
        ))}
      </nav>

      <footer className="footer">
        <span>Abissal · projeto de estudo de frontend</span>
        <span>Use ← → para trocar de espécie · Esc para voltar</span>
      </footer>
    </main>
  )
}
