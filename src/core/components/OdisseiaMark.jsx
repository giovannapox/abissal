import { motion } from 'framer-motion'

const EASE = [0.2, 0.8, 0.2, 1]

/**
 * Símbolo da Odisseia: o "O" é um mundo, a linha que escapa dele é a rota e o ponto é o próximo destino.
 * Com `draw`, a rota se desenha e o ponto acende ao aparecer.
 */
export default function OdisseiaMark({ size = 32, draw = false, delay = 0 }) {
  return (
    <svg viewBox="0 0 64 60" width={size} height={size * (60 / 64)} aria-hidden="true">
      <motion.path
        d="M39 18.4 A18 18 0 1 0 48 34 C48.5 26 51 15.5 56 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        initial={draw ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2, delay, ease: EASE }}
      />
      <motion.circle
        cx="56"
        cy="9"
        r="3.6"
        fill="currentColor"
        initial={draw ? { scale: 0, opacity: 0 } : false}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, delay: delay + 1.8, ease: EASE }}
        style={{ transformOrigin: '56px 9px' }}
      />
      <circle cx="30" cy="34" r="6.5" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.4" />
    </svg>
  )
}
