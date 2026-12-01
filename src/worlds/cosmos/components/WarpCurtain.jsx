import { useEffect, useRef } from 'react'
import { useAnimate } from 'framer-motion'
import { setWarp } from './Starfield'

const EASE = [0.65, 0, 0.35, 1]

// Riscos de luz saindo do centro, como num salto para o hiperespaço.
const STREAKS = Array.from({ length: 48 }, (_, i) => ({
  angle: (i / 48) * 360 + ((i * 37) % 7),
  delay: ((i * 13) % 10) * 0.035,
  length: 18 + ((i * 29) % 30),
}))

/**
 * Salto entre telas do Cosmos: as estrelas aceleram, a tela vira um túnel de luz com o destino escrito,
 * o conteúdo troca por baixo e o túnel se dissolve.
 */
export default function WarpCurtain({ curtain, verb, label, distance, onCovered, onDone }) {
  const [scope, animate] = useAnimate()
  const last = useRef({ verb, label, distance })
  if (curtain) last.current = { verb, label, distance }

  useEffect(() => {
    if (!curtain) return
    let cancelled = false
    const run = async () => {
      setWarp(2.2)
      await animate(scope.current, { opacity: [0, 1] }, { duration: 0.6, ease: EASE })
      if (cancelled) return
      onCovered(curtain.to)
      await new Promise((r) => setTimeout(r, 550))
      if (cancelled) return
      setWarp(0)
      await animate(scope.current, { opacity: [1, 0] }, { duration: 0.8, ease: EASE })
      if (cancelled) return
      onDone()
    }
    run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curtain])

  return (
    <div ref={scope} className={`cz-warp ${curtain ? 'is-active' : ''}`} style={{ opacity: 0 }} aria-hidden="true">
      <div className="cz-warp-tunnel">
        {STREAKS.map((s, i) => (
          <span
            key={i}
            style={{ '--a': `${s.angle}deg`, '--len': `${s.length}vmax`, animationDelay: `${s.delay}s` }}
          />
        ))}
      </div>
      <div className="cz-warp-label">
        <span>{last.current.verb}</span>
        <strong>{last.current.label}</strong>
        <small>{last.current.distance}</small>
      </div>
    </div>
  )
}
