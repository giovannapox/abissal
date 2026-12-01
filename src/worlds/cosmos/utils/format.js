export const LIGHT_YEAR_KM = 9.4607e12
const LIGHT_KMS = 299792.458

const nf = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })

/** Distância em km, na unidade que faz sentido: km, milhões, bilhões ou anos-luz. Devolve [valor, unidade]. */
export function splitKm(km) {
  if (km < 0.5) return ['0', 'km']
  if (km < 1e6) return [nf(Math.round(km)), 'km']
  if (km < 1e9) return [nf(km / 1e6, km < 1e7 ? 2 : 1), 'milhões de km']
  if (km < 0.05 * LIGHT_YEAR_KM) return [nf(km / 1e9, 1), 'bilhões de km']
  const ly = km / LIGHT_YEAR_KM
  if (ly < 10) return [nf(ly, 2), 'anos-luz']
  if (ly < 1e6) return [nf(Math.round(ly)), 'anos-luz']
  return [nf(ly / 1e6, 2), 'milhões de anos-luz']
}

/** Versão curta, para a Nav e etiquetas. */
export function formatKm(km) {
  const [v, unit] = splitKm(km)
  return `${v} ${unit.replace('milhões de km', 'mi km').replace('bilhões de km', 'bi km').replace('milhões de anos-luz', 'mi anos-luz')}`
}

/** Quanto tempo a luz leva para percorrer essa distância. */
export function lightTime(km) {
  const s = km / LIGHT_KMS
  if (s < 0.001) return 'instantâneo'
  if (s < 1) return `${nf(s * 1000, s < 0.01 ? 2 : 1)} milésimos de segundo`
  if (s < 60) return `${nf(s, s < 10 ? 1 : 0)} segundo${s < 2 ? '' : 's'}`
  // Arredonda antes de dividir, para nunca sair "8 min 60 s" ou "23 h 60 min".
  if (s < 3600) {
    const total = Math.round(s)
    const m = Math.floor(total / 60)
    const r = total % 60
    return r ? `${m} min ${r} s` : `${m} min`
  }
  if (s < 86400 * 2) {
    const total = Math.round(s / 60)
    const h = Math.floor(total / 60)
    const m = total % 60
    return m ? `${h} h ${m} min` : `${h} h`
  }
  const days = s / 86400
  if (days < 730) return `${nf(days, days < 10 ? 1 : 0)} dias`
  const years = days / 365.25
  if (years < 1e6) return `${nf(years, years < 10 ? 2 : 0)} anos`
  return `${nf(years / 1e6, 2)} milhões de anos`
}

export { nf }
