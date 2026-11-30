// Raridade de cada espécie: quão difícil é ver o animal vivo na natureza.
export const TIERS = {
  comum: { id: 'comum', label: 'Comum', plural: 'Comuns', color: '#b8c7d6', order: 0 },
  rara: { id: 'rara', label: 'Rara', plural: 'Raras', color: '#5fd4ff', order: 1 },
  epica: { id: 'epica', label: 'Épica', plural: 'Épicas', color: '#c08cff', order: 2 },
  lendaria: { id: 'lendaria', label: 'Lendária', plural: 'Lendárias', color: '#ffd36b', order: 3 },
}

const BY_TIER = {
  // Quase nunca vistos vivos: só em poucos vídeos de expedições ou exemplares encalhados.
  lendaria: ['lula-gigante', 'peixe-caracol', 'lula-vampira', 'anfipode-gigante', 'peixe-diabo', 'polvo-dumbo'],
  // Raros, ameaçados ou de lugares remotos e profundos.
  epica: [
    'baleia-azul', 'cachalote', 'tubarao-baleia', 'pinguim-imperador', 'peixe-tripe', 'porco-do-mar', 'enguia-pelicano',
    'baleia-franca-austral', 'elefante-marinho', 'raia-manta', 'peixe-lua', 'mero', 'tartaruga-de-couro', 'toninha',
  ],
  // Possíveis de ver, mas só com sorte ou nos lugares certos.
  rara: [
    'orca', 'tubarao-branco', 'tubarao-martelo', 'tubarao-tigre', 'baleia-jubarte', 'polvo-de-aneis-azuis', 'tartaruga-de-pente',
    'lontra-marinha', 'papagaio-do-mar', 'trinta-reis-artico', 'cavalo-marinho', 'atum-azul', 'beluga', 'baleia-minke',
    'pinguim-papua', 'pinguim-de-adelia',
  ],
}

const RARITY_OF = Object.fromEntries(Object.entries(BY_TIER).flatMap(([tier, ids]) => ids.map((id) => [id, tier])))

/** Espécies não listadas acima são comuns. */
export const rarityOf = (id) => TIERS[RARITY_OF[id] || 'comum']
