import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { worlds, findWorld } from './worlds'
import { onTravel, readRoute, worldHash } from './core/router'
import TravelCurtain from './core/components/TravelCurtain'
import Portal from './portal/Portal'

// Cada tema vira um pedaço separado do build: quem entra no Abissal não baixa os outros.
const views = Object.fromEntries(worlds.map((w) => [w.id, lazy(w.load)]))

const PORTAL = { id: 'odisseia', title: 'Odisseia Interativa', accent: '#d6b46a' }

// null = portal. Links de antes da Odisseia (#/animal/orca, #/aquario/<código>…) não têm o tema na frente:
// eram todos do Abissal.
function currentPlace() {
  const { world } = readRoute()
  if (!world) return null
  if (findWorld(world)) return world
  const old = window.location.hash.replace(/^#\/?/, '')
  window.history.replaceState(null, '', worldHash('abissal', old))
  return 'abissal'
}

export default function App() {
  const [place, setPlace] = useState(currentPlace)
  const [trip, setTrip] = useState(null)
  const here = place ? findWorld(place) : PORTAL

  // Voltar/avançar do navegador entre portal e capítulos: troca direta (dentro do capítulo, o tema cuida das cortinas).
  useEffect(() => {
    const onPop = () => setPlace(currentPlace())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Viagens pedidas pelo portal ou por um capítulo (ex.: botão de voltar ao mapa).
  useEffect(
    () =>
      onTravel(({ to, origin }) => {
        const dest = to ? findWorld(to) : PORTAL
        setTrip((t) =>
          t
            ? t
            : {
                id: Date.now(),
                to,
                color: dest.accent,
                verb: to ? dest.verb : 'Voltando ao',
                label: to ? dest.name : 'Mapa da viagem',
                chapter: to ? `Capítulo ${dest.chapter}` : 'Odisseia Interativa',
                origin: origin || { x: window.innerWidth / 2, y: window.innerHeight / 2 },
              },
        )
      }),
    [],
  )

  const handleCovered = useCallback(() => {
    if (!trip) return
    window.history.pushState(null, '', worldHash(trip.to))
    window.scrollTo(0, 0)
    setPlace(trip.to)
    // Segura a cortina um instante para o nome do capítulo ser lido, depois dissolve.
    setTimeout(() => setTrip((t) => (t && t.id === trip.id ? { ...t, leaving: true } : t)), 650)
  }, [trip])

  // O CSS de cada tema (e do portal) só vale com o data-world dele no <html> (veja vite.config.js).
  useLayoutEffect(() => {
    document.documentElement.dataset.world = here.id
    document.title = here.title
  }, [here])

  const View = place ? views[place] : Portal
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={null}>
        <View key={place || 'portal'} />
      </Suspense>
      <TravelCurtain trip={trip && !trip.leaving ? trip : null} onCovered={handleCovered} onDone={() => setTrip(null)} />
    </MotionConfig>
  )
}
