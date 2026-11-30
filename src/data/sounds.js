// Gravações reais, baixadas do Wikimedia Commons (arquivos em public/sounds).
// Cada uma traz autor e licença, exibidos no player.
const commons = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`

export const sounds = {
  'baleia-jubarte': {
    src: '/sounds/baleia-jubarte.ogg',
    label: 'o canto da jubarte',
    credit: 'Garland et al., PLOS ONE',
    license: 'CC BY 2.5',
    source: commons('Humpback-Whale-Song-on-the-Southern-Ocean-Feeding-Grounds-Implications-for-Cultural-Transmission-pone.0079422.s004.oga'),
  },
  'baleia-azul': {
    src: '/sounds/baleia-azul.ogg',
    label: 'o chamado da baleia-azul',
    note: 'Acelerado 10× — o original é grave demais para ouvirmos',
    credit: 'NOAA',
    license: 'Domínio público',
    source: commons('Blue Whale NE Pacific.ogg'),
  },
  cachalote: {
    src: '/sounds/cachalote.ogg',
    label: 'os cliques do cachalote',
    note: 'Ecolocalização',
    credit: 'NOAA',
    license: 'Domínio público',
    source: commons('Sperm Whale Slow Clicks.ogg'),
  },
  orca: {
    src: '/sounds/orca.ogg',
    label: 'os chamados da orca',
    credit: 'NOAA',
    license: 'Domínio público',
    source: commons('Killer whale.ogg'),
  },
  beluga: {
    src: '/sounds/beluga.ogg',
    label: 'os assobios da beluga',
    credit: 'Fisheries Research Agency (Japão) / NOAA',
    license: 'Domínio público',
    source: commons('Beluga vocalizations.ogg'),
  },
  'baleia-minke': {
    src: '/sounds/baleia-minke.ogg',
    label: 'o chamado da minke',
    credit: 'NOAA',
    license: 'Domínio público',
    source: commons('Atlantic minke whale call.ogg'),
  },
  'lobo-marinho': {
    src: '/sounds/lobo-marinho.ogg',
    label: 'a colônia de lobos-marinhos',
    note: 'Gravado na Ilha Stephens, Nova Zelândia',
    credit: 'Department of Conservation (NZ)',
    license: 'CC BY 4.0',
    source: commons('Arctocephalus forsteri - sound.ogg'),
  },
  'elefante-marinho': {
    src: '/sounds/elefante-marinho.ogg',
    label: 'o rugido do elefante-marinho',
    note: 'Macho na Ilha Macquarie',
    credit: 'Hullwarren',
    license: 'CC BY-SA 3.0',
    source: commons('AudioElleSeals.oga'),
  },
  'trinta-reis-artico': {
    src: '/sounds/trinta-reis-artico.mp3',
    label: 'o alarme do trinta-réis',
    note: 'Casal defendendo o ninho',
    credit: 'Doug Hynes (xeno-canto)',
    license: 'CC BY-SA 4.0',
    source: commons('Sterna paradisaea - Arctic Tern XC564600.mp3'),
  },
  'papagaio-do-mar': {
    src: '/sounds/papagaio-do-mar.ogg',
    label: 'o ronco do papagaio-do-mar',
    note: 'Gravado na Ilha Skokholm, País de Gales',
    credit: 'Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    source: commons('Atlantic Puffin (Fratercula arctica) (W1CDR0001416 BD3).ogg'),
  },
}

const SILENT = {
  shark: 'Tubarões não têm cordas vocais nem órgãos para produzir som. Em compensação, ouvem muito bem: percebem sons graves a grandes distâncias.',
  hammerhead: 'Tubarões não têm cordas vocais nem órgãos para produzir som. Em compensação, ouvem muito bem: percebem sons graves a grandes distâncias.',
  ray: 'Raias não têm órgãos para vocalizar. O que se ouve, às vezes, é só o barulho das asas batendo na superfície.',
  turtle: 'Tartarugas marinhas não têm cordas vocais e quase nunca emitem sons que possamos ouvir.',
  octopus: 'Polvos não produzem sons: eles “conversam” mudando a cor e a textura da pele.',
  squid: 'Lulas não produzem sons: elas se comunicam com cores, padrões e luz.',
  deep: 'Não há gravações conhecidas deste animal — a maioria das criaturas do abismo não emite sons que possamos ouvir.',
}

export function silentReason(species) {
  if (species.id === 'toninha') {
    return {
      title: 'Inaudível para nós',
      text: 'Os cliques da toninha são agudos demais para o ouvido humano — muito acima do que conseguimos escutar.',
    }
  }
  const text = SILENT[species.art[0]]
  if (text) return { title: 'Animal silencioso', text }
  return { title: 'Gravação em breve', text: 'Este animal faz sons, mas ainda não há uma gravação livre dele no projeto.' }
}
