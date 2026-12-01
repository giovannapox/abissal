import { useState } from 'react'
import { motion, useTransform } from 'framer-motion'
import { bodies, EARTH_G, findBody } from '../data/bodies'
import { MOONS } from '../data/moons'
import { formatKm, lightTime, nf } from '../utils/format'
import Planet from '../components/Planet'
import SplitText from '../../../core/components/SplitText'
import Counter from '../../../core/components/Counter'
import { usePointerParallax } from '../../../core/hooks/usePointer'

const EASE = [0.2, 0.8, 0.2, 1]
const JUMP_SPEED = Math.sqrt(2 * EARTH_G * 0.5) // velocidade de um pulo de 50 cm na Terra, em m/s

function Astronaut({ color }) {
  return (
    <svg viewBox="0 0 30 44" width="30" height="44" aria-hidden="true">
      <rect x="8" y="16" width="14" height="16" rx="5" fill="#e8ecf5" />
      <rect x="9" y="30" width="5" height="12" rx="2.5" fill="#d4dae8" />
      <rect x="16" y="30" width="5" height="12" rx="2.5" fill="#d4dae8" />
      <rect x="3" y="18" width="5" height="11" rx="2.5" fill="#d4dae8" />
      <rect x="22" y="18" width="5" height="11" rx="2.5" fill="#d4dae8" />
      <circle cx="15" cy="10" r="9" fill="#e8ecf5" />
      <rect x="9" y="6" width="12" height="8" rx="4" fill={color} opacity=".85" />
    </svg>
  )
}

// Mesmo impulso, gravidade diferente: altura e tempo no ar mudam de verdade. A altura na tela é comprimida.
function Jumper({ g, label, color }) {
  const height = (JUMP_SPEED ** 2) / (2 * g)
  const air = (2 * JUMP_SPEED) / g
  const px = Math.min(190, Math.max(4, 60 * Math.sqrt(EARTH_G / g)))
  const duration = Math.min(5, Math.max(0.3, air))
  return (
    <div className="cz-jumper">
      <div className="cz-jumper-track">
        <motion.div
          animate={{ y: [0, -px, 0] }}
          transition={{ duration, times: [0, 0.5, 1], ease: ['easeOut', 'easeIn'], repeat: Infinity, repeatDelay: 0.5 }}
        >
          <Astronaut color={color} />
        </motion.div>
        <span className="cz-jumper-ground" />
      </div>
      <strong>{label}</strong>
      <small>
        {height < 1 ? `${nf(height * 100, height < 0.1 ? 1 : 0)} cm` : `${nf(height, 1)} m`} de altura · {nf(air, air < 1 ? 2 : 1)} s no ar
      </small>
    </div>
  )
}

function Lab({ body }) {
  const [kg, setKg] = useState(60)
  const [age, setAge] = useState(20)
  const weight = (kg * body.gravity) / EARTH_G
  const localAge = body.yearDays ? (age * 365.25) / body.yearDays : null

  return (
    <section className="cz-section cz-lab">
      <div className="cz-section-head">
        <span className="cz-eyebrow">Laboratório</span>
        <h2>Você em {body.name}</h2>
      </div>

      <div className="cz-lab-grid">
        <div className="cz-lab-card">
          <label htmlFor="cz-lab-kg">
            <span>Seu peso na Terra</span>
            <strong>{kg} kg</strong>
          </label>
          <input id="cz-lab-kg" type="range" min="10" max="150" value={kg} onChange={(e) => setKg(+e.target.value)} />
          <p className="cz-lab-result">
            {body.id === 'terra' ? 'Aqui você pesa' : 'Lá você pesaria'} <b>{nf(weight, weight < 10 ? 1 : 0)} kg</b>
          </p>
          <p className="cz-lab-note">
            A gravidade em {body.name} é {nf(body.gravity / EARTH_G, 2)} vez{body.gravity / EARTH_G >= 2 ? 'es' : ''} a da Terra.
          </p>
        </div>

        <div className="cz-lab-card cz-lab-jump">
          <span className="cz-lab-title">O mesmo pulo, dois mundos</span>
          <div className="cz-jumpers">
            <Jumper g={EARTH_G} label="Terra" color="#6fb8ff" />
            {body.id !== 'terra' && <Jumper g={body.gravity} label={body.name} color={body.accent} />}
          </div>
        </div>

        {localAge != null && (
          <div className="cz-lab-card">
            <label htmlFor="cz-lab-age">
              <span>Sua idade na Terra</span>
              <strong>{age} anos</strong>
            </label>
            <input id="cz-lab-age" type="range" min="1" max="100" value={age} onChange={(e) => setAge(+e.target.value)} />
            <p className="cz-lab-result">
              Em {body.name} você teria <b>{nf(localAge, localAge < 10 ? 1 : 0)} {localAge >= 2 || localAge < 1 ? 'anos' : 'ano'}</b>
            </p>
            <p className="cz-lab-note">Um ano lá dura {body.yearLabel}.</p>
          </div>
        )}
      </div>
    </section>
  )
}

function SizeCompare({ body }) {
  // Estrelas se comparam com o Sol; o resto, com a Terra.
  const earth = findBody(body.star ? 'sol' : 'terra')
  const big = Math.max(body.radiusKm, earth.radiusKm)
  const r = (km) => Math.max(1.5, (km / big) * 120)
  const ratio = body.radiusKm / earth.radiusKm
  const ref = body.star ? ['Sol', 'Sóis', 'que o Sol'] : ['Terra', 'Terras', 'que a Terra']
  if (body.id === 'terra') return null
  return (
    <section className="cz-section cz-size">
      <div className="cz-section-head">
        <span className="cz-eyebrow">Tamanho</span>
        <h2>
          {ratio >= 1
            ? `Cabem ${nf(ratio, ratio < 10 ? 1 : 0)} ${ratio >= 2 ? ref[1] : ref[0]} de ponta a ponta`
            : `${nf(1 / ratio, 1)} vezes menor ${ref[2]}`}
        </h2>
      </div>
      <div className="cz-size-stage">
        {[body, earth].map((b) => (
          <motion.div
            key={b.id}
            className="cz-size-item"
            initial={{ opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: EASE }}
          >
            <span style={{ width: r(b.radiusKm) * 2, height: r(b.radiusKm) * 2 }}>
              <Planet id={b.id} />
            </span>
            <small>
              {b.name} · {nf(b.radiusKm * 2)} km
            </small>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function Moons({ body, navigate }) {
  const group = MOONS[body.id]
  if (!group) return null
  const biggest = Math.max(...group.list.map((m) => m.diameterKm))
  return (
    <section className="cz-section">
      <div className="cz-section-head">
        <span className="cz-eyebrow">Luas de {body.name}</span>
        <h2>{group.title}</h2>
        <p>{group.intro}</p>
      </div>
      <div className="cz-moons">
        {group.list.map((m, k) => (
          <motion.article
            key={m.name}
            className={`cz-moon ${findBody(m.art) ? 'has-page' : ''}`}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ delay: k * 0.1, duration: 0.8, ease: EASE }}
          >
            {/* Tamanho do desenho proporcional ao diâmetro real, entre as luas do mesmo grupo. */}
            <span className="cz-moon-art" style={{ width: `${30 + 70 * Math.sqrt(m.diameterKm / biggest)}%` }}>
              <Planet id={m.art} />
            </span>
            <h3>{m.name}</h3>
            <small>{nf(m.diameterKm)} km de diâmetro</small>
            <p>{m.text}</p>
            {findBody(m.art) && (
              <button className="cz-moon-link" onClick={() => navigate(`astro/${m.art}`)}>
                Visitar {m.name} →
              </button>
            )}
          </motion.article>
        ))}
      </div>
    </section>
  )
}

export default function Body({ body, navigate }) {
  const pointer = usePointerParallax()
  const px = useTransform(pointer.x, (v) => v * -24)
  const py = useTransform(pointer.y, (v) => v * -18)
  const i = bodies.indexOf(body)
  const prev = bodies[(i - 1 + bodies.length) % bodies.length]
  const next = bodies[(i + 1) % bodies.length]

  const times = (v) => (v >= 1000 ? nf(v) : nf(v, v < 1 ? (v < 0.01 ? 4 : 2) : v < 10 ? 2 : 0))
  const stats = body.star
    ? [
        { label: 'Diâmetro', value: body.radiusKm * 2, unit: 'km' },
        { label: 'Largura', text: `${times(body.radiusSun)} × o Sol` },
        { label: 'Massa', text: `${times(body.massSun)} × o Sol` },
        { label: 'Brilho', text: `${times(body.lumSun)} × o Sol` },
        { label: 'Temperatura', text: body.temp },
        { label: 'Constelação', text: body.constellation },
      ]
    : [
    { label: 'Diâmetro', value: body.radiusKm * 2, unit: 'km' },
    { label: 'Gravidade', value: body.gravity, unit: 'm/s²', decimals: body.gravity < 10 ? 2 : 1 },
    { label: 'Luas conhecidas', value: body.moons, unit: '' },
    { label: 'Dia', text: body.dayLabel },
    { label: 'Ano', text: body.yearLabel },
    { label: 'Temperatura', text: body.temp },
      ]

  return (
    <main className="cz-body" style={{ '--accent': body.accent }}>
      <section className="cz-body-hero">
        <div className="cz-body-text">
          <motion.span className="cz-eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            {body.type || body.kind}
          </motion.span>
          <h1 className="cz-display cz-body-name">
            <SplitText text={body.name} delay={0.3} />
          </h1>
          <motion.p className="cz-body-tagline" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8, ease: EASE }}>
            {body.tagline}
          </motion.p>
          {body.parent && (
            <motion.button
              className="cz-parent-link"
              onClick={() => navigate(`astro/${body.parent}`)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <span className="cz-parent-art">
                <Planet id={body.parent} spin={false} />
              </span>
              Gira em volta de {findBody(body.parent).name} →
            </motion.button>
          )}
          <motion.p className="cz-lead" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8, ease: EASE }}>
            {body.intro}
          </motion.p>
          <motion.div className="cz-body-distance" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 0.8 }}>
            <span>
              <small>Distância da Terra ({body.distanceNote})</small>
              <b>{body.fromEarthKm ? formatKm(body.fromEarthKm) : '0 km'}</b>
            </span>
            {body.fromEarthKm > 0 && (
              <span>
                <small>A luz leva</small>
                <b>{lightTime(body.fromEarthKm)}</b>
              </span>
            )}
          </motion.div>
        </div>

        <motion.div
          className="cz-body-art"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, ease: EASE }}
        >
          {body.bigMoon && (
            <span className="cz-body-orbit" aria-hidden="true">
              <span className="cz-body-moon">
                <i />
                <small>{body.bigMoon}</small>
              </span>
            </span>
          )}
          <motion.div style={{ x: px, y: py }}>
            <Planet id={body.id} />
          </motion.div>
        </motion.div>
      </section>

      <section className="cz-section">
        <dl className="cz-body-stats">
          {stats.map((s, k) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: k * 0.06, duration: 0.7, ease: EASE }}
            >
              <dt>{s.label}</dt>
              <dd>
                {s.text ?? (
                  <>
                    <Counter value={s.value} decimals={s.decimals} />
                    {s.unit && <small> {s.unit}</small>}
                  </>
                )}
              </dd>
            </motion.div>
          ))}
        </dl>
      </section>

      {body.kind === 'Planeta anão' && (
        <section className="cz-section cz-callout-wrap">
          <button className="cz-callout" onClick={() => navigate('anoes')}>
            <span className="cz-eyebrow">Por que planeta anão?</span>
            <strong>
              {body.id === 'plutao'
                ? 'Em 2006, Plutão deixou de ser chamado de planeta. Mas continua no Sistema Solar.'
                : `${body.name} gira em volta do Sol e tem gravidade para moldar a própria forma, mas não domina a própria órbita.`}
            </strong>
            <em>Entenda as três regras →</em>
          </button>
        </section>
      )}

      {!body.star && <Moons body={body} navigate={navigate} />}
      {!body.star && <Lab key={body.id} body={body} />}
      <SizeCompare body={body} />

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">Curiosidades</span>
          <h2>O que pouca gente sabe</h2>
        </div>
        <div className="cz-facts">
          {body.facts.map((f, k) => (
            <motion.article
              key={f.title}
              className="cz-fact"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: k * 0.1, duration: 0.8, ease: EASE }}
            >
              <span className="cz-fact-num">{String(k + 1).padStart(2, '0')}</span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <nav className="cz-body-pager" aria-label="Outros astros">
        {[
          { b: prev, dir: '←', label: 'Anterior' },
          { b: next, dir: '→', label: 'Próximo' },
        ].map(({ b, dir, label }) => (
          <button key={label} style={{ '--accent': b.accent }} onClick={() => navigate(`astro/${b.id}`)}>
            <span className="cz-body-pager-art">
              <Planet id={b.id} spin={false} />
            </span>
            <span>
              <small>
                {label} {dir}
              </small>
              <strong>{b.name}</strong>
            </span>
          </button>
        ))}
      </nav>
    </main>
  )
}
