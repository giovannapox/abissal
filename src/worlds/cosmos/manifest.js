// Tudo que o resto do site precisa saber sobre o Cosmos; o tema em si só carrega quando alguém entra nele.
export default {
  id: 'cosmos',
  chapter: 'II',
  name: 'Cosmos',
  tagline: 'Da órbita da Terra até Andrômeda',
  title: 'Cosmos — Até Onde a Vista Não Alcança · Odisseia Interativa',
  accent: '#b28cff',
  verb: 'Decolando para o',
  highlights: ['Sistema solar animado', 'Viagem até Andrômeda', 'Seu peso e seu pulo em cada mundo'],
  load: () => import('./World'),
}
