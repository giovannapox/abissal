import { motion } from 'framer-motion'

// Separa por grafema, para que letras acentuadas (ex.: "ê") nunca se partam em duas.
const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('pt-BR', { granularity: 'grapheme' }) : null
const graphemes = (word) => (segmenter ? [...segmenter.segment(word)].map((s) => s.segment) : [...word])

/** Revela o texto letra a letra, subindo do fundo. */
export default function SplitText({ text, delay = 0, stagger = 0.035, className = '' }) {
  const words = text.normalize('NFC').split(' ')
  let offset = 0
  return (
    <span className={`split ${className}`} aria-label={text}>
      {words.map((word, wi) => {
        const chars = graphemes(word)
        const start = offset
        offset += chars.length + 1
        return (
          <span className="split-word" key={wi} aria-hidden="true">
            {chars.map((ch, ci) => (
              <motion.span
                key={ci}
                className="split-char"
                initial={{ y: '0.6em', opacity: 0, rotate: 6, filter: 'blur(8px)' }}
                animate={{ y: '0em', opacity: 1, rotate: 0, filter: 'blur(0px)' }}
                transition={{ delay: delay + (start + ci) * stagger, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {ch}
              </motion.span>
            ))}
            {wi < words.length - 1 && ' '}
          </span>
        )
      })}
    </span>
  )
}
