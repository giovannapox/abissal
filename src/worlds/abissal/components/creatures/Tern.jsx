import { useId } from 'react'

const BODY = 'M120 100 C150 90 220 86 280 88 C310 89 330 92 344 96 C330 104 300 110 270 110 C210 112 150 108 120 100 Z'

// Trinta-réis em voo, de perfil, batendo as asas.
export default function Tern({ className = '' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`creature creature-tern ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9d3dc" />
          <stop offset="0.5" stopColor="#eef2f5" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id={`${id}-wing`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5d6b78" />
          <stop offset="0.35" stopColor="#b8c4ce" />
          <stop offset="1" stopColor="#d9e1e7" />
        </linearGradient>
      </defs>

      <g className="c-wing">
        <path d="M252 92 C232 60 202 30 162 8 C160 7 158 10 160 12 C190 42 210 70 222 92 Z" fill="#9aa8b4" />
      </g>

      <g className="c-tail">
        <path d="M124 98 C100 92 76 82 50 70 C70 86 90 96 112 102 Z" fill="#dbe3e9" />
        <path d="M124 102 C100 108 76 120 50 134 C70 118 90 108 112 100 Z" fill="#c9d3dc" />
      </g>

      <path d={BODY} fill={`url(#${id}-body)`} />
      <circle cx="344" cy="95" r="14" fill="#ffffff" />
      <path d="M330 93 C333 80 348 75 358 81 C362 85 362 90 360 92 C350 90 340 90 330 93 Z" fill="#0d0f12" />
      <path d="M356 93 L398 97 L356 100 Z" fill="#e3342f" />
      <circle cx="352" cy="92" r="2" fill="#0d0f12" />
      <path d="M262 108 l-4 14 M272 108 l-2 14" stroke="#e3342f" strokeWidth="2" strokeLinecap="round" />

      <g className="c-wing">
        <path d="M250 98 C226 130 192 160 150 186 C146 188 144 184 148 181 C182 154 206 126 222 100 Z" fill={`url(#${id}-wing)`} />
      </g>
    </svg>
  )
}
