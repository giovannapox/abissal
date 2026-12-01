// Rotas do site: #/ é o portal; #/<tema>/<caminho dentro do tema>. Ex.: #/abissal/animal/orca
export function readRoute() {
  const h = window.location.hash.replace(/^#\/?/, '')
  const i = h.indexOf('/')
  return i < 0 ? { world: h, path: '' } : { world: h.slice(0, i), path: h.slice(i + 1) }
}

export const worldHash = (world, path = '') => (world ? `#/${world}${path ? `/${path}` : ''}` : '#/')

/** Link completo para uma rota de um tema (usado em links de compartilhamento). */
export const worldUrl = (world, path) => `${window.location.origin}${window.location.pathname}${worldHash(world, path)}`

const TRAVEL = 'odisseia:viajar'

/**
 * Pede ao site para viajar até um capítulo (ou ao mapa, com `to: null`) com a cortina de viagem.
 * `origin` é o ponto da tela de onde a cortina se abre.
 */
export function travel(to, origin) {
  window.dispatchEvent(new CustomEvent(TRAVEL, { detail: { to, origin } }))
}

export function onTravel(fn) {
  const handler = (e) => fn(e.detail)
  window.addEventListener(TRAVEL, handler)
  return () => window.removeEventListener(TRAVEL, handler)
}
