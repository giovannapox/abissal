import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { groups, species } from '../data/animals'
import { stick, useStuck } from '../data/collection'
import { TIERS, rarityOf } from '../data/rarity'
import { Creature } from './creatures'

const EASE = [0.2, 0.8, 0.2, 1]

// Número fixo de cada figurinha no álbum (#01, #02…), na ordem dos grupos.
const NUMBER = Object.fromEntries(species.map((s, i) => [s.id, String(i + 1).padStart(2, '0')]))

function Sticker({ s, accent, fresh, onOpen }) {
  const tier = rarityOf(s.id)
  return (
    <motion.button
      className={`sticker tier-${tier.id}`}
      style={{ '--tier': tier.color, '--accent': accent }}
      onClick={onOpen}
      initial={fresh ? { scale: 1.6, rotate: -14, y: -50, opacity: 0 } : false}
      animate={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      whileHover={{ y: -4, rotate: -1.5 }}
      title={`Ver ${s.fullName}`}
    >
      {tier.id === 'lendaria' && <span className="sticker-holo" aria-hidden="true" />}
      <span className="sticker-num">#{NUMBER[s.id]}</span>
      <span className="sticker-art">
        <Creature art={s.art} />
      </span>
      <span className="sticker-name">{s.fullName}</span>
      <span className="sticker-tier">{tier.label}</span>
      {fresh && <span className="sticker-burst" aria-hidden="true" />}
    </motion.button>
  )
}

function Pack({ s, onStick }) {
  const tier = rarityOf(s.id)
  return (
    <motion.button
      className="slot-new"
      style={{ '--tier': tier.color }}
      onClick={onStick}
      animate={{ rotate: [-2.5, 2.5, -2.5] }}
      transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
      whileTap={{ scale: 0.92 }}
    >
      <span className="sticker-num">#{NUMBER[s.id]}</span>
      <strong>Nova!</strong>
      <small>Toque para colar</small>
    </motion.button>
  )
}

function Empty({ s }) {
  return (
    <div className="slot-empty">
      <span className="sticker-num">#{NUMBER[s.id]}</span>
      <span className="slot-shadow">
        <Creature art={s.art} />
      </span>
      <span>???</span>
    </div>
  )
}

export default function Album({ mine, navigate }) {
  const stuck = useStuck()
  const [page, setPage] = useState(0)
  const [dir, setDir] = useState(1)
  const [fresh, setFresh] = useState([])
  const g = groups[page]
  const pending = mine.filter((id) => !stuck.includes(id))
  const complete = g.species.every((s) => stuck.includes(s.id))

  const glue = (...ids) => {
    stick(...ids)
    setFresh(ids)
  }

  const go = (i) => {
    const next = (i + groups.length) % groups.length
    setDir(next > page ? 1 : -1)
    setPage(next)
    setFresh([])
  }

  return (
    <section className="album">
      <div className="album-head">
        <div>
          <p className="eyebrow">Álbum de figurinhas</p>
          <h3 className="section-title">
            {stuck.length} de {species.length} <em>coladas</em>
          </h3>
        </div>
        <div className="album-tiers">
          {Object.values(TIERS)
            .reverse()
            .map((t) => {
              const all = species.filter((s) => rarityOf(s.id) === t)
              return (
                <span key={t.id} className="album-tier" style={{ '--tier': t.color }}>
                  <i /> {t.plural} {all.filter((s) => stuck.includes(s.id)).length}/{all.length}
                </span>
              )
            })}
        </div>
        {pending.length > 1 && (
          <button className="btn-primary album-glue-all" onClick={() => glue(...pending)}>
            Colar todas ({pending.length})
          </button>
        )}
      </div>

      <div className="album-tabs" role="tablist">
        {groups.map((gr, i) => {
          const done = gr.species.every((s) => stuck.includes(s.id))
          const news = gr.species.some((s) => pending.includes(s.id))
          return (
            <button
              key={gr.id}
              role="tab"
              aria-selected={i === page}
              className={`album-tab ${i === page ? 'is-active' : ''}`}
              style={{ '--accent': gr.accent }}
              onClick={() => go(i)}
            >
              {gr.name}
              <small>{done ? '★' : `${gr.species.filter((s) => stuck.includes(s.id)).length}/${gr.species.length}`}</small>
              {news && <i className="album-tab-dot" aria-label="figurinhas novas" />}
            </button>
          )
        })}
      </div>

      <div className="album-book">
        <button className="album-turn prev" onClick={() => go(page - 1)} aria-label="Página anterior">
          ‹
        </button>
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={g.id}
            className={`album-page ${complete ? 'is-complete' : ''}`}
            style={{ '--accent': g.accent }}
            custom={dir}
            initial={{ opacity: 0, rotateY: dir * 25, x: dir * 60 }}
            animate={{ opacity: 1, rotateY: 0, x: 0 }}
            exit={{ opacity: 0, rotateY: -dir * 25, x: -dir * 60 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <div className="album-page-head">
              <span className="album-page-num">Página {page + 1}</span>
              <strong>{g.name}</strong>
              <small>{g.tagline}</small>
            </div>
            {complete && (
              <motion.p className="album-complete" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
                ★ Página completa! ★
              </motion.p>
            )}
            <div className="album-grid">
              {g.species.map((s) =>
                stuck.includes(s.id) ? (
                  <Sticker key={`${s.id}-stuck`} s={s} accent={g.accent} fresh={fresh.includes(s.id)} onOpen={() => navigate(`animal/${s.id}`)} />
                ) : mine.includes(s.id) ? (
                  <Pack key={`${s.id}-new`} s={s} onStick={() => glue(s.id)} />
                ) : (
                  <Empty key={`${s.id}-empty`} s={s} />
                ),
              )}
            </div>
          </motion.div>
        </AnimatePresence>
        <button className="album-turn next" onClick={() => go(page + 1)} aria-label="Próxima página">
          ›
        </button>
      </div>
    </section>
  )
}
