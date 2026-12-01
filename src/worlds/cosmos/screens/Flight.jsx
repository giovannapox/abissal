import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import * as THREE from 'three'
import { LEVELS, LEVEL_ORDER } from '../data/universe'
import { equatorial } from '../data/spaceScenes'
import { STARS as SKY_STARS } from '../data/sky'
import { cloudTexture, dotTexture, glowTexture, ringTexture, surfaceTexture } from '../components/space/textures'
import { nf } from '../utils/format'
import { rng } from '../utils/sky'

const EASE = [0.2, 0.8, 0.2, 1]
const LY_PER_S_IN_C = 31557600 // 1 ano-luz por segundo = 31,6 milhões de vezes a velocidade da luz
const NEAR = ['sistema-solar', 'vizinhanca']

function formatLy(ly) {
  if (ly < 1) return 'menos de 1 ano-luz'
  if (ly < 1e6) return `${nf(ly)} anos-luz`
  if (ly < 1e9) return `${nf(ly / 1e6, ly < 1e7 ? 1 : 0)} milhões de anos-luz`
  return `${nf(ly / 1e9, 1)} bilhões de anos-luz`
}

function formatSpeed(lyPerS) {
  const c = lyPerS * LY_PER_S_IN_C
  if (c < 1) return 'parada'
  const big = c >= 1e12 ? `${nf(c / 1e12, 0)} trilhões` : c >= 1e9 ? `${nf(c / 1e9, 0)} bilhões` : c >= 1e6 ? `${nf(c / 1e6, 0)} milhões` : nf(c)
  return `${big} × a luz`
}

/* ---------- Peças da cena ---------- */

// Céu de fundo: as estrelas brilhantes de verdade (nas direções reais) e um véu de estrelas fracas.
function makeSky(tex) {
  const pos = []
  const col = []
  for (const [, ra, dec, mag] of SKY_STARS) {
    pos.push(...equatorial(ra, dec, 20000))
    const k = Math.min(1, 0.35 + (2.5 - mag) * 0.25)
    col.push(k, k, k * 1.05)
  }
  const r = rng(8)
  for (let i = 0; i < 3500; i++) {
    pos.push(...equatorial(r() * 24, Math.asin(r() * 2 - 1) * (180 / Math.PI), 20000))
    const k = 0.12 + r() * 0.3
    col.push(k, k * 0.97, k * 1.1)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.6, sizeAttenuation: false, map: tex, vertexColors: true, transparent: true, depthWrite: false }))
}

// Poeira que passa pela nave: riscos que esticam com a velocidade e dão a sensação de movimento.
function makeDust(n) {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3))
  const mat = new THREE.LineBasicMaterial({ color: 0xc9bfff, transparent: true, opacity: 0, depthWrite: false })
  const lines = new THREE.LineSegments(geo, mat)
  lines.frustumCulled = false
  return { lines, pts: Array.from({ length: n }, () => new THREE.Vector3(Infinity, 0, 0)) }
}

function makeBody(b, disposables) {
  const group = new THREE.Group()
  const keep = (x) => (disposables.push(x), x)
  const tex = keep(surfaceTexture(b.id, b.art))
  const seg = b.kind === 'moon' ? 32 : 64
  const geo = keep(new THREE.SphereGeometry(b.size, seg, seg / 2))
  let mesh
  if (b.kind === 'sun' || b.kind === 'star') {
    mesh = new THREE.Mesh(geo, keep(new THREE.MeshBasicMaterial({ map: tex })))
    const glow = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(glowTexture(b.glow || b.art.glow || '#ffffff')), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 })))
    glow.scale.setScalar(b.size * (b.kind === 'sun' ? 5 : 6))
    group.add(glow)
  } else {
    mesh = new THREE.Mesh(geo, keep(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0 })))
    if (b.art.clouds) {
      const clouds = new THREE.Mesh(keep(new THREE.SphereGeometry(b.size * 1.02, 64, 32)), keep(new THREE.MeshStandardMaterial({ map: keep(cloudTexture(b.id, b.art.clouds)), transparent: true, depthWrite: false })))
      mesh.add(clouds)
      mesh.userData.clouds = clouds
    }
    if (b.art.squash) mesh.scale.y = b.art.squash
  }
  mesh.rotation.z = 0.2
  mesh.userData.spin = (2 * Math.PI) / ((b.art.spin || 60) * 1.5)
  group.add(mesh)

  if (b.art.rings) {
    const list = b.art.rings.list
    const inner = Math.min(...list.map(([r, w]) => r - w / 2))
    const outer = Math.max(...list.map(([r, w]) => r + w / 2))
    const ringGeo = keep(new THREE.RingGeometry((b.size * inner) / 60, (b.size * outer) / 60, 128, 1))
    // UV radial: u vai da borda de dentro à de fora, para a faixa de cores seguir o raio.
    const uv = ringGeo.attributes.uv
    const p = ringGeo.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      uv.setXY(i, (v.length() - (b.size * inner) / 60) / ((b.size * (outer - inner)) / 60), 0.5)
    }
    const ring = new THREE.Mesh(ringGeo, keep(new THREE.MeshStandardMaterial({ map: keep(ringTexture(b.art.rings, inner, outer)), side: THREE.DoubleSide, transparent: true, roughness: 1, depthWrite: false })))
    ring.rotation.x = -Math.PI / 2 + 0.12
    ring.rotation.y = ((b.art.rings.tilt || 0) * Math.PI) / 180
    group.add(ring)
  }
  return { group, mesh }
}

/* ---------- Motor ---------- */

function createEngine(canvas, hud) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(55, 1, 0.01, 60000)
  const dot = dotTexture()
  const sky = makeSky(dot)
  scene.add(sky)
  const dust = makeDust(700)
  scene.add(dust.lines)

  let world = new THREE.Group()
  scene.add(world)
  let disposables = []
  let level = null
  let targets = []
  let movers = []
  let exiting = false

  const euler = new THREE.Euler(0, 0, 0, 'YXZ')
  const vel = new THREE.Vector3()
  const keys = new Set()
  let mode = { kind: 'free' }
  const lastPos = new THREE.Vector3()
  const frameVel = new THREE.Vector3()
  let speedUnits = 0
  let raf = 0
  let lastT = performance.now()
  let hudT = 0
  const labelEls = new Map()

  const tmp = new THREE.Vector3()
  const tmp2 = new THREE.Vector3()
  const fwd = new THREE.Vector3()
  const right = new THREE.Vector3()
  const up = new THREE.Vector3()
  const m4 = new THREE.Matrix4()
  const Y = new THREE.Vector3(0, 1, 0)

  const posOf = (t, out) => (t.obj ? t.obj.getWorldPosition(out) : out.copy(t.at))

  function clearWorld() {
    scene.remove(world)
    for (const d of disposables) d.dispose?.()
    disposables = []
    world = new THREE.Group()
    scene.add(world)
    movers = []
  }

  function load(id, arriving) {
    clearWorld()
    level = { id, ...LEVELS[id], ...LEVELS[id].build() }
    sky.visible = NEAR.includes(id)
    const objById = {}

    for (const layer of level.layers || []) {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(layer.positions, 3))
      geo.setAttribute('color', new THREE.BufferAttribute(layer.colors, 3))
      const mat = new THREE.PointsMaterial({ size: layer.size, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
      disposables.push(geo, mat)
      world.add(new THREE.Points(geo, mat))
    }

    if (level.bodies) {
      if (id === 'sistema-solar') {
        world.add(new THREE.AmbientLight(0xffffff, 0.12))
        world.add(new THREE.PointLight(0xfff2dd, 2.6, 0, 0))
      }
      for (const r of level.orbits || []) {
        const pts = Array.from({ length: 257 }, (_, i) => new THREE.Vector3(Math.cos((i / 256) * Math.PI * 2) * r, 0, Math.sin((i / 256) * Math.PI * 2) * r))
        const geo = new THREE.BufferGeometry().setFromPoints(pts)
        const mat = new THREE.LineBasicMaterial({ color: 0x8a78d8, transparent: true, opacity: 0.22 })
        disposables.push(geo, mat)
        world.add(new THREE.Line(geo, mat))
      }
      for (const b of level.bodies) {
        const { group, mesh } = makeBody(b, disposables)
        if (b.kind === 'moon') {
          const pivot = new THREE.Object3D()
          pivot.rotation.y = b.phase
          group.position.x = b.orbit
          pivot.add(group)
          objById[b.parent].group.add(pivot)
          movers.push({ pivot, speed: (2 * Math.PI) / b.period })
        } else {
          group.position.set(...b.pos)
          world.add(group)
        }
        movers.push({ mesh })
        objById[b.id] = { group, mesh }
      }
    }

    targets = level.targets.map((t) => ({ ...t, obj: objById[t.id]?.mesh, at: t.at ? new THREE.Vector3(...t.at) : null }))
    const start = arriving && level.arrive ? level.arrive : level.start
    camera.position.set(...start.pos)
    camera.lookAt(tmp.set(...start.look))
    euler.setFromQuaternion(camera.quaternion, 'YXZ')
    vel.set(0, 0, 0)
    mode = { kind: 'free' }
    lastPos.copy(camera.position)
    speedUnits = 0
    exiting = false
    for (const p of dust.pts) p.set(Infinity, 0, 0)
    return targets
  }

  function flyTo(id) {
    const t = targets.find((x) => x.id === id)
    if (!t) return
    const P = posOf(t, new THREE.Vector3())
    const dir = camera.position.clone().sub(P)
    if (dir.length() < t.radius * 1.2) dir.set(0.3, 0.35, 1)
    dir.normalize()
    // Chega um pouco de cima e de lado, para ver o astro iluminado.
    dir.y = Math.max(dir.y, 0.25)
    dir.normalize()
    const dist = camera.position.distanceTo(P)
    mode = {
      kind: 'auto',
      t: 0,
      target: t,
      from: camera.position.clone(),
      q0: camera.quaternion.clone(),
      dir,
      stand: t.radius * (t.obj ? 3.4 : 3.2),
      dur: Math.min(1.8 + Math.log10(dist / t.radius + 1) * 0.8, 5),
    }
    vel.set(0, 0, 0)
  }

  function orbit(t) {
    const P = posOf(t, new THREE.Vector3())
    const off = camera.position.clone().sub(P)
    const s = new THREE.Spherical().setFromVector3(off)
    mode = { kind: 'orbit', target: t, radius: s.radius, phi: s.phi, theta: s.theta }
    hud.onArrive?.(t.id)
  }

  function freeFlight() {
    if (mode.kind === 'free') return
    euler.setFromQuaternion(camera.quaternion, 'YXZ')
    mode = { kind: 'free' }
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

  function frame(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05)
    lastT = now
    for (const m of movers) {
      if (m.pivot) m.pivot.rotation.y += m.speed * dt
      if (m.mesh) {
        m.mesh.rotation.y += m.mesh.userData.spin * dt
        if (m.mesh.userData.clouds) m.mesh.userData.clouds.rotation.y += m.mesh.userData.spin * dt * 0.3
      }
    }

    if (mode.kind === 'auto') {
      mode.t += dt / mode.dur
      const k = mode.t >= 1 ? 1 : mode.t < 0.5 ? 4 * mode.t ** 3 : 1 - (-2 * mode.t + 2) ** 3 / 2
      const P = posOf(mode.target, tmp)
      tmp2.copy(P).addScaledVector(mode.dir, mode.stand)
      camera.position.lerpVectors(mode.from, tmp2, k)
      m4.lookAt(camera.position, P, Y)
      const q1 = new THREE.Quaternion().setFromRotationMatrix(m4)
      camera.quaternion.slerpQuaternions(mode.q0, q1, Math.min(mode.t * 1.7, 1))
      if (mode.t >= 1) orbit(mode.target)
    } else if (mode.kind === 'orbit') {
      if (!mode.dragging) mode.theta += dt * 0.06
      const P = posOf(mode.target, tmp)
      tmp2.setFromSphericalCoords(mode.radius, mode.phi, mode.theta)
      camera.position.copy(P).add(tmp2)
      camera.lookAt(P)
    } else {
      camera.quaternion.setFromEuler(euler)
      fwd.set(0, 0, -1).applyQuaternion(camera.quaternion)
      right.set(1, 0, 0).applyQuaternion(camera.quaternion)
      up.set(0, 1, 0).applyQuaternion(camera.quaternion)
      const acc = level.speed * (keys.has('shift') ? 4 : 1) * 1.8
      tmp.set(0, 0, 0)
      if (keys.has('w') || keys.has('arrowup')) tmp.add(fwd)
      if (keys.has('s') || keys.has('arrowdown')) tmp.sub(fwd)
      if (keys.has('d') || keys.has('arrowright')) tmp.add(right)
      if (keys.has('a') || keys.has('arrowleft')) tmp.sub(right)
      if (keys.has('e') || keys.has(' ')) tmp.add(up)
      if (keys.has('q')) tmp.sub(up)
      vel.addScaledVector(tmp, acc * dt)
      vel.multiplyScalar(Math.pow(0.2, dt)) // freio suave: a nave para sozinha
      camera.position.addScaledVector(vel, dt)
      // Voou para longe o bastante: sai para a escala de cima.
      if (!exiting && level.exitRadius && level.parent && camera.position.length() > level.exitRadius) {
        exiting = true
        hud.onExit?.(level.parent)
      }
    }

    frameVel.copy(camera.position).sub(lastPos).divideScalar(Math.max(dt, 1e-3))
    speedUnits = speedUnits * 0.85 + frameVel.length() * 0.15
    lastPos.copy(camera.position)
    sky.position.copy(camera.position)

    // Poeira: mantém os grãos num cubo em volta da nave e estica cada um na direção do movimento.
    const S = level.speed * 2.5
    const arr = dust.lines.geometry.attributes.position.array
    const stretch = Math.min(speedUnits / level.speed, 3) * 0.06
    dust.pts.forEach((p, i) => {
      if (Math.abs(p.x - camera.position.x) > S || Math.abs(p.y - camera.position.y) > S || Math.abs(p.z - camera.position.z) > S) {
        p.set(camera.position.x + (Math.random() * 2 - 1) * S, camera.position.y + (Math.random() * 2 - 1) * S, camera.position.z + (Math.random() * 2 - 1) * S)
      }
      arr[i * 6] = p.x
      arr[i * 6 + 1] = p.y
      arr[i * 6 + 2] = p.z
      arr[i * 6 + 3] = p.x - frameVel.x * stretch * 0.5
      arr[i * 6 + 4] = p.y - frameVel.y * stretch * 0.5
      arr[i * 6 + 5] = p.z - frameVel.z * stretch * 0.5
    })
    dust.lines.geometry.attributes.position.needsUpdate = true
    dust.lines.material.opacity = Math.min(Math.max(speedUnits / level.speed - 0.15, 0) * 0.5, 0.6)

    renderer.render(scene, camera)

    // Rótulos dos alvos. Luas só aparecem quando a nave está perto do planeta delas.
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    for (const t of targets) {
      const el = labelEls.get(t.id)
      if (!el) continue
      const P = posOf(t, tmp)
      let show = true
      if (t.parent) {
        const parent = targets.find((x) => x.id === t.parent)
        show = parent && camera.position.distanceTo(posOf(parent, tmp2)) < parent.radius * 30
      }
      tmp.copy(P).project(camera)
      const x = (tmp.x * 0.5 + 0.5) * w
      const y = (-tmp.y * 0.5 + 0.5) * h
      const visible = show && tmp.z < 1 && x > -40 && x < w + 40 && y > -40 && y < h + 40
      el.style.opacity = visible ? '1' : '0'
      el.style.pointerEvents = visible ? 'auto' : 'none'
      el.style.transform = `translate(${x}px, ${y}px)`
    }

    hudT += dt
    if (hudT > 0.12 && level) {
      hudT = 0
      if (hud.dist.current) {
        hud.dist.current.textContent = level.distance
          ? mode.kind === 'orbit' && mode.target.where
            ? mode.target.where
            : level.distance(camera.position.length())
          : level.edge && camera.position.length() > level.edge
            ? 'vista de fora do universo observável'
            : formatLy(camera.position.distanceTo(tmp.set(...level.home)) * level.unitLy)
      }
      if (hud.status.current) {
        hud.status.current.textContent =
          mode.kind === 'orbit'
            ? `Em órbita: ${mode.target.name}`
            : mode.kind === 'auto'
              ? `Indo para ${mode.target.name}`
              : level.unitLy
                ? formatSpeed(speedUnits * level.unitLy)
                : speedUnits < 0.05
                  ? 'Parada'
                  : 'Voando'
      }
    }
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return {
    load,
    flyTo,
    labelEls,
    keys,
    freeFlight,
    look(dx, dy) {
      if (mode.kind === 'orbit') {
        mode.theta -= dx * 0.005
        mode.phi = Math.min(Math.max(mode.phi - dy * 0.005, 0.15), Math.PI - 0.15)
        return
      }
      if (mode.kind === 'auto') return
      euler.y -= dx * 0.003
      euler.x = Math.min(Math.max(euler.x - dy * 0.003, -1.5), 1.5)
    },
    dragging(on) {
      if (mode.kind === 'orbit') mode.dragging = on
    },
    wheel(delta) {
      if (mode.kind === 'orbit') {
        const t = mode.target
        mode.radius = Math.min(Math.max(mode.radius * (1 + delta * 0.0012), t.radius * 1.5), t.radius * 60)
        return
      }
      if (mode.kind === 'auto') return
      fwd.set(0, 0, -1).applyQuaternion(camera.quaternion)
      vel.addScaledVector(fwd, -delta * 0.004 * level.speed)
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      clearWorld()
      sky.geometry.dispose()
      sky.material.dispose()
      dust.lines.geometry.dispose()
      dust.lines.material.dispose()
      dot.dispose()
      renderer.dispose()
    },
  }
}

/* ---------- Tela ---------- */

function loadVisited() {
  try {
    return new Set(JSON.parse(localStorage.getItem('odisseia.cosmos.visitados') || '[]'))
  } catch {
    return new Set()
  }
}

export default function Flight({ navigate }) {
  const canvas = useRef(null)
  const engine = useRef(null)
  const dist = useRef(null)
  const status = useRef(null)
  const [level, setLevel] = useState('sistema-solar')
  const [targets, setTargets] = useState([])
  const [sel, setSel] = useState(null)
  const [jump, setJump] = useState(null)
  const [error, setError] = useState(false)
  const [visited, setVisited] = useState(loadVisited)
  const engaged = useRef(false)
  const busy = useRef(false)

  const goLevel = useCallback((id, arriving = false) => {
    if (busy.current) return
    busy.current = true
    setSel(null)
    setJump({ label: LEVELS[id].name, k: Date.now() })
    setTimeout(() => {
      setLevel(id)
      setTargets(engine.current.load(id, arriving))
    }, 650)
    setTimeout(() => {
      setJump(null)
      busy.current = false
    }, 1500)
  }, [])

  useEffect(() => {
    try {
      engine.current = createEngine(canvas.current, {
        dist,
        status,
        onExit: (parent) => goLevel(parent, true),
        onArrive: (id) => {
          setSel(id)
          setVisited((v) => {
            if (v.has(id)) return v
            const n = new Set(v).add(id)
            try {
              localStorage.setItem('odisseia.cosmos.visitados', JSON.stringify([...n]))
            } catch {
              /* sem armazenamento: o diário vale só nesta visita */
            }
            return n
          })
        },
      })
      setTargets(engine.current.load('sistema-solar'))
    } catch {
      setError(true)
    }
    return () => engine.current?.dispose()
  }, [goLevel])

  // Teclado: só quando a pessoa está pilotando (clicou no espaço).
  useEffect(() => {
    const keyOf = (e) => (e.key === ' ' ? ' ' : e.key.toLowerCase())
    const FLY = ['w', 'a', 's', 'd', 'q', 'e', ' ', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']
    const down = (e) => {
      if (!engaged.current || !engine.current || /input|select|textarea/i.test(e.target.tagName)) return
      const k = keyOf(e)
      if (!FLY.includes(k)) return
      e.preventDefault()
      if (k !== 'shift') engine.current.freeFlight()
      engine.current.keys.add(k)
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
    // Dedos na tela: um dedo olha/gira; dois dedos fazem pinça (como a rodinha do mouse).
    const fingers = new Map()
    let pinch = 0
    const spread = () => {
      const [a, b] = [...fingers.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    const onDown = (e) => {
      engaged.current = true
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (fingers.size === 2) {
        pinch = spread()
        drag = null
      } else {
        drag = { x: e.clientX, y: e.clientY }
      }
      engine.current?.dragging(true)
      el.setPointerCapture(e.pointerId)
    }
    const onMove = (e) => {
      if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (fingers.size === 2) {
        const d = spread()
        engine.current?.wheel((pinch - d) * 3)
        pinch = d
        return
      }
      if (!drag) return
      engine.current?.look(e.clientX - drag.x, e.clientY - drag.y)
      drag = { x: e.clientX, y: e.clientY }
    }
    const onUp = (e) => {
      fingers.delete(e.pointerId)
      drag = null
      if (!fingers.size) engine.current?.dragging(false)
    }
    const onWheel = (e) => {
      e.preventDefault()
      engine.current?.wheel(e.deltaY)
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

  const L = LEVELS[level]
  const selected = targets.find((t) => t.id === sel)
  const parent = L.parent && LEVELS[L.parent]
  const list = targets.filter((t) => !t.parent)

  const flyTo = (id) => {
    engaged.current = true
    setSel(id)
    engine.current?.flyTo(id)
  }

  return (
    <main className="cz-flight">
      <canvas ref={canvas} className="cz-flight-canvas" aria-label={`Vista da nave: ${L.name}`} />
      <div className="cz-flight-frame" aria-hidden="true" />

      <div className="cz-flight-labels">
        {targets.map((t) => (
          <button
            key={`${level}-${t.id}`}
            ref={(el) => (el ? engine.current?.labelEls.set(t.id, el) : engine.current?.labelEls.delete(t.id))}
            className={`cz-flight-label ${sel === t.id ? 'is-on' : ''} ${t.home ? 'is-home' : ''} ${t.parent ? 'is-moon' : ''} ${visited.has(t.id) ? 'is-seen' : ''}`}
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
              <dt>{NEAR.includes(level) ? 'Onde a nave está' : 'Distância da Terra'}</dt>
              <dd ref={dist}>—</dd>
            </div>
            <div>
              <dt>Nave</dt>
              <dd ref={status}>Parada</dd>
            </div>
            <div>
              <dt>Diário de bordo</dt>
              <dd>
                {visited.size} {visited.size === 1 ? 'lugar visitado' : 'lugares visitados'}
              </dd>
            </div>
          </dl>
        </div>

        <nav className="cz-flight-scale" aria-label="Escalas">
          {[...LEVEL_ORDER].reverse().map((id) => (
            <button key={id} className={id === level ? 'is-on' : ''} onClick={() => id !== level && goLevel(id, id === L.parent)}>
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
          <div className="cz-flight-dests">
            {list.map((t) => (
              <button key={t.id} className={`${sel === t.id ? 'is-on' : ''} ${visited.has(t.id) ? 'is-seen' : ''}`} onClick={() => flyTo(t.id)}>
                {t.name}
              </button>
            ))}
          </div>
          {parent && (
            <button className="cz-flight-out" onClick={() => goLevel(L.parent, true)}>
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
              {selected.sub && <span className="cz-eyebrow">{selected.sub}</span>}
              <strong>{selected.name}</strong>
              <p>{selected.info}</p>
              {selected.moons?.length > 0 && (
                <div className="cz-flight-moons">
                  <span>Luas:</span>
                  {selected.moons.map((m) => (
                    <button key={m} onClick={() => flyTo(m)}>
                      {targets.find((t) => t.id === m)?.name}
                    </button>
                  ))}
                </div>
              )}
              <div className="cz-flight-actions">
                {selected.enter && (
                  <button className="cz-btn cz-btn-primary cz-btn-small" onClick={() => goLevel(selected.enter)}>
                    Entrar em {LEVELS[selected.enter].name} →
                  </button>
                )}
                {selected.page && navigate && (
                  <button className="cz-btn cz-btn-ghost cz-btn-small" onClick={() => navigate(`astro/${selected.page}`)}>
                    Abrir a página completa
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="cz-flight-thrust" aria-label="Controles da nave">
          {[
            ['w', '▲', 'Acelerar'],
            ['s', '▼', 'Ré'],
          ].map(([k, icon, label]) => (
            <button
              key={k}
              aria-label={label}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                engaged.current = true
                engine.current?.freeFlight()
                engine.current?.keys.add(k)
              }}
              onPointerUp={() => engine.current?.keys.delete(k)}
              onPointerCancel={() => engine.current?.keys.delete(k)}
              onContextMenu={(e) => e.preventDefault()}
            >
              <span>{icon}</span>
              <small>{label}</small>
            </button>
          ))}
        </div>

        <p className="cz-flight-help">
          Clique num destino para voar até ele · arraste para olhar ou girar em volta · <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> para pilotar ·{' '}
          <kbd>Shift</kbd> turbo · rodinha para aproximar · voe para longe para mudar de escala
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
