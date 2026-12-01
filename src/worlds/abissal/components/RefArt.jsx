// Silhuetas de referência para o comparador (pessoa, ônibus, avião).

function Person() {
  return (
    <svg viewBox="0 0 40 140" preserveAspectRatio="none" className="ref-art" aria-hidden="true">
      <circle cx="20" cy="12" r="10" />
      <path d="M8 28 Q20 22 32 28 L35 74 L29 74 L28 52 L27 136 L21 136 L20 84 L19 136 L13 136 L12 52 L11 74 L5 74 Z" />
    </svg>
  )
}

function Bus() {
  return (
    <svg viewBox="0 0 240 64" preserveAspectRatio="none" className="ref-art" aria-hidden="true">
      <path d="M4 10 Q4 2 12 2 H228 Q236 2 236 12 V50 H4 Z" />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={16 + i * 24} y="10" width="18" height="16" rx="2" className="ref-window" />
      ))}
      <circle cx="44" cy="52" r="10" className="ref-wheel" />
      <circle cx="196" cy="52" r="10" className="ref-wheel" />
    </svg>
  )
}

function Plane() {
  return (
    <svg viewBox="0 0 316 100" preserveAspectRatio="none" className="ref-art" aria-hidden="true">
      <path d="M8 70 Q4 62 14 60 L250 58 Q290 58 308 70 Q290 80 250 80 L20 80 Q8 80 8 70 Z" />
      <path d="M30 60 L10 4 L36 4 L70 60 Z" />
      <path d="M130 70 L190 96 L214 96 L176 70 Z" />
      {Array.from({ length: 16 }).map((_, i) => (
        <circle key={i} cx={80 + i * 11} cy="66" r="2.2" className="ref-window" />
      ))}
    </svg>
  )
}

const ARTS = { pessoa: Person, onibus: Bus, aviao: Plane }

export default function RefArt({ id }) {
  const A = ARTS[id]
  return A ? <A /> : null
}
