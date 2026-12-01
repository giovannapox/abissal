import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useTransform } from 'framer-motion'
import { chapters, worlds } from '../worlds'
import { travel } from '../core/router'
import { usePointerParallax } from '../core/hooks/usePointer'
import OdisseiaMark from '../core/components/OdisseiaMark'
import SplitText from '../core/components/SplitText'
import Sky from './Sky'
import { Preview, PreviewDefs } from './Previews'
import './portal.css'

const EASE = [0.2, 0.8, 0.2, 1]
const R = 58 // raio da janelinha de cada capítulo no mapa
const LAST = 'odisseia:ultimo' // último capítulo visitado: é onde o viajante espera

// Pontos da rota, em zigue-zague. Largo: da esquerda para a direita. Estreito (celular): de cima para baixo.
function layout(n, tall) {
  if (tall) {
    const w = 400
    const pts = Array.from({ length: n }, (_, i) => ({ x: i % 2 ? 275 : 125, y: 150 + i * 330 }))
    const last = pts[n - 1]
    return { w, h: pts[n - 1].y + 230, pts, tail: { x: last.x > 200 ? 120 : 300, y: last.y + 260 } }
  }
  const w = 1200
  const step = n > 1 ? 800 / (n - 1) : 0
  const pts = Array.from({ length: n }, (_, i) => ({ x: 200 + i * step, y: i % 2 ? 110 : 290 }))
  const last = pts[n - 1]
  return { w, h: 450, pts, tail: { x: last.x + 260, y: last.y + (n % 2 ? -150 : 150) } }
}

// Curva suave passando por todos os pontos (Catmull-Rom convertida em Bézier).
function smoothPath(pts) {
  let d = `M${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] || p2
    d += ` C${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6} ${p2.x} ${p2.y}`
  }
  return d
}

function useNarrow() {
  const query = '(max-width: 720px)'
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return narrow
}

function loadLast() {
  try {
    const i = chapters.findIndex((c) => c.id === localStorage.getItem(LAST))
    return i >= 0 ? i : 0
  } catch {
    return 0
  }
}

function saveLast(id) {
  try {
    localStorage.setItem(LAST, id)
  } catch {
    // Sem armazenamento: o viajante volta a esperar no Capítulo I.
  }
}

export default function Portal() {
  const narrow = useNarrow()
  const map = useMemo(() => layout(chapters.length, narrow), [narrow])
  const routeD = useMemo(() => smoothPath(map.pts), [map])
  const last = map.pts[map.pts.length - 1]
  const tailD = `M${last.x} ${last.y} Q${(last.x + map.tail.x) / 2 + (narrow ? 60 : 0)} ${(last.y + map.tail.y) / 2 + (narrow ? 0 : 60)} ${map.tail.x} ${map.tail.y}`

  const [here, setHere] = useState(loadLast) // onde o viajante está
  const [selected, setSelected] = useState(here) // capítulo mostrado no painel
  const [denied, setDenied] = useState(null) // capítulo fechado que alguém tentou abrir
  const [moving, setMoving] = useState(false)

  const routeRef = useRef(null)
  const travelerRef = useRef(null)
  const destRefs = useRef([])
  const stops = useRef([]) // comprimento da rota em cada capítulo

  // Mede em que ponto da rota cada capítulo fica e põe o viajante no lugar.
  useLayoutEffect(() => {
    const path = routeRef.current
    const total = path.getTotalLength()
    stops.current = map.pts.map((p) => {
      let best = 0
      let dist = Infinity
      for (let l = 0; l <= total; l += 2) {
        const q = path.getPointAtLength(l)
        const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2
        if (d < dist) {
          dist = d
          best = l
        }
      }
      return best
    })
  }, [map])

  const pointer = usePointerParallax()
  const mapX = useTransform(pointer.x, (v) => v * -12)
  const mapY = useTransform(pointer.y, (v) => v * -8)

  const discoveries = worlds.reduce((n, w) => n + (w.discoveries?.() || 0), 0)

  const placeTraveler = (len) => {
    const p = routeRef.current.getPointAtLength(len)
    travelerRef.current.setAttribute('transform', `translate(${p.x} ${p.y})`)
  }

  async function enter(i) {
    const c = chapters[i]
    setSelected(i)
    if (!c.open) {
      setDenied(i)
      setTimeout(() => setDenied(null), 700)
      return
    }
    if (moving) return
    c.load() // já começa a baixar o capítulo enquanto o viajante anda
    setMoving(true)
    const from = stops.current[here]
    const to = stops.current[i]
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (from !== to && !calm) {
      travelerRef.current.style.opacity = 1
      await animate(from, to, {
        duration: Math.min(1.8, 0.6 + Math.abs(to - from) / 600),
        ease: [0.65, 0, 0.35, 1],
        onUpdate: placeTraveler,
      })
    }
    setHere(i)
    saveLast(c.id)
    const box = destRefs.current[i].getBoundingClientRect()
    travel(c.id, { x: box.left + box.width / 2, y: box.top + box.height / 2 })
  }

  const sel = chapters[selected]

  return (
    <div className="portal">
      <Sky />
      <div className="portal-glow" style={{ '--c': sel.accent }} aria-hidden="true" />

      <motion.header
        className="portal-top"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE }}
      >
        <div className="portal-brand">
          <OdisseiaMark size={44} draw />
          <span className="portal-wordmark">
            <b>Odisseia</b>
            <small>Interativa</small>
          </span>
        </div>
        <div className="portal-diary" title="Diário de bordo">
          <span className="portal-eyebrow">Diário de bordo</span>
          <span>
            <b>{worlds.length}</b> de {chapters.length} capítulos abertos · <b>{discoveries}</b> descobertas
          </span>
        </div>
      </motion.header>

      <section className="portal-intro">
        <motion.span
          className="portal-eyebrow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          Mapa da viagem
        </motion.span>
        <h1>
          <SplitText text="Para onde vamos agora?" delay={0.35} stagger={0.03} />
        </h1>
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.9, ease: EASE }}>
          Do fundo do mar ao fim do universo. Escolha um capítulo no mapa e siga a rota.
        </motion.p>
      </section>

      <div className="portal-stage">
        <motion.div className="portal-map" style={{ x: mapX, y: mapY }}>
          <svg viewBox={`0 0 ${map.w} ${map.h}`} role="group" aria-label="Mapa dos capítulos da Odisseia">
            <defs>
              <PreviewDefs />
              <clipPath id="dest-clip">
                <circle r={R} />
              </clipPath>
              <mask id="route-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width={map.w} height={map.h}>
                <motion.path
                  key={routeD}
                  d={routeD}
                  stroke="#fff"
                  strokeWidth="12"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2.4, delay: 0.5, ease: EASE }}
                />
              </mask>
              <linearGradient id="tail-fade" gradientUnits="userSpaceOnUse" x1={last.x} y1={last.y} x2={map.tail.x} y2={map.tail.y}>
                <stop offset="0" stopColor="#d6b46a" stopOpacity=".55" />
                <stop offset="1" stopColor="#d6b46a" stopOpacity="0" />
              </linearGradient>
            </defs>

            <path ref={routeRef} d={routeD} fill="none" stroke="none" />
            <path className="portal-route" d={routeD} mask="url(#route-reveal)" />
            <motion.path
              className="portal-route portal-route-tail"
              d={tailD}
              stroke="url(#tail-fade)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.6, duration: 1.2 }}
            />

            {chapters.map((c, i) => {
              const p = map.pts[i]
              const isHere = i === here && c.open
              return (
                <g key={c.id} transform={`translate(${p.x} ${p.y})`}>
                  <motion.g
                    ref={(el) => (destRefs.current[i] = el)}
                    className={[
                      'dest',
                      c.open ? 'is-open' : 'is-locked',
                      c.fog && 'is-fog',
                      selected === i && 'is-selected',
                      denied === i && 'is-denied',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    style={{ '--c': c.accent }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Capítulo ${c.chapter}, ${c.name}${c.open ? '' : `, ${c.status.toLowerCase()}`}`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.9 + i * 0.45, duration: 0.9, ease: EASE }}
                    onPointerEnter={() => {
                      setSelected(i)
                      if (c.open) c.load()
                    }}
                    onFocus={() => setSelected(i)}
                    onClick={() => enter(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        enter(i)
                      }
                    }}
                  >
                    <circle className="dest-halo" r={R + 30} />
                    <circle className="dest-orbit" r={R + 13} />
                    <g clipPath="url(#dest-clip)">
                      <Preview chapter={c} r={R} />
                    </g>
                    <circle className="dest-rim" r={R} />
                    {!c.open && (
                      <g className="dest-lock" transform={`translate(${R * 0.62} ${-R * 0.62})`}>
                        <circle r="13" />
                        <path d="M-4.5 -1.5 v-2.5 a4.5 4.5 0 0 1 9 0 v2.5 M-6 -1.5 h12 v8 h-12 z" />
                      </g>
                    )}
                    <text className="dest-chapter" y={R + 40}>
                      CAPÍTULO {c.chapter}
                    </text>
                    <text className="dest-name" y={R + 74}>
                      {c.name}
                    </text>
                    {isHere && (
                      <g className="dest-here" transform={`translate(0 ${-R - 26})`}>
                        <path d="M0 8 L-6 -2 a7 7 0 1 1 12 0 Z" />
                        <text y="-18">VOCÊ ESTÁ AQUI</text>
                      </g>
                    )}
                  </motion.g>
                </g>
              )
            })}

            <g ref={travelerRef} className="portal-traveler" style={{ opacity: 0 }}>
              <circle r="16" className="portal-traveler-glow" />
              <circle r="6" />
            </g>
          </svg>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.aside
            key={sel.id}
            className={`portal-panel ${sel.open ? '' : 'is-locked'}`}
            style={{ '--c': sel.accent }}
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
            transition={{ duration: 0.45, ease: EASE }}
            aria-live="polite"
          >
            <span className="portal-eyebrow">
              Capítulo {sel.chapter}
              {!sel.open && ` · ${sel.status}`}
            </span>
            <h2>{sel.name}</h2>
            <p>{sel.tagline}</p>
            {sel.highlights.length > 0 && (
              <ul>
                {sel.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
            {sel.open && sel.discoveries && (
              <p className="portal-progress">
                <b>{sel.discoveries()}</b> {sel.discoveriesLabel}
              </p>
            )}
            {sel.open ? (
              <button className="portal-go" onClick={() => enter(selected)} disabled={moving}>
                Entrar no capítulo
                <span aria-hidden="true">→</span>
              </button>
            ) : (
              <span className="portal-soon">{sel.fog ? 'A névoa se abre em breve' : 'A rota está sendo traçada'}</span>
            )}
          </motion.aside>
        </AnimatePresence>
      </div>

      <p className="portal-hint">Passe o mouse pelos destinos · clique para viajar</p>
    </div>
  )
}
