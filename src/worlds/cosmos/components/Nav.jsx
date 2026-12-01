import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useTransform } from 'framer-motion'
import { bodies } from '../data/bodies'
import { formatKm } from '../utils/format'
import Planet from './Planet'
import Probe from './Probe'
import { travel } from '../../../core/router'
import OdisseiaMark from '../../../core/components/OdisseiaMark'

const EASE = [0.2, 0.8, 0.2, 1]

function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
      <circle cx="16" cy="16" r="7" fill="currentColor" />
      <ellipse cx="16" cy="16" rx="14" ry="4.5" fill="none" stroke="currentColor" strokeOpacity=".7" strokeWidth="1.6" transform="rotate(-20 16 16)" />
      <circle cx="28" cy="7" r="1.6" fill="currentColor" />
    </svg>
  )
}

const Pill = () => <motion.span layoutId="cz-nav-pill" className="cz-nav-pill" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />

// Grupos do menu Astros, nesta ordem.
const GROUPS = ['Sol e planetas', 'Luas', 'Planetas anões']
const groupOf = (b) => (b.dwarf || b.id === 'plutao' ? 'Planetas anões' : b.parent || b.id === 'lua' ? 'Luas' : 'Sol e planetas')

// Temas especiais do Cosmos (além do sistema solar e da viagem). `art`: astro desenhado no menu.
export const TOPICS = [
  { to: 'nave', title: 'Pilotar a nave', sub: 'Voe entre galáxias até a teia cósmica', probe: 'galaxia' },
  { to: 'escala', title: 'Comparar tamanhos', sub: 'Da Lua às maiores estrelas', art: 'sol' },
  { to: 'rotacao', title: 'Rotação e eixo', sub: 'Como cada planeta gira', art: 'urano' },
  { to: 'anoes', title: 'Planetas anões', sub: 'Por que Plutão mudou de categoria', art: 'plutao' },
  { to: 'fenomenos', title: 'Fenômenos da Terra', sub: 'Sol da meia-noite, eclipses, auroras', art: 'terra' },
  { to: 'extremo', title: 'Universo extremo', sub: 'Buracos negros, quasares, raios cósmicos', probe: 'buraco-negro' },
  { to: 'ceu', title: 'O céu da sua cidade', sub: 'Poluição luminosa', probe: 'nebulosa' },
]

function Menu({ label, active, screen, items, wide }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => setOpen(false), [screen])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="cz-nav-dropdown" ref={ref}>
      <button className={`cz-nav-link ${active ? 'is-active' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {active && <Pill />}
        <span className="cz-nav-label">
          {label} <span className={`cz-caret ${open ? 'is-open' : ''}`}>▾</span>
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className={`cz-nav-menu ${wide ? 'is-wide' : ''}`}
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            {items.map((it, i) => [
              it.group && it.group !== items[i - 1]?.group && (
                <span key={`g-${it.group}`} className="cz-nav-menu-group">
                  {it.group}
                </span>
              ),
              <motion.button
                key={it.key}
                className="cz-nav-menu-item"
                style={{ '--accent': it.accent }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.025 * i }}
                onClick={it.onClick}
              >
                <span className="cz-nav-menu-art">
                  {it.probe ? <Probe probe={it.probe} /> : <Planet id={it.art} spin={false} />}
                </span>
                <span>
                  <strong>{it.title}</strong>
                  <small>{it.sub}</small>
                </span>
              </motion.button>,
            ])}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Nav({ screen, navigate, logKm }) {
  const distance = useTransform(logKm, (v) => formatKm(10 ** v - 1))
  const links = [
    { to: 'home', label: 'Início' },
    { to: 'sistema', label: 'Sistema Solar' },
    { to: 'viagem', label: 'Viajar' },
  ]

  return (
    <motion.header
      className="cz-nav"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, delay: 0.3, ease: EASE }}
    >
      <div className="cz-nav-start">
        <button
          className="cz-nav-odisseia"
          onClick={(e) => travel(null, { x: e.clientX, y: e.clientY })}
          aria-label="Voltar ao mapa da Odisseia"
          title="Voltar ao mapa da Odisseia"
        >
          <OdisseiaMark size={20} />
        </button>
        <button className="cz-nav-logo" onClick={() => navigate('home')}>
          <LogoMark />
          <span>COSMOS</span>
        </button>
      </div>

      <nav className="cz-nav-links" aria-label="Principal">
        {links.map((l) => (
          <button key={l.to} className={`cz-nav-link ${screen === l.to ? 'is-active' : ''}`} onClick={() => navigate(l.to)}>
            {screen === l.to && <Pill />}
            <span className="cz-nav-label">{l.label}</span>
          </button>
        ))}
        <Menu
          label="Astros"
          wide
          screen={screen}
          active={screen.startsWith('astro/')}
          items={GROUPS.flatMap((g) => bodies.filter((b) => groupOf(b) === g)).map((b) => ({
            key: b.id,
            group: groupOf(b),
            accent: b.accent,
            art: b.id,
            title: b.name,
            sub: b.kind,
            onClick: () => navigate(`astro/${b.id}`),
          }))}
        />
        <Menu
          label="Temas"
          screen={screen}
          active={TOPICS.some((t) => t.to === screen)}
          items={TOPICS.map((t) => ({ key: t.to, art: t.art, probe: t.probe, title: t.title, sub: t.sub, onClick: () => navigate(t.to) }))}
        />
      </nav>

      {/* Na nave, o painel dela já mostra a distância. */}
      <div className="cz-nav-readout" style={screen === 'nave' ? { visibility: 'hidden' } : undefined}>
        <span className="cz-eyebrow">Distância da Terra</span>
        <motion.span className="cz-nav-distance">{distance}</motion.span>
      </div>
    </motion.header>
  )
}
