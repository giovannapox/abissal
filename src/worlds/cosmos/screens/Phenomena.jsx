import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { nf } from '../utils/format'
import SplitText from '../../../core/components/SplitText'

const EASE = [0.2, 0.8, 0.2, 1]
const RAD = Math.PI / 180
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]

const dayOfYear = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000)
const dateLabel = (n) => {
  const m = MONTH_START.findLastIndex((s) => s < n)
  return `${n - MONTH_START[m]} ${MONTHS[m]}`
}
// Declinação do Sol (aproximação): +23,44° em junho, −23,44° em dezembro.
const declination = (n) => -23.44 * Math.cos(((2 * Math.PI) / 365) * (n + 10))

function Section({ eyebrow, title, text, children }) {
  return (
    <section className="cz-section">
      <div className="cz-section-head">
        <span className="cz-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {children}
    </section>
  )
}

/* ---------- Sol da meia-noite ---------- */
const PLACES = [
  { name: 'Svalbard (Noruega)', lat: 78.2 },
  { name: 'Tromsø (Noruega)', lat: 69.6 },
  { name: 'Macapá', lat: 0.03 },
  { name: 'São Paulo', lat: -23.55 },
  { name: 'Ushuaia (Argentina)', lat: -54.8 },
  { name: 'Estação Comandante Ferraz (Antártida)', lat: -62.08 },
  { name: 'Polo Sul', lat: -90 },
]

const W = 720
const H = 300
const Y0 = 190 // horizonte
const yOf = (alt) => Y0 - alt * 2

function SunPath() {
  const [lat, setLat] = useState(69.6)
  const [day, setDay] = useState(172)

  const dec = declination(day)
  const { d, daylight, state, maxAlt } = useMemo(() => {
    const pts = []
    let max = -90
    for (let t = 0; t <= 24.001; t += 0.25) {
      const Hh = (t - 12) * 15 * RAD
      const alt = Math.asin(Math.sin(lat * RAD) * Math.sin(dec * RAD) + Math.cos(lat * RAD) * Math.cos(dec * RAD) * Math.cos(Hh)) / RAD
      max = Math.max(max, alt)
      pts.push(`${pts.length ? 'L' : 'M'}${((t / 24) * W).toFixed(1)},${yOf(alt).toFixed(1)}`)
    }
    const c = -Math.tan(lat * RAD) * Math.tan(dec * RAD)
    const hours = c <= -1 ? 24 : c >= 1 ? 0 : (2 * Math.acos(c)) / RAD / 15
    return { d: pts.join(' '), daylight: hours, state: c <= -1 ? 'sol' : c >= 1 ? 'noite' : 'normal', maxAlt: max }
  }, [lat, dec])

  return (
    <div className="cz-sunpath">
      <div className="cz-sunpath-stage" data-state={state}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Altura do Sol ao longo de 24 horas">
          <defs>
            <linearGradient id="cz-sp-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2b2a6e" />
              <stop offset="1" stopColor="#ff9f6b" stopOpacity=".55" />
            </linearGradient>
          </defs>
          <rect width={W} height={Y0} fill="url(#cz-sp-sky)" className="cz-sp-sky" />
          <rect y={Y0} width={W} height={H - Y0} fill="#0a0818" />
          {[0, 6, 12, 18, 24].map((h) => (
            <g key={h}>
              <line x1={(h / 24) * W} x2={(h / 24) * W} y1="0" y2={H} stroke="rgba(255,255,255,.07)" />
              <text x={Math.min(Math.max((h / 24) * W, 18), W - 18)} y={H - 10} textAnchor="middle" className="cz-sp-tick">
                {h === 24 ? '24h' : `${h}h`}
              </text>
            </g>
          ))}
          <line x1="0" x2={W} y1={Y0} y2={Y0} stroke="rgba(255,255,255,.5)" />
          <text x="10" y={Y0 - 8} className="cz-sp-tick">HORIZONTE</text>
          <motion.path initial={false} fill="none" stroke="#ffd27a" strokeWidth="3" strokeLinecap="round" animate={{ d }} transition={{ duration: 0.5, ease: EASE }} />
          <circle r="11" fill="#ffd27a" className="cz-sp-sun">
            <animateMotion dur="10s" repeatCount="indefinite" path={d} />
          </circle>
          <rect y={Y0 + 1} width={W} height={H - Y0} fill="#0a0818" opacity=".55" pointerEvents="none" />
        </svg>
        <AnimatePresence mode="wait">
          <motion.div key={state} className="cz-sunpath-badge" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {state === 'sol' ? '☀ Sol da meia-noite' : state === 'noite' ? '☾ Noite polar' : `☀ ${nf(daylight, 1)} h de sol`}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="cz-sunpath-controls">
        <div className="cz-chips" role="group" aria-label="Lugares">
          {PLACES.map((p) => (
            <button key={p.name} className={Math.abs(p.lat - lat) < 0.01 ? 'is-on' : ''} onClick={() => setLat(p.lat)}>
              {p.name}
            </button>
          ))}
        </div>
        <div className="cz-field">
          <label htmlFor="cz-sp-lat">
            <span>Latitude</span>
            <strong>
              {nf(Math.abs(lat), 1)}° {lat >= 0 ? 'N' : 'S'}
            </strong>
          </label>
          <input id="cz-sp-lat" type="range" min="-90" max="90" step="0.1" value={lat} onChange={(e) => setLat(+e.target.value)} />
        </div>
        <div className="cz-field">
          <label htmlFor="cz-sp-day">
            <span>Dia do ano</span>
            <strong>{dateLabel(day)}</strong>
          </label>
          <input id="cz-sp-day" type="range" min="1" max="365" value={day} onChange={(e) => setDay(+e.target.value)} />
          <div className="cz-chips">
            <button onClick={() => setDay(172)}>21 jun</button>
            <button onClick={() => setDay(355)}>21 dez</button>
            <button onClick={() => setDay(dayOfYear())}>Hoje</button>
          </div>
        </div>
        <p className="cz-sky-note">
          {state === 'sol'
            ? `O Sol não se põe: no ponto mais baixo, à meia-noite, ainda está acima do horizonte.`
            : state === 'noite'
              ? `O Sol não nasce. ${maxAlt > -6 ? 'Ao meio-dia, só um clarão azul aparece no horizonte.' : 'Mesmo ao meio-dia, é noite fechada.'}`
              : `O Sol sobe até ${nf(Math.max(maxAlt, 0), 0)}° acima do horizonte ao meio-dia.`}
        </p>
      </div>
    </div>
  )
}

/* ---------- Estações ---------- */
function Seasons() {
  const [month, setMonth] = useState(new Date().getMonth())
  // Ângulo da Terra na órbita: dezembro do lado direito, junho do esquerdo (visto de cima, eixo sempre apontando igual).
  const ang = ((month - 11.7) / 12) * 2 * Math.PI
  const ex = 300 + Math.cos(ang) * 230
  const ey = 160 + Math.sin(ang) * 95
  // Quanto o polo sul aponta para o Sol: +1 em dezembro, −1 em junho.
  const south = Math.cos(ang)
  const season = south > 0.5 ? ['Verão', 'Inverno'] : south < -0.5 ? ['Inverno', 'Verão'] : Math.sin(ang) > 0 ? ['Outono', 'Primavera'] : ['Primavera', 'Outono']
  const lightAngle = Math.atan2(160 - ey, 300 - ex) / RAD

  return (
    <div className="cz-seasons">
      <svg viewBox="0 0 600 330" role="img" aria-label="A Terra em volta do Sol com o eixo inclinado">
        <ellipse cx="300" cy="160" rx="230" ry="95" fill="none" stroke="rgba(178,140,255,.3)" strokeDasharray="4 6" />
        <circle cx="300" cy="160" r="38" fill="#ffcf6b" className="cz-season-sun" />
        <circle cx="300" cy="160" r="60" fill="#ffcf6b" opacity=".12" />
        {MONTHS.map((m, i) => {
          const a = ((i - 11.7) / 12) * 2 * Math.PI
          return (
            <text key={m} x={300 + Math.cos(a) * 262} y={164 + Math.sin(a) * 118} textAnchor="middle" className={`cz-sp-tick ${i === month ? 'is-on' : ''}`}>
              {m}
            </text>
          )
        })}
        <g style={{ transform: `translate(${ex}px, ${ey}px)`, transition: 'transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1)' }}>
          <g transform={`rotate(${lightAngle})`}>
            <circle r="22" fill="#1d3f7a" />
            <path d="M0,-22 A22,22 0 0,1 0,22 Z" fill="#6fb4ff" />
          </g>
          <g transform="rotate(23.4)">
            <line y1="-36" y2="36" stroke="#fff" strokeWidth="1.5" strokeDasharray="3 3" />
            <text y="-40" textAnchor="middle" className="cz-sp-tick">N</text>
            <text y="50" textAnchor="middle" className="cz-sp-tick">S</text>
          </g>
        </g>
      </svg>
      <div className="cz-seasons-side">
        <div className="cz-field">
          <label htmlFor="cz-season-m">
            <span>Mês</span>
            <strong>{MONTHS[month]}</strong>
          </label>
          <input id="cz-season-m" type="range" min="0" max="11" value={month} onChange={(e) => setMonth(+e.target.value)} />
        </div>
        <div className="cz-season-pair">
          <div>
            <span>Hemisfério Sul (Brasil)</span>
            <AnimatePresence mode="wait">
              <motion.strong key={season[0]} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {season[0]}
              </motion.strong>
            </AnimatePresence>
          </div>
          <div>
            <span>Hemisfério Norte</span>
            <AnimatePresence mode="wait">
              <motion.strong key={season[1]} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {season[1]}
              </motion.strong>
            </AnimatePresence>
          </div>
        </div>
        <p className="cz-sky-note">
          O eixo da Terra é inclinado 23,4° e aponta sempre para o mesmo lado do espaço. Quando o hemisfério Sul está virado
          para o Sol, recebe luz mais direta e dias mais longos: é verão aqui e inverno lá em cima.
        </p>
        <p className="cz-sky-note">
          <b>Não é a distância.</b> A Terra fica mais perto do Sol no começo de janeiro, em pleno inverno do hemisfério Norte.
        </p>
      </div>
    </div>
  )
}

/* ---------- Fases da Lua ---------- */
const SYNODIC = 29.530588
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14)
const moonAgeToday = () => ((((Date.now() - NEW_MOON) / 86400000) % SYNODIC) + SYNODIC) % SYNODIC

function phaseName(age) {
  const f = age / SYNODIC
  if (f < 0.03 || f > 0.97) return 'Lua nova'
  if (f < 0.22) return 'Crescente'
  if (f < 0.28) return 'Quarto crescente'
  if (f < 0.47) return 'Crescente gibosa'
  if (f < 0.53) return 'Lua cheia'
  if (f < 0.72) return 'Minguante gibosa'
  if (f < 0.78) return 'Quarto minguante'
  return 'Minguante'
}

// Desenho da fase: a parte iluminada é limitada pela borda do disco e pelo terminador (uma elipse).
function moonPath(age, r, south) {
  const f = age / SYNODIC
  const k = Math.cos(f * 2 * Math.PI) // 1 = nova, −1 = cheia
  let waxing = f < 0.5
  if (south) waxing = !waxing // do hemisfério sul, a Lua aparece de cabeça para baixo
  const rx = Math.abs(k) * r
  const lit = waxing ? 1 : 0 // lado iluminado: direita (1) ou esquerda (0)
  const outer = `M0,${-r} A${r},${r} 0 0,${lit} 0,${r}`
  const sweep = k > 0 ? (lit ? 0 : 1) : lit
  return `${outer} A${rx},${r} 0 0,${sweep} 0,${-r} Z`
}

function MoonPhases() {
  const [age, setAge] = useState(moonAgeToday)
  const [south, setSouth] = useState(true)
  const lit = (1 - Math.cos((age / SYNODIC) * 2 * Math.PI)) / 2

  return (
    <div className="cz-moonphase">
      <div className="cz-moonphase-stage">
        <svg viewBox="-120 -120 240 240" role="img" aria-label={`Fase da Lua: ${phaseName(age)}`}>
          <defs>
            <radialGradient id="cz-mp-lit" cx="40%" cy="38%">
              <stop offset="0" stopColor="#fbf7ea" />
              <stop offset="1" stopColor="#c9c2ad" />
            </radialGradient>
          </defs>
          <circle r="100" fill="#1a1830" />
          <path d={moonPath(age, 100, south)} fill="url(#cz-mp-lit)" />
          <g fill="#000" opacity=".12">
            <circle cx="-30" cy="-25" r="22" />
            <circle cx="25" cy="30" r="15" />
            <circle cx="40" cy="-40" r="10" />
            <circle cx="-45" cy="35" r="12" />
          </g>
        </svg>
      </div>
      <div className="cz-moonphase-side">
        <AnimatePresence mode="wait">
          <motion.strong key={phaseName(age)} className="cz-moonphase-name" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {phaseName(age)}
          </motion.strong>
        </AnimatePresence>
        <p className="cz-sky-note">
          {nf(lit * 100, 0)}% iluminada · {nf(age, 1)} dias desde a Lua nova
        </p>
        <div className="cz-field">
          <label htmlFor="cz-mp-age">
            <span>Dias do ciclo</span>
            <strong>{nf(age, 1)} / 29,5</strong>
          </label>
          <input id="cz-mp-age" type="range" min="0" max={SYNODIC} step="0.1" value={age} onChange={(e) => setAge(+e.target.value)} />
        </div>
        <div className="cz-chips">
          <button onClick={() => setAge(moonAgeToday())}>A Lua de hoje</button>
          <button className={south ? 'is-on' : ''} onClick={() => setSouth(true)}>
            Vista do Brasil
          </button>
          <button className={!south ? 'is-on' : ''} onClick={() => setSouth(false)}>
            Vista da Europa
          </button>
        </div>
        <p className="cz-sky-note">
          A Lua não muda de forma: metade dela está sempre iluminada pelo Sol. O que muda é quanto dessa metade fica virada
          para nós. E do hemisfério Sul ela aparece invertida: a crescente brilha do lado esquerdo.
        </p>
      </div>
    </div>
  )
}

/* ---------- Eclipses ---------- */
// Área em comum entre dois círculos de raios r1 e r2 com centros a uma distância d.
function overlap(r1, r2, d) {
  if (d >= r1 + r2) return 0
  if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) ** 2
  const a = Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1))
  const b = Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2))
  return r1 * r1 * (a - Math.sin(2 * a) / 2) + r2 * r2 * (b - Math.sin(2 * b) / 2)
}

const SOLAR_KINDS = [
  { id: 'total', label: 'Total', moon: 51, text: 'A Lua está mais perto da Terra e parece um pouquinho maior que o Sol. Ela cobre tudo: por alguns minutos o dia vira noite, a temperatura cai e aparece a coroa, a atmosfera do Sol.' },
  { id: 'anular', label: 'Anular', moon: 43, text: 'A órbita da Lua não é um círculo perfeito. Quando o eclipse acontece com ela mais longe, parece menor que o Sol e sobra um anel de fogo em volta. O Nordeste do Brasil viu um em outubro de 2023.' },
]

function SolarEclipse() {
  const [x, setX] = useState(-1.4)
  const [k, setK] = useState(0)
  const kind = SOLAR_KINDS[k]
  const d = Math.abs(x) * 50
  const cover = overlap(50, kind.moon, d) / (Math.PI * 2500)
  const total = kind.id === 'total' && d < 1.5
  const ring = kind.id === 'anular' && d < 3
  const stage = cover === 0 ? 'Sem eclipse' : total ? 'Total' : ring ? 'Anel de fogo' : `Parcial · ${nf(cover * 100, 0)}% coberto`
  return (
    <div className="cz-eclipse" style={{ '--dark': total ? 0.92 : cover * cover * 0.7 }}>
      <svg viewBox="-160 -110 320 220" role="img" aria-label="A Lua passando na frente do Sol">
        <rect x="-160" y="-110" width="320" height="220" className="cz-eclipse-sky" />
        <g opacity={total ? 1 : 0} className="cz-corona">
          {Array.from({ length: 18 }, (_, i) => (
            <path key={i} d="M0,-52 Q6,-90 0,-118 Q-6,-90 0,-52" fill="#fff" opacity=".35" transform={`rotate(${i * 20 + (i % 3) * 5})`} />
          ))}
          <circle r="66" fill="#fff" opacity=".22" />
        </g>
        <circle r="50" fill="#ffd27a" className={ring ? 'cz-ring-fire' : undefined} />
        <motion.circle r={kind.moon} fill="#05040c" animate={{ cx: x * 50, r: kind.moon }} transition={{ duration: 0.15 }} />
        {total && <circle cx="36" cy="-34" r="3" fill="#fff" className="cz-diamond" />}
        <text y="100" textAnchor="middle" className="cz-sp-tick">
          {total ? 'TOTALIDADE: DÁ PARA VER ESTRELAS DE DIA' : ring ? 'O ANEL DE FOGO' : ''}
        </text>
      </svg>
      <div className="cz-chips" role="group" aria-label="Tipo de eclipse solar">
        {SOLAR_KINDS.map((s, i) => (
          <button key={s.id} className={i === k ? 'is-on' : ''} onClick={() => setK(i)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="cz-field">
        <label htmlFor="cz-ec-x">
          <span>Mova a Lua</span>
          <strong>{stage}</strong>
        </label>
        <input id="cz-ec-x" type="range" min="-2.2" max="2.2" step="0.01" value={x} onChange={(e) => setX(+e.target.value)} />
      </div>
      <p className="cz-sky-note">{kind.text}</p>
      <p className="cz-sky-note">
        <b>Nunca olhe para o Sol sem óculos próprios para eclipse,</b> nem na fase parcial. Óculos escuros comuns não protegem.
      </p>
    </div>
  )
}

const UMBRA = 70
const PENUMBRA = 130
const MOON = 26

function LunarEclipse() {
  const [x, setX] = useState(-1.9)
  const d = Math.hypot(x * 100, 8)
  const inPen = overlap(MOON, PENUMBRA, d) / (Math.PI * MOON * MOON)
  const inUmbra = overlap(MOON, UMBRA, d) / (Math.PI * MOON * MOON)
  const stage = inPen === 0 ? 'Sem eclipse' : inUmbra === 0 ? 'Penumbral' : inUmbra < 0.999 ? `Parcial · ${nf(inUmbra * 100, 0)}% na sombra` : 'Total: Lua de sangue'
  const text =
    inPen === 0
      ? 'Lua cheia comum: a luz do Sol bate nela sem nada no caminho.'
      : inUmbra === 0
        ? 'A Lua entrou na penumbra, a sombra fraca da Terra. Ela escurece só um pouco: muita gente nem percebe.'
        : inUmbra < 0.999
          ? 'Uma parte da Lua já está na umbra, a sombra escura do meio. Parece que alguém deu uma mordida nela.'
          : 'A Lua inteira está na umbra, mas não some: fica vermelha. É a luz de todos os nasceres e pores do sol da Terra, desviada pela nossa atmosfera até ela.'
  return (
    <div className="cz-eclipse">
      <svg viewBox="-220 -110 440 220" role="img" aria-label="A Lua atravessando a sombra da Terra">
        <defs>
          <radialGradient id="cz-pen">
            <stop offset={UMBRA / PENUMBRA} stopColor="#000" stopOpacity=".45" />
            <stop offset="1" stopColor="#000" stopOpacity=".05" />
          </radialGradient>
          <clipPath id="cz-moon-clip">
            <motion.circle r={MOON} cy="8" animate={{ cx: x * 100 }} transition={{ duration: 0.15 }} />
          </clipPath>
        </defs>
        <rect x="-220" y="-110" width="440" height="220" fill="#05040f" />
        <circle r={PENUMBRA} fill="none" stroke="rgba(255,255,255,.18)" strokeDasharray="3 5" />
        <circle r={UMBRA} fill="none" stroke="rgba(255,140,90,.35)" strokeDasharray="3 5" />
        <text y={-PENUMBRA - 6} textAnchor="middle" className="cz-sp-tick">PENUMBRA</text>
        <text y={-UMBRA - 6} textAnchor="middle" className="cz-sp-tick">UMBRA</text>
        <motion.circle r={MOON} cy="8" fill="#ece6d2" animate={{ cx: x * 100 }} transition={{ duration: 0.15 }} />
        <g clipPath="url(#cz-moon-clip)">
          <circle r={PENUMBRA} fill="url(#cz-pen)" />
          <circle r={UMBRA} fill="#8a2c12" opacity=".92" />
          <circle r={UMBRA} fill="#000" opacity={0.25 + 0.2 * (1 - inUmbra)} />
        </g>
        <text y="100" textAnchor="middle" className="cz-sp-tick">SOMBRA DA TERRA VISTA DE FRENTE</text>
      </svg>
      <div className="cz-field">
        <label htmlFor="cz-lun-x">
          <span>Mova a Lua</span>
          <strong>{stage}</strong>
        </label>
        <input id="cz-lun-x" type="range" min="-2.1" max="2.1" step="0.01" value={x} onChange={(e) => setX(+e.target.value)} />
      </div>
      <p className="cz-sky-note">{text}</p>
      <p className="cz-sky-note">
        <b>Esse pode olhar à vontade.</b> E dá para ver de toda a metade da Terra onde é noite naquela hora.
      </p>
    </div>
  )
}

function Eclipses() {
  const [tab, setTab] = useState('solar')
  return (
    <div className="cz-eclipses">
      <div className="cz-chips cz-eclipse-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'solar'} className={tab === 'solar' ? 'is-on' : ''} onClick={() => setTab('solar')}>
          ☀ Eclipse solar · a Lua tapa o Sol
        </button>
        <button role="tab" aria-selected={tab === 'lunar'} className={tab === 'lunar' ? 'is-on' : ''} onClick={() => setTab('lunar')}>
          ☾ Eclipse lunar · a Terra faz sombra na Lua
        </button>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}>
          {tab === 'solar' ? <SolarEclipse /> : <LunarEclipse />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---------- Aurora ---------- */
function Aurora() {
  return (
    <div className="cz-aurora" aria-hidden="true">
      <span />
      <span />
      <span />
      <div className="cz-aurora-ground" />
    </div>
  )
}

/* ---------- Céu azul, pôr do sol vermelho ---------- */
function SkyColor() {
  const [alt, setAlt] = useState(60)
  const t = Math.min(Math.max(alt / 60, 0), 1)
  const top = `hsl(${215 - (1 - t) * 15} ${60 + t * 20}% ${12 + t * 40}%)`
  const bottom = alt < 0 ? 'hsl(260 40% 14%)' : `hsl(${20 + t * 180} ${90 - t * 30}% ${50 + t * 20}%)`
  const air = (1 / Math.sin(Math.max(alt, 1) * RAD)).toFixed(0)
  return (
    <div className="cz-skycolor">
      <div className="cz-skycolor-view" style={{ '--top': top, '--bottom': bottom }}>
        <motion.span className="cz-skycolor-sun" animate={{ bottom: `${Math.max(alt, -8) * 1.2 + 8}%`, background: alt < 12 ? '#ff7a3d' : '#fff6d8' }} />
        <div className="cz-skycolor-ground" />
      </div>
      <div>
        <div className="cz-field">
          <label htmlFor="cz-sc-alt">
            <span>Altura do Sol</span>
            <strong>{alt}°</strong>
          </label>
          <input id="cz-sc-alt" type="range" min="-6" max="70" value={alt} onChange={(e) => setAlt(+e.target.value)} />
        </div>
        <p className="cz-sky-note">
          A luz do Sol tem todas as cores. O ar espalha muito mais o azul do que o vermelho, e esse azul espalhado vem de todo
          lado: é a cor do céu.
        </p>
        <p className="cz-sky-note">
          {alt > 0 ? (
            <>
              Com o Sol a {alt}°, a luz atravessa <b>{air}×</b> mais ar do que com ele bem no alto. No caminho longo do fim de
              tarde, quase todo o azul fica espalhado pelo caminho e chegam até nós o laranja e o vermelho.
            </>
          ) : (
            <>O Sol já se pôs, mas ainda ilumina o alto da atmosfera: é o crepúsculo.</>
          )}
        </p>
      </div>
    </div>
  )
}

export default function Phenomena() {
  // Dispara uma vez para as auroras entrarem com um pouco de atraso.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 300)
    return () => clearTimeout(t)
  }, [])

  return (
    <main className="cz-page">
      <header className="cz-page-head">
        <span className="cz-eyebrow">Fenômenos da Terra</span>
        <h1 className="cz-display">
          <SplitText text="O céu daqui" delay={0.2} /> <em><SplitText text="também é espetáculo" delay={0.45} /></em>
        </h1>
        <p className="cz-lead">
          A inclinação do eixo, a dança da Lua e o ar que nos cobre criam fenômenos que dá para ver sem sair da Terra. Mexa em
          cada um.
        </p>
      </header>

      <Section
        eyebrow="Sol da meia-noite e noite polar"
        title="Onde o Sol não se põe"
        text="Perto dos polos, no verão, o Sol passa a noite rodando baixo no céu sem nunca sumir. No inverno, acontece o contrário: ele passa semanas sem nascer. Escolha um lugar e um dia e acompanhe o Sol por 24 horas."
      >
        <SunPath />
      </Section>

      <Section eyebrow="Estações do ano" title="Tudo por causa de uma inclinação">
        <Seasons />
      </Section>

      <Section eyebrow="Fases da Lua" title="Metade sempre acesa">
        <MoonPhases />
      </Section>

      <Section
        eyebrow="Eclipses"
        title="A coincidência perfeita"
        text="O Sol é cerca de 400 vezes maior que a Lua e está cerca de 400 vezes mais longe. Por isso os dois parecem do mesmo tamanho no céu, e a Lua consegue cobrir o Sol certinho."
      >
        <div className="cz-eclipse-row">
          <Eclipses />
          <div className="cz-grid-cards is-stack">
            <article className="cz-info-card">
              <h3>Por que não todo mês?</h3>
              <p>A órbita da Lua é inclinada uns 5° em relação à da Terra. Na maioria das luas novas e cheias, ela passa um pouco acima ou abaixo do alinhamento perfeito.</p>
            </article>
            <article className="cz-info-card">
              <h3>Qual é mais fácil de ver?</h3>
              <p>O lunar: aparece para toda a metade da Terra onde é noite. O solar total só é visto numa faixa estreita, de umas centenas de km, e cada lugar espera em média uns 375 anos por um.</p>
            </article>
            <article className="cz-info-card">
              <h3>Sempre em dupla</h3>
              <p>Eclipses costumam vir em pares: um solar e um lunar com duas semanas de diferença, quando o Sol, a Terra e a Lua passam pelo mesmo alinhamento.</p>
            </article>
          </div>
        </div>
      </Section>

      <Section
        eyebrow="Auroras"
        title="Cortinas de luz nos polos"
        text="O Sol sopra partículas carregadas, o vento solar. O campo magnético da Terra desvia a maioria delas e guia algumas até os polos, onde batem no ar e o fazem brilhar: verde do oxigênio a uns 100 a 200 km de altura, vermelho do oxigênio mais acima, e roxo e azul do nitrogênio."
      >
        {ready && <Aurora />}
        <div className="cz-grid-cards">
          <article className="cz-info-card">
            <h3>Boreal e austral</h3>
            <p>No norte, aurora boreal; no sul, aurora austral. Acontecem ao mesmo tempo, como reflexos uma da outra.</p>
          </article>
          <article className="cz-info-card">
            <h3>E no Brasil?</h3>
            <p>Estamos longe demais dos polos para ver auroras. Mas sobre o Brasil fica a Anomalia Magnética do Atlântico Sul, onde o campo magnético é mais fraco: satélites que passam por cima dela sofrem mais falhas com partículas do espaço.</p>
          </article>
          <article className="cz-info-card">
            <h3>Tempestades solares</h3>
            <p>Em maio de 2024, uma tempestade solar forte levou auroras até latitudes onde quase nunca aparecem, como o México e o sul da Europa.</p>
          </article>
        </div>
      </Section>

      <Section eyebrow="A cor do céu" title="Por que o céu é azul e o pôr do sol é laranja">
        <SkyColor />
      </Section>
    </main>
  )
}
