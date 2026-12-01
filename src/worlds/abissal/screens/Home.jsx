import { motion, useTransform } from 'framer-motion'
import { species } from '../data/animals'
import { Creature } from '../components/creatures'
import Whale from '../components/creatures/Whale'
import Jellyfish from '../components/Jellyfish'
import FishSchool from '../components/FishSchool'
import Seabed from '../components/Seabed'
import SplitText from '../../../core/components/SplitText'
import Counter from '../../../core/components/Counter'
import { usePointerParallax } from '../../../core/hooks/usePointer'

const EASE = [0.2, 0.8, 0.2, 1]

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease: EASE },
})

export default function Home({ navigate }) {
  const { x, y } = usePointerParallax()
  const whaleX = useTransform(x, (v) => v * -40)
  const whaleY = useTransform(y, (v) => v * -24)
  const jellyX = useTransform(x, (v) => v * 25)
  const jellyY = useTransform(y, (v) => v * 18)

  return (
    <main className="screen home">
      <FishSchool />

      <motion.div className="home-jellies" style={{ x: jellyX, y: jellyY }}>
        <Jellyfish className="jelly-a" hue="#8fd8ff" />
        <Jellyfish className="jelly-b" hue="#c9a6ff" />
        <Jellyfish className="jelly-c" hue="#7ff0e0" />
      </motion.div>

      <motion.div className="home-whale-parallax" style={{ x: whaleX, y: whaleY }}>
        <motion.div
          className="home-whale"
          initial={{ x: '60vw', opacity: 0, rotate: -4 }}
          animate={{ x: 0, opacity: 1, rotate: -8 }}
          transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="swim">
            <Whale />
          </div>
        </motion.div>
      </motion.div>

      <div className="home-grid">
        <section className="home-hero">
          <motion.p className="eyebrow" {...fadeUp(0.2)}>
            <span className="dot" /> Expedição Abissal · Documentário interativo
          </motion.p>
          <h1 className="display">
            <SplitText text="Profundezas" delay={0.4} />
            <br />
            <em>
              <SplitText text="Desconhecidas" delay={0.8} />
            </em>
          </h1>
          <motion.p className="lead" {...fadeUp(1.3)}>
            Uma jornada cinematográfica pelos oceanos do planeta — e pelos animais extraordinários que tornam
            suas águas vivas.
          </motion.p>
          <motion.div className="cta-row" {...fadeUp(1.5)}>
            <button className="btn-primary" onClick={() => navigate('explorar')}>
              Mergulhar
              <span className="btn-icon">↓</span>
            </button>
            <button className="btn-ghost" onClick={() => navigate('animal/baleia-jubarte')}>
              <span className="play-icon">▶</span>
              Conhecer a jubarte
            </button>
          </motion.div>
        </section>

        <motion.aside
          className="home-stats"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.15, delayChildren: 1.4 } } }}
        >
          {[
            { value: species.length, label: 'Espécies para explorar', unit: '' },
            { value: 10935, label: 'Metros no ponto mais fundo', unit: 'm' },
            { value: 71, label: 'Do planeta é oceano', unit: '%' },
          ].map((s) => (
            <motion.div
              key={s.label}
              className="stat"
              variants={{ hidden: { opacity: 0, x: 30 }, show: { opacity: 1, x: 0, transition: { duration: 0.9, ease: EASE } } }}
            >
              <span className="stat-value">
                <Counter value={s.value} delay={1.5} />
                <small>{s.unit}</small>
              </span>
              <span className="stat-label">{s.label}</span>
            </motion.div>
          ))}
        </motion.aside>

        <section className="home-featured">
          <motion.p className="eyebrow" {...fadeUp(1.7)}>
            Espécies em destaque
          </motion.p>
          <div className="mini-row">
            <motion.div
              className="marquee"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.8, ease: EASE }}
            >
              <div className="marquee-track">
                {[...species, ...species].map((a, i) => {
                  const dup = i >= species.length
                  return (
                    <button
                      key={i}
                      className="mini-card"
                      style={{ '--accent': a.accent }}
                      onClick={() => navigate(`animal/${a.id}`)}
                      aria-hidden={dup || undefined}
                      tabIndex={dup ? -1 : undefined}
                    >
                      <span className="mini-thumb">
                        <Creature art={a.art} />
                      </span>
                      <span className="mini-name">{a.fullName}</span>
                      <span className="mini-depth">−{a.depth.toLocaleString('pt-BR')} m</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>

            <motion.div
              className="expedition-card"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 2.2, ease: EASE }}
            >
              <span className="eyebrow">Próxima temporada</span>
              <strong>Abrolhos, Bahia</strong>
              <span className="expedition-sub">Jubartes · Jul — Nov</span>
              <button className="btn-small" onClick={() => navigate('animal/baleia-jubarte')}>
                Acompanhar →
              </button>
            </motion.div>
          </div>
        </section>
      </div>


      <Seabed />
    </main>
  )
}
