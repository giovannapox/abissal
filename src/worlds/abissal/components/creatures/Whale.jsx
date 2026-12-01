import { useId } from 'react'

const FLUKES = (fill1, fill2, body) => (
  <g className="c-tail">
    <path d="M78 92 C60 95 46 98 36 100 C46 102 60 106 82 112 Z" fill={body} />
    <path d="M40 100 C30 86 18 72 4 62 C3 60 6 58 9 60 C22 66 34 78 46 94 Z" fill={fill1} />
    <path d="M40 100 C30 114 18 128 4 138 C3 140 6 142 9 140 C22 134 34 122 46 106 Z" fill={fill2} />
  </g>
)

const VARIANTS = {
  jubarte: {
    body: 'M70 96 C110 70 210 56 300 64 C352 69 388 86 392 104 C395 120 366 132 318 134 C238 138 140 130 70 110 Z',
    colors: ['#3a5f8a', '#1c3354', '#0e1c33'],
    belly: ['#b6d6ec', '#5b84a6'],
    bellyPath: 'M120 122 C200 120 300 112 400 102 L400 200 L100 200 Z',
    grooves: true,
    dorsal: 'M140 74 C152 62 166 54 178 58 C172 62 168 66 170 70 Z',
    mouth: 'M391 106 C360 112 330 114 300 112',
    eye: [334, 101],
    fin: 'M262 116 C250 140 226 166 192 186 C186 188 184 184 188 180 C210 160 230 138 244 114 Z',
    farFin: 'M282 112 C272 132 252 150 226 164 C240 146 254 130 262 110 Z',
    finFill: 'belly',
  },
  azul: {
    body: 'M60 98 C110 78 220 66 310 70 C356 72 388 88 394 100 C394 112 370 120 330 122 C250 126 140 120 60 106 Z',
    colors: ['#7f9fbd', '#4a6a8a', '#27405a'],
    belly: ['#a9c2d6', '#6f8ca6'],
    bellyPath: 'M120 114 C200 116 300 112 400 102 L400 200 L100 200 Z',
    grooves: true,
    mottled: true,
    dorsal: 'M108 86 C114 80 120 76 126 76 C124 80 124 84 128 88 Z',
    mouth: 'M393 104 C360 110 330 112 300 110',
    eye: [328, 102],
    fin: 'M282 114 C276 126 266 136 252 142 C248 144 246 140 249 137 C258 130 264 122 268 112 Z',
    farFin: 'M292 112 C286 122 278 130 268 136 C274 126 280 118 282 110 Z',
    finFill: 'body',
  },
  cachalote: {
    body: 'M60 98 C100 76 180 66 250 64 L368 62 C388 62 397 74 397 92 C397 104 391 110 381 112 C340 120 300 126 250 126 C170 128 110 120 60 106 Z',
    colors: ['#6e6f7a', '#40424c', '#24252c'],
    belly: ['#6a6b75', '#3a3b44'],
    bellyPath: 'M120 120 C200 124 300 122 400 112 L400 200 L100 200 Z',
    wrinkles: true,
    dorsal: 'M150 72 C160 66 170 64 180 66 C174 68 170 70 168 72 Z',
    jaw: 'M380 112 C340 118 300 120 268 118',
    eye: [292, 104],
    fin: 'M270 118 C264 128 256 136 244 142 C240 144 238 140 241 137 C250 130 256 124 258 116 Z',
    farFin: 'M280 116 C274 126 266 134 256 140 C262 130 268 122 270 114 Z',
    finFill: 'body',
  },
  beluga: {
    body: 'M60 98 C100 74 200 62 290 66 C330 68 358 68 376 82 C392 94 395 106 387 114 C370 122 340 124 300 124 C220 128 120 122 60 106 Z',
    colors: ['#ffffff', '#dde8f0', '#a9bccb'],
    belly: ['#e8f0f5', '#b9cad7'],
    bellyPath: 'M120 118 C200 122 300 120 400 110 L400 200 L100 200 Z',
    dorsal: 'M150 72 C170 66 190 64 210 66 C190 68 170 70 150 74 Z',
    mouth: 'M387 112 C377 115 368 114 360 110',
    eye: [350, 97],
    fin: 'M276 116 C270 128 260 138 248 144 C244 146 242 142 245 139 C254 132 260 124 262 114 Z',
    farFin: 'M288 114 C282 124 274 132 264 138 C270 128 276 120 278 112 Z',
    finFill: 'body',
  },
  minke: {
    body: 'M60 98 C110 76 220 64 310 68 C356 70 386 86 396 100 C392 110 370 118 330 120 C250 124 140 120 60 106 Z',
    colors: ['#6a7a8b', '#3a4653', '#1f2731'],
    belly: ['#f1f5f8', '#c9d5de'],
    bellyPath: 'M120 112 C200 116 300 112 400 101 L400 200 L100 200 Z',
    grooves: true,
    dorsal: 'M136 82 C144 72 152 66 162 62 C160 70 162 76 170 82 Z',
    mouth: 'M395 102 C362 108 332 110 304 108',
    eye: [324, 100],
    fin: 'M282 114 C274 130 262 144 246 152 C242 154 240 150 243 147 C256 138 264 126 266 112 Z',
    farFin: 'M292 112 C286 122 278 130 268 136 C274 126 280 118 282 110 Z',
    finFill: 'body',
    finBand: 'M276 126 C270 130 264 134 258 138',
  },
  franca: {
    body: 'M70 96 C110 64 210 50 290 56 C350 60 388 84 392 104 C394 124 360 136 310 136 C230 138 140 130 70 110 Z',
    colors: ['#3a404c', '#1d2129', '#0e1015'],
    belly: ['#2a2f38', '#14171d'],
    bellyPath: 'M140 126 C220 132 300 130 400 116 L400 200 L100 200 Z',
    bellyPatch: true,
    mouth: 'M392 98 C372 82 330 86 300 112',
    callosities: true,
    eye: [304, 112],
    fin: 'M262 122 C256 140 240 158 218 168 C210 170 206 164 212 158 C228 148 238 136 242 120 Z',
    farFin: 'M278 120 C270 134 258 146 240 154 C252 140 260 130 262 118 Z',
    finFill: 'body',
  },
}

export default function Whale({ variant = 'jubarte', className = '' }) {
  const id = useId().replace(/:/g, '')
  const v = VARIANTS[variant] || VARIANTS.jubarte
  const body = `url(#${id}-body)`
  const belly = `url(#${id}-belly)`

  return (
    <svg className={`creature creature-whale ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={v.colors[0]} />
          <stop offset="0.5" stopColor={v.colors[1]} />
          <stop offset="1" stopColor={v.colors[2]} />
        </linearGradient>
        <linearGradient id={`${id}-belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={v.belly[0]} stopOpacity="0.9" />
          <stop offset="1" stopColor={v.belly[1]} />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#cdeaff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#cdeaff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={v.body} />
        </clipPath>
      </defs>

      <path d={v.farFin} fill={v.colors[2]} />
      {FLUKES(v.colors[1], v.colors[2], body)}
      {v.dorsal && <path d={v.dorsal} fill={v.colors[1]} />}

      <path d={v.body} fill={body} />
      <g clipPath={`url(#${id}-clip)`}>
        <path d={v.bellyPath} fill={belly} />
        {v.grooves &&
          Array.from({ length: 7 }).map((_, i) => (
            <path
              key={i}
              d={`M240 ${121 + i * 2.6} C300 ${120 + i * 2.6} 350 ${116 + i * 2.2} 394 ${107 + i * 2.1}`}
              stroke={v.colors[1]}
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          ))}
        {v.mottled &&
          Array.from({ length: 26 }).map((_, i) => (
            <ellipse key={i} cx={80 + ((i * 53) % 300)} cy={78 + ((i * 17) % 30)} rx="4" ry="2" fill="#d6e6f5" fillOpacity="0.18" />
          ))}
        {v.wrinkles &&
          Array.from({ length: 9 }).map((_, i) => (
            <path key={i} d={`M${110 + i * 26} 80 c4 8 -4 18 0 30`} stroke="#000" strokeOpacity="0.18" strokeWidth="1.4" />
          ))}
        {v.bellyPatch && <ellipse cx="230" cy="132" rx="30" ry="8" fill="#e8ecf2" fillOpacity="0.8" />}
        <ellipse cx="250" cy="74" rx="130" ry="16" fill={`url(#${id}-shine)`} />
      </g>

      {v.mouth && <path d={v.mouth} stroke="#06080d" strokeWidth="1.8" strokeLinecap="round" />}
      {v.jaw && (
        <path d={`${v.jaw} L268 122 C300 124 340 122 382 114 Z`} fill="#d9d6cf" fillOpacity="0.85" />
      )}
      {variant === 'jubarte' &&
        [
          [330, 70],
          [345, 74],
          [358, 79],
          [370, 85],
          [338, 80],
          [352, 86],
        ].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.4" fill="#cfe8ff" fillOpacity="0.25" />)}
      {v.callosities &&
        [
          [384, 88, 5],
          [376, 82, 4],
          [368, 78, 3.5],
          [388, 96, 3],
          [356, 76, 3],
          [380, 112, 3.5],
          [372, 116, 3],
        ].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#efe8d6" />)}
      <circle cx={v.eye[0]} cy={v.eye[1]} r="3.2" fill="#050b16" />
      <circle cx={v.eye[0] + 1} cy={v.eye[1] - 1} r="1" fill="#e6f4ff" />

      <g className="c-fin">
        <path d={v.fin} fill={v.finFill === 'belly' ? belly : body} />
        {v.finBand && <path d={v.finBand} stroke="#f4f8fb" strokeWidth="7" strokeLinecap="round" />}
      </g>
    </svg>
  )
}
