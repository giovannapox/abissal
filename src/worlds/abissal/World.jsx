import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Creature } from './components/creatures'
import OceanBackground from './components/OceanBackground'
import Nav from './components/Nav'
import DiveCurtain from './components/DiveCurtain'
import Home from './screens/Home'
import Explore from './screens/Explore'
import AnimalDetail from './screens/AnimalDetail'
import Group from './screens/Group'
import Topic from './screens/Topic'
import Aquarium from './screens/Aquarium'
import Dive from './screens/Dive'
import { findTopic } from './data/topics'
import { depthPct, findGroup, findSpecies } from './data/animals'
import { decodeCollection, discover } from './data/collection'
import { rarityOf } from './data/rarity'
import { setAmbientDepth } from './audio/ambient'
import { readRoute, worldHash } from '../../core/router'
import './abissal.css'

// Rotas (depois de #/abissal/): "home" | "explorar" | "mergulho" | "aquario" | "aquario/<código>" | "grupo/<id>" | "animal/<id da espécie>" | "tema/<id>"
function parseHash() {
  const h = readRoute().path
  if (h === 'explorar' || h === 'aquario' || h === 'mergulho') return h
  if (h.startsWith('aquario/') && decodeCollection(h.slice(8))) return h
  if (h.startsWith('grupo/') && findGroup(h.slice(6))) return h
  if (h.startsWith('tema/') && findTopic(h.slice(5))) return h
  if (h.startsWith('animal/') && findSpecies(h.slice(7))) return h
  return 'home'
}

function describe(screen) {
  if (screen === 'home') return { label: 'Superfície', depth: 0, darkness: 0, accent: '#5fd4ff' }
  if (screen === 'explorar') return { label: 'Recife das espécies', depth: 40, darkness: 0.25, accent: '#5fd4ff' }
  if (screen === 'mergulho') return { label: 'Mergulho', depth: 0, darkness: 0, accent: '#5fd4ff' }
  if (screen.startsWith('aquario')) return { label: 'Aquário', depth: 10, darkness: 0.15, accent: '#ffd36b' }
  if (screen.startsWith('tema/')) {
    const t = findTopic(screen.slice(5))
    return { label: `${t.name} ${t.epithet}`, depth: t.depth, darkness: 0.2, accent: t.accent }
  }
  if (screen.startsWith('grupo/')) {
    const g = findGroup(screen.slice(6))
    const depth = Math.min(...g.species.map((s) => s.depth))
    return { label: g.name, depth, darkness: 0.15 + (depthPct(depth) / 100) * 0.6, accent: g.accent }
  }
  const s = findSpecies(screen.slice(7))
  return { label: s.fullName, depth: s.depth, darkness: 0.15 + (depthPct(s.depth) / 100) * 0.6, accent: s.accent }
}

export default function World() {
  const [screen, setScreen] = useState(parseHash)
  const [curtain, setCurtain] = useState(null)
  const busy = useRef(false)
  const current = useRef(screen)

  const show = useCallback((to) => {
    current.current = to
    setScreen(to)
    window.scrollTo(0, 0)
    if (parseHash() !== to) {
      window.history.pushState(null, '', worldHash('abissal', to === 'home' ? '' : to))
    }
  }, [])

  // `soft`: troca direta, sem cortina (ex.: abas de espécies do mesmo grupo).
  const navigate = useCallback(
    (to, { soft = false } = {}) => {
      if (busy.current || to === current.current) return
      if (soft) return show(to)
      busy.current = true
      setCurtain({ to, from: current.current, id: Date.now() })
    },
    [show],
  )

  const handleDone = useCallback(() => {
    busy.current = false
    setCurtain(null)
  }, [])

  // Botões voltar/avançar do navegador também mergulham com a cortina (se o destino ainda for o Abissal).
  useEffect(() => {
    const onPop = () => readRoute().world === 'abissal' && navigate(parseHash())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [navigate])

  // Visitar uma espécie a coloca no aquário (com um aviso na primeira vez).
  const [found, setFound] = useState(null)
  useEffect(() => {
    if (!screen.startsWith('animal/')) return
    const id = screen.slice(7)
    if (discover(id)) setFound(findSpecies(id))
  }, [screen])
  useEffect(() => {
    if (!found) return
    const t = setTimeout(() => setFound(null), 4000)
    return () => clearTimeout(t)
  }, [found])

  const info = describe(screen)
  useEffect(() => setAmbientDepth(info.depth), [info.depth])

  const target = curtain ? describe(curtain.to) : info
  const origin = curtain ? describe(curtain.from) : info
  const verb = target.depth < origin.depth ? 'Subindo para' : target.depth > origin.depth ? 'Descendo para' : 'Nadando até'

  let content
  if (screen === 'home') content = <Home navigate={navigate} />
  else if (screen === 'explorar') content = <Explore navigate={navigate} />
  else if (screen === 'mergulho') content = <Dive navigate={navigate} />
  else if (screen.startsWith('aquario')) content = <Aquarium code={screen.slice(8) || null} navigate={navigate} />
  else if (screen.startsWith('tema/')) content = <Topic topic={findTopic(screen.slice(5))} navigate={navigate} />
  else if (screen.startsWith('grupo/')) content = <Group group={findGroup(screen.slice(6))} navigate={navigate} />
  else content = <AnimalDetail animal={findSpecies(screen.slice(7))} navigate={navigate} />

  return (
    <MotionConfig reducedMotion="user">
      <OceanBackground darkness={info.darkness} accent={info.accent} />
      <Nav screen={screen} navigate={navigate} depth={info.depth} />
      <div key={screen} className="screen-root">
        {content}
      </div>
      <AnimatePresence>
        {found && (
          <motion.button
            key={found.id}
            className="aq-toast"
            style={{ '--accent': found.accent }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={() => navigate('aquario')}
          >
            <span className="aq-toast-art">
              <Creature art={found.art} />
            </span>
            <span>
              <b className="aq-toast-tier" style={{ '--tier': rarityOf(found.id).color }}>
                ✦ {rarityOf(found.id).label}
              </b>
              <strong>{found.fullName}</strong> entrou no seu aquário · figurinha nova no álbum
            </span>
            <em>Ver →</em>
          </motion.button>
        )}
      </AnimatePresence>
      <DiveCurtain
        curtain={curtain}
        verb={verb}
        label={target.label}
        depth={target.depth}
        onCovered={show}
        onDone={handleDone}
      />
    </MotionConfig>
  )
}
