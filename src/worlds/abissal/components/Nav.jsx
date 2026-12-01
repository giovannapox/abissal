import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { groups } from '../data/animals'
import { Creature } from './creatures'
import TopicArt from './TopicArt'
import { topics } from '../data/topics'
import { useCollection } from '../data/collection'
import { useAmbient } from '../audio/ambient'
import { travel } from '../../../core/router'
import OdisseiaMark from '../../../core/components/OdisseiaMark'

function AmbientToggle() {
  const [on, toggle] = useAmbient()
  return (
    <button
      className={`nav-sound ${on ? 'is-on' : ''}`}
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Desligar som ambiente' : 'Ligar som ambiente'}
      title={on ? 'Desligar som ambiente' : 'Ligar som ambiente'}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {on ? (
          <>
            <path className="nav-sound-wave" d="M16 9.5c1.3 1.4 1.3 3.6 0 5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path className="nav-sound-wave" d="M18.6 7c2.6 2.8 2.6 7.2 0 10" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <path d="M17 9l4 6M21 9l-4 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        )}
      </svg>
    </button>
  )
}

function DepthReadout({ value }) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => `−${Math.round(v).toLocaleString('pt-BR')} m`)
  useEffect(() => {
    const c = animate(mv, value, { duration: 2.2, ease: [0.65, 0, 0.35, 1] })
    return () => c.stop()
  }, [value, mv])
  return <motion.span className="nav-depth-value">{text}</motion.span>
}

export function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
      <circle cx="16" cy="16" r="15" stroke="currentColor" strokeOpacity=".35" fill="none" />
      <path d="M6 17c2.5-2.6 5-2.6 7.5 0s5 2.6 7.5 0 4-2 5-2" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M9 22c2-1.6 4-1.6 6 0s4 1.6 6 0" stroke="currentColor" strokeOpacity=".55" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  )
}

const Pill = () => (
  <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
)

function Dropdown({ label, active, items, screen }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => setOpen(false), [screen])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="nav-dropdown" ref={ref}>
      <button className={`nav-link ${active ? 'is-active' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {active && <Pill />}
        <span className="nav-link-label">
          {label} <span className={`caret ${open ? 'is-open' : ''}`}>▾</span>
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="nav-menu"
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {items.map((it, i) => (
              <motion.button
                key={it.key}
                className="nav-menu-item"
                style={{ '--accent': it.accent }}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * i }}
                onClick={it.onClick}
              >
                <span className="nav-menu-thumb">{it.art}</span>
                <span className="nav-menu-text">
                  <strong>{it.title}</strong>
                  <small>{it.sub}</small>
                </span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Nav({ screen, navigate, depth }) {
  const found = useCollection()
  const groupItems = groups.map((g) => ({
    key: g.id,
    accent: g.accent,
    art: <Creature art={g.species[0].art} />,
    title: g.name,
    sub: `${g.species.length} espécies`,
    onClick: () => navigate(`grupo/${g.id}`),
  }))
  const topicItems = topics.map((t) => ({
    key: t.id,
    accent: t.accent,
    art: <TopicArt id={t.id} />,
    title: `${t.name} ${t.epithet}`,
    sub: t.tagline,
    onClick: () => navigate(`tema/${t.id}`),
  }))

  return (
    <motion.header
      className="nav"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, delay: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="nav-start">
        <button
          className="nav-odisseia"
          onClick={(e) => travel(null, { x: e.clientX, y: e.clientY })}
          aria-label="Voltar ao mapa da Odisseia"
          title="Voltar ao mapa da Odisseia"
        >
          <OdisseiaMark size={20} />
        </button>
        <button className="nav-logo" onClick={() => navigate('home')}>
          <LogoMark />
          <span>ABISSAL</span>
        </button>
      </div>

      <nav className="nav-links" aria-label="Principal">
        {[
          { to: 'home', label: 'Início' },
          { to: 'explorar', label: 'Explorar' },
          { to: 'mergulho', label: 'Mergulhar' },
        ].map((l) => (
          <button key={l.to} className={`nav-link ${screen === l.to ? 'is-active' : ''}`} onClick={() => navigate(l.to)}>
            {screen === l.to && <Pill />}
            <span className="nav-link-label">{l.label}</span>
          </button>
        ))}
        <Dropdown
          label="Espécies"
          screen={screen}
          active={screen.startsWith('animal/') || screen.startsWith('grupo/')}
          items={groupItems}
        />
        <Dropdown label="Oceano" screen={screen} active={screen.startsWith('tema/')} items={topicItems} />
        <button className={`nav-link ${screen.startsWith('aquario') ? 'is-active' : ''}`} onClick={() => navigate('aquario')}>
          {screen.startsWith('aquario') && <Pill />}
          <span className="nav-link-label">
            Aquário <span className="nav-count">{found.length}</span>
          </span>
        </button>
      </nav>

      <div className="nav-right">
        <AmbientToggle />
        <div className="nav-depth">
          <span className="eyebrow">Profundidade</span>
          <DepthReadout value={depth} />
        </div>
      </div>
    </motion.header>
  )
}
