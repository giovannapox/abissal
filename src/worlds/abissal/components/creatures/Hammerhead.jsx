import { useId } from 'react'

// Vista de cima: a cabeça em "T" é o que torna o martelo reconhecível.
export default function Hammerhead({ className = '' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`creature creature-hammer ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f7183" />
          <stop offset="0.5" stopColor="#8a9cad" />
          <stop offset="1" stopColor="#5f7183" />
        </linearGradient>
      </defs>

      <g className="c-tail">
        <path d="M60 100 C46 92 28 82 4 74 C2 74 2 77 4 78 C22 88 34 96 40 100 C34 104 26 110 14 118 C12 120 14 122 16 121 C30 114 46 106 60 100 Z" fill="#6b7d8f" />
      </g>

      <path d="M250 86 C240 66 222 48 198 34 C196 33 194 35 196 37 C210 54 222 70 230 88 Z" fill="#56687a" />
      <path d="M250 114 C240 134 222 152 198 166 C196 167 194 165 196 163 C210 146 222 130 230 112 Z" fill="#56687a" />
      <path d="M130 94 C124 86 116 80 108 78 C112 84 116 90 118 96 Z" fill="#56687a" />
      <path d="M130 106 C124 114 116 120 108 122 C112 116 116 110 118 104 Z" fill="#56687a" />

      <path d="M50 100 C80 94 160 84 240 84 C290 84 320 90 336 94 L336 106 C320 110 290 116 240 116 C160 116 80 106 50 100 Z" fill={`url(#${id}-body)`} />
      <path d="M330 92 C336 62 344 46 356 42 C366 40 370 46 368 56 C366 76 370 88 380 94 C385 98 385 102 380 106 C370 112 366 124 368 144 C370 154 366 160 356 158 C344 154 336 138 330 108 Z" fill={`url(#${id}-body)`} />
      <ellipse cx="210" cy="100" rx="34" ry="3" fill="#2f3b47" fillOpacity="0.6" />
      <path d="M60 100 L330 100" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="2" />
      <path d="M376 96 L381 100 L376 104" stroke="#2f3b47" strokeWidth="1.2" />
      <circle cx="359" cy="47" r="3.2" fill="#05080c" />
      <circle cx="359" cy="153" r="3.2" fill="#05080c" />
    </svg>
  )
}
