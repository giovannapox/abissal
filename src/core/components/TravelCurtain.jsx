import { useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const EASE = [0.65, 0, 0.35, 1]

/**
 * Cortina de viagem entre capítulos: abre em círculo a partir do ponto clicado, com a cor do destino,
 * anuncia o nome, troca o mundo por baixo e se dissolve revelando o novo capítulo.
 */
export default function TravelCurtain({ trip, onCovered, onDone }) {
  return <AnimatePresence onExitComplete={onDone}>{trip && <Cover key={trip.id} trip={trip} onCovered={onCovered} />}</AnimatePresence>
}

function Cover({ trip, onCovered }) {
  const covered = useRef(false)
  const at = `${trip.origin.x}px ${trip.origin.y}px`
  return (
    <motion.div
      className="od-curtain"
      style={{ '--c': trip.color, '--at': at }}
      initial={{ clipPath: `circle(0% at ${at})` }}
      animate={{ clipPath: `circle(150% at ${at})` }}
      exit={{ opacity: 0, transition: { duration: 0.9, ease: EASE } }}
      transition={{ duration: 1.1, ease: EASE }}
      onAnimationComplete={() => {
        if (covered.current) return
        covered.current = true
        onCovered()
      }}
      aria-live="polite"
    >
      <div className="od-curtain-stars" aria-hidden="true" />
      <motion.div
        className="od-curtain-label"
        initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, delay: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <span>{trip.verb}</span>
        <strong>{trip.label}</strong>
        {trip.chapter && <small>{trip.chapter}</small>}
      </motion.div>
    </motion.div>
  )
}
