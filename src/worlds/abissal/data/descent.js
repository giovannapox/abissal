// Dados da descida em escala real (tema "Zonas do oceano").

export const BOTTOM = 10935

// Marcos de referência ao longo da descida.
export const markers = [
  { depth: 40, title: 'Mergulho recreativo', text: 'Limite usual para mergulhadores amadores.' },
  { depth: 200, title: 'Fim da luz do sol', text: 'Daqui para baixo não há luz suficiente para a fotossíntese.' },
  { depth: 332, title: 'Recorde humano de mergulho', text: 'Ahmed Gabr chegou a 332 m com cilindros, em 2014.' },
  { depth: 1000, title: 'Escuridão total', text: 'Nenhum raio de sol chega aqui. Só a luz dos próprios animais.' },
  { depth: 3700, title: 'Profundidade média do oceano', text: 'Metade do fundo do mar fica ainda mais longe da superfície.' },
  { depth: 6000, title: 'Começam as fossas', text: 'Fendas na crosta da Terra, onde a pressão passa de 600 atmosferas.' },
  { depth: 8336, title: 'Peixe mais fundo já filmado', text: 'Um peixe-caracol, registrado em 2022 numa fossa perto do Japão.' },
  { depth: 10935, title: 'Abismo Challenger', text: 'O ponto mais fundo conhecido, na Fossa das Marianas. Pessoas desceram aqui em 1960 e em 2012.' },
]

// Comparações de altura, em escala com a descida.
export const landmarks = [
  { id: 'eiffel', name: 'Torre Eiffel', height: 330 },
  { id: 'burj', name: 'Burj Khalifa', height: 828 },
  { id: 'everest', name: 'Monte Everest', height: 8849, fromBottom: true },
]

export const titanic = {
  depth: 3800,
  title: 'Titanic',
  subtitle: 'O naufrágio mais famoso do mundo',
  stats: [
    { label: 'Afundou em', value: 1912, unit: '', plain: true },
    { label: 'Profundidade', value: 3800, unit: 'm', prefix: '~' },
    { label: 'Vítimas', value: 1500, unit: '', prefix: '+ de' },
    { label: 'Encontrado em', value: 1985, unit: '', plain: true },
  ],
  timeline: [
    { when: '10 abr 1912', title: 'Partida', text: 'Sai de Southampton, na Inglaterra, rumo a Nova York na viagem inaugural.' },
    { when: '14 abr · 23h40', title: 'O iceberg', text: 'Os vigias avistam o iceberg tarde demais; o casco é rasgado abaixo da linha d’água.' },
    { when: '15 abr · 02h20', title: 'O naufrágio', text: 'O navio se parte em dois e afunda nas águas geladas do Atlântico Norte.' },
    { when: '1985', title: 'A descoberta', text: 'Uma expedição franco-americana encontra os destroços a cerca de 3.800 m.' },
    { when: '2012', title: 'Memorial', text: 'No centenário, os destroços passam a ser protegidos pela UNESCO.' },
  ],
  facts: [
    { title: 'Uma noite gelada', text: 'Bateu num iceberg na noite de 14 de abril de 1912 e afundou em cerca de 2 horas e 40 minutos, já na madrugada do dia 15.' },
    { title: 'Botes de menos', text: 'Levava cerca de 2.200 pessoas, mas os 20 botes salva-vidas tinham lugar para pouco mais de 1.100.' },
    { title: 'Partido em dois', text: 'O navio se partiu ao afundar: proa e popa estão a cerca de 600 m uma da outra no fundo do mar.' },
    { title: 'Achado 73 anos depois', text: 'Os destroços foram localizados em 1985 por uma expedição franco-americana liderada por Robert Ballard e Jean-Louis Michel.' },
    { title: 'Comido por bactérias', text: 'Bactérias devoram o ferro e formam “estalactites” de ferrugem; o casco vai se desfazendo aos poucos.' },
    { title: 'Pressão esmagadora', text: 'A 3.800 m, a pressão é cerca de 380 vezes a da superfície — por isso só submersíveis especiais chegam lá.' },
    { title: 'Memorial protegido', text: 'Desde 2012, centenário do naufrágio, os destroços são protegidos pela convenção da UNESCO sobre patrimônio subaquático.' },
  ],
}
