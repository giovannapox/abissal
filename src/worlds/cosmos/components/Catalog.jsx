import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { bodies, findBody } from '../data/bodies'
import { formatKm } from '../utils/format'
import Planet from './Planet'

const EASE = [0.2, 0.8, 0.2, 1]

export const CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'estrelas', label: 'Estrelas' },
  { id: 'planetas', label: 'Planetas' },
  { id: 'luas', label: 'Luas' },
  { id: 'anoes', label: 'Planetas anões' },
]

export function categoryOf(b) {
  if (b.id === 'sol' || b.star) return 'estrelas'
  if (b.kind === 'Planeta anão' || b.id === 'plutao') return 'anoes'
  if (b.parent || b.id === 'lua') return 'luas'
  return 'planetas'
}

const parentOf = (b) => (b.id === 'lua' ? 'terra' : b.parent)
// Busca sem acento e sem diferença de maiúsculas: "tita" acha "Titã".
const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Os grupos que aparecem na tela: por categoria, e as luas separadas pelo planeta em volta do qual giram. */
function groupsFor(cat, list) {
  const cats = cat === 'todos' ? CATEGORIES.slice(1) : CATEGORIES.filter((c) => c.id === cat)
  const out = []
  for (const c of cats) {
    const items = list.filter((b) => categoryOf(b) === c.id)
    if (!items.length) continue
    if (c.id === 'luas' && cat === 'luas') {
      const parents = [...new Set(items.map(parentOf))]
      for (const p of parents) out.push({ key: `luas-${p}`, title: `Luas ${p === 'terra' ? 'da' : 'de'} ${findBody(p).name}`, items: items.filter((b) => parentOf(b) === p) })
    } else {
      out.push({ key: c.id, title: c.label, items })
    }
  }
  return out
}

function Card({ b, navigate }) {
  const sub = b.star ? b.type : b.parent ? `Lua de ${findBody(b.parent).name}` : b.kind
  return (
    <motion.button
      layout
      className="cz-card"
      style={{ '--accent': b.accent }}
      onClick={() => navigate(`astro/${b.id}`)}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <span className="cz-card-art">
        <Planet id={b.id} />
      </span>
      <strong>{b.name}</strong>
      <small>{sub}</small>
      <span className="cz-card-distance">{b.id === 'terra' ? 'Você está aqui' : formatKm(b.fromEarthKm)}</span>
    </motion.button>
  )
}

/** Todos os astros do Cosmos, com abas de categoria e busca. */
export default function Catalog({ navigate, initial = 'todos' }) {
  const [cat, setCat] = useState(initial)
  const [q, setQ] = useState('')
  const list = useMemo(() => (q ? bodies.filter((b) => plain(b.name).includes(plain(q))) : bodies), [q])
  const groups = groupsFor(cat, list)
  const count = (id) => (id === 'todos' ? list.length : list.filter((b) => categoryOf(b) === id).length)

  return (
    <div className="cz-catalog">
      <div className="cz-catalog-bar">
        <div className="cz-catalog-tabs" role="tablist" aria-label="Categorias">
          {CATEGORIES.map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} className={cat === c.id ? 'is-on' : ''} onClick={() => setCat(c.id)}>
              {cat === c.id && <motion.span layoutId="cz-catalog-pill" className="cz-catalog-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span>
                {c.label} <small>{count(c.id)}</small>
              </span>
            </button>
          ))}
        </div>
        <label className="cz-catalog-search">
          <span aria-hidden="true">⌕</span>
          <input type="search" placeholder="Buscar astro…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar astro" />
        </label>
      </div>

      <AnimatePresence mode="popLayout">
        {groups.length === 0 && (
          <motion.p key="vazio" className="cz-catalog-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            Nenhum astro com esse nome.
          </motion.p>
        )}
      </AnimatePresence>

      {groups.map((g) => (
        <section key={g.key} className="cz-catalog-group">
          {groups.length > 1 && (
            <h3>
              {g.title} <small>{g.items.length}</small>
            </h3>
          )}
          <motion.div layout className="cz-cards">
            <AnimatePresence mode="popLayout">
              {g.items.map((b) => (
                <Card key={b.id} b={b} navigate={navigate} />
              ))}
            </AnimatePresence>
          </motion.div>
        </section>
      ))}
    </div>
  )
}
