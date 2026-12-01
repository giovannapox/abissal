import { useState } from 'react'
import { motion } from 'framer-motion'
import { findBody } from '../data/bodies'
import { ROTATION } from '../data/rotation'
import { nf } from '../utils/format'
import Planet from '../components/Planet'
import SplitText from '../../../core/components/SplitText'

const EASE = [0.2, 0.8, 0.2, 1]
const EARTH_SECONDS = 8 // na velocidade 1×, um dia da Terra dura 8 segundos na tela

const SPEEDS = [1, 10, 100]

function dayLabel(hours) {
  if (hours < 48) {
    const h = Math.floor(hours)
    const m = Math.round((hours - h) * 60)
    return m ? `${h} h ${m} min` : `${h} h`
  }
  return `${nf(hours / 24, 1)} dias`
}

function Spinner({ r, speed, index }) {
  const body = findBody(r.id)
  const seconds = (r.hours / 23.93) * (EARTH_SECONDS / speed)
  const retro = r.tilt > 90
  return (
    <motion.article
      className="cz-spin-card"
      style={{ '--accent': body.accent }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: (index % 3) * 0.1, duration: 0.7, ease: EASE }}
    >
      <div className="cz-spin-stage">
        <span className="cz-spin-orbit" aria-hidden="true" />
        {/* Gira o desenho inteiro pela inclinação: o equador e o eixo ficam no ângulo real. */}
        <motion.div
          className="cz-spin-tilt"
          initial={{ rotate: 0 }}
          whileInView={{ rotate: r.tilt }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, delay: 0.3, ease: EASE }}
        >
          <span className="cz-spin-axis" aria-hidden="true" />
          <span className="cz-spin-planet">
            <Planet id={r.id} spinSeconds={seconds} ringTilt={0} />
          </span>
        </motion.div>
      </div>
      <h3>{body.name}</h3>
      <dl>
        <div>
          <dt>Inclinação</dt>
          <dd>{nf(r.tilt, r.tilt < 1 ? 2 : 1)}°</dd>
        </div>
        <div>
          <dt>Um dia</dt>
          <dd>{dayLabel(r.hours)}</dd>
        </div>
      </dl>
      {retro && <span className="cz-spin-retro">↺ gira ao contrário</span>}
      <p>{r.note}</p>
    </motion.article>
  )
}

export default function Rotation() {
  const [speed, setSpeed] = useState(0)

  return (
    <main className="cz-page">
      <header className="cz-page-head">
        <span className="cz-eyebrow">Rotação e eixo</span>
        <h1 className="cz-display">
          <SplitText text="Cada planeta" delay={0.2} /> <em><SplitText text="gira de um jeito" delay={0.5} /></em>
        </h1>
        <p className="cz-lead">
          Todos giram em torno de um eixo, mas cada eixo tem uma inclinação, e cada dia tem uma duração. A linha tracejada
          mostra o eixo de cada um, do polo norte ao polo sul, no ângulo real. As velocidades estão em proporção real: na
          velocidade 1×, um dia da Terra dura {EARTH_SECONDS} segundos.
        </p>
        <div className="cz-segmented" role="radiogroup" aria-label="Velocidade das rotações">
          {SPEEDS.map((s, i) => (
            <button key={s} role="radio" aria-checked={speed === i} className={speed === i ? 'is-on' : ''} onClick={() => setSpeed(i)}>
              {s}×
            </button>
          ))}
        </div>
      </header>

      <section className="cz-section">
        <div className="cz-spin-grid">
          {ROTATION.map((r, i) => (
            <Spinner key={r.id} r={r} speed={SPEEDS[speed]} index={i} />
          ))}
        </div>
      </section>

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">E por que isso importa?</span>
          <h2>A inclinação faz as estações</h2>
          <p>
            Não é a distância até o Sol que faz o verão: a órbita da Terra é quase um círculo. É a inclinação de 23,4°.
            Em dezembro, o hemisfério sul fica virado para o Sol e recebe luz mais direta e dias mais longos: é verão no
            Brasil e inverno na Europa. Seis meses depois, a Terra está do outro lado da órbita, o eixo continua apontando
            para o mesmo lugar, e tudo se inverte.
          </p>
        </div>
        <div className="cz-seasons">
          {[
            { label: 'Dezembro', note: 'Verão no Brasil', side: 'left' },
            { label: 'Junho', note: 'Inverno no Brasil', side: 'right' },
          ].map((s) => (
            <figure key={s.label} className={`cz-season is-${s.side}`}>
              <div className="cz-season-scene">
                <span className="cz-season-sun" aria-hidden="true" />
                <span className="cz-season-earth">
                  <span className="cz-spin-axis" aria-hidden="true" />
                  <Planet id="terra" />
                </span>
              </div>
              <figcaption>
                <b>{s.label}</b> · {s.note}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  )
}
