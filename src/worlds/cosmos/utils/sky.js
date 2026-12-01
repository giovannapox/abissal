// Astronomia de posição: onde cada estrela está no céu de um lugar, numa hora.
const RAD = Math.PI / 180

// Tempo sideral local em graus. lon positiva para leste (o Brasil é negativo).
export function localSidereal(ms, lon) {
  const jd = ms / 86400000 + 2440587.5
  const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545)
  return (((gmst + lon) % 360) + 360) % 360
}

/** Equatorial (ra e dec em graus) → horizontal. az conta do norte para o leste. */
export function toHorizontal(ra, dec, lat, lst) {
  const H = (lst - ra) * RAD
  const d = dec * RAD
  const p = lat * RAD
  const sinAlt = Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H)
  const alt = Math.asin(sinAlt)
  const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(H))
  return { alt: alt / RAD, az: (az / RAD + 360) % 360 }
}

// Polo norte galáctico (J2000).
const RA_NGP = 192.85948 * RAD
const DEC_NGP = 27.12825 * RAD
const L_NCP = 122.93192 * RAD

/** Galáctica (l, b em graus) → equatorial. */
export function galacticToEquatorial(l, b) {
  const lr = l * RAD
  const br = b * RAD
  const sinDec = Math.sin(br) * Math.sin(DEC_NGP) + Math.cos(br) * Math.cos(DEC_NGP) * Math.cos(L_NCP - lr)
  const ra = RA_NGP + Math.atan2(Math.cos(br) * Math.sin(L_NCP - lr), Math.sin(br) * Math.cos(DEC_NGP) - Math.cos(br) * Math.sin(DEC_NGP) * Math.cos(L_NCP - lr))
  return { ra: ((ra / RAD) % 360 + 360) % 360, dec: Math.asin(sinDec) / RAD }
}

/** Escurecimento perto do horizonte: a luz atravessa mais ar (massa de ar). */
export const extinction = (alt) => 0.28 * (1 / Math.sin(Math.max(alt, 1.5) * RAD) - 1)

/** Instante (ms) de hoje às `hour` horas no fuso `tz` (horas em relação ao UTC). hour pode passar de 24. */
export function tonight(hour, tz, now = new Date()) {
  // "Hoje" é a data local da cidade; antes das 6h, a noite ainda é a de ontem.
  const local = new Date(now.getTime() + tz * 3600000)
  let day = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate())
  if (local.getUTCHours() < 6) day -= 86400000
  return day + (hour - tz) * 3600000
}

// Gerador determinístico, para o céu sair igual a cada visita.
export function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
