import { useEffect, useRef } from 'react'
import { useAnimate } from 'framer-motion'

const EASE = [0.76, 0, 0.24, 1]

/**
 * Cortina de água que sobe cobrindo a tela, troca o conteúdo
 * por baixo dela e continua subindo para revelar a nova tela.
 */
export default function DiveCurtain({ curtain, verb, label, depth, onCovered, onDone }) {
  const [scope, animate] = useAnimate()
  const last = useRef({ verb, label, depth })
  if (curtain) last.current = { verb, label, depth }

  useEffect(() => {
    if (!curtain) return
    let cancelled = false
    const run = async () => {
      await animate(scope.current, { y: ['100%', '0%'] }, { duration: 0.75, ease: EASE })
      if (cancelled) return
      onCovered(curtain.to)
      await animate(scope.current, { y: ['0%', '-100%'] }, { duration: 0.85, ease: EASE, delay: 0.45 })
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
    <div className={`curtain ${curtain ? 'is-active' : ''}`} ref={scope} style={{ transform: 'translateY(100%)' }} aria-hidden="true">
      <svg className="curtain-wave" viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d="M0 120 L0 70 C 180 20 360 10 540 50 C 720 90 900 100 1080 60 C 1260 20 1350 30 1440 50 L1440 120 Z" fill="#06213d" opacity="0.55" />
        <path d="M0 120 L0 80 C 240 30 480 30 720 70 C 960 110 1200 100 1440 60 L1440 120 Z" fill="#041a33" />
      </svg>
      <div className="curtain-body">
        <div className="curtain-bubbles">
          {Array.from({ length: 22 }).map((_, i) => (
            <span
              key={i}
              style={{
                left: `${(i * 47) % 100}%`,
                width: 6 + ((i * 7) % 18),
                height: 6 + ((i * 7) % 18),
                animationDelay: `${(i % 7) * 0.09}s`,
                animationDuration: `${1.1 + (i % 5) * 0.25}s`,
              }}
            />
          ))}
        </div>
        <div className="curtain-label">
          <span className="eyebrow">{last.current.verb}</span>
          <strong>{last.current.label}</strong>
          <span className="curtain-depth">−{last.current.depth.toLocaleString('pt-BR')} m</span>
        </div>
      </div>
      <svg className="curtain-wave bottom" viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d="M0 0 L0 50 C 240 100 480 100 720 60 C 960 20 1200 20 1440 70 L1440 0 Z" fill="#020d1d" />
      </svg>
    </div>
  )
}
