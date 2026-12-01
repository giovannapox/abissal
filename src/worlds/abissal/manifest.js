// Tudo que o resto do site precisa saber sobre o Abissal; o tema em si só carrega quando alguém entra nele.
export default {
  id: 'abissal',
  chapter: 'I',
  name: 'Abissal',
  tagline: 'Do raso às fossas oceânicas',
  title: 'Abissal — Profundezas Desconhecidas · Odisseia Interativa',
  accent: '#5fd4ff',
  verb: 'Mergulhando no',
  highlights: ['48 espécies desenhadas', 'Descida até 10.935 m', 'Sons reais do oceano'],
  discoveriesLabel: 'espécies no aquário',
  // Lido direto do localStorage (mesma chave de data/collection.js) para o portal não carregar o tema inteiro.
  discoveries() {
    try {
      const ids = JSON.parse(localStorage.getItem('abissal:aquario') || '[]')
      return Array.isArray(ids) ? ids.length : 0
    } catch {
      return 0
    }
  },
  load: () => import('./World'),
}
