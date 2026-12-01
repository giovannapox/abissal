import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, animate, motion } from 'framer-motion'
import SkyDome, { bortleAt, countVisible } from '../components/SkyDome'
import { BORTLE, PLACES } from '../data/sky'
import { tonight } from '../utils/sky'
import { nf } from '../utils/format'
import SplitText from '../../../core/components/SplitText'

const EASE = [0.2, 0.8, 0.2, 1]

const hourLabel = (h) => {
  const hh = Math.floor(h) % 24
  const mm = Math.round((h % 1) * 60) % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

const FACTS = [
  { big: '80%', text: 'da população mundial vive sob um céu com poluição luminosa.' },
  { big: '1 em 3', text: 'pessoas no mundo não consegue mais ver a Via Láctea de casa.' },
  { big: 'Milhares', text: 'de estrelas dá para ver de uma vez num céu perfeito, a olho nu. No centro de uma cidade grande, poucas dezenas.' },
]

const HARMS = [
  {
    title: 'Tartarugas marinhas',
    text: 'Os filhotes nascem à noite e seguem o horizonte mais claro, que deveria ser o mar. Com luzes na praia, andam para a cidade. Por isso praias de desova no Brasil têm regras para iluminação.',
  },
  { title: 'Aves migratórias', text: 'Muitas migram de noite guiadas pelas estrelas. Prédios iluminados as desorientam, e milhões batem em vidraças todo ano.' },
  { title: 'Insetos', text: 'Um poste aceso prende insetos em volta até a exaustão. Isso tira comida de morcegos, sapos e aves, e afeta a polinização.' },
  { title: 'Nós', text: 'A luz à noite atrapalha a produção de melatonina, o hormônio que regula o sono.' },
]

const FIXES = [
  { title: 'Luz para baixo', text: 'Luminárias fechadas em cima, que iluminam o chão e não o céu.' },
  { title: 'Luz mais quente', text: 'Luz amarelada espalha menos no ar do que a branco-azulada.' },
  { title: 'Só quando precisa', text: 'Sensores de presença e horários para apagar vitrines e fachadas.' },
]

export default function NightSky() {
  const [placeId, setPlaceId] = useState('sp')
  const [mine, setMine] = useState(null)
  const [geoMsg, setGeoMsg] = useState('')
  const place = placeId === 'mine' ? mine : PLACES.find((p) => p.id === placeId)
  const [hour, setHour] = useState(22)
  const [bortle, setBortle] = useState(place.bortle)
  const [lines, setLines] = useState(true)
  const [names, setNames] = useState(true)
  const [playing, setPlaying] = useState(false)
  const anim = useRef(null)

  const ms = tonight(hour, place.tz)
  const level = BORTLE[Math.round(bortle) - 1]
  const lim = bortleAt(bortle).lim
  const seen = useMemo(() => countVisible(place.lat, place.lon, ms, lim), [place, ms, lim])
  const best = useMemo(() => countVisible(place.lat, place.lon, ms, BORTLE[0].lim), [place, ms])

  const fadeTo = (target) => {
    anim.current?.stop()
    anim.current = animate(bortle, target, { duration: 3.2, ease: [0.45, 0, 0.2, 1], onUpdate: setBortle })
  }

  const choose = (id) => {
    anim.current?.stop()
    setPlaceId(id)
    const p = id === 'mine' ? mine : PLACES.find((x) => x.id === id)
    setBortle(p.bortle)
  }

  const locate = () => {
    if (!navigator.geolocation) return setGeoMsg('Seu navegador não informa a localização.')
    setGeoMsg('Procurando você…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const p = { id: 'mine', name: 'Onde você está', lat: coords.latitude, lon: coords.longitude, tz: -new Date().getTimezoneOffset() / 60, bortle: 7 }
        setMine(p)
        setPlaceId('mine')
        setBortle(7)
        setGeoMsg('Não sabemos quão iluminada é a sua rua: ajuste a luz da cidade.')
      },
      () => setGeoMsg('Não deu para pegar a localização. Escolha uma cidade da lista.'),
      { timeout: 10000 }
    )
  }

  // Lapso de tempo: o céu gira uma hora a cada segundo e meio.
  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now) => {
      setHour((h) => {
        const n = h + ((now - last) / 1500)
        return n > 30 ? 18 : n
      })
      last = now
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  useEffect(() => () => anim.current?.stop(), [])

  const dark = bortle < 1.5

  return (
    <main className="cz-page">
      <header className="cz-page-head">
        <span className="cz-eyebrow">Poluição luminosa</span>
        <h1 className="cz-display">
          <SplitText text="O céu que" delay={0.2} /> <em><SplitText text="a cidade apaga" delay={0.45} /></em>
        </h1>
        <p className="cz-lead">
          As estrelas continuam lá em cima, mas a luz das cidades ilumina o ar e cobre o céu com um véu. Escolha um lugar e
          veja o céu desta noite, com as luzes acesas e com elas apagadas.
        </p>
      </header>

      <section className="cz-section">
        <div className="cz-sky-tool">
          <motion.div
            className="cz-dome-wrap"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.3, ease: EASE }}
          >
            <SkyDome lat={place.lat} lon={place.lon} ms={ms} bortle={bortle} lines={lines} names={names} />
            <p className="cz-dome-hint">Deitado no chão, olhando para cima: o centro é o alto da sua cabeça e a borda, o horizonte.</p>
          </motion.div>

          <div className="cz-sky-panel">
            <label className="cz-field">
              <span>Lugar</span>
              <select value={placeId} onChange={(e) => choose(e.target.value)}>
                <optgroup label="Cidades">
                  {PLACES.filter((p) => !p.dark).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Céus escuros">
                  {PLACES.filter((p) => p.dark).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
                {mine && <option value="mine">Onde você está</option>}
              </select>
            </label>
            <button className="cz-btn cz-btn-ghost cz-btn-small" onClick={locate}>
              ◎ Usar minha localização
            </button>
            {geoMsg && <p className="cz-sky-note">{geoMsg}</p>}

            <div className="cz-field">
              <label htmlFor="cz-sky-hour">
                <span>Hora (esta noite)</span>
                <strong>{hourLabel(hour)}</strong>
              </label>
              <input id="cz-sky-hour" type="range" min="18" max="30" step="0.25" value={hour} onChange={(e) => setHour(+e.target.value)} />
              <button className="cz-btn cz-btn-ghost cz-btn-small" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
                {playing ? '❚❚ Parar' : '▶ Ver o céu girar'}
              </button>
            </div>

            <div className="cz-field">
              <label htmlFor="cz-sky-light">
                <span>Luz artificial</span>
                <strong>Bortle {Math.round(bortle)}</strong>
              </label>
              <input
                id="cz-sky-light"
                type="range"
                min="1"
                max="9"
                step="0.01"
                value={bortle}
                onChange={(e) => {
                  anim.current?.stop()
                  setBortle(+e.target.value)
                }}
                style={{ '--accent': `color-mix(in srgb, #ffb36b ${Math.round(((bortle - 1) / 8) * 100)}%, var(--violet))` }}
              />
              <AnimatePresence mode="wait">
                <motion.p key={level.n} className="cz-sky-level" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <b>{level.name}.</b> {level.text}
                </motion.p>
              </AnimatePresence>
            </div>

            <button className={`cz-btn ${dark ? 'cz-btn-ghost' : 'cz-btn-primary'} cz-lights`} onClick={() => fadeTo(dark ? place.bortle : 1)}>
              {dark ? '💡 Acender as luzes de novo' : '🌑 Apagar as luzes da cidade'}
            </button>

            <div className="cz-sky-toggles">
              <label>
                <input type="checkbox" checked={lines} onChange={(e) => setLines(e.target.checked)} /> Constelações
              </label>
              <label>
                <input type="checkbox" checked={names} onChange={(e) => setNames(e.target.checked)} /> Nomes das estrelas
              </label>
            </div>

            <div className="cz-sky-count" aria-live="polite">
              <div>
                <span>Você vê agora</span>
                <strong>{nf(seen)}</strong>
                <small>estrelas</small>
              </div>
              <div>
                <span>Num céu perfeito</span>
                <strong>{nf(best)}</strong>
                <small>estrelas</small>
              </div>
              <div className="cz-sky-bar" aria-hidden="true">
                <motion.span animate={{ width: `${Math.max((seen / best) * 100, 0.6)}%` }} transition={{ duration: 0.4 }} />
              </div>
            </div>
          </div>
        </div>
        <p className="cz-sky-foot">
          Posições calculadas para a data de hoje. As estrelas mais brilhantes estão no lugar real; as fracas são simuladas com a
          quantidade e a distribuição certas. Planetas e Lua não aparecem.
        </p>
      </section>

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">O tamanho do problema</span>
          <h2>Um céu que pouca gente conhece</h2>
        </div>
        <div className="cz-facts-row">
          {FACTS.map((f, i) => (
            <motion.div
              key={f.big}
              className="cz-fact-big"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.7, ease: EASE }}
            >
              <strong>{f.big}</strong>
              <p>{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">Não é só sobre estrelas</span>
          <h2>Quem mais sofre com a luz</h2>
        </div>
        <div className="cz-grid-cards">
          {HARMS.map((h, i) => (
            <motion.article
              key={h.title}
              className="cz-info-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.7, ease: EASE }}
            >
              <h3>{h.title}</h3>
              <p>{h.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="cz-section">
        <div className="cz-section-head">
          <span className="cz-eyebrow">Tem solução</span>
          <h2>A poluição que some quando apaga</h2>
          <p>Diferente de outras poluições, esta desaparece no instante em que a luz se apaga. Iluminar melhor não é iluminar menos.</p>
        </div>
        <div className="cz-grid-cards">
          {FIXES.map((h, i) => (
            <motion.article
              key={h.title}
              className="cz-info-card is-good"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.7, ease: EASE }}
            >
              <h3>{h.title}</h3>
              <p>{h.text}</p>
            </motion.article>
          ))}
        </div>
      </section>
    </main>
  )
}
