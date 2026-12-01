import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Planet from '../components/Planet'
import { nf } from '../utils/format'
import SplitText from '../../../core/components/SplitText'

const EASE = [0.2, 0.8, 0.2, 1]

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

/* ---------- Zona habitável ---------- */
// lum: brilho em relação ao Sol. life: quanto tempo a estrela vive.
const STAR_TYPES = [
  { id: 'vermelha', name: 'Anã vermelha', lum: 0.02, color: '#ff7a45', size: 14, life: 'trilhões de anos', note: 'A zona habitável fica tão perto que o planeta tende a mostrar sempre a mesma face para a estrela, com um lado em dia eterno e outro em noite eterna. E essas estrelas soltam erupções fortes.' },
  { id: 'sol', name: 'Parecida com o Sol', lum: 1, color: '#ffd27a', size: 20, life: '10 bilhões de anos', note: 'O nosso caso: vida longa e estável. Na Terra, a vida levou centenas de milhões de anos para surgir e uns 4 bilhões para virar bichos complexos.' },
  { id: 'branca', name: 'Branca, como Sírius', lum: 25, color: '#e8efff', size: 26, life: '1 bilhão de anos', note: 'Brilha muito mais, então a zona habitável fica mais longe. Mas vive menos: talvez pouco tempo para a vida evoluir.' },
  { id: 'azul', name: 'Gigante azul', lum: 20000, color: '#9fc0ff', size: 34, life: '10 milhões de anos', note: 'Vive tão pouco que explode antes de os planetas em volta terem tempo até de esfriar direito. Péssimo lugar para a vida.' },
]

const X0 = 70
const X1 = 690
const LOG0 = -2
const LOG1 = Math.log10(400)
const xOf = (au) => X0 + ((Math.log10(au) - LOG0) / (LOG1 - LOG0)) * (X1 - X0)
const auOf = (v) => 10 ** v

function Habitable() {
  const [s, setS] = useState(1)
  const [logD, setLogD] = useState(0)
  const star = STAR_TYPES[s]
  const d = auOf(logD)
  const inner = Math.sqrt(star.lum / 1.1)
  const outer = Math.sqrt(star.lum / 0.36)
  // Temperatura média com uma atmosfera parecida com a nossa (a Terra, a 1 UA do Sol, dá 15 °C).
  const tC = (288 * star.lum ** 0.25) / Math.sqrt(d) - 273
  const zone = d < inner ? 'quente' : d > outer ? 'frio' : 'ok'
  const verdict =
    zone === 'ok'
      ? { title: 'Zona habitável!', text: 'Nem quente nem frio demais: aqui a água pode ficar líquida na superfície.', tone: 'is-good' }
      : zone === 'quente'
        ? { title: tC > 100 ? 'Os oceanos fervem' : 'Quente demais', text: 'Perto demais da estrela. A água evapora e o planeta pode virar um forno, como Vênus.', tone: 'is-hot' }
        : { title: tC < -50 ? 'Bola de gelo' : 'Frio demais', text: 'Longe demais. A água congela, como em Marte hoje.', tone: 'is-cold' }

  return (
    <div className="cz-hab">
      <div className="cz-chips" role="group" aria-label="Tipo de estrela">
        {STAR_TYPES.map((x, i) => (
          <button key={x.id} className={i === s ? 'is-on' : ''} onClick={() => setS(i)}>
            {x.name}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 760 200" className="cz-hab-svg" role="img" aria-label="Distância do planeta à estrela e a zona habitável">
        <rect
          className="cz-hab-zone"
          y="40"
          height="120"
          rx="8"
          fill="#4fd18b"
          opacity=".16"
          x={xOf(Math.max(inner, 0.01))}
          width={Math.max(xOf(Math.min(outer, 400)) - xOf(Math.max(inner, 0.01)), 2)}
        />
        <text y="34" className="cz-hab-tag" fill="#8ff0b4" x={xOf(Math.max(inner, 0.01)) + 4}>
          ZONA HABITÁVEL
        </text>
        <circle cx="24" cy="100" r={star.size + 14} fill={star.color} opacity=".18" />
        <circle cx="24" cy="100" r={star.size} fill={star.color} />
        {[0.01, 0.1, 1, 10, 100].map((au) => (
          <g key={au}>
            <line x1={xOf(au)} x2={xOf(au)} y1="166" y2="172" stroke="rgba(255,255,255,.4)" />
            <text x={xOf(au)} y="188" textAnchor="middle" className="cz-hab-tick">
              {nf(au, au < 1 ? 2 : 0)} UA
            </text>
          </g>
        ))}
        <line x1={X0} x2={X1} y1="166" y2="166" stroke="rgba(255,255,255,.2)" />
        <g transform={`translate(${xOf(d)} 0)`}>
          <circle cy="100" r="11" fill={zone === 'ok' ? '#4f9ad8' : zone === 'quente' ? '#d86a3a' : '#cfe6ff'} />
          <circle cy="100" r="11" fill="none" stroke="#fff" strokeOpacity=".5" />
        </g>
      </svg>
      <div className="cz-hab-grid">
        <div className="cz-field">
          <label htmlFor="cz-hab-d">
            <span>Distância do planeta à estrela</span>
            <strong>{nf(d, d < 1 ? 2 : d < 10 ? 1 : 0)} UA</strong>
          </label>
          <input id="cz-hab-d" type="range" min={LOG0} max={LOG1} step="0.01" value={logD} onChange={(e) => setLogD(+e.target.value)} />
          <p className="cz-sky-note">1 UA é a distância da Terra ao Sol.</p>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={verdict.title + s} className={`cz-hab-verdict ${verdict.tone}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <strong>{verdict.title}</strong>
            <span>Temperatura média: uns {nf(Math.round(tC / 5) * 5)} °C</span>
            <p>{verdict.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="cz-sky-note">
        <b>Vida da estrela: {star.life}.</b> {star.note}
      </p>
    </div>
  )
}

/* ---------- Trânsito ---------- */
function Transit() {
  return (
    <div className="cz-transit">
      <svg viewBox="0 0 600 300" role="img" aria-label="Um planeta passa na frente da estrela e o brilho dela cai um pouco">
        <defs>
          <radialGradient id="cz-tr-star" cx="45%" cy="45%">
            <stop offset="0" stopColor="#fff6d8" />
            <stop offset="1" stopColor="#ffb347" />
          </radialGradient>
        </defs>
        <circle cx="300" cy="95" r="70" fill="url(#cz-tr-star)" />
        <circle r="13" cy="110" fill="#1a1530" className="cz-transit-planet" />
        <text x="20" y="200" className="cz-hab-tick">BRILHO DA ESTRELA</text>
        <path d="M20,230 L235,230 L262,252 L338,252 L365,230 L580,230" fill="none" stroke="#ffd27a" strokeWidth="2.5" />
        <circle r="5" fill="#fff" className="cz-transit-dot" />
        <text x="300" y="275" textAnchor="middle" className="cz-hab-tick">o brilho cai enquanto o planeta passa</text>
      </svg>
      <div className="cz-transit-side">
        <strong className="cz-transit-count">mais de 6.000</strong>
        <span>planetas fora do Sistema Solar já foram confirmados.</span>
        <p className="cz-sky-note">
          <b>Trânsito:</b> quando um planeta passa na frente da estrela, o brilho dela cai um tiquinho. Pelo tamanho da queda, dá
          para saber o tamanho do planeta; pelo intervalo entre as quedas, quanto dura o ano dele.
        </p>
        <p className="cz-sky-note">
          <b>Bamboleio:</b> o planeta também puxa a estrela, que balança um pouco. Medindo esse balanço, os astrônomos acham o
          planeta e calculam a massa dele.
        </p>
        <p className="cz-sky-note">
          <b>Análise do ar:</b> quando a luz da estrela atravessa o ar do planeta, alguns gases deixam marcas nela. É assim
          que o James Webb procura sinais de água e de vida.
        </p>
      </div>
    </div>
  )
}

/* ---------- Drake ---------- */
const DRAKE = [
  { id: 'R', label: 'Estrelas novas na Via Láctea, por ano', min: 0, max: 1.3, def: Math.log10(1.5), fmt: (v) => nf(10 ** v, 1) },
  { id: 'fp', label: 'Fração das estrelas que têm planetas', min: -1, max: 0, def: 0, fmt: (v) => `${nf(10 ** v * 100, 0)}%` },
  { id: 'ne', label: 'Planetas habitáveis por sistema', min: -2, max: 0, def: Math.log10(0.2), fmt: (v) => nf(10 ** v, 2) },
  { id: 'fl', label: 'Desses, onde a vida surge', min: -4, max: 0, def: -1, fmt: (v) => `${nf(10 ** v * 100, v < -2 ? 2 : 0)}%` },
  { id: 'fi', label: 'Onde a vida fica inteligente', min: -4, max: 0, def: -2, fmt: (v) => `${nf(10 ** v * 100, v < -2 ? 2 : 0)}%` },
  { id: 'fc', label: 'Que mandam sinais para o espaço', min: -2, max: 0, def: -1, fmt: (v) => `${nf(10 ** v * 100, 0)}%` },
  { id: 'L', label: 'Por quantos anos mandam sinais', min: 2, max: 8, def: 4, fmt: (v) => `${nf(10 ** v)} anos` },
]
const PRESETS = {
  pessimista: { R: 0, fp: -0.3, ne: -2, fl: -4, fi: -4, fc: -2, L: 2 },
  otimista: { R: 1, fp: 0, ne: -0.3, fl: 0, fi: -0.5, fc: -0.5, L: 7 },
}

function Drake() {
  const [v, setV] = useState(() => Object.fromEntries(DRAKE.map((d) => [d.id, d.def])))
  const n = DRAKE.reduce((acc, d) => acc * 10 ** v[d.id], 1)
  return (
    <div className="cz-drake">
      <div className="cz-drake-sliders">
        {DRAKE.map((d) => (
          <div className="cz-field" key={d.id}>
            <label htmlFor={`cz-drake-${d.id}`}>
              <span>{d.label}</span>
              <strong>{d.fmt(v[d.id])}</strong>
            </label>
            <input id={`cz-drake-${d.id}`} type="range" min={d.min} max={d.max} step="0.01" value={v[d.id]} onChange={(e) => setV({ ...v, [d.id]: +e.target.value })} />
          </div>
        ))}
        <div className="cz-chips">
          <button onClick={() => setV(PRESETS.pessimista)}>Pessimista</button>
          <button onClick={() => setV(Object.fromEntries(DRAKE.map((d) => [d.id, d.def])))}>Meio-termo</button>
          <button onClick={() => setV(PRESETS.otimista)}>Otimista</button>
        </div>
      </div>
      <div className="cz-drake-result">
        <span className="cz-eyebrow">Civilizações mandando sinais agora, na Via Láctea</span>
        <motion.strong key={Math.round(Math.log10(n + 1e-9) * 4)} initial={{ scale: 0.85, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }}>
          {n < 1 ? 'menos de 1' : nf(n, 0)}
        </motion.strong>
        <p className="cz-sky-note">
          {n < 1
            ? 'Talvez estejamos sozinhos na galáxia, pelo menos por agora.'
            : n < 100
              ? 'Pouquíssimas, espalhadas por uma galáxia de 100 mil anos-luz: difícil se encontrarem.'
              : 'Uma galáxia movimentada. Mas então, cadê todo mundo? Esse é o Paradoxo de Fermi.'}
        </p>
        <p className="cz-sky-note">
          A equação de Frank Drake, de 1961, não dá uma resposta: ela organiza o que não sabemos. Só os primeiros números já
          foram medidos; o resto ainda é chute.
        </p>
      </div>
    </div>
  )
}

const EXO = [
  { tag: '1995 · o primeiro', title: '51 Pegasi b', text: 'O primeiro planeta achado em volta de uma estrela parecida com o Sol. É um "Júpiter quente": um gigante que dá a volta na estrela em 4 dias. A descoberta ganhou o Nobel de 2019.' },
  { tag: 'A 40 anos-luz', title: 'TRAPPIST-1', text: 'Uma anã vermelha com sete planetas do tamanho da Terra. Três deles ficam na zona habitável. O James Webb está estudando se eles têm atmosfera.' },
  { tag: 'A 4,2 anos-luz', title: 'Proxima b', text: 'O exoplaneta mais perto de nós, na zona habitável da estrela vizinha. Mas as erupções de Proxima podem ter arrancado o ar dele.' },
  { tag: 'Dois sóis', title: 'Kepler-16b', text: 'Um planeta que gira em volta de duas estrelas ao mesmo tempo. Lá, todo pôr do sol é duplo.' },
  { tag: 'Ciência acontecendo', title: 'K2-18b', text: 'Um planeta com metano e gás carbônico no ar, talvez coberto de oceano. Em 2025, uma equipe anunciou sinais de um gás que, na Terra, só a vida produz; outras análises não confirmaram. A discussão continua.' },
]

const NEARBY = [
  { id: 'marte', text: 'Já teve rios e lagos. Rovers como o Perseverance procuram fósseis de micróbios nas rochas.' },
  { id: 'europa', text: 'Um oceano salgado debaixo de uma casca de gelo, com mais água que todos os oceanos da Terra. A sonda Europa Clipper está a caminho.' },
  { id: 'encelado', text: 'Solta jatos de água do oceano escondido. A sonda Cassini atravessou esses jatos e achou sal e moléculas orgânicas.' },
  { id: 'tita', text: 'Lagos de metano líquido e uma atmosfera grossa. O drone Dragonfly deve voar por lá na década de 2030.' },
]

export default function Life({ navigate }) {
  return (
    <main className="cz-page">
      <header className="cz-page-head">
        <span className="cz-eyebrow">Vida no universo</span>
        <h1 className="cz-display">
          <SplitText text="Estamos" delay={0.2} /> <em><SplitText text="sozinhos?" delay={0.4} /></em>
        </h1>
        <p className="cz-lead">
          Ninguém sabe ainda. Mas já sabemos onde procurar, como procurar e quais condições a vida, do jeito que conhecemos,
          precisa.
        </p>
      </header>

      <Section eyebrow="Monte um sistema" title="Nem quente, nem frio demais" text="A vida que conhecemos precisa de água líquida. Escolha uma estrela e arraste o planeta até achar a zona habitável.">
        <Habitable />
      </Section>

      <Section eyebrow="Como achamos planetas" title="Uma sombra minúscula">
        <Transit />
      </Section>

      <Section eyebrow="Exoplanetas" title="Mundos que já conhecemos">
        <div className="cz-grid-cards">
          {EXO.map((c, i) => (
            <motion.article key={c.title} className="cz-info-card" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.7, ease: EASE }}>
              <span className="cz-eyebrow">{c.tag}</span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </motion.article>
          ))}
        </div>
      </Section>

      <Section eyebrow="Aqui do lado" title="Onde procurar no Sistema Solar">
        <div className="cz-grid-cards">
          {NEARBY.map((c, i) => (
            <motion.button key={c.id} className="cz-info-card cz-life-place" onClick={() => navigate(`astro/${c.id}`)} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.7, ease: EASE }}>
              <span className="cz-life-art">
                <Planet id={c.id} />
              </span>
              <h3>{c.id === 'encelado' ? 'Encélado' : c.id === 'tita' ? 'Titã' : c.id === 'europa' ? 'Europa' : 'Marte'}</h3>
              <p>{c.text}</p>
              <em>Visitar →</em>
            </motion.button>
          ))}
        </div>
      </Section>

      <Section eyebrow="A equação de Drake" title="Quantas civilizações existem?" text="Mexa nos palpites e veja quantas civilizações poderiam estar mandando sinais agora mesmo na nossa galáxia.">
        <Drake />
      </Section>

      <Section eyebrow="Alô?" title="Mensagens que já mandamos">
        <div className="cz-grid-cards">
          <article className="cz-info-card">
            <span className="cz-eyebrow">1974</span>
            <h3>A mensagem de Arecibo</h3>
            <p>Um radiotelescópio enviou um desenho em código binário, com o DNA, uma pessoa e o Sistema Solar, para um aglomerado de estrelas a 25 mil anos-luz. A resposta, se vier, chega daqui a uns 50 mil anos.</p>
          </article>
          <article className="cz-info-card">
            <span className="cz-eyebrow">1977</span>
            <h3>O Disco de Ouro das Voyager</h3>
            <p>As duas sondas levam um disco com sons da Terra, músicas, fotos e saudações em 55 línguas, inclusive em português. Estão saindo do Sistema Solar.</p>
          </article>
        </div>
      </Section>
    </main>
  )
}
