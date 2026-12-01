import { useEffect, useRef } from 'react'

// Velocidade pedida de fora (Viagem, cortina de salto). O céu acelera e freia suavemente até ela.
let warpTarget = 0
export const setWarp = (v) => {
  warpTarget = Math.max(0, v)
}

/**
 * Céu em 3D: estrelas vêm na direção da câmera. Parado, quase não se mexe; em velocidade, as estrelas
 * viram riscos que saem do centro. O centro de fuga segue o ponteiro de leve.
 */
export default function Starfield() {
  const ref = useRef(null)

  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tints = ['#f3ecff', '#f3ecff', '#f3ecff', '#cbb8ff', '#ffe8b0', '#bfe3ff']
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    let w = 0
    let h = 0
    let stars = []
    let speed = 0.015
    let last = performance.now()
    let raf = 0

    const spawn = (s, far) => {
      s.x = (Math.random() * 2 - 1) * 1.2
      s.y = (Math.random() * 2 - 1) * 1.2
      s.z = far ? 1 : 0.05 + Math.random() * 0.95
      s.pz = s.z
      s.tint = tints[(Math.random() * tints.length) | 0]
      return s
    }

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      cv.width = w * d
      cv.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
      stars = Array.from({ length: Math.round((w * h) / 2600) }, () => spawn({}, false))
      if (calm) frame(performance.now())
    }

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      speed += (0.015 + warpTarget - speed) * Math.min(1, dt * 3)
      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04
      const cx = w / 2 - pointer.x * 60
      const cy = h / 2 - pointer.y * 60
      const scale = Math.max(w, h) * 0.5

      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'
      for (const s of stars) {
        s.pz = s.z
        if (!calm) s.z -= speed * dt
        if (s.z <= 0.02) {
          spawn(s, true)
          continue
        }
        const x = cx + (s.x / s.z) * scale
        const y = cy + (s.y / s.z) * scale
        if (x < -50 || x > w + 50 || y < -50 || y > h + 50) {
          spawn(s, true)
          continue
        }
        const near = 1 - s.z
        const size = 0.3 + near * 1.8
        ctx.globalAlpha = Math.min(1, 0.25 + near)
        ctx.strokeStyle = s.tint
        ctx.fillStyle = s.tint
        if (speed > 0.12) {
          // Rastro: de onde a estrela estava um instante antes até onde está agora.
          const tail = Math.min(s.pz + speed * 0.06, 1)
          const px = cx + (s.x / tail) * scale
          const py = cy + (s.y / tail) * scale
          ctx.lineWidth = size
          ctx.beginPath()
          ctx.moveTo(px, py)
          ctx.lineTo(x, y)
          ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.arc(x, y, size, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      if (!calm) raf = requestAnimationFrame(frame)
    }

    const onMove = (e) => {
      pointer.tx = e.clientX / w - 0.5
      pointer.ty = e.clientY / h - 0.5
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    if (!calm) raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      warpTarget = 0
    }
  }, [])

  return (
    <div className="cz-sky" aria-hidden="true">
      <div className="cz-nebula" />
      <canvas ref={ref} />
    </div>
  )
}
