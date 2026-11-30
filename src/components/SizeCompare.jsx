import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, Reorder, motion } from 'framer-motion'
import { groups, species } from '../data/animals'
import { REFS, SIZES, formatSize } from '../data/sizes'
import { Creature } from './creatures'
import RefArt from './RefArt'

const MAX_ITEMS = 8
const GAP = 18
const MAX_H = 360
const DEFAULT = ['pessoa', 'baleia-azul', 'tubarao-baleia', 'orca', 'golfinho-nariz-de-garrafa', 'pinguim-imperador']

const bySpecies = Object.fromEntries(species.map((s) => [s.id, s]))
const refById = Object.fromEntries(REFS.map((r) => [r.id, r]))

// Tudo vira { id, name, w, h, size }: as espécies são desenhadas numa caixa 2:1.
function itemOf(id) {
  if (refById[id]) return { ...refById[id], ref: true }
  const s = bySpecies[id]
  const size = SIZES[id]
  return { id, name: s.fullName, w: size, h: size / 2, size, art: s.art, accent: s.accent }
}

// Um tamanho "redondo" para a barra de escala, com cerca de 120 px.
function niceStep(scale) {
  const steps = [0.01, 0.02, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 20]
  return steps.find((st) => st * scale >= 90) || 20
}

function useWidth(ref) {
  const [w, setW] = useState(900)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [ref])
  return w
}

export default function SizeCompare() {
  const [selected, setSelected] = useState(DEFAULT)
  const stageRef = useRef(null)
  const stageW = useWidth(stageRef)

  const items = selected.map(itemOf)
  const totalW = items.reduce((n, it) => n + it.w, 0)
  // Preenche a largura, mas sem deixar o item mais alto passar de MAX_H (ex.: só a pessoa no palco).
  const maxH = Math.max(...items.map((it) => it.h), 0.01)
  const scale = Math.min(Math.max(0, stageW - GAP * (items.length + 1)) / Math.max(totalW, 0.01), MAX_H / maxH)
  const tallest = Math.max(...items.map((it) => it.h * scale), 40)
  const step = niceStep(scale)

  const toggle = (id) =>
    setSelected((sel) => (sel.includes(id) ? sel.filter((x) => x !== id) : sel.length >= MAX_ITEMS ? sel : [...sel, id]))

  const sortBySize = () => setSelected((sel) => [...sel].sort((a, b) => itemOf(b).size - itemOf(a).size))

  return (
    <section className="detail-section compare">
      <div className="compare-toolbar">
        <p className="eyebrow">Arraste para reorganizar · até {MAX_ITEMS} itens</p>
        <div className="compare-actions">
          <button className="btn-small" onClick={sortBySize}>
            Do maior ao menor
          </button>
          <button className="btn-small" onClick={() => setSelected(['pessoa'])}>
            Limpar
          </button>
        </div>
      </div>

      <div className="compare-stage" ref={stageRef}>
        <div className="compare-grid" aria-hidden="true">
          {[0.25, 0.5, 0.75].map((f) => (
            <span key={f} style={{ bottom: `${f * 100}%` }} />
          ))}
        </div>

        <Reorder.Group axis="x" values={selected} onReorder={setSelected} className="compare-row" style={{ height: tallest + 20, gap: GAP }}>
          <AnimatePresence initial={false}>
            {items.map((it, i) => {
              const w = it.w * scale
              const h = it.h * scale
              const tiny = w < 26
              return (
                <Reorder.Item
                  key={it.id}
                  value={it.id}
                  className={`compare-item ${tiny ? 'is-tiny' : ''} ${it.ref ? 'is-ref' : ''}`}
                  style={{ width: Math.max(w, 6), '--accent': it.accent || '#e8f4ff' }}
                  initial={{ opacity: 0, y: 40, scale: 0.6 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 30, scale: 0.6 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  whileDrag={{ scale: 1.04, zIndex: 5 }}
                >
                  <span className={`compare-label ${i % 2 ? 'low' : ''}`}>
                    <strong>{it.name}</strong>
                    <small>{formatSize(it.size)}</small>
                  </span>
                  <span className="compare-art" style={{ height: Math.max(h, 4) }}>
                    {it.ref ? <RefArt id={it.id} /> : <Creature art={it.art} />}
                  </span>
                </Reorder.Item>
              )
            })}
          </AnimatePresence>
        </Reorder.Group>

        <div className="compare-floor" />
        <div className="compare-scale">
          <span style={{ width: step * scale }} />
          {formatSize(step)}
        </div>
      </div>

      <div className="compare-picker">
        <div className="picker-group">
          <span className="picker-title">Referências</span>
          <div className="picker-chips">
            {REFS.map((r) => (
              <button key={r.id} className={`picker-chip ${selected.includes(r.id) ? 'is-on' : ''}`} onClick={() => toggle(r.id)}>
                <span className="picker-ref">
                  <RefArt id={r.id} />
                </span>
                {r.name}
                <small>{formatSize(r.size)}</small>
              </button>
            ))}
          </div>
        </div>
        {groups.map((g) => (
          <div key={g.id} className="picker-group">
            <span className="picker-title">{g.name}</span>
            <div className="picker-chips">
              {g.species
                .filter((s) => SIZES[s.id])
                .map((s) => (
                  <button
                    key={s.id}
                    className={`picker-chip ${selected.includes(s.id) ? 'is-on' : ''}`}
                    style={{ '--accent': g.accent }}
                    onClick={() => toggle(s.id)}
                  >
                    <span className="picker-art">
                      <Creature art={s.art} />
                    </span>
                    {s.fullName}
                    <small>{formatSize(SIZES[s.id])}</small>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
      <motion.p className="compare-note" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
        Tamanhos aproximados de adultos grandes. Nas raias e aves, vale a envergadura; nos pinguins, a altura.
      </motion.p>
    </section>
  )
}
