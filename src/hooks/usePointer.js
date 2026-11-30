import { useEffect } from 'react'
import { useMotionValue, useSpring } from 'framer-motion'

/** Posição do ponteiro normalizada entre -1 e 1, suavizada com mola. */
export function usePointerParallax(config = { stiffness: 40, damping: 18 }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, config)
  const sy = useSpring(y, config)

  useEffect(() => {
    const onMove = (e) => {
      x.set((e.clientX / window.innerWidth - 0.5) * 2)
      y.set((e.clientY / window.innerHeight - 0.5) * 2)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [x, y])

  return { x: sx, y: sy }
}
