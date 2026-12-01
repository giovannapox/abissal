import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import StoryArt from './StoryArt'
import Counter from '../../../core/components/Counter'

/** Painel de tela cheia de um naufrágio ou mistério: ilustração e números à esquerda, história à direita. */
export default function StoryModal({ story, onClose }) {
  useEffect(() => {
    // Captura o Esc antes do atalho da página, que voltaria para o Explorar.
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const where = [story.depth && `−${story.depth.toLocaleString('pt-BR')} m`, story.place].filter(Boolean).join(' · ')

  return createPortal(
    <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="titanic-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={story.title}
        initial={{ y: 60, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 30, opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Fechar">
          ✕
        </button>

        <div className="titanic-visual">
          <motion.div
            className="titanic-art"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <StoryArt id={story.art} />
          </motion.div>
          <div className="titanic-heading">
            <p className="eyebrow">{story.tag ? `${story.tag} · ${story.place}` : where}</p>
            <h3>{story.title}</h3>
            <p className="titanic-sub">{story.subtitle}</p>
            <div className="titanic-stats">
              {story.stats.map((s) => (
                <div key={s.label}>
                  <span className="stat-label">{s.label}</span>
                  <span className="stat-value">
                    {s.prefix && <small className="pre">{s.prefix}</small>}
                    {s.plain ? s.value : <Counter value={s.value} decimals={s.decimals} duration={1.4} />}
                    {s.unit && <small>{s.unit}</small>}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="titanic-content">
          {story.timeline && (
            <>
              <p className="eyebrow">Linha do tempo</p>
              <ol className="timeline">
                {story.timeline.map((t, i) => (
                  <motion.li
                    key={t.when}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.08, duration: 0.6 }}
                  >
                    <span className="timeline-when">{t.when}</span>
                    <strong>{t.title}</strong>
                    <p>{t.text}</p>
                  </motion.li>
                ))}
              </ol>
            </>
          )}

          <p className="eyebrow">Curiosidades</p>
          <div className="titanic-facts">
            {story.facts.map((f, i) => (
              <motion.article
                key={f.title}
                className="titanic-fact"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.06 }}
              >
                <strong>{f.title}</strong>
                <p>{f.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
