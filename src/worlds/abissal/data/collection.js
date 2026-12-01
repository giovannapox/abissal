import { useEffect, useState } from 'react'
import { findSpecies } from './animals'

// Ordem fixa usada no código de compartilhamento: cada espécie é um bit nesta posição.
// NUNCA reordene nem remova itens — só acrescente novas espécies no fim, senão links antigos mudam de sentido.
const CODE_ORDER = [
  'pinguim-imperador', 'pinguim-de-magalhaes', 'pinguim-papua', 'pinguim-de-adelia',
  'baleia-jubarte', 'baleia-azul', 'cachalote', 'baleia-franca-austral', 'beluga', 'baleia-minke',
  'golfinho-nariz-de-garrafa', 'golfinho-rotador', 'toninha', 'orca',
  'tubarao-branco', 'tubarao-baleia', 'tubarao-tigre', 'tubarao-martelo',
  'tartaruga-verde', 'tartaruga-de-pente', 'tartaruga-de-couro',
  'polvo-comum', 'polvo-de-aneis-azuis', 'lula-gigante',
  'lobo-marinho', 'elefante-marinho', 'lontra-marinha',
  'trinta-reis-artico', 'papagaio-do-mar',
  'lula-vampira', 'peixe-diabo', 'enguia-pelicano', 'polvo-dumbo', 'peixe-tripe', 'porco-do-mar', 'anfipode-gigante', 'peixe-caracol',
  'raia-manta', 'raia-chita',
  'peixe-palhaco', 'cavalo-marinho', 'baiacu-de-espinho', 'mero', 'atum-azul', 'peixe-lua',
  'estrela-almofada', 'ourico-preto', 'pepino-do-mar',
]

const KEY = 'abissal:aquario' // espécies descobertas
const STUCK_KEY = 'abissal:album' // figurinhas já coladas no álbum
const EVENT = 'abissal:aquario'

function loadList(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(ids) ? ids.filter((id) => findSpecies(id)) : []
  } catch {
    return []
  }
}

function saveList(key, ids) {
  try {
    localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    // Aba anônima ou armazenamento bloqueado: a coleção vale só nesta visita.
  }
  window.dispatchEvent(new Event(EVENT))
}

export const loadCollection = () => loadList(KEY)

/** Marca espécies como descobertas; devolve quantas eram novas. */
export function discover(...ids) {
  const have = loadCollection()
  const fresh = ids.filter((id) => findSpecies(id) && !have.includes(id))
  if (fresh.length) saveList(KEY, [...have, ...fresh])
  return fresh.length
}

/** Cola figurinhas no álbum (só de espécies já descobertas). */
export function stick(...ids) {
  const have = loadCollection()
  const stuck = loadList(STUCK_KEY)
  const fresh = ids.filter((id) => have.includes(id) && !stuck.includes(id))
  if (fresh.length) saveList(STUCK_KEY, [...stuck, ...fresh])
}

export function clearCollection() {
  saveList(STUCK_KEY, [])
  saveList(KEY, [])
}

function useList(key) {
  const [ids, setIds] = useState(() => loadList(key))
  useEffect(() => {
    const sync = () => setIds(loadList(key))
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [key])
  return ids
}

/** Coleção atual, atualizada quando muda (inclusive em outras abas). */
export const useCollection = () => useList(KEY)
export const useStuck = () => useList(STUCK_KEY)

// Bits → bytes → base64 sem padding, com "-" e "_" para caber numa URL.
export function encodeCollection(ids) {
  const bytes = []
  ids.forEach((id) => {
    const i = CODE_ORDER.indexOf(id)
    if (i < 0) return
    while (bytes.length <= i >> 3) bytes.push(0)
    bytes[i >> 3] |= 1 << (i & 7)
  })
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeCollection(code) {
  try {
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
    return CODE_ORDER.filter((_, i) => (bin.charCodeAt(i >> 3) || 0) & (1 << (i & 7)))
  } catch {
    return null
  }
}
