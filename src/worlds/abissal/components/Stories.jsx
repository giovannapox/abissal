import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { findStory, mysteries, wrecks } from '../data/stories'
import StoryArt from './StoryArt'
import StoryModal from './StoryModal'

const EASE = [0.2, 0.8, 0.2, 1]
const RULER_MAX = 5000

const reveal = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 1, ease: EASE },
}

function StoryCard({ story, index, onOpen }) {
  return (
    <motion.button
      className="story-card"
      onClick={onOpen}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay: (index % 3) * 0.1, ease: EASE }}
      whileHover={{ y: -8 }}
    >
      <span className="story-card-art">
        <StoryArt id={story.art} />
      </span>
      <span className="story-card-body">
        <span className="story-badges">
          {story.brasil && <span className="badge">🇧🇷 Brasil</span>}
          {story.year && <span className="badge">{story.year}</span>}
          {story.depth && <span className="badge">−{story.depth.toLocaleString('pt-BR')} m</span>}
          {story.tag && <span className="badge">{story.tag}</span>}
        </span>
        <span className="story-title">{story.title}</span>
        <span className="story-sub">{story.subtitle}</span>
        <span className="species-cta">
          Ler a história <span>→</span>
        </span>
      </span>
    </motion.button>
  )
}

export default function Stories() {
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  const byDepth = [...wrecks].sort((a, b) => a.depth - b.depth)

  return (
    <>
      <section className="detail-section">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo II · Naufrágios</p>
          <h3 className="section-title">
            Histórias <em>no fundo do mar</em>
          </h3>
        </motion.div>

        <motion.div className="wreck-ruler" {...reveal}>
          <span className="wreck-ruler-line" />
          {byDepth.map((w, i) => (
            <button
              key={w.id}
              className={`wreck-pin ${i % 2 ? 'down' : 'up'}`}
              style={{ left: `${(w.depth / RULER_MAX) * 100}%` }}
              onClick={() => setOpen(w.id)}
            >
              <i />
              <span>
                {w.title}
                <small>−{w.depth.toLocaleString('pt-BR')} m</small>
              </span>
            </button>
          ))}
          <span className="wreck-ruler-end start">Superfície</span>
          <span className="wreck-ruler-end">−5.000 m</span>
        </motion.div>

        <div className="story-grid">
          {byDepth.map((w, i) => (
            <StoryCard key={w.id} story={w} index={i} onOpen={() => setOpen(w.id)} />
          ))}
        </div>
      </section>

      <section className="detail-section">
        <motion.div {...reveal}>
          <p className="eyebrow">Capítulo III · Mistérios</p>
          <h3 className="section-title">
            Lendas, sons <em>e fenômenos</em>
          </h3>
        </motion.div>
        <div className="story-grid">
          {mysteries.map((m, i) => (
            <StoryCard key={m.id} story={m} index={i} onOpen={() => setOpen(m.id)} />
          ))}
        </div>
      </section>

      <AnimatePresence>{open && <StoryModal story={findStory(open)} onClose={close} />}</AnimatePresence>
    </>
  )
}
