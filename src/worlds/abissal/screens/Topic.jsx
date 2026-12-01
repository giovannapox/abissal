import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { species } from '../data/animals'
import { topics } from '../data/topics'
import { Creature } from '../components/creatures'
import SplitText from '../../../core/components/SplitText'
import Counter from '../../../core/components/Counter'
import FactCard from '../components/FactCard'
import TopicArt from '../components/TopicArt'
import Descent from '../components/Descent'
import SizeCompare from '../components/SizeCompare'
import Stories from '../components/Stories'
import BrazilOcean from '../components/BrazilOcean'
import LiveNumbers from '../components/LiveNumbers'

const EASE = [0.2, 0.8, 0.2, 1]

const reveal = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 1, ease: EASE },
}

const bySpeciesId = Object.fromEntries(species.map((s) => [s.id, s]))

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

/* ---------- O oceano em números ---------- */

function OceanFacts({ topic }) {
  return (
    <section className="detail-section">
      <motion.div {...reveal}>
        <p className="eyebrow">Capítulo III · Você sabia?</p>
        <h3 className="section-title">
          Curiosidades <em>do mar</em>
        </h3>
      </motion.div>
      <div className="facts-grid">
        {topic.facts.map((f, i) => (
          <FactCard key={f.title} fact={f} index={i} />
        ))}
      </div>
    </section>
  )
}

/* ---------- Ameaças ---------- */

function Threats({ topic, navigate }) {
  return (
    <section className="detail-section">
      <motion.div {...reveal}>
        <p className="eyebrow">Capítulo II · Os riscos</p>
        <h3 className="section-title">
          O que ameaça <em>a vida marinha</em>
        </h3>
      </motion.div>
      <div className="threats-grid">
        {topic.threats.map((t, i) => (
          <motion.article
            key={t.title}
            className="threat-card"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.9, delay: (i % 3) * 0.1, ease: EASE }}
          >
            <span className="threat-index">{String(i + 1).padStart(2, '0')}</span>
            <h4 className="fact-title">{t.title}</h4>
            {t.stat && (
              <p className="threat-stat">
                {t.stat.prefix && <small className="pre">{t.stat.prefix}</small>}
                <Counter value={t.stat.value} />
                <small>{t.stat.unit}</small>
              </p>
            )}
            <p className="fact-text">{t.text}</p>
            <p className="zone-sub">Afeta, por exemplo</p>
            <div className="chips-row">
              {t.affects.map((id) => bySpeciesId[id] && <SpeciesChip key={id} s={bySpeciesId[id]} navigate={navigate} />)}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  )
}

/* ---------- Como ajudar ---------- */

const STORAGE_KEY = 'abissal:atitudes'

function loadPledges() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  } catch {
    return []
  }
}

function Help({ topic }) {
  const [done, setDone] = useState(loadPledges)
  const pct = done.length / topic.pledges.length

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(done))
    } catch {
      /* sem armazenamento: a lista vale só para esta visita */
    }
  }, [done])

  const toggle = (id) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]))

  return (
    <>
      <section className="detail-section help">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo II · Suas atitudes</p>
          <h3 className="section-title">
            O que você <em>pode fazer</em>
          </h3>
        </motion.div>

        <div className="help-layout">
          <ul className="pledges">
            {topic.pledges.map((p, i) => {
              const on = done.includes(p.id)
              return (
                <motion.li
                  key={p.id}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: i * 0.06, ease: EASE }}
                >
                  <button className={`pledge ${on ? 'is-on' : ''}`} onClick={() => toggle(p.id)} aria-pressed={on}>
                    <span className="pledge-box" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <motion.path
                          d="M5 12.5l4.5 4.5L19 7.5"
                          initial={false}
                          animate={{ pathLength: on ? 1 : 0 }}
                          transition={{ duration: 0.4 }}
                        />
                      </svg>
                    </span>
                    <span className="pledge-text">
                      <strong>{p.title}</strong>
                      <small>{p.text}</small>
                    </span>
                  </button>
                </motion.li>
              )
            })}
          </ul>

          <motion.aside className="porthole-wrap" {...reveal}>
            <div className="porthole">
              <motion.div className="porthole-water" animate={{ height: `${8 + pct * 92}%` }} transition={{ type: 'spring', stiffness: 60, damping: 14 }}>
                <svg viewBox="0 0 200 20" preserveAspectRatio="none">
                  <path d="M0 10c25-10 50 10 75 0s50-10 75 0 50 10 50 0v10H0z" />
                </svg>
              </motion.div>
              <div className="porthole-label">
                <strong>
                  {done.length}/{topic.pledges.length}
                </strong>
                <span>atitudes</span>
              </div>
            </div>
            <p className="porthole-msg">
              {pct === 1
                ? 'Oceano agradece! Você já faz tudo da lista. 🌊'
                : pct >= 0.5
                  ? 'Você já é um guardião do mar. Que tal mais uma?'
                  : 'Cada atitude marcada enche um pouco o oceano.'}
            </p>
          </motion.aside>
        </div>
      </section>

      <section className="detail-section">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo III · Quem cuida</p>
          <h3 className="section-title">
            Projetos <em>no Brasil</em>
          </h3>
        </motion.div>
        <div className="orgs-grid">
          {topic.orgs.map((o, i) => (
            <motion.article
              key={o.name}
              className="org-card"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }}
            >
              <span className="species-tagline">{o.focus}</span>
              <h4 className="fact-title">{o.name}</h4>
              <p className="fact-text">{o.text}</p>
            </motion.article>
          ))}
        </div>
      </section>
    </>
  )
}

/* ---------- Tela ---------- */

export default function Topic({ topic, navigate }) {
  const others = topics.filter((t) => t.id !== topic.id)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && navigate('explorar')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <main className="screen detail topic" style={{ '--accent': topic.accent, '--accent-soft': topic.accentSoft }}>
      <section className="detail-hero topic-hero">
        <div className="detail-glow" />
        <div className="detail-copy">
          <motion.button
            className="back"
            onClick={() => navigate('explorar')}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            ← Explorar
          </motion.button>
          <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <b>Além dos animais</b>
            <span>·</span>
            <span>{topic.tagline}</span>
          </motion.p>
          <h1 className="display display-detail">
            <SplitText text={topic.name} delay={0.4} />
            <br />
            <em>
              <SplitText text={topic.epithet} delay={0.7} stagger={0.03} />
            </em>
          </h1>
          <motion.p
            className="lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.9, ease: EASE }}
          >
            {topic.intro}
          </motion.p>
        </div>

        <motion.div
          className="topic-stage"
          initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="float">
            <TopicArt id={topic.id} />
          </div>
        </motion.div>

        {topic.stats && (
          <div className="stats-row">
            {topic.stats.map((s, i) => (
              <motion.div
                key={s.label}
                className="stat-box"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 + i * 0.1, duration: 0.8, ease: EASE }}
              >
                <span className="stat-label">{s.label}</span>
                <span className="stat-value">
                  {s.prefix && <small className="pre">{s.prefix}</small>}
                  <Counter value={s.value} decimals={s.decimals} delay={1.5 + i * 0.1} />
                  <small>{s.unit}</small>
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {topic.id === 'oceano' && <LiveNumbers />}
      {topic.id === 'oceano' && <OceanFacts topic={topic} />}
      {topic.id === 'zonas' && <Descent zones={topic.zones} navigate={navigate} />}
      {topic.id === 'ameacas' && <Threats topic={topic} navigate={navigate} />}
      {topic.id === 'como-ajudar' && <Help topic={topic} />}
      {topic.id === 'tamanhos' && <SizeCompare />}
      {topic.id === 'naufragios' && <Stories />}
      {topic.id === 'brasil' && <BrazilOcean navigate={navigate} />}

      <section className="detail-section">
        <motion.p className="eyebrow" {...reveal}>
          Continue explorando
        </motion.p>
        <div className="topic-next">
          {others.map((t) => (
            <motion.button
              key={t.id}
              className="topic-card"
              style={{ '--accent': t.accent }}
              onClick={() => navigate(`tema/${t.id}`)}
              whileHover={{ y: -6 }}
              {...reveal}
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

      <footer className="footer">
        <span>Abissal · projeto de estudo de frontend</span>
        <span>Esc para voltar</span>
      </footer>
    </main>
  )
}
