// Luas que aparecem na página de cada astro. `art` é a receita em components/planetArt.js.
export const MOONS = {
  marte: {
    title: 'As duas luas de Marte',
    intro: 'Fobos e Deimos são pequenas, escuras e tortas como batatas. Provavelmente são asteroides que Marte capturou.',
    list: [
      {
        art: 'fobos',
        name: 'Fobos',
        diameterKm: 22,
        text: 'Está caindo devagar em direção a Marte. Em uns 50 milhões de anos, vai se partir e talvez virar um anel.',
      },
      {
        art: 'deimos',
        name: 'Deimos',
        diameterKm: 12,
        text: 'Tão pequena que a velocidade para escapar da gravidade dela é de uns 20 km/h, a de uma bicicleta.',
      },
    ],
  },
  jupiter: {
    title: 'As luas galileanas',
    intro:
      'Em janeiro de 1610, Galileu Galilei apontou uma luneta para Júpiter e viu quatro pontinhos mudando de lugar noite após noite. Eram luas girando em volta de outro planeta: a prova de que nem tudo no céu gira em volta da Terra. As quatro maiores luas de Júpiter levam o nome dele até hoje.',
    list: [
      {
        art: 'io',
        name: 'Io',
        diameterKm: 3643,
        text: 'O lugar com mais vulcões ativos do Sistema Solar, mais de 400. A gravidade de Júpiter espreme e estica Io o tempo todo, e esse atrito derrete o interior.',
      },
      {
        art: 'europa',
        name: 'Europa',
        diameterKm: 3122,
        text: 'Embaixo de uma casca de gelo há um oceano salgado com mais água do que todos os oceanos da Terra. A sonda Europa Clipper, lançada em 2024, chega lá em 2030.',
      },
      {
        art: 'ganimedes',
        name: 'Ganimedes',
        diameterKm: 5268,
        text: 'A maior lua do Sistema Solar, maior até que Mercúrio, e a única com campo magnético próprio. A sonda europeia JUICE chega em 2031.',
      },
      {
        art: 'calisto',
        name: 'Calisto',
        diameterKm: 4821,
        text: 'Tem a superfície mais cheia de crateras do Sistema Solar: quase nada mudou ali em 4 bilhões de anos.',
      },
    ],
  },
  saturno: {
    title: 'As principais luas',
    intro: 'Saturno tem 274 luas conhecidas, a maioria com poucos quilômetros. Estas são as que mais chamam a atenção.',
    list: [
      {
        art: 'tita',
        name: 'Titã',
        diameterKm: 5150,
        text: 'Maior que Mercúrio, com atmosfera mais densa que a da Terra e lagos de metano líquido. A sonda Huygens pousou lá em 2005, e a NASA prepara o drone Dragonfly para voar no céu de Titã.',
      },
      {
        art: 'reia',
        name: 'Reia',
        diameterKm: 1527,
        text: 'A segunda maior lua de Saturno: uma bola de gelo e rocha cheia de crateras antigas.',
      },
      {
        art: 'japeto',
        name: 'Jápeto',
        diameterKm: 1469,
        text: 'Tem duas cores: um lado escuro como carvão e outro claro como neve. E uma cordilheira de até 20 km de altura bem na linha do equador.',
      },
      {
        art: 'encelado',
        name: 'Encélado',
        diameterKm: 504,
        text: 'Do polo sul saem gêiseres de água vindos de um oceano escondido. É um dos lugares mais promissores para procurar vida.',
      },
      {
        art: 'mimas',
        name: 'Mimas',
        diameterKm: 396,
        text: 'Uma cratera gigante, a Herschel, ocupa um terço do diâmetro dela. Parece a Estrela da Morte de Star Wars.',
      },
    ],
  },
  urano: {
    title: 'As principais luas',
    intro: 'As luas de Urano levam nomes de personagens de Shakespeare e Alexander Pope.',
    list: [
      {
        art: 'titania',
        name: 'Titânia',
        diameterKm: 1578,
        text: 'A maior lua de Urano, cortada por cânions com centenas de quilômetros de comprimento.',
      },
      {
        art: 'miranda',
        name: 'Miranda',
        diameterKm: 472,
        text: 'Parece montada com pedaços diferentes e tem um penhasco de uns 20 km de altura, o Verona Rupes.',
      },
    ],
  },
  netuno: {
    title: 'A grande lua',
    intro: 'Netuno tem 16 luas conhecidas, mas uma delas sozinha tem quase toda a massa do conjunto.',
    list: [
      {
        art: 'tritao',
        name: 'Tritão',
        diameterKm: 2707,
        text: 'Gira em volta de Netuno na contramão, sinal de que foi capturada do Cinturão de Kuiper. Tem gêiseres de nitrogênio.',
      },
    ],
  },
  plutao: {
    title: 'A companheira',
    intro: 'Plutão tem cinco luas. A maior é tão grande em comparação que os dois giram em volta de um ponto entre eles.',
    list: [
      {
        art: 'caronte',
        name: 'Caronte',
        diameterKm: 1212,
        text: 'Tem metade do tamanho de Plutão, e os dois mostram sempre a mesma face um para o outro. No polo norte há uma mancha avermelhada apelidada de Mordor.',
      },
    ],
  },
}
