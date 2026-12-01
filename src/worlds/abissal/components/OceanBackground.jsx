import { useEffect } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import ParticleCanvas from './ParticleCanvas'

export default function OceanBackground({ darkness = 0, accent = '#5fd4ff' }) {
  const mx = useMotionValue(-1000)
  const my = useMotionValue(-1000)
  const x = useSpring(mx, { stiffness: 80, damping: 20 })
  const y = useSpring(my, { stiffness: 80, damping: 20 })

  useEffect(() => {
    const onMove = (e) => {
      mx.set(e.clientX - 350)
      my.set(e.clientY - 350)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [mx, my])

  return (
    <div className="ocean" aria-hidden="true">
      <div className="ocean-gradient" />
      <motion.div
        className="ocean-accent"
        animate={{ background: `radial-gradient(60% 50% at 70% 45%, ${accent}22, transparent 70%)` }}
        transition={{ duration: 1.6 }}
      />
      <div className="ocean-rays">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} style={{ '--i': i }} />
        ))}
      </div>
      <div className="ocean-caustics" />
      <motion.div className="ocean-dark" animate={{ opacity: darkness }} transition={{ duration: 1.8, ease: 'easeInOut' }} />
      <ParticleCanvas />
      <motion.div className="ocean-cursor" style={{ x, y }} />
      <div className="ocean-vignette" />
    </div>
  )
}
