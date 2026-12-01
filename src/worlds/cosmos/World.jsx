import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig, animate, useMotionValue } from 'framer-motion'
import Starfield from './components/Starfield'
import Nav from './components/Nav'
import WarpCurtain from './components/WarpCurtain'
import Home from './screens/Home'
import SolarSystem from './screens/SolarSystem'
import Body from './screens/Body'
import Journey from './screens/Journey'
import Rotation from './screens/Rotation'
import Dwarfs from './screens/Dwarfs'
import Phenomena from './screens/Phenomena'
import Extreme from './screens/Extreme'
import NightSky from './screens/NightSky'
import Scale from './screens/Scale'
import Bodies from './screens/Bodies'
import Timeline from './screens/Timeline'
import WhatIf from './screens/WhatIf'
import Life from './screens/Life'

// A nave usa three.js: só baixa quando alguém entra nela.
const Flight = lazy(() => import('./screens/Flight'))
import { findBody } from './data/bodies'
import { formatKm } from './utils/format'
import { readRoute, worldHash } from '../../core/router'
import './cosmos.css'
import './topics.css'
import './flight.css'
import './catalog.css'
import './extras.css'

const PAGES = ['sistema', 'viagem', 'rotacao', 'anoes', 'fenomenos', 'extremo', 'ceu', 'escala', 'nave', 'astros', 'tempo', 'ese', 'vida']

// Rotas (depois de #/cosmos/): "home" | "sistema" | "viagem" | "rotacao" | "anoes" | "fenomenos" | "extremo" | "ceu" | "escala" | "nave" | "astros" | "tempo" | "ese" | "vida" | "astro/<id>"
function parseHash() {
  const h = readRoute().path
  if (PAGES.includes(h)) return h
  if (h.startsWith('astro/') && findBody(h.slice(6))) return h
  return 'home'
}

// km: distância da Terra que a Nav mostra em cada tela (na Viagem, quem manda é a rolagem).
function describe(screen) {
  if (screen === 'home') return { label: 'Terra', km: 0 }
  if (screen === 'sistema') return { label: 'Sistema Solar', km: 149.6e6 }
  if (screen === 'viagem') return { label: 'A Viagem', km: 0 }
  if (screen === 'rotacao') return { label: 'Rotação e eixo', km: 149.6e6 }
  if (screen === 'anoes') return { label: 'Planetas anões', km: 5.2e9 }
  if (screen === 'fenomenos') return { label: 'Fenômenos da Terra', km: 0 }
  if (screen === 'extremo') return { label: 'Universo extremo', km: 2.6e17 }
  if (screen === 'ceu') return { label: 'O céu da sua cidade', km: 0 }
  if (screen === 'escala') return { label: 'Comparar tamanhos', km: 0 }
  if (screen === 'astros') return { label: 'Todos os astros', km: 0 }
  if (screen === 'tempo') return { label: 'A história do universo', km: 0 }
  if (screen === 'ese') return { label: 'E se…?', km: 0 }
  if (screen === 'vida') return { label: 'Vida no universo', km: 0 }
  if (screen === 'nave') return { label: 'A nave', km: 2.6e17 }
  const b = findBody(screen.slice(6))
  return { label: b.name, km: b.fromEarthKm }
}

const logOf = (km) => Math.log10(km + 1)

export default function World() {
  const [screen, setScreen] = useState(parseHash)
  const [curtain, setCurtain] = useState(null)
  const busy = useRef(false)
  const current = useRef(screen)
  const logKm = useMotionValue(logOf(describe(screen).km))

  const show = useCallback((to) => {
    current.current = to
    setScreen(to)
    window.scrollTo(0, 0)
    if (parseHash() !== to) {
      window.history.pushState(null, '', worldHash('cosmos', to === 'home' ? '' : to))
    }
  }, [])

  const navigate = useCallback((to) => {
    if (busy.current || to === current.current) return
    busy.current = true
    setCurtain({ to, from: current.current, id: Date.now() })
  }, [])

  const handleDone = useCallback(() => {
    busy.current = false
    setCurtain(null)
  }, [])

  // Voltar/avançar do navegador também salta pelo hiperespaço (se o destino ainda for o Cosmos).
  useEffect(() => {
    const onPop = () => readRoute().world === 'cosmos' && navigate(parseHash())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [navigate])

  const info = describe(screen)

  // O relógio de distância viaja em escala logarítmica, como a própria distância.
  useEffect(() => {
    if (screen === 'viagem') return
    const c = animate(logKm, logOf(info.km), { duration: 2.2, ease: [0.65, 0, 0.35, 1] })
    return () => c.stop()
  }, [screen, info.km, logKm])

  const target = curtain ? describe(curtain.to) : info
  const origin = curtain ? describe(curtain.from) : info
  const verb = target.km > origin.km ? 'Viajando até' : target.km < origin.km ? 'Voltando para' : 'Indo para'

  let content
  if (screen === 'home') content = <Home navigate={navigate} />
  else if (screen === 'sistema') content = <SolarSystem navigate={navigate} />
  else if (screen === 'viagem') content = <Journey navigate={navigate} logKm={logKm} />
  else if (screen === 'rotacao') content = <Rotation />
  else if (screen === 'anoes') content = <Dwarfs navigate={navigate} />
  else if (screen === 'fenomenos') content = <Phenomena />
  else if (screen === 'extremo') content = <Extreme />
  else if (screen === 'ceu') content = <NightSky />
  else if (screen === 'escala') content = <Scale />
  else if (screen === 'astros') content = <Bodies navigate={navigate} />
  else if (screen === 'tempo') content = <Timeline navigate={navigate} />
  else if (screen === 'ese') content = <WhatIf />
  else if (screen === 'vida') content = <Life navigate={navigate} />
  else if (screen === 'nave')
    content = (
      <Suspense fallback={<div className="cz-flight-loading">Ligando os motores…</div>}>
        <Flight navigate={navigate} />
      </Suspense>
    )
  else content = <Body body={findBody(screen.slice(6))} navigate={navigate} />

  return (
    <MotionConfig reducedMotion="user">
      <Starfield />
      <Nav screen={screen} navigate={navigate} logKm={logKm} />
      <div key={screen} className="cz-screen">
        {content}
      </div>
      <WarpCurtain
        curtain={curtain}
        verb={verb}
        label={target.label}
        distance={target.km ? formatKm(target.km) : 'Terra'}
        onCovered={show}
        onDone={handleDone}
      />
    </MotionConfig>
  )
}
