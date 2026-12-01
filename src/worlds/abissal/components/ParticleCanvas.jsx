import { useEffect, useRef } from 'react'

/** "Neve marinha" descendo e bolhas subindo, desenhadas em canvas. */
export default function ParticleCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let raf = 0
    let snow = []
    let bubbles = []

    const rand = (a, b) => a + Math.random() * (b - a)

    const makeSnow = (anywhere) => ({
      x: rand(0, w),
      y: anywhere ? rand(0, h) : -5,
      r: rand(0.4, 1.7),
      vy: rand(0.08, 0.32),
      vx: rand(-0.08, 0.08),
      a: rand(0.12, 0.5),
      t: rand(0, Math.PI * 2),
    })

    const makeBubble = (anywhere) => ({
      x: rand(0, w),
      y: anywhere ? rand(0, h) : h + 10,
      r: rand(1.2, 5.5),
      vy: rand(0.35, 1.2),
      t: rand(0, Math.PI * 2),
      wob: rand(0.2, 0.8),
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      snow = Array.from({ length: Math.round((w * h) / 7000) }, () => makeSnow(true))
      bubbles = Array.from({ length: Math.round(w / 45) }, () => makeBubble(true))
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)

      for (const p of snow) {
        p.t += 0.01
        p.y += p.vy
        p.x += p.vx + Math.sin(p.t) * 0.1
        if (p.y > h + 5) Object.assign(p, makeSnow(false))
        ctx.globalAlpha = p.a
        ctx.fillStyle = '#cfe9ff'
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

      for (const b of bubbles) {
        b.t += 0.03
        b.y -= b.vy
        b.x += Math.sin(b.t) * b.wob
        if (b.y < -10) Object.assign(b, makeBubble(false))
        ctx.globalAlpha = 0.45
        ctx.strokeStyle = '#bfeaff'
        ctx.lineWidth = 0.8
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = 0.6
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      if (!reduced) raf = requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="particles" aria-hidden="true" />
}
