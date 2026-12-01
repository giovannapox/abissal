import abissal from './abissal/manifest'
import cosmos from './cosmos/manifest'

// Capítulos da Odisseia, na ordem da viagem. Um tema novo = uma pasta em worlds/ + uma linha aqui
// + o id e a pasta dele em SCOPES no vite.config.js (para o CSS do tema ficar isolado).
export const worlds = [abissal, cosmos]

export const findWorld = (id) => worlds.find((w) => w.id === id)

// Capítulos anunciados no mapa que ainda não podem ser visitados. `fog`: ainda é segredo.
export const upcoming = [
  {
    id: 'nevoa',
    chapter: 'III',
    name: 'Em névoa',
    tagline: 'A rota já existe. O destino ainda é segredo.',
    accent: '#e0a248',
    status: 'Em breve',
    fog: true,
    highlights: [],
  },
]

/** Todos os capítulos do mapa, abertos e futuros, na ordem da viagem. */
export const chapters = [...worlds.map((w) => ({ ...w, open: true })), ...upcoming.map((c) => ({ ...c, open: false }))]
