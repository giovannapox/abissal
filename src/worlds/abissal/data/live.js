// "O oceano agora mesmo": estimativas anuais divididas pelo tempo.
// O número real não corre tão regular — são médias, para dar a escala das coisas.
// `perYear` está na mesma unidade de `unit`. `mode: 'year'` conta desde 1º de janeiro
// (para o que é lento demais para mudar durante uma visita).

export const liveCounters = [
  {
    id: 'plastico',
    title: 'Plástico que chegou ao mar',
    unit: 'kg',
    perYear: 11e9,
    accent: '#ff8a6a',
    note: 'Cerca de 11 milhões de toneladas por ano — umas 21 toneladas a cada minuto, o dia inteiro, todos os dias.',
    source: { label: 'Pew & SYSTEMIQ, 2020', href: 'https://www.pewtrusts.org/en/research-and-analysis/articles/2020/07/23/breaking-the-plastic-wave-top-findings' },
  },
  {
    id: 'co2',
    title: 'CO₂ absorvido pelo oceano',
    unit: 't',
    perYear: 10.5e9,
    accent: '#7fb8ff',
    note: 'O mar segura cerca de um quarto do CO₂ que a humanidade emite. Ajuda o clima, mas deixa a água mais ácida.',
    source: { label: 'Global Carbon Budget', href: 'https://globalcarbonbudget.org/' },
  },
  {
    id: 'calor',
    title: 'Calor extra guardado no oceano',
    unit: 'bombas de Hiroshima',
    perYear: 5 * 365.25 * 24 * 3600,
    accent: '#ffb35f',
    note: 'O oceano absorve cerca de 90% do calor a mais do aquecimento global: o equivalente a umas 5 bombas por segundo.',
    source: { label: 'Cheng et al., 2020', href: 'https://doi.org/10.1007/s00376-020-9283-7' },
  },
  {
    id: 'pesca',
    title: 'Peixes e frutos do mar pescados',
    unit: 't',
    perYear: 80e6,
    accent: '#5fd4ff',
    note: 'A pesca no mar tira cerca de 80 milhões de toneladas por ano, sem contar a aquicultura.',
    source: { label: 'FAO, SOFIA 2024', href: 'https://www.fao.org/publications/home/fao-flagship-publications/the-state-of-world-fisheries-and-aquaculture' },
  },
  {
    id: 'tubaroes',
    title: 'Tubarões mortos pela pesca',
    unit: 'tubarões',
    perYear: 80e6,
    accent: '#c9a8ff',
    note: 'Cerca de 80 milhões por ano — mais de dois a cada segundo. Muitos são pescados só pelas barbatanas.',
    source: { label: 'Worm et al., Science 2024', href: 'https://doi.org/10.1126/science.adf8984' },
  },
  {
    id: 'especies',
    title: 'Novas espécies marinhas descritas',
    unit: 'espécies',
    perYear: 2000,
    mode: 'year',
    accent: '#8fffe0',
    note: 'Cientistas descrevem cerca de 2.000 espécies marinhas novas por ano. Ainda falta conhecer a maior parte delas.',
    source: { label: 'WoRMS', href: 'https://www.marinespecies.org/' },
  },
]

export const YEAR_MS = 365.25 * 24 * 3600 * 1000
