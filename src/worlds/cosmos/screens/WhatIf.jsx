import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Planet from '../components/Planet'
import Probe from '../components/Probe'
import { nf } from '../utils/format'
import { formatSpan } from './Timeline'
import SplitText from '../../../core/components/SplitText'

const EASE = [0.2, 0.8, 0.2, 1]

function Scenario({ n, title, children }) {
  return (
    <section className="cz-section cz-whatif">
      <div className="cz-section-head">
        <span className="cz-eyebrow">E se… nº {n}</span>
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  )
}

function Effects({ items, on }) {
  return (
    <ul className="cz-effects">
      {items.map((it, i) => (
        <motion.li key={it.title} animate={{ opacity: on ? 1 : 0.35, x: on ? 0 : -6 }} transition={{ delay: on ? i * 0.15 : 0, duration: 0.4 }}>
          <strong>{it.title}</strong>
          <span>{it.text}</span>
        </motion.li>
      ))}
    </ul>
  )
}

/* 1. Sem Lua */
const NO_MOON = [
  { title: 'Marés bem menores', text: 'Só sobrariam as marés do Sol, com menos da metade da altura de hoje. Mangues e praias mudariam muito.' },
  { title: 'Noites muito mais escuras', text: 'Nada de luar. Corais que desovam guiados pela Lua cheia, e muitos outros animais, perderiam o relógio.' },
  { title: 'Eixo bambo', text: 'A Lua ajuda a manter a inclinação da Terra estável. Sem ela, o eixo poderia bambolear muito ao longo de milhões de anos, bagunçando as estações.' },
  { title: 'Fim dos eclipses', text: 'Nenhum eclipse do Sol ou da Lua, nunca mais.' },
]

function NoMoon() {
  const [gone, setGone] = useState(false)
  return (
    <div className="cz-whatif-row">
      <div className="cz-whatif-stage cz-moonless" data-gone={gone}>
        <div className="cz-tide" />
        <div className="cz-moonless-earth">
          <Planet id="terra" />
        </div>
        <motion.div className="cz-moonless-orbit" animate={{ opacity: gone ? 0 : 1, scale: gone ? 1.6 : 1 }} transition={{ duration: 1.2, ease: EASE }}>
          <span>
            <Planet id="lua" spin={false} />
          </span>
        </motion.div>
      </div>
      <div className="cz-whatif-side">
        <button className={`cz-btn ${gone ? 'cz-btn-ghost' : 'cz-btn-primary'}`} onClick={() => setGone((g) => !g)}>
          {gone ? '↺ Devolver a Lua' : '✕ Sumir com a Lua'}
        </button>
        <p className="cz-sky-note">A faixa azul em volta da Terra é a maré: a água "puxada" pela Lua e pelo Sol.</p>
        <Effects items={NO_MOON} on={gone} />
      </div>
    </div>
  )
}

/* 2. Rotação mais rápida */
const R_EQ = 6.378e6
const G = 9.81
const FLOAT_H = (2 * Math.PI * Math.sqrt(R_EQ / G)) / 3600 // ~1,41 h: aqui, quem está no equador flutua

function FastSpin() {
  const [hours, setHours] = useState(24)
  const w = (2 * Math.PI) / (hours * 3600)
  const a = w * w * R_EQ
  const kg = Math.max(0, 60 * (1 - a / G))
  const floating = hours <= FLOAT_H + 0.005
  return (
    <div className="cz-whatif-row">
      <div className="cz-whatif-stage cz-spin-stage">
        <div className="cz-spin-earth">
          <Planet id="terra" spinSeconds={Math.max(0.6, hours / 2.4)} />
        </div>
        <motion.span className="cz-spin-person" animate={{ y: floating ? -60 : -(1 - kg / 60) * 40 }} transition={{ duration: 0.4 }} aria-hidden="true">
          🧍
        </motion.span>
      </div>
      <div className="cz-whatif-side">
        <div className="cz-field">
          <label htmlFor="cz-spin-h">
            <span>Duração do dia</span>
            <strong>{hours >= 2 ? `${nf(hours, 0)} h` : `${nf(hours * 60, 0)} min`}</strong>
          </label>
          <input id="cz-spin-h" type="range" min={FLOAT_H} max="24" step="0.01" value={hours} onChange={(e) => setHours(+e.target.value)} style={{ direction: 'rtl' }} />
        </div>
        <dl className="cz-whatif-read">
          <div>
            <dt>Quem pesa 60 kg, no equador, pesaria</dt>
            <dd>{floating ? 'nada: flutua!' : `${nf(kg, kg < 10 ? 1 : 0)} kg`}</dd>
          </div>
          <div>
            <dt>Dia e noite</dt>
            <dd>{hours >= 4 ? `${nf(hours / 2, 0)} h cada` : `${nf((hours * 60) / 2, 0)} min cada`}</dd>
          </div>
        </dl>
        <p className="cz-sky-note">
          {floating
            ? 'Com um dia de 1 h 24 min, a Terra giraria tão rápido que, no equador, a força para fora empataria com a gravidade. Pessoas, oceanos e rochas começariam a ser lançados para o espaço.'
            : hours < 8
              ? 'Ventos fortíssimos e furacões o tempo todo. A água dos oceanos correria para o equador, inundando a faixa do meio do planeta.'
              : 'Hoje, girar já deixa você uns 0,3% mais leve no equador do que nos polos. Diminua a duração do dia e veja o que acontece.'}
        </p>
      </div>
    </div>
  )
}

/* 3. Sol vira buraco negro */
function SunHole() {
  const [hole, setHole] = useState(false)
  const [sec, setSec] = useState(0)
  useEffect(() => {
    if (!hole) return setSec(0)
    const t0 = performance.now()
    const id = setInterval(() => setSec(Math.min(500, ((performance.now() - t0) / 1000) * 70)), 50)
    return () => clearInterval(id)
  }, [hole])
  const dark = hole && sec >= 500
  return (
    <div className="cz-whatif-row">
      <div className={`cz-whatif-stage cz-sunhole ${dark ? 'is-dark' : ''}`}>
        <div className="cz-sunhole-center">
          <AnimatePresence mode="wait">
            {hole ? (
              <motion.span key="bn" className="cz-sunhole-bh" initial={{ scale: 3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1 }}>
                <Probe probe="buraco-negro" />
              </motion.span>
            ) : (
              <motion.span key="sol" className="cz-sunhole-sun" exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.8 }}>
                <Planet id="sol" />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className="cz-sunhole-orbit">
          <span>
            <Planet id="terra" spin={false} />
          </span>
        </div>
      </div>
      <div className="cz-whatif-side">
        <button className={`cz-btn ${hole ? 'cz-btn-ghost' : 'cz-btn-primary'}`} onClick={() => setHole((h) => !h)}>
          {hole ? '↺ Devolver o Sol' : '● Transformar o Sol em buraco negro'}
        </button>
        <dl className="cz-whatif-read">
          <div>
            <dt>A órbita da Terra</dt>
            <dd>continua igual</dd>
          </div>
          <div>
            <dt>Tempo desde a troca</dt>
            <dd>{hole ? `${Math.floor(sec / 60)} min ${String(Math.floor(sec % 60)).padStart(2, '0')} s` : '—'}</dd>
          </div>
        </dl>
        <p className="cz-sky-note">
          {!hole
            ? 'Com a mesma massa, o buraco negro puxaria a Terra com a mesma força: o planeta seguiria girando no mesmo lugar. Ele teria só uns 6 km de largura.'
            : !dark
              ? 'Por enquanto nada muda aqui: a última luz do Sol ainda está a caminho. Ela leva 8 minutos e 20 segundos para chegar.'
              : 'Escuridão. Em uma semana, a temperatura média cairia abaixo de zero; em um ano, para uns −70 °C. O fundo dos oceanos ficaria líquido por muito tempo, aquecido pelo calor de dentro da Terra.'}
        </p>
      </div>
    </div>
  )
}

/* 4. Túnel pela Terra */
function Tunnel() {
  const [jumping, setJumping] = useState(false)
  return (
    <div className="cz-whatif-row">
      <div className="cz-whatif-stage cz-tunnel">
        <div className="cz-tunnel-earth">
          <span className="cz-tunnel-hole" />
          <span className="cz-tunnel-core" />
          <span className={`cz-tunnel-person ${jumping ? 'is-falling' : ''}`} aria-hidden="true">
            🧍
          </span>
        </div>
      </div>
      <div className="cz-whatif-side">
        <button className={`cz-btn ${jumping ? 'cz-btn-ghost' : 'cz-btn-primary'}`} onClick={() => setJumping((j) => !j)}>
          {jumping ? '■ Parar' : '↓ Pular no túnel'}
        </button>
        <dl className="cz-whatif-read">
          <div>
            <dt>Até o outro lado</dt>
            <dd>uns 38 minutos</dd>
          </div>
          <div>
            <dt>Velocidade no centro</dt>
            <dd>uns 30 mil km/h</dd>
          </div>
        </dl>
        <p className="cz-sky-note">
          Você cairia acelerando até o centro e, depois, a gravidade passaria a te frear. Chegaria do outro lado parando bem na
          boca do túnel e, se ninguém te segurasse, cairia de volta: um vai e vem eterno (sem ar e sem atrito, claro).
        </p>
        <p className="cz-sky-note">
          <b>E não daria na China.</b> O outro lado de São Paulo é o Oceano Pacífico, a leste de Taiwan.
        </p>
      </div>
    </div>
  )
}

/* 5. Quanto tempo leva */
const PLACES = [
  { id: 'lua', name: 'Lua', km: 384400 },
  { id: 'marte', name: 'Marte', km: 54.6e6, note: 'na maior aproximação' },
  { id: 'sol', name: 'Sol', km: 149.6e6 },
  { id: 'plutao', name: 'Plutão', km: 5.9e9 },
  { id: 'proxima', name: 'Proxima Centauri', km: 4.01e13 },
]
const RIDES = [
  { id: 'pe', name: 'A pé', icon: '🚶', kmh: 5 },
  { id: 'bike', name: 'Bicicleta', icon: '🚲', kmh: 20 },
  { id: 'carro', name: 'Carro', icon: '🚗', kmh: 100 },
  { id: 'aviao', name: 'Avião', icon: '✈️', kmh: 900 },
  { id: 'foguete', name: 'Sonda mais rápida', icon: '🚀', kmh: 692000 },
]

function HowLong() {
  const [p, setP] = useState(0)
  const [r, setR] = useState(2)
  const years = PLACES[p].km / RIDES[r].kmh / 8766
  const lives = years / 76
  return (
    <div className="cz-howlong">
      <div className="cz-howlong-pick">
        <span className="cz-eyebrow">Para onde</span>
        <div className="cz-chips">
          {PLACES.map((x, i) => (
            <button key={x.id} className={i === p ? 'is-on' : ''} onClick={() => setP(i)}>
              {x.name}
            </button>
          ))}
        </div>
        <span className="cz-eyebrow">Como</span>
        <div className="cz-chips">
          {RIDES.map((x, i) => (
            <button key={x.id} className={i === r ? 'is-on' : ''} onClick={() => setR(i)}>
              {x.icon} {x.name}
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={`${p}-${r}`} className="cz-howlong-result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
          <span>
            {RIDES[r].icon} {RIDES[r].name}, sem parar, a {nf(RIDES[r].kmh)} km/h, até {PLACES[p].name}
            {PLACES[p].note ? ` (${PLACES[p].note})` : ''}:
          </span>
          <strong>{formatSpan(years)}</strong>
          <small>
            {lives >= 2
              ? `Umas ${nf(lives, 0)} vidas humanas inteiras, uma depois da outra.`
              : years >= 1
                ? 'Dá para fazer numa vida, se começar cedo.'
                : 'Bem rápido, na escala do espaço.'}
          </small>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default function WhatIf() {
  return (
    <main className="cz-page">
      <header className="cz-page-head">
        <span className="cz-eyebrow">E se…?</span>
        <h1 className="cz-display">
          <SplitText text="Mude uma coisa" delay={0.2} /> <em><SplitText text="e veja o que acontece" delay={0.45} /></em>
        </h1>
        <p className="cz-lead">Experimentos impossíveis, com a física de verdade. Aperte os botões, mexa nos controles e descubra.</p>
      </header>

      <Scenario n={1} title="E se a Lua sumisse?">
        <NoMoon />
      </Scenario>
      <Scenario n={2} title="E se a Terra girasse mais rápido?">
        <FastSpin />
      </Scenario>
      <Scenario n={3} title="E se o Sol virasse um buraco negro?">
        <SunHole />
      </Scenario>
      <Scenario n={4} title="E se desse para cair num túnel que atravessa a Terra?">
        <Tunnel />
      </Scenario>
      <Scenario n={5} title="E se a gente fosse para o espaço a pé?">
        <HowLong />
      </Scenario>
    </main>
  )
}
