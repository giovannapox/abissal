import { useEffect, useRef } from 'react'

/** Céu noturno do portal: estrelas em profundidades diferentes que seguem o ponteiro, e uma estrela cadente de vez em quando. */
export default function Sky() {
  const ref = useRef(null)

  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    let w = 0
    let h = 0
    let stars = []
    let shot = null
    let nextShot = performance.now() + 2500
    let raf = 0

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      cv.width = w * d
      cv.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
      // z: 0 = longe (pequena, quase parada), 1 = perto (maior, mexe mais com o ponteiro)
      stars = Array.from({ length: Math.round((w * h) / 1700) }, () => {
        const z = Math.random() ** 2
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          r: 0.3 + z * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 1.4,
          gold: Math.random() < 0.1,
        }
      })
      if (calm) draw(0)
    }

    const draw = (t) => {
      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        const x = s.x - pointer.x * s.z * 50
        const y = s.y - pointer.y * s.z * 50
        const a = calm ? 0.7 : 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase + (t / 1000) * s.speed))
        ctx.fillStyle = s.gold ? `rgba(214, 180, 106, ${a})` : `rgba(237, 228, 207, ${a * 0.85})`
        ctx.beginPath()
        ctx.arc(x, y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (calm) return
      if (!shot && t > nextShot) shot = { x: w * (0.3 + Math.random() * 0.6), y: h * Math.random() * 0.45, t0: t }
      if (shot) {
        const p = (t - shot.t0) / 950
        if (p >= 1) {
          shot = null
          nextShot = t + 5000 + Math.random() * 7000
        } else {
          // Cai para baixo e para a esquerda; a cauda aponta para cima e para a direita.
          const x = shot.x - p * 280
          const y = shot.y + p * 140
          const g = ctx.createLinearGradient(x, y, x + 150, y - 75)
          g.addColorStop(0, `rgba(237, 228, 207, ${0.9 * (1 - p)})`)
          g.addColorStop(1, 'rgba(237, 228, 207, 0)')
          ctx.strokeStyle = g
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x + 150, y - 75)
          ctx.stroke()
        }
      }
      raf = requestAnimationFrame(draw)
    }

    const onMove = (e) => {
      pointer.tx = e.clientX / w - 0.5
      pointer.ty = e.clientY / h - 0.5
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    if (!calm) raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={ref} className="portal-sky" aria-hidden="true" />
}
