import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { bodies } from '../data/bodies'
import Planet from '../components/Planet'
import SplitText from '../../../core/components/SplitText'

const EASE = [0.2, 0.8, 0.2, 1]

// A definição de planeta votada pela União Astronômica Internacional em 2006.
const RULES = [
  { title: 'Gira em volta do Sol', text: 'Tem órbita própria em volta do Sol, e não em volta de outro planeta.' },
  { title: 'É arredondado pela própria gravidade', text: 'Tem massa suficiente para a gravidade moldar o corpo inteiro numa forma arredondada.' },
  { title: 'Limpou a vizinhança da órbita', text: 'É de longe o objeto dominante da sua região: tirou do caminho, engoliu ou capturou o que havia por perto.' },
]

const CANDIDATES = [
  { art: 'terra', name: 'Terra', checks: [true, true, true], verdict: 'Planeta', why: 'Passa nas três regras. A Terra tem milhões de vezes mais massa que tudo o que cruza a órbita dela.' },
  { art: 'jupiter', name: 'Júpiter', checks: [true, true, true], verdict: 'Planeta', why: 'Passa com folga: a gravidade de Júpiter organiza até os asteroides de outras regiões.' },
  { art: 'lua', name: 'Lua', checks: [false, true, true], verdict: 'Lua', why: 'É redonda, mas gira em volta da Terra. Quem gira em volta de um planeta é lua, não importa o tamanho.' },
  { art: 'plutao', name: 'Plutão', checks: [true, true, false], verdict: 'Planeta anão', why: 'Gira em volta do Sol e é redondo, mas divide a região com milhares de objetos do Cinturão de Kuiper e ainda cruza a órbita de Netuno. Não domina a vizinhança.' },
  { art: 'ceres', name: 'Ceres', checks: [true, true, false], verdict: 'Planeta anão', why: 'É o maior objeto do cinturão de asteroides, mas tem só um quarto da massa do cinturão. O resto continua por ali.' },
  { art: 'eris', name: 'Éris', checks: [true, true, false], verdict: 'Planeta anão', why: 'Tem mais massa que Plutão, mas vive no meio do disco disperso, cheio de outros objetos gelados.' },
  { art: 'fobos', name: 'Um asteroide', checks: [true, false, false], verdict: 'Corpo menor', why: 'Gira em volta do Sol, mas é pequeno demais para a gravidade deixá-lo redondo. Fica com forma de batata.' },
]

const TIMELINE = [
  { year: '1930', text: 'Clyde Tombaugh descobre Plutão e ele vira o nono planeta.' },
  { year: '1978', text: 'Descobrem Caronte e, pela órbita dela, medem a massa de Plutão: bem menor do que se pensava.' },
  { year: '1992', text: 'Aparece o primeiro de muitos objetos gelados além de Netuno: começa o Cinturão de Kuiper.' },
  { year: '2005', text: 'Descobrem Éris, com mais massa que Plutão. Ela seria o décimo planeta?' },
  { year: '2006', text: 'Em 24 de agosto, em Praga, a União Astronômica Internacional vota a definição de planeta. Plutão vira planeta anão.' },
  { year: '2015', text: 'A sonda New Horizons passa por Plutão e mostra um mundo cheio de montanhas de gelo.' },
]

// Onde ficam, numa régua logarítmica de distância ao Sol (em UA). Faixas: perto e longe do Sol na órbita.
const PLACES = [
  { id: 'terra', au: 1, label: 'Terra' },
  { id: 'jupiter', au: 5.2, label: 'Júpiter' },
  { id: 'netuno', au: 30.1, label: 'Netuno' },
  { id: 'ceres', au: 2.77, range: [2.55, 2.98], label: 'Ceres', dwarf: true },
  { id: 'plutao', au: 39.5, range: [29.7, 49.3], label: 'Plutão', dwarf: true },
  { id: 'haumea', au: 43.1, range: [34.6, 51.6], label: 'Haumea', dwarf: true },
  { id: 'makemake', au: 45.8, range: [38.1, 53], label: 'Makemake', dwarf: true },
  { id: 'eris', au: 67.9, range: [38.3, 97.5], label: 'Éris', dwarf: true },
]

const X0 = 60
const X1 = 1060
const xOf = (au) => X0 + ((Math.log10(au) + 0.5) / (Math.log10(120) + 0.5)) * (X1 - X0)

function WhereTheyLive() {
  const zones = [
    { from: 2.1, to: 3.3, label: 'Cinturão de asteroides' },
    { from: 30, to: 50, label: 'Cinturão de Kuiper' },
  ]
  return (
    <div className="cz-dwarf-map-wrap">
      <svg className="cz-dwarf-map" viewBox="0 0 1100 300" role="img" aria-label="Distância dos planetas anões ao Sol, comparada à dos planetas">
        {zones.map((z) => (
          <g key={z.label}>
            <rect x={xOf(z.from)} y="40" width={xOf(z.to) - xOf(z.from)} height="200" className="cz-dwarf-zone" />
            <text x={(xOf(z.from) + xOf(z.to)) / 2} y="30" className="cz-dwarf-zone-label">{z.label}</text>
          </g>
        ))}
        <line x1={X0} y1="250" x2={X1} y2="250" className="cz-dwarf-axis" />
        {[0.5, 1, 2, 5, 10, 20, 50, 100].map((au) => (
          <g key={au}>
            <line x1={xOf(au)} y1="246" x2={xOf(au)} y2="254" className="cz-dwarf-axis" />
            <text x={xOf(au)} y="274" className="cz-dwarf-tick">{String(au).replace('.', ',')} UA</text>
          </g>
        ))}
        <circle cx={X0 - 30} cy="250" r="16" fill="#ffc24a" />
        <text x={X0 - 30} y="292" className="cz-dwarf-tick">Sol</text>
        {PLACES.map((p, i) => {
          const y = p.dwarf ? 90 + (i % 3) * 40 : 200
          return (
            <motion.g
              key={p.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 * i, duration: 0.6, ease: EASE }}
            >
              {p.range && <line x1={xOf(p.range[0])} x2={xOf(p.range[1])} y1={y} y2={y} className="cz-dwarf-range" />}
              <line x1={xOf(p.au)} x2={xOf(p.au)} y1={y} y2="250" className="cz-dwarf-drop" />
              <circle cx={xOf(p.au)} cy={y} r={p.dwarf ? 6 : 8} className={p.dwarf ? 'cz-dwarf-dot is-dwarf' : 'cz-dwarf-dot'} />
              <text x={xOf(p.au)} y={y - 14} className="cz-dwarf-name">{p.label}</text>
            </motion.g>
          )
        })}
      </svg>
      <p className="cz-dwarf-map-note">
        Escala logarítmica. As linhas mostram de onde até onde cada planeta anão vai: Éris chega a quase 100 UA do Sol
        e depois volta para perto de Netuno.
      </p>
    </div>
  )
}

export default function Dwarfs({ navigate }) {
  const [picked, setPicked] = useState(3)
  const dwarfs = bodies.filter((b) => b.kind === 'Planeta anão')
  const c = CANDIDATES[picked]

  return (
    <main className="cz-page">
      <header className="cz-page-head">
        <span className="cz-eyebrow">Planetas anões</span>
        <h1 className="cz-display">
          <SplitText text="O que é um" delay={0.2} /> <em><SplitText text="planeta?" delay={0.5} /></em>
        </h1>
        <p className="cz-lead">
          Até 2006 não existia uma definição oficial. Quando começaram a aparecer mundos gelados do tamanho de Plutão,
          os astrônomos tiveram que decidir: ou o Sistema Solar teria dezenas de planetas, ou era preciso criar regras.
        </p>
      </header>

      <section className="cz-section">
        <div className="cz-notice">
          <span className="cz-eyebrow">Atenção a um engano comum</span>
          <strong>Planeta anão também faz parte do Sistema Solar.</strong>
          <p>
            Plutão e os outros planetas anões giram em volta do Sol, então fazem parte do Sistema Solar, assim como
            planetas, luas, asteroides e cometas. O que mudou em 2006 foi só a categoria em que Plutão é classificado.
          </p>
        </div>
      </section>

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">A definição de 2006</span>
          <h2>Três regras para ser planeta</h2>
        </div>
        <ol className="cz-rules">
          {RULES.map((r, i) => (
            <motion.li
              key={r.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.7, ease: EASE }}
            >
              <span className="cz-rule-num">{i + 1}</span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </motion.li>
          ))}
        </ol>
        <p className="cz-rules-foot">Passou nas três: planeta. Passou nas duas primeiras e falhou na terceira: planeta anão.</p>
      </section>

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">Teste você mesmo</span>
          <h2>Quem passa?</h2>
          <p>Escolha um astro e veja em quais regras ele passa.</p>
        </div>
        <div className="cz-check">
          <div className="cz-check-list" role="tablist" aria-label="Astros para testar">
            {CANDIDATES.map((x, i) => (
              <button
                key={x.name}
                role="tab"
                aria-selected={picked === i}
                className={picked === i ? 'is-on' : ''}
                onClick={() => setPicked(i)}
              >
                <span className="cz-check-art">
                  <Planet id={x.art} spin={false} />
                </span>
                {x.name}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={c.name}
              className="cz-check-result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE }}
              role="tabpanel"
            >
              <ul>
                {RULES.map((r, i) => (
                  <motion.li
                    key={r.title}
                    className={c.checks[i] ? 'is-pass' : 'is-fail'}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.25, duration: 0.4, ease: EASE }}
                  >
                    <span className="cz-check-mark" aria-hidden="true">{c.checks[i] ? '✓' : '✕'}</span>
                    {r.title}
                    <span className="cz-sr">{c.checks[i] ? ': passa' : ': não passa'}</span>
                  </motion.li>
                ))}
              </ul>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.95, duration: 0.5 }}>
                <span className="cz-eyebrow">Veredito</span>
                <strong className="cz-check-verdict">{c.verdict}</strong>
                <p>{c.why}</p>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">A história</span>
          <h2>Como Plutão deixou de ser planeta</h2>
        </div>
        <ol className="cz-timeline">
          {TIMELINE.map((t, i) => (
            <motion.li
              key={t.year}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.08, duration: 0.6, ease: EASE }}
            >
              <b>{t.year}</b>
              <p>{t.text}</p>
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">Onde eles moram</span>
          <h2>Todos giram em volta do Sol</h2>
          <p>Ceres fica no cinturão de asteroides. Os outros estão além de Netuno, entre milhares de mundos gelados.</p>
        </div>
        <WhereTheyLive />
      </section>

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">Os cinco reconhecidos</span>
          <h2>Conheça os planetas anões</h2>
          <p>Existem outros candidatos, como Gonggong, Quaoar, Sedna e Orcus, ainda esperando confirmação oficial.</p>
        </div>
        <div className="cz-cards">
          {dwarfs.map((b, i) => (
            <motion.button
              key={b.id}
              className="cz-card"
              style={{ '--accent': b.accent }}
              onClick={() => navigate(`astro/${b.id}`)}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.7, ease: EASE }}
            >
              <span className="cz-card-art">
                <Planet id={b.id} />
              </span>
              <strong>{b.name}</strong>
              <small>{b.tagline}</small>
            </motion.button>
          ))}
        </div>
      </section>
    </main>
  )
}
