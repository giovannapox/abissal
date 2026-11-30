import { useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import OceanBackground from './components/OceanBackground'
import Nav from './components/Nav'
import DiveCurtain from './components/DiveCurtain'
import Home from './screens/Home'
import Explore from './screens/Explore'
import AnimalDetail from './screens/AnimalDetail'
import Group from './screens/Group'
import Topic from './screens/Topic'
import { findTopic } from './data/topics'
import { depthPct, findGroup, findSpecies } from './data/animals'

// Rotas: "home" | "explorar" | "grupo/<id>" | "animal/<id da espécie>" | "tema/<id>"
function parseHash() {
  const h = window.location.hash.replace(/^#\/?/, '')
  if (h === 'explorar') return 'explorar'
  if (h.startsWith('grupo/') && findGroup(h.slice(6))) return h
  if (h.startsWith('tema/') && findTopic(h.slice(5))) return h
  if (h.startsWith('animal/') && findSpecies(h.slice(7))) return h
  return 'home'
}

function describe(screen) {
  if (screen === 'home') return { label: 'Superfície', depth: 0, darkness: 0, accent: '#5fd4ff' }
  if (screen === 'explorar') return { label: 'Recife das espécies', depth: 40, darkness: 0.25, accent: '#5fd4ff' }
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

export default function App() {
  const [screen, setScreen] = useState(parseHash)
  const [curtain, setCurtain] = useState(null)
  const busy = useRef(false)
  const current = useRef(screen)

  const show = useCallback((to) => {
    current.current = to
    setScreen(to)
    window.scrollTo(0, 0)
    if (parseHash() !== to) {
      window.history.pushState(null, '', to === 'home' ? '#/' : `#/${to}`)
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

  // Botões voltar/avançar do navegador também mergulham com a cortina.
  useEffect(() => {
    const onPop = () => navigate(parseHash())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [navigate])

  const info = describe(screen)
  const target = curtain ? describe(curtain.to) : info
  const origin = curtain ? describe(curtain.from) : info
  const verb = target.depth < origin.depth ? 'Subindo para' : target.depth > origin.depth ? 'Descendo para' : 'Nadando até'

  let content
  if (screen === 'home') content = <Home navigate={navigate} />
  else if (screen === 'explorar') content = <Explore navigate={navigate} />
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
