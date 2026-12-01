import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import * as THREE from 'three'
import { LEVELS, LEVEL_ORDER } from '../data/universe'
import { nf } from '../utils/format'

const EASE = [0.2, 0.8, 0.2, 1]
const LY_PER_S_IN_C = 31557600 // 1 ano-luz por segundo = 31,6 milhões de vezes a velocidade da luz

function formatLy(ly) {
  if (ly < 1) return 'menos de 1 ano-luz'
  if (ly < 1e6) return `${nf(ly)} anos-luz`
  if (ly < 1e9) return `${nf(ly / 1e6, ly < 1e7 ? 1 : 0)} milhões de anos-luz`
  return `${nf(ly / 1e9, 1)} bilhões de anos-luz`
}

function formatSpeed(lyPerS) {
  if (lyPerS < 1e-3) return 'parada'
  const c = lyPerS * LY_PER_S_IN_C
  const big = c >= 1e12 ? `${nf(c / 1e12, 0)} trilhões` : c >= 1e9 ? `${nf(c / 1e9, 0)} bilhões` : c >= 1e6 ? `${nf(c / 1e6, 0)} milhões` : nf(c)
  return `${big} × a luz`
}

// Textura redonda e macia para cada ponto (estrela ou galáxia).
function dotTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.25, 'rgba(255,255,255,0.6)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

/** Motor do voo: cena three.js, nave com inércia, piloto automático e rótulos que seguem os alvos. */
function createEngine(canvas, hud) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(60, 1, 0.02, 40000)
  const tex = dotTexture()
  let layers = []
  let level = null
  let targets = []

  // Estrelas de fundo: acompanham a nave, então parecem infinitamente longe.
  const bgGeo = new THREE.BufferGeometry()
  const bg = new Float32Array(3000 * 3)
  for (let i = 0; i < 3000; i++) {
    const th = Math.random() * Math.PI * 2
    const ph = Math.acos(2 * Math.random() - 1)
    bg[i * 3] = 30000 * Math.sin(ph) * Math.cos(th)
    bg[i * 3 + 1] = 30000 * Math.cos(ph)
    bg[i * 3 + 2] = 30000 * Math.sin(ph) * Math.sin(th)
  }
  bgGeo.setAttribute('position', new THREE.BufferAttribute(bg, 3))
  const background = new THREE.Points(bgGeo, new THREE.PointsMaterial({ size: 1.4, sizeAttenuation: false, color: 0x8f88b8, transparent: true, opacity: 0.6, depthWrite: false }))
  scene.add(background)

  const euler = new THREE.Euler(0, 0, 0, 'YXZ')
  const vel = new THREE.Vector3()
  const keys = new Set()
  let auto = null
  let boostScale = 1
  let lastPos = new THREE.Vector3()
  let speedUnits = 0
  let raf = 0
  let lastT = performance.now()
  let hudT = 0
  const labelEls = new Map()

  function lookAt(p) {
    camera.lookAt(p)
    euler.setFromQuaternion(camera.quaternion, 'YXZ')
  }

  function load(id) {
    for (const l of layers) {
      scene.remove(l)
      l.geometry.dispose()
      l.material.dispose()
    }
    level = { id, ...LEVELS[id], ...LEVELS[id].build() }
    layers = level.layers.map(({ positions, colors, size }) => {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      const mat = new THREE.PointsMaterial({ size, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })
      const pts = new THREE.Points(geo, mat)
      scene.add(pts)
      return pts
    })
    targets = level.targets.map((t) => ({ ...t, v: new THREE.Vector3(...t.at) }))
    camera.position.set(...level.start.pos)
    lookAt(new THREE.Vector3(...level.start.look))
    vel.set(0, 0, 0)
    auto = null
    boostScale = new THREE.Vector3(...level.start.pos).length() * 0.35
    lastPos.copy(camera.position)
    speedUnits = 0
    return targets
  }

  function flyTo(id) {
    const t = targets.find((x) => x.id === id)
    if (!t) return
    const away = camera.position.clone().sub(t.v)
    if (away.length() < t.radius * 0.5) away.set(0, 0.45, 1)
    const to = t.v.clone().add(away.normalize().multiplyScalar(t.radius * 3.2))
    const from = camera.position.clone()
    const q0 = camera.quaternion.clone()
    const m = new THREE.Matrix4().lookAt(to, t.v, new THREE.Vector3(0, 1, 0))
    const q1 = new THREE.Quaternion().setFromRotationMatrix(m)
    const dist = from.distanceTo(to)
    auto = { from, to, q0, q1, t: 0, dur: Math.min(1.6 + Math.log10(dist / t.radius + 1) * 0.9, 5) }
    vel.set(0, 0, 0)
  }

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  const tmp = new THREE.Vector3()
  const fwd = new THREE.Vector3()
  const right = new THREE.Vector3()
  const up = new THREE.Vector3()

  function frame(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05)
    lastT = now
    if (auto) {
      auto.t += dt / auto.dur
      const k = auto.t >= 1 ? 1 : auto.t < 0.5 ? 4 * auto.t ** 3 : 1 - (-2 * auto.t + 2) ** 3 / 2
      camera.position.lerpVectors(auto.from, auto.to, k)
      camera.quaternion.slerpQuaternions(auto.q0, auto.q1, Math.min(auto.t * 1.8, 1))
      euler.setFromQuaternion(camera.quaternion, 'YXZ')
      if (auto.t >= 1) auto = null
    } else {
      camera.quaternion.setFromEuler(euler)
      fwd.set(0, 0, -1).applyQuaternion(camera.quaternion)
      right.set(1, 0, 0).applyQuaternion(camera.quaternion)
      up.set(0, 1, 0).applyQuaternion(camera.quaternion)
      const acc = boostScale * (keys.has('shift') ? 4 : 1) * 1.6
      tmp.set(0, 0, 0)
      if (keys.has('w') || keys.has('arrowup')) tmp.add(fwd)
      if (keys.has('s') || keys.has('arrowdown')) tmp.sub(fwd)
      if (keys.has('d') || keys.has('arrowright')) tmp.add(right)
      if (keys.has('a') || keys.has('arrowleft')) tmp.sub(right)
      if (keys.has('e') || keys.has(' ')) tmp.add(up)
      if (keys.has('q')) tmp.sub(up)
      vel.addScaledVector(tmp, acc * dt)
      vel.multiplyScalar(Math.pow(0.18, dt)) // freio suave: a nave para sozinha
      camera.position.addScaledVector(vel, dt)
    }
    speedUnits = speedUnits * 0.85 + (camera.position.distanceTo(lastPos) / Math.max(dt, 1e-3)) * 0.15
    lastPos.copy(camera.position)
    background.position.copy(camera.position)

    renderer.render(scene, camera)

    // Rótulos dos alvos
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    for (const t of targets) {
      const el = labelEls.get(t.id)
      if (!el) continue
      tmp.copy(t.v).project(camera)
      const behind = tmp.z > 1
      const x = (tmp.x * 0.5 + 0.5) * w
      const y = (-tmp.y * 0.5 + 0.5) * h
      const visible = !behind && x > -40 && x < w + 40 && y > -40 && y < h + 40
      el.style.opacity = visible ? '1' : '0'
      el.style.pointerEvents = visible ? 'auto' : 'none'
      el.style.transform = `translate(${x}px, ${y}px)`
    }

    hudT += dt
    if (hudT > 0.12 && level) {
      hudT = 0
      const lyPerS = speedUnits * level.unitLy
      if (hud.speed.current) hud.speed.current.textContent = formatSpeed(lyPerS)
      const d = camera.position.distanceTo(tmp.set(...level.home))
      // Fora da borda do universo observável não existe "distância" que faça sentido: é uma vista de fora.
      if (hud.dist.current) hud.dist.current.textContent = level.edge && d > level.edge ? 'vista de fora do universo observável' : formatLy(d * level.unitLy)
      if (hud.warp.current) hud.warp.current.style.opacity = String(Math.min(Math.max((speedUnits / boostScale - 0.25) * 0.8, 0), 0.85))
    }
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return {
    load,
    flyTo,
    labelEls,
    keys,
    look(dx, dy) {
      if (auto) return
      euler.y -= dx * 0.0032
      euler.x = Math.min(Math.max(euler.x - dy * 0.0032, -1.5), 1.5)
    },
    push(amount) {
      auto = null
      fwd.set(0, 0, -1).applyQuaternion(camera.quaternion)
      vel.addScaledVector(fwd, amount * boostScale)
    },
    stopAuto() {
      auto = null
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      for (const l of layers) {
        l.geometry.dispose()
        l.material.dispose()
      }
      bgGeo.dispose()
      background.material.dispose()
      tex.dispose()
      renderer.dispose()
    },
  }
}

export default function Flight() {
  const canvas = useRef(null)
  const engine = useRef(null)
  const speed = useRef(null)
  const dist = useRef(null)
  const warp = useRef(null)
  const [level, setLevel] = useState('via-lactea')
  const [targets, setTargets] = useState([])
  const [sel, setSel] = useState(null)
  const [jump, setJump] = useState(null)
  const [error, setError] = useState(false)
  const engaged = useRef(false)

  useEffect(() => {
    try {
      engine.current = createEngine(canvas.current, { speed, dist, warp })
      setTargets(engine.current.load('via-lactea'))
    } catch {
      setError(true)
    }
    return () => engine.current?.dispose()
  }, [])

  // Teclado: só quando a pessoa está pilotando (clicou no espaço).
  useEffect(() => {
    const keyOf = (e) => (e.key === ' ' ? ' ' : e.key.toLowerCase())
    const down = (e) => {
      if (!engaged.current || !engine.current || /input|select|textarea/i.test(e.target.tagName)) return
      const k = keyOf(e)
      if (['w', 'a', 's', 'd', 'q', 'e', ' ', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault()
        engine.current.keys.add(k)
        engine.current.stopAuto()
      }
    }
    const up = (e) => engine.current?.keys.delete(keyOf(e))
    const blur = () => engine.current?.keys.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [])

  useEffect(() => {
    const el = canvas.current
    let drag = null
    const onDown = (e) => {
      engaged.current = true
      drag = { x: e.clientX, y: e.clientY }
      el.setPointerCapture(e.pointerId)
    }
    const onMove = (e) => {
      if (!drag) return
      engine.current?.look(e.clientX - drag.x, e.clientY - drag.y)
      drag = { x: e.clientX, y: e.clientY }
    }
    const onUp = () => {
      drag = null
    }
    const onWheel = (e) => {
      e.preventDefault()
      engine.current?.push(-e.deltaY * 0.004)
    }
    const outside = (e) => {
      if (!el.parentElement.contains(e.target)) engaged.current = false
    }
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('wheel', onWheel, { passive: false })
    document.addEventListener('pointerdown', outside)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('wheel', onWheel)
      document.removeEventListener('pointerdown', outside)
    }
  }, [])

  // Troca de escala: clarão de salto, e o novo cenário carrega no meio dele.
  const goLevel = useCallback((id, label) => {
    setSel(null)
    setJump({ id, label, k: Date.now() })
    setTimeout(() => {
      setLevel(id)
      setTargets(engine.current.load(id))
    }, 650)
    setTimeout(() => setJump(null), 1500)
  }, [])

  const L = LEVELS[level]
  const selected = targets.find((t) => t.id === sel)
  const parent = L.parent && LEVELS[L.parent]

  const flyTo = (id) => {
    setSel(id)
    engine.current?.flyTo(id)
  }

  return (
    <main className="cz-flight">
      <canvas ref={canvas} className="cz-flight-canvas" aria-label={`Vista da nave: ${L.name}`} />
      <div className="cz-flight-warp" ref={warp} aria-hidden="true" />
      <div className="cz-flight-frame" aria-hidden="true" />

      <div className="cz-flight-labels">
        {targets.map((t) => (
          <button
            key={`${level}-${t.id}`}
            ref={(el) => (el ? engine.current?.labelEls.set(t.id, el) : engine.current?.labelEls.delete(t.id))}
            className={`cz-flight-label ${sel === t.id ? 'is-on' : ''} ${t.id === 'sol' || t.id === 'local' || t.id === 'laniakea' || t.id === 'mw' ? 'is-home' : ''}`}
            onClick={() => flyTo(t.id)}
          >
            <i />
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      <div className="cz-flight-hud">
        <div className="cz-flight-top">
          <div>
            <span className="cz-eyebrow">Você está em</span>
            <AnimatePresence mode="wait">
              <motion.h1 key={level} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, ease: EASE }}>
                {L.name}
              </motion.h1>
            </AnimatePresence>
            <p>{L.scale}</p>
          </div>
          <dl className="cz-flight-read">
            <div>
              <dt>Distância da Terra</dt>
              <dd ref={dist}>—</dd>
            </div>
            <div>
              <dt>Velocidade</dt>
              <dd ref={speed}>parada</dd>
            </div>
          </dl>
        </div>

        <nav className="cz-flight-scale" aria-label="Escalas">
          {[...LEVEL_ORDER].reverse().map((id) => (
            <button key={id} className={id === level ? 'is-on' : ''} onClick={() => id !== level && goLevel(id, LEVELS[id].name)}>
              <i />
              {LEVELS[id].name}
            </button>
          ))}
          {level === 'andromeda' && (
            <button className="is-on">
              <i />
              Andrômeda
            </button>
          )}
        </nav>

        <div className="cz-flight-side">
          <span className="cz-eyebrow">Destinos</span>
          {targets.map((t) => (
            <button key={t.id} className={sel === t.id ? 'is-on' : ''} onClick={() => flyTo(t.id)}>
              {t.name}
            </button>
          ))}
          {parent && (
            <button className="cz-flight-out" onClick={() => goLevel(L.parent, parent.name)}>
              ⤢ Afastar até {parent.name}
            </button>
          )}
        </div>

        <AnimatePresence>
          {selected && (
            <motion.div key={selected.id} className="cz-flight-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.4, ease: EASE }}>
              <button className="cz-flight-close" onClick={() => setSel(null)} aria-label="Fechar">
                ×
              </button>
              <strong>{selected.name}</strong>
              <p>{selected.info}</p>
              {selected.enter && (
                <button className="cz-btn cz-btn-primary cz-btn-small" onClick={() => goLevel(selected.enter, LEVELS[selected.enter].name)}>
                  Entrar em {LEVELS[selected.enter].name} →
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="cz-flight-help">
          Arraste para olhar · <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> ou setas para voar · <kbd>Q</kbd> <kbd>E</kbd> descer e subir ·{' '}
          <kbd>Shift</kbd> turbo · rodinha do mouse para frente e para trás
        </p>
      </div>

      <AnimatePresence>
        {jump && (
          <motion.div key={jump.k} className="cz-flight-jump" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 1.5, times: [0, 0.35, 0.6, 1] }}>
            <span>Saltando para</span>
            <strong>{jump.label}</strong>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="cz-flight-error">
          <strong>Não deu para ligar a nave.</strong>
          <p>Este navegador não conseguiu usar gráficos 3D (WebGL). Tente atualizar o navegador ou abrir em outro.</p>
        </div>
      )}
    </main>
  )
}
