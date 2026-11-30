import { motion } from 'framer-motion'

const EASE = [0.2, 0.8, 0.2, 1]

/** Card de curiosidade: sonar pulsando com o número, título e texto sempre visíveis. */
export default function FactCard({ fact, index }) {
  return (
    <motion.article
      className="fact-card"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay: index * 0.12, ease: EASE }}
    >
      <span className="fact-glow" aria-hidden="true" />

      <div className="fact-top">
        <span className="fact-ping" aria-hidden="true">
          <span className="fact-ping-ring" />
          <span className="fact-ping-ring" />
          <span className="fact-ping-core">{String(index + 1).padStart(2, '0')}</span>
        </span>
        <span className="fact-kicker">Curiosidade</span>
      </div>

      <h4 className="fact-title">{fact.title}</h4>

      <motion.p
        className="fact-text"
        initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }}
        whileInView={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 1.1, delay: 0.3 + index * 0.12, ease: EASE }}
      >
        {fact.text}
      </motion.p>

      <span className="fact-line" aria-hidden="true" />
    </motion.article>
  )
}
