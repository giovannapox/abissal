import Penguin from './Penguin'
import Whale from './Whale'
import Dolphin from './Dolphin'
import Orca from './Orca'
import Shark from './Shark'
import Hammerhead from './Hammerhead'
import Turtle from './Turtle'
import Octopus from './Octopus'
import Squid from './Squid'
import Ray from './Ray'
import Otter from './Otter'
import Seal from './Seal'
import Tern from './Tern'
import Deep from './Deep'
import Fish from './Fish'
import Echinoderm from './Echinoderm'

const KINDS = {
  penguin: Penguin,
  whale: Whale,
  dolphin: Dolphin,
  orca: Orca,
  shark: Shark,
  hammerhead: Hammerhead,
  turtle: Turtle,
  octopus: Octopus,
  squid: Squid,
  ray: Ray,
  otter: Otter,
  seal: Seal,
  tern: Tern,
  deep: Deep,
  fish: Fish,
  echino: Echinoderm,
}

/** Desenha a espécie a partir do seu `art`: [tipo, variante]. */
export function Creature({ art, className }) {
  const [kind, variant] = art
  const C = KINDS[kind]
  return C ? <C variant={variant} className={className} /> : null
}
