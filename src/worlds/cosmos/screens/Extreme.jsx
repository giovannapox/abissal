import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Probe from '../components/Probe'
import { nf } from '../utils/format'
import SplitText from '../../../core/components/SplitText'

const EASE = [0.2, 0.8, 0.2, 1]
const C_KMS = 299792

function Section({ eyebrow, title, text, children, id }) {
  return (
    <section className="cz-section" id={id}>
      <div className="cz-section-head">
        <span className="cz-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {children}
    </section>
  )
}

function Cards({ items, className = '' }) {
  return (
    <div className={`cz-grid-cards ${className}`}>
      {items.map((c, i) => (
        <motion.article
          key={c.title}
          className="cz-info-card"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1, duration: 0.7, ease: EASE }}
        >
          {c.art}
          {c.tag && <span className="cz-eyebrow">{c.tag}</span>}
          <h3>{c.title}</h3>
          <p>{c.text}</p>
        </motion.article>
      ))}
    </div>
  )
}

/* ---------- Apertar até virar buraco negro ---------- */
// Raio de Schwarzschild: r = 2GM/c². Abaixo dele, nem a luz escapa.
const SQUEEZE = [
  { id: 'voce', name: 'Você (70 kg)', from: 'uma pessoa de 1,7 m', r: '0,0000000000000000000000001 m', text: 'Bilhões de vezes menor que um próton. Nenhuma força conhecida consegue apertar tanto uma coisa tão leve.' },
  { id: 'terra', name: 'A Terra', from: '12.742 km de diâmetro', r: '9 mm de raio', text: 'O planeta inteiro, com oceanos e montanhas, do tamanho de uma bolinha de gude.' },
  { id: 'sol', name: 'O Sol', from: '1,4 milhão de km de diâmetro', r: '3 km de raio', text: 'O Sol inteiro caberia num bairro. Ele não vai virar buraco negro: não tem massa para isso.' },
  { id: 'sgr', name: 'Sagitário A*', from: '4 milhões de sóis', r: '12 milhões de km de raio', text: 'O buraco negro no centro da Via Láctea. Caberia folgado dentro da órbita de Mercúrio.' },
  { id: 'm87', name: 'M87*', from: '6,5 bilhões de sóis', r: '19 bilhões de km de raio', text: 'Um gigante: o horizonte dele engoliria o Sistema Solar até mais de quatro vezes a distância de Netuno.' },
]

function Squeeze() {
  const [i, setI] = useState(1)
  const [squeezed, setSqueezed] = useState(false)
  const s = SQUEEZE[i]
  return (
    <div className="cz-squeeze">
      <div className="cz-chips" role="group" aria-label="O que apertar">
        {SQUEEZE.map((x, j) => (
          <button
            key={x.id}
            className={i === j ? 'is-on' : ''}
            onClick={() => {
              setI(j)
              setSqueezed(false)
            }}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div className="cz-squeeze-stage">
        <motion.div
          key={s.id}
          className={`cz-squeeze-ball is-${s.id}`}
          initial={{ scale: 1, opacity: 0 }}
          animate={squeezed ? { scale: 0.03, opacity: 1 } : { scale: 1, opacity: 1 }}
          transition={{ duration: squeezed ? 2.2 : 0.6, ease: [0.7, 0, 0.3, 1] }}
        />
        <AnimatePresence>
          {squeezed && (
            <motion.div className="cz-squeeze-hole" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 1.9, duration: 0.8, ease: EASE }}>
              <Probe probe="buraco-negro" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="cz-squeeze-info">
        <span className="cz-eyebrow">{s.from}</span>
        <strong>{squeezed ? s.r : s.name}</strong>
        <AnimatePresence mode="wait">
          {squeezed && (
            <motion.p key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
              {s.text}
            </motion.p>
          )}
        </AnimatePresence>
        <button className="cz-btn cz-btn-primary cz-btn-small" onClick={() => setSqueezed((v) => !v)}>
          {squeezed ? '↺ Soltar' : '⟶⟵ Apertar até virar buraco negro'}
        </button>
      </div>
    </div>
  )
}

/* ---------- Caindo ---------- */
function Falling() {
  // x = distância ao centro, em raios do horizonte.
  const [x, setX] = useState(6)
  const slow = 1 / Math.sqrt(1 - 1 / x)
  const stretch = 1 + 2.4 / x ** 3
  const red = Math.min((slow - 1) / 4, 1)
  return (
    <div className="cz-falling">
      <div className="cz-falling-stage">
        <div className="cz-falling-hole">
          <Probe probe="buraco-negro" />
        </div>
        <motion.svg
          className="cz-astronaut"
          viewBox="-20 -40 40 80"
          animate={{ left: `${8 + ((10 - x) / 9) * 52}%`, scaleX: 1 / Math.sqrt(stretch), scaleY: stretch, filter: `hue-rotate(${-red * 60}deg) brightness(${1 - red * 0.6})` }}
          transition={{ duration: 0.3 }}
          aria-hidden="true"
        >
          <circle cy="-26" r="10" fill="#e8ecff" />
          <rect x="-6" y="-31" width="12" height="7" rx="3" fill="#6fb4ff" />
          <rect x="-11" y="-15" width="22" height="30" rx="7" fill="#e8ecff" />
          <rect x="-11" y="13" width="9" height="20" rx="4" fill="#d5dbf5" />
          <rect x="2" y="13" width="9" height="20" rx="4" fill="#d5dbf5" />
        </motion.svg>
      </div>
      <div className="cz-falling-side">
        <div className="cz-field">
          <label htmlFor="cz-fall">
            <span>Distância do centro</span>
            <strong>{nf(x, 2)} × o horizonte</strong>
          </label>
          <input id="cz-fall" type="range" min="1.02" max="10" step="0.01" value={x} onChange={(e) => setX(+e.target.value)} style={{ direction: 'rtl' }} />
        </div>
        <div className="cz-falling-read">
          <span>1 segundo no seu relógio dura, para quem olha de longe,</span>
          <strong>{slow > 50 ? 'quase uma eternidade' : `${nf(slow, slow < 2 ? 2 : 1)} s`}</strong>
        </div>
        <p className="cz-sky-note">
          <b>O tempo desacelera.</b> Perto do horizonte, a gravidade é tão forte que o seu tempo passa mais devagar para quem
          olha de fora. Eles veem você cada vez mais lento e mais vermelho, até parecer congelado na borda.
        </p>
        <p className="cz-sky-note">
          <b>Espaguetificação.</b> Num buraco negro pequeno, os pés são puxados com muito mais força que a cabeça, e você é
          esticado como macarrão. Num gigante como M87*, você cruzaria o horizonte sem sentir nada.
        </p>
      </div>
    </div>
  )
}

/* ---------- Raios cósmicos: chuveiro de partículas ---------- */
// eV = elétron-volt, a unidade de energia das partículas. max, life e spread controlam o tamanho do chuveiro na simulação.
const ENERGIES = [
  { id: 'baixa', label: 'Baixa', ev: '1 bilhão de eV', from: 'Do Sol, principalmente.', ground: 'Quase nada. O chuveiro se apaga lá no alto e, no máximo, um múon chega ao chão.', often: 'Milhares por metro quadrado, a cada segundo', max: 14, life: 0.3, spread: 0.8 },
  { id: 'media', label: 'Média', ev: '1 trilhão de eV', from: 'De restos de supernovas na nossa galáxia.', ground: 'Algumas dezenas de partículas, quase só múons.', often: 'Cerca de uma por metro quadrado, a cada segundo', max: 90, life: 0.65, spread: 0.9 },
  { id: 'alta', label: 'Alta', ev: '1 quatrilhão de eV', from: 'Dos aceleradores naturais mais fortes da Via Láctea.', ground: 'Cerca de 1 milhão de partículas, espalhadas por uma área de alguns campos de futebol.', often: 'Uma por metro quadrado, por ano', max: 450, life: 1.15, spread: 1 },
  { id: 'extrema', label: 'Extrema', ev: '100 quintilhões de eV', from: 'De fora da Via Láctea, talvez de buracos negros gigantes. Ninguém sabe ao certo.', ground: 'Dezenas de bilhões de partículas, cobrindo mais de 20 km² de chão.', often: 'Menos de uma por km², a cada século', max: 1400, life: 1.8, spread: 1.25 },
]

function AirShower({ energy }) {
  const ref = useRef(null)
  const fire = useRef(null)

  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    let w = 0
    let h = 0
    let parts = []
    let raf = 0
    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      w = cv.clientWidth
      h = cv.clientHeight
      cv.width = w * d
      cv.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
      ctx.fillStyle = '#07061a'
      ctx.fillRect(0, 0, w, h)
    }
    resize()
    window.addEventListener('resize', resize)

    let cfg = ENERGIES[2]
    fire.current = (lv) => {
      cfg = lv
      const x = w * (0.4 + Math.random() * 0.2)
      const ang = (Math.random() - 0.5) * 0.3
      parts = [{ x, y: -10, vx: Math.sin(ang) * 3.2, vy: Math.cos(ang) * 3.2, kind: 'p', split: h * 0.14, life: 999 }]
    }

    const COLORS = { p: '255,240,190', e: '120,200,255', g: '200,170,255', m: '255,120,140' }
    const tick = () => {
      ctx.fillStyle = 'rgba(7,6,26,0.18)'
      ctx.fillRect(0, 0, w, h)
      const next = []
      for (const p of parts) {
        p.x += p.vx
        p.y += p.vy
        p.life--
        const c = COLORS[p.kind]
        ctx.strokeStyle = `rgba(${c},0.9)`
        ctx.lineWidth = p.kind === 'p' ? 2.2 : 1.2
        ctx.beginPath()
        ctx.moveTo(p.x - p.vx * 2, p.y - p.vy * 2)
        ctx.lineTo(p.x, p.y)
        ctx.stroke()
        if (p.kind === 'e') {
          // Rastro azul: a luz Cherenkov que as partículas rápidas soltam no ar.
          ctx.fillStyle = 'rgba(90,150,255,0.05)'
          ctx.beginPath()
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2)
          ctx.fill()
        }
        if (p.y > h - 30 || p.life <= 0) {
          if (p.kind === 'm' && p.y > h - 30) {
            ctx.fillStyle = 'rgba(255,120,140,0.9)'
            ctx.fillRect(p.x - 2, h - 30, 4, 4)
          }
          continue
        }
        if (p.y > p.split && p.kind !== 'm' && parts.length + next.length < cfg.max) {
          const n = 2 + (Math.random() < 0.5 ? 1 : 0)
          for (let k = 0; k < n; k++) {
            const spread = (Math.random() - 0.5) * 0.9 * cfg.spread
            const sp = Math.hypot(p.vx, p.vy) * (0.92 + Math.random() * 0.1)
            const a = Math.atan2(p.vx, p.vy) + spread
            const r = Math.random()
            // Na energia baixa quase não sobram múons: o chuveiro morre no alto.
            const kind = r < (cfg.id === 'baixa' ? 0.04 : 0.15) ? 'm' : r < 0.6 ? 'e' : 'g'
            next.push({
              x: p.x,
              y: p.y,
              vx: Math.sin(a) * sp,
              vy: Math.cos(a) * sp,
              kind,
              split: p.y + h * (0.06 + Math.random() * 0.08),
              life: kind === 'm' ? 999 : (40 + Math.random() * 90) * cfg.life,
            })
          }
          continue
        }
        next.push(p)
      }
      parts = next
      // Chão e detectores.
      ctx.fillStyle = '#1b1636'
      ctx.fillRect(0, h - 26, w, 26)
      ctx.fillStyle = 'rgba(159,224,255,0.6)'
      for (let x = 24; x < w; x += 70) ctx.fillRect(x, h - 34, 18, 8)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  // Trocar a energia já dispara um raio cósmico novo, para ver a diferença na hora.
  useEffect(() => {
    fire.current?.(energy)
  }, [energy])

  return (
    <div className="cz-shower">
      <canvas ref={ref} aria-label="Simulação de um chuveiro de partículas na atmosfera" role="img" />
      <div className="cz-shower-alt" aria-hidden="true">
        <span style={{ top: '4%' }}>~20 km · primeira colisão</span>
        <span style={{ top: '45%' }}>~10 km · altura dos aviões</span>
        <span style={{ bottom: '36px' }}>chão · detectores</span>
      </div>
      <button className="cz-btn cz-btn-primary cz-btn-small cz-shower-fire" onClick={() => fire.current(energy)}>
        ✦ Disparar um raio cósmico
      </button>
      <ul className="cz-shower-legend">
        <li style={{ '--c': '#fff0be' }}>Partícula vinda do espaço</li>
        <li style={{ '--c': '#78c8ff' }}>Elétrons</li>
        <li style={{ '--c': '#c8aaff' }}>Fótons (raios gama)</li>
        <li style={{ '--c': '#ff788c' }}>Múons: chegam ao chão</li>
      </ul>
    </div>
  )
}

/* ---------- Luz Cherenkov ---------- */
const MEDIA = [
  { id: 'ar', name: 'Ar', n: 1.0003 },
  { id: 'agua', name: 'Água', n: 1.333 },
  { id: 'vidro', name: 'Vidro', n: 1.5 },
  { id: 'diamante', name: 'Diamante', n: 2.42 },
]

function Cherenkov() {
  const [beta, setBeta] = useState(0.9)
  const [m, setM] = useState(1)
  const medium = MEDIA[m]
  const ref = useRef(null)
  const state = useRef({ beta, n: medium.n })
  state.current = { beta, n: medium.n }
  const over = beta > 1 / medium.n
  const theta = over ? (Math.acos(1 / (medium.n * beta)) * 180) / Math.PI : 0

  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    let w = 0
    let h = 0
    let raf = 0
    let x = 0
    let last = performance.now()
    let emit = 0
    let rings = []
    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      w = cv.clientWidth
      h = cv.clientHeight
      cv.width = w * d
      cv.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const { beta: b, n } = state.current
      const c = w * 0.32 // "velocidade da luz no vácuo" em px/s
      x += b * c * dt
      if (x > w + 40) {
        x = -40
        rings = []
      }
      emit += dt
      if (emit > 0.06) {
        emit = 0
        rings.push({ x, t: now })
      }
      ctx.fillStyle = '#05061a'
      ctx.fillRect(0, 0, w, h)
      const over = b > 1 / n
      const y = h / 2
      for (const r of rings) {
        const rad = ((now - r.t) / 1000) * (c / n)
        if (rad > w) continue
        ctx.strokeStyle = over ? 'rgba(110,170,255,0.35)' : 'rgba(200,190,255,0.22)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(r.x, y, rad, 0, Math.PI * 2)
        ctx.stroke()
      }
      rings = rings.filter((r) => ((now - r.t) / 1000) * (c / n) < w)
      if (over) {
        // As ondas se somam numa frente em cone: é aí que nasce o clarão azul.
        const th = Math.acos(1 / (n * b))
        const L = w
        const g = ctx.createLinearGradient(x, y, x - Math.cos(th) * L, y)
        g.addColorStop(0, 'rgba(80,150,255,0.55)')
        g.addColorStop(1, 'rgba(80,150,255,0)')
        ctx.strokeStyle = g
        ctx.lineWidth = 3
        ctx.shadowColor = '#4a8cff'
        ctx.shadowBlur = 14
        ctx.beginPath()
        ctx.moveTo(x - Math.cos(th) * L, y - Math.sin(th) * L)
        ctx.lineTo(x, y)
        ctx.lineTo(x - Math.cos(th) * L, y + Math.sin(th) * L)
        ctx.stroke()
        ctx.shadowBlur = 0
      }
      ctx.fillStyle = '#fff'
      ctx.shadowColor = over ? '#6fb4ff' : '#ffffff'
      ctx.shadowBlur = 16
      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div className="cz-cherenkov">
      <div className={`cz-cherenkov-stage ${over ? 'is-over' : ''}`}>
        <canvas ref={ref} role="img" aria-label="Partícula atravessando um material e as ondas de luz que ela solta" />
        <AnimatePresence>
          {over && (
            <motion.span className="cz-cherenkov-flag" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              Luz Cherenkov! Cone de {nf(theta, 1)}°
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="cz-cherenkov-side">
        <div className="cz-chips" role="group" aria-label="Material">
          {MEDIA.map((x, i) => (
            <button key={x.id} className={i === m ? 'is-on' : ''} onClick={() => setM(i)}>
              {x.name}
            </button>
          ))}
        </div>
        <div className="cz-field">
          <label htmlFor="cz-ck-beta">
            <span>Velocidade da partícula</span>
            <strong>{nf(beta * 100, 1)}% da luz</strong>
          </label>
          <input id="cz-ck-beta" type="range" min="0.3" max="0.9999" step="0.0001" value={beta} onChange={(e) => setBeta(+e.target.value)} />
        </div>
        <dl className="cz-cherenkov-read">
          <div>
            <dt>Partícula</dt>
            <dd>{nf(beta * C_KMS)} km/s</dd>
          </div>
          <div>
            <dt>Luz na {medium.name.toLowerCase()}</dt>
            <dd>{nf(C_KMS / medium.n)} km/s</dd>
          </div>
        </dl>
        <p className="cz-sky-note">
          Nada é mais rápido que a luz <b>no vácuo</b>. Mas dentro da água, do vidro ou do ar, a luz anda mais devagar, e uma
          partícula muito energética pode passar dela. Aí acontece com a luz o mesmo que com o som de um avião supersônico: as
          ondas se acumulam num cone, e sai um clarão azul.
        </p>
      </div>
    </div>
  )
}

/* ---------- Telescópio Cherenkov no Atacama ---------- */
const SCOPES = [110, 200, 290, 380, 470, 560, 650]
// Onde o raio gama vira chuveiro (topo do cone de luz) e onde a luz chega ao chão.
const APEX = [380, 120]
const POOL = [240, 520]
const GROUND = 312

const STEPS = [
  { at: 0, text: 'Um raio gama chega do espaço e bate no ar, a uns 20 km de altura' },
  { at: 0.8, text: 'Vira um chuveiro de partículas mais rápidas que a luz no ar' },
  { at: 1.5, text: 'Elas soltam um clarão azul de luz Cherenkov, que dura bilionésimos de segundo' },
  { at: 2.3, text: 'Os telescópios dentro da poça de luz captam o clarão ao mesmo tempo' },
]

function CtaoScene() {
  const [shot, setShot] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setShot(1), 900)
    return () => clearTimeout(t)
  }, [])
  const lit = (x) => x > POOL[0] && x < POOL[1]
  return (
    <div className="cz-ctao">
      <div className="cz-ctao-stage">
        <svg viewBox="0 0 760 340" role="img" aria-label="Um raio gama cria um clarão azul na atmosfera e os telescópios no chão o captam">
          <defs>
            <linearGradient id="cz-ctao-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#05041a" />
              <stop offset="1" stopColor="#1a1440" />
            </linearGradient>
            <linearGradient id="cz-ctao-cone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8fb8ff" stopOpacity=".15" />
              <stop offset="1" stopColor="#8fb8ff" stopOpacity=".75" />
            </linearGradient>
            <filter id="cz-ctao-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <rect width="760" height="340" fill="url(#cz-ctao-sky)" />
          {Array.from({ length: 60 }, (_, i) => (
            <circle key={i} cx={(i * 137) % 760} cy={(i * 59) % 230} r={i % 7 === 0 ? 1.4 : 0.7} fill="#fff" opacity={0.3 + (i % 5) * 0.12} />
          ))}
          <path d="M0,300 L90,288 L170,298 L260,284 L380,296 L470,282 L590,294 L700,280 L760,290 L760,340 L0,340 Z" fill="#3a2418" />
          <rect y="318" width="760" height="22" fill="#2a1a12" />
          <text x="14" y="333" className="cz-sp-tick">DESERTO DO ATACAMA · CHILE</text>

          <AnimatePresence>
            {shot > 0 && (
              <motion.g key={shot} initial="a" animate="b" exit={{ opacity: 0 }}>
                {/* Raio gama chegando */}
                <motion.line x1="420" y1="-10" x2={APEX[0]} y2={APEX[1]} stroke="#ffe27a" strokeWidth="3" strokeLinecap="round" variants={{ a: { pathLength: 0, opacity: 1 }, b: { pathLength: 1, opacity: [1, 1, 0] } }} transition={{ duration: 0.8, opacity: { duration: 2.4, times: [0, 0.6, 1] } }} />
                {/* Cascata de partículas */}
                {[-70, -45, -22, 0, 22, 45, 70].map((dx, i) => (
                  <motion.line
                    key={dx}
                    x1={APEX[0]}
                    y1={APEX[1]}
                    x2={APEX[0] + dx}
                    y2={210 + (i % 2) * 16}
                    stroke="#9fd0ff"
                    strokeWidth="1.4"
                    variants={{ a: { pathLength: 0, opacity: 0 }, b: { pathLength: 1, opacity: [0, 1, 0] } }}
                    transition={{ delay: 0.8, duration: 1.4 }}
                  />
                ))}
                {/* Clarão: um cone de luz que forma uma poça de ~250 m no chão */}
                <motion.g variants={{ a: { opacity: 0 }, b: { opacity: [0, 1, 1, 0.25] } }} transition={{ delay: 1.5, duration: 2.6, times: [0, 0.15, 0.6, 1] }}>
                  <path d={`M${APEX[0]},${APEX[1]} L${POOL[0]},${GROUND} L${POOL[1]},${GROUND} Z`} fill="url(#cz-ctao-cone)" />
                  <path d={`M${APEX[0]},${APEX[1]} L${POOL[0]},${GROUND} L${POOL[1]},${GROUND} Z`} fill="#6fa8ff" opacity=".35" filter="url(#cz-ctao-glow)" />
                  <ellipse cx={(POOL[0] + POOL[1]) / 2} cy={GROUND} rx={(POOL[1] - POOL[0]) / 2} ry="10" fill="#9fc4ff" opacity=".8" filter="url(#cz-ctao-glow)" />
                </motion.g>
                <motion.text x={(POOL[0] + POOL[1]) / 2} y={GROUND - 22} textAnchor="middle" className="cz-ctao-caption" variants={{ a: { opacity: 0 }, b: { opacity: [0, 1, 1, 0] } }} transition={{ delay: 1.9, duration: 3, times: [0, 0.15, 0.8, 1] }}>
                  poça de luz de ~250 m
                </motion.text>
              </motion.g>
            )}
          </AnimatePresence>

          {SCOPES.map((x, i) => (
            <g key={x} transform={`translate(${x} ${292 + (i % 2) * 6})`}>
              <line y1="0" y2="20" stroke="#9a92b8" strokeWidth="3" />
              <g transform="rotate(-10)">
                <path d={i % 3 === 0 ? 'M-24,-6 Q0,10 24,-6' : 'M-16,-4 Q0,7 16,-4'} fill="none" stroke="#cfc8ea" strokeWidth="4" />
                {shot > 0 && lit(x) && (
                  <motion.circle
                    key={`${shot}-${x}`}
                    cy="-2"
                    r={i % 3 === 0 ? 7 : 5}
                    fill="#9fc4ff"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ delay: 2.3 + i * 0.03, duration: 1.2 }}
                  />
                )}
              </g>
            </g>
          ))}
        </svg>
      </div>

      <ol className="cz-ctao-steps" key={shot}>
        {STEPS.map((s, i) => (
          <motion.li key={i} initial={{ opacity: 0.25 }} animate={{ opacity: shot > 0 ? 1 : 0.25 }} transition={{ delay: s.at + 0.2, duration: 0.5 }}>
            <b>{i + 1}</b>
            {s.text}
          </motion.li>
        ))}
      </ol>

      <button className="cz-btn cz-btn-primary cz-btn-small" onClick={() => setShot((s) => s + 1)}>
        ✦ Captar outro raio gama
      </button>
    </div>
  )
}

/* ---------- Pulsar (desenho da galeria) ---------- */
const Pulsar = () => (
  <svg className="cz-mini-art" viewBox="-60 -60 120 120" aria-hidden="true">
    <g className="cz-pulsar-spin">
      <path d="M0,0 L-14,-60 L14,-60 Z M0,0 L-14,60 L14,60 Z" fill="#9fe0ff" opacity=".35" />
    </g>
    <circle r="9" fill="#e9f6ff" />
    <circle r="18" fill="#9fe0ff" opacity=".2" />
  </svg>
)
const Quasar = () => (
  <svg className="cz-mini-art" viewBox="-60 -60 120 120" aria-hidden="true">
    <ellipse rx="44" ry="12" fill="#ffb36b" opacity=".25" className="cz-breathe" />
    <ellipse rx="26" ry="7" fill="#ffd9a0" opacity=".6" />
    <path d="M-3,-6 L0,-60 L3,-6 Z M-3,6 L0,60 L3,6 Z" fill="#b8c8ff" className="cz-jet" />
    <circle r="5" fill="#fff" />
  </svg>
)
const Burst = () => (
  <svg className="cz-mini-art" viewBox="-60 -60 120 120" aria-hidden="true">
    <g className="cz-burst">
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} y1="-12" y2="-52" stroke="#ffe27a" strokeWidth="2" transform={`rotate(${i * 30})`} />
      ))}
    </g>
    <circle r="10" fill="#fff6c8" />
  </svg>
)
const Kilonova = () => (
  <svg className="cz-mini-art" viewBox="-60 -60 120 120" aria-hidden="true">
    <g className="cz-pulsar-spin">
      <circle cx="-16" r="8" fill="#e9f6ff" />
      <circle cx="16" r="8" fill="#e9f6ff" />
    </g>
    <circle r="40" fill="none" stroke="#ffcf6b" strokeOpacity=".4" className="cz-ripple" />
  </svg>
)

export default function Extreme() {
  const [energy, setEnergy] = useState(ENERGIES[2])
  return (
    <main className="cz-page">
      <header className="cz-page-head cz-extreme-head">
        <div>
          <span className="cz-eyebrow">Universo extremo</span>
          <h1 className="cz-display">
            <SplitText text="Onde a física" delay={0.2} /> <em><SplitText text="vai ao limite" delay={0.45} /></em>
          </h1>
          <p className="cz-lead">
            Buracos negros que dobram o tempo, galáxias com um coração mais brilhante que trilhões de sóis e partículas que
            chegam do espaço mais rápidas que a luz no ar.
          </p>
        </div>
        <motion.div className="cz-extreme-hero" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, delay: 0.3, ease: EASE }}>
          <Probe probe="buraco-negro" />
        </motion.div>
      </header>

      <Section
        eyebrow="Buracos negros"
        title="Aperte até a luz não escapar"
        text="Qualquer coisa vira buraco negro se for espremida o bastante. A partir de um certo raio, a gravidade fica tão forte que nem a luz consegue sair: é o horizonte de eventos."
      >
        <Squeeze />
      </Section>

      <Section eyebrow="Buracos negros" title="E se você caísse em um?">
        <Falling />
      </Section>

      <Section eyebrow="As primeiras fotos" title="O que conseguimos ver">
        <Cards
          items={[
            {
              art: <span className="cz-eht is-m87" aria-hidden="true" />,
              tag: '2019 · a 55 milhões de anos-luz',
              title: 'M87*',
              text: 'A primeira foto de um buraco negro. O anel é gás superaquecido girando em volta; a sombra no meio é onde a luz não volta. Precisou de radiotelescópios no mundo inteiro funcionando como um só, do tamanho da Terra.',
            },
            {
              art: <span className="cz-eht is-sgr" aria-hidden="true" />,
              tag: '2022 · a 27 mil anos-luz',
              title: 'Sagitário A*',
              text: 'O buraco negro no centro da nossa galáxia, com 4 milhões de vezes a massa do Sol. Estrelas giram em volta dele a milhares de km por segundo.',
            },
          ]}
        />
      </Section>

      <Section
        eyebrow="Quasares"
        title="Os faróis mais fortes do universo"
        text="Um quasar é um buraco negro gigante no centro de uma galáxia, comendo matéria sem parar. O gás que cai forma um disco tão quente que brilha mais que todas as estrelas da galáxia juntas, e às vezes dispara jatos de partículas por milhares de anos-luz."
      >
        <Cards
          items={[
            { art: <Quasar />, tag: 'Quasar', title: '3C 273', text: 'O primeiro quasar identificado, em 1963. Está a uns 2,4 bilhões de anos-luz e brilha como trilhões de sóis. Dá para ver com um telescópio amador.' },
            { art: <Pulsar />, tag: 'Pulsar', title: 'Faróis que giram', text: 'Restos de estrelas que explodiram, com o tamanho de uma cidade. Giram até centenas de vezes por segundo, varrendo o espaço com feixes de rádio. Descobertos por Jocelyn Bell em 1967.' },
            { art: <Burst />, tag: 'Explosão de raios gama', title: 'As maiores explosões', text: 'Em segundos, soltam mais energia que o Sol em toda a vida dele. A de outubro de 2022 foi tão forte que ganhou o apelido de "a mais brilhante de todos os tempos".' },
            { art: <Kilonova />, tag: 'Kilonova', title: 'Onde nasce o ouro', text: 'Quando duas estrelas de nêutrons se chocam, sacodem o espaço com ondas gravitacionais e fabricam ouro e platina. Uma foi vista assim em 2017.' },
          ]}
        />
      </Section>

      <Section
        eyebrow="Raios cósmicos"
        title="Uma chuva invisível que cai agora sobre você"
        text="Raios cósmicos são partículas, quase todas prótons, vindas do Sol, de explosões de estrelas e de lugares que ainda não sabemos. Ao bater no topo da atmosfera, cada uma vira uma cascata de bilhões de partículas: um chuveiro."
      >
        <div className="cz-energy" role="group" aria-label="Energia da partícula">
          <span className="cz-eyebrow">Energia da partícula que chega do espaço</span>
          <div className="cz-chips">
            {ENERGIES.map((e) => (
              <button key={e.id} className={energy.id === e.id ? 'is-on' : ''} onClick={() => setEnergy(e)}>
                {e.label} <small>{e.ev}</small>
              </button>
            ))}
          </div>
        </div>
        <div className="cz-shower-row">
          <AirShower energy={energy} />
          <AnimatePresence mode="wait">
            <motion.dl key={energy.id} className="cz-energy-read" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
              <div>
                <dt>Energia</dt>
                <dd className="is-big">{energy.ev}</dd>
              </div>
              <div>
                <dt>De onde vem</dt>
                <dd>{energy.from}</dd>
              </div>
              <div>
                <dt>O que chega ao chão</dt>
                <dd>{energy.ground}</dd>
              </div>
              <div>
                <dt>Com que frequência chega</dt>
                <dd>{energy.often}</dd>
              </div>
            </motion.dl>
          </AnimatePresence>
        </div>
        <p className="cz-sky-note cz-energy-note">
          Quanto mais energia, mais vezes a partícula se divide no caminho e mais fundo o chuveiro chega na atmosfera. Por isso os
          raros raios cósmicos de energia extrema só são estudados com detectores espalhados por milhares de km².
        </p>
        <Cards
          items={[
            { tag: '1912', title: 'Descoberta num balão', text: 'Victor Hess subiu de balão a 5 km de altura e viu que a radiação aumentava com a altitude: ela vinha do espaço. Ganhou o Nobel em 1936.' },
            { tag: '1947 · ciência brasileira', title: 'César Lattes', text: 'O físico paranaense levou placas fotográficas ao Monte Chacaltaya, na Bolívia, e encontrou nos rastros dos raios cósmicos uma partícula nova, o méson pi.' },
            { tag: '1991', title: 'A partícula "Oh-My-God"', text: 'Um único próton chegou com a energia de uma bola arremessada a quase 100 km/h. Até hoje não se sabe o que acelerou algo assim.' },
            { tag: 'Agora', title: 'Atravessando você', text: 'Os múons dos chuveiros chegam até o chão. Cerca de um por centímetro quadrado por minuto: alguns estão passando pela sua mão enquanto você lê.' },
            { tag: 'Argentina', title: 'Observatório Pierre Auger', text: 'Mais de 1.600 tanques de água espalhados por 3.000 km² no oeste da Argentina, com participação brasileira. Cada tanque capta o clarão azul das partículas que passam pela água.' },
          ]}
        />
      </Section>

      <Section
        eyebrow="Luz Cherenkov"
        title="Mais rápido que a luz (na água)"
        text="O físico russo Pavel Cherenkov viu em 1934 um brilho azul em frascos de água atingidos por radiação. O efeito ganhou o nome dele e um Nobel em 1958. É o mesmo brilho azul da piscina de um reator nuclear."
      >
        <Cherenkov />
      </Section>

      <Section
        eyebrow="O telescópio no Atacama"
        title="Uma câmera para clarões de bilionésimos de segundo"
        text="Raios gama, a luz mais energética que existe, não chegam ao chão. Mas, ao bater na atmosfera, criam um chuveiro de partículas mais rápidas que a luz no ar, e elas soltam um clarão de luz Cherenkov. Telescópios no chão captam esse clarão: a atmosfera vira parte do telescópio."
      >
        <CtaoScene />
        <Cards
          items={[
            { title: 'CTAO', text: 'O Observatório do Conjunto de Telescópios Cherenkov terá dois lugares: um nas Ilhas Canárias, para o céu do norte, e o maior no Deserto do Atacama, no Chile, perto do Observatório Paranal, com dezenas de telescópios de três tamanhos. Está em construção, com cientistas brasileiros no projeto.' },
            { title: 'Por que o Atacama', text: 'É um dos lugares mais secos do planeta, alto, longe das luzes das cidades e com céu limpo na maioria das noites. E de lá o centro da Via Láctea passa bem no alto.' },
            { title: 'Como funciona', text: 'O clarão dura uns poucos bilionésimos de segundo e ilumina uma área de uns 250 metros. Vários telescópios veem o mesmo clarão de ângulos diferentes e, juntando as imagens, calculam de onde veio o raio gama.' },
          ]}
        />
      </Section>
    </main>
  )
}
