import { useState } from 'react'
import { motion, useTransform } from 'framer-motion'
import { bodies, EARTH_G } from '../data/bodies'
import { formatKm, nf } from '../utils/format'
import Planet from '../components/Planet'
import SplitText from '../../../core/components/SplitText'
import Counter from '../../../core/components/Counter'
import { usePointerParallax } from '../../../core/hooks/usePointer'

const EASE = [0.2, 0.8, 0.2, 1]

const STATS = [
  { value: 8, label: 'planetas em volta do Sol' },
  { value: 100, prefix: '+', unit: 'bi', label: 'estrelas na Via Láctea' },
  { value: 13.8, decimals: 1, unit: 'bi anos', label: 'de idade do universo' },
]

// Quanto uma pessoa "pesaria" em cada astro: a massa é a mesma, a força da gravidade muda.
function Scale() {
  const [kg, setKg] = useState(60)
  const places = bodies.filter((b) => b.id !== 'sol' && !b.dwarf && !b.parent)
  const sun = bodies.find((b) => b.id === 'sol')
  const max = Math.max(...places.map((b) => b.gravity))

  return (
    <section className="cz-section cz-scale">
      <div className="cz-section-head">
        <span className="cz-eyebrow">Balança do Sistema Solar</span>
        <h2>Quanto você pesaria em cada mundo?</h2>
        <p>
          Sua massa é a mesma em qualquer lugar. O que muda é a força com que cada astro te puxa para baixo. Arraste para
          escolher seu peso na Terra.
        </p>
      </div>

      <label className="cz-scale-input" htmlFor="cz-scale-kg">
        <span>Seu peso na Terra</span>
        <strong>{kg} kg</strong>
        <input id="cz-scale-kg" type="range" min="10" max="150" value={kg} onChange={(e) => setKg(+e.target.value)} />
      </label>

      <ul className="cz-scale-list">
        {places.map((b, i) => {
          const w = (kg * b.gravity) / EARTH_G
          return (
            <motion.li
              key={b.id}
              style={{ '--accent': b.accent }}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.05, duration: 0.6, ease: EASE }}
            >
              <span className="cz-scale-art">
                <Planet id={b.id} spin={false} />
              </span>
              <span className="cz-scale-name">{b.name}</span>
              <span className="cz-scale-bar">
                <motion.span animate={{ width: `${(b.gravity / max) * 100}%` }} transition={{ duration: 0.8, ease: EASE }} />
              </span>
              <span className="cz-scale-value">{nf(w, w < 10 ? 1 : 0)} kg</span>
            </motion.li>
          )
        })}
      </ul>
      <p className="cz-scale-sun">
        E no Sol? Se desse para ficar de pé lá, você pesaria <b>{nf((kg * sun.gravity) / EARTH_G)} kg</b> — 28 vezes mais
        que aqui.
      </p>
    </section>
  )
}

export default function Home({ navigate }) {
  const pointer = usePointerParallax()
  const px = useTransform(pointer.x, (v) => v * -28)
  const py = useTransform(pointer.y, (v) => v * -20)
  const mx = useTransform(pointer.x, (v) => v * 40)
  const my = useTransform(pointer.y, (v) => v * 30)
  const featured = bodies.filter((b) => b.id !== 'terra' && !b.parent)

  return (
    <main className="cz-home">
      <section className="cz-hero">
        <div className="cz-hero-text">
          <motion.span className="cz-eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.8 }}>
            Capítulo II · Cosmos
          </motion.span>
          <h1 className="cz-display">
            <SplitText text="Até onde a vista" delay={0.5} />
            <br />
            <em>
              <SplitText text="não alcança" delay={1} />
            </em>
          </h1>
          <motion.p className="cz-lead" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.9, ease: EASE }}>
            Saia da Terra e vá cada vez mais longe: planetas, sondas, estrelas vizinhas e galáxias inteiras. Tudo na escala
            real das distâncias.
          </motion.p>
          <motion.div className="cz-actions" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6, duration: 0.9, ease: EASE }}>
            <button className="cz-btn cz-btn-primary" onClick={() => navigate('viagem')}>
              Decolar
              <span aria-hidden="true">↑</span>
            </button>
            <button className="cz-btn cz-btn-ghost" onClick={() => navigate('sistema')}>
              Ver o sistema solar
            </button>
          </motion.div>
          <motion.dl className="cz-stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9, duration: 1 }}>
            {STATS.map((s) => (
              <div key={s.label}>
                <dt>
                  {s.prefix}
                  <Counter value={s.value} decimals={s.decimals} delay={2} />
                  {s.unit && <small> {s.unit}</small>}
                </dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.div
          className="cz-hero-art"
          initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 2, delay: 0.2, ease: EASE }}
        >
          <motion.div className="cz-hero-planet" style={{ x: px, y: py }}>
            <button className="cz-hero-planet-btn" onClick={() => navigate('astro/saturno')} aria-label="Conhecer Saturno">
              <Planet id="saturno" />
            </button>
          </motion.div>
          <motion.div className="cz-hero-moon" style={{ x: mx, y: my }}>
            <Planet id="lua" />
          </motion.div>
          <span className="cz-hero-caption">Saturno · clique para visitar</span>
        </motion.div>
      </section>

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">Astros</span>
          <h2>Escolha um destino</h2>
        </div>
        <div className="cz-cards">
          {featured.map((b, i) => (
            <motion.button
              key={b.id}
              className="cz-card"
              style={{ '--accent': b.accent }}
              onClick={() => navigate(`astro/${b.id}`)}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: (i % 5) * 0.07, duration: 0.7, ease: EASE }}
            >
              <span className="cz-card-art">
                <Planet id={b.id} />
              </span>
              <strong>{b.name}</strong>
              <small>{b.kind}</small>
              <span className="cz-card-distance">{formatKm(b.fromEarthKm)}</span>
            </motion.button>
          ))}
        </div>
      </section>

      <Scale />

      <section className="cz-section cz-cta">
        <span className="cz-eyebrow">A viagem</span>
        <h2>Da plataforma de lançamento até Andrômeda</h2>
        <p>25 paradas, de 0 km até 2,5 milhões de anos-luz. Role a página e veja a Terra ficar para trás.</p>
        <button className="cz-btn cz-btn-primary" onClick={() => navigate('viagem')}>
          Começar a viagem
          <span aria-hidden="true">↑</span>
        </button>
      </section>
    </main>
  )
}
