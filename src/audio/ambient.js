import { useEffect, useState } from 'react'
import { BOTTOM } from '../data/descent'

// Paisagem sonora ambiente, sintetizada na hora com Web Audio (nenhum arquivo de áudio).
// Camadas, todas guiadas pela profundidade:
//  - água: ruído marrom num filtro passa-baixa que vai fechando — quanto mais fundo, mais abafado;
//  - ondas: o mesmo ruído "respirando" devagar, só perto da superfície;
//  - bolhas: estalinhos que sobem de tom, frequentes no raso e raros lá embaixo;
//  - zumbido: um grave contínuo que cresce na zona escura;
//  - brilhos: notas agudas e espaçadas abaixo de 1.000 m, como a bioluminescência.

const KEY = 'abissal:som'
const EVENT = 'abissal:som'
const VOLUME = 0.55

let enabled = load()
let baseDepth = 0
let override = null // profundidade "ao vivo" de quem está controlando (mergulho, descida)
let ducks = 0 // players de espécie tocando agora
let g = null // grafo de áudio, criado no primeiro clique
let bubbleTimer = 0
let sparkTimer = 0

function load() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

function save() {
  try {
    localStorage.setItem(KEY, enabled ? '1' : '0')
  } catch {
    // Armazenamento bloqueado: a preferência vale só nesta visita.
  }
  window.dispatchEvent(new Event(EVENT))
}

// 0 na superfície, 1 no fundo da fossa. Escala logarítmica: a mudança é mais sentida nos primeiros metros.
const level = () => {
  const d = override ?? baseDepth
  return Math.log10(1 + Math.max(0, d)) / Math.log10(1 + BOTTOM)
}
const depthNow = () => override ?? baseDepth

function brownNoise(ctx, seconds = 4) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
  const data = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    data[i] = last * 3.5
  }
  const src = ctx.createBufferSource()
  src.buffer = buf
  src.loop = true
  return src
}

function build() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  // Água
  const water = brownNoise(ctx)
  const waterFilter = ctx.createBiquadFilter()
  waterFilter.type = 'lowpass'
  waterFilter.Q.value = 0.7
  const waterGain = ctx.createGain()
  water.connect(waterFilter).connect(waterGain).connect(master)

  // Ondas: ruído num passa-banda com o volume oscilando a cada ~8 s
  const waves = brownNoise(ctx, 5)
  const wavesFilter = ctx.createBiquadFilter()
  wavesFilter.type = 'bandpass'
  wavesFilter.frequency.value = 500
  wavesFilter.Q.value = 0.6
  const swell = ctx.createGain()
  swell.gain.value = 0.5
  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.12
  const lfoDepth = ctx.createGain()
  lfoDepth.gain.value = 0.45
  lfo.connect(lfoDepth).connect(swell.gain)
  const wavesGain = ctx.createGain()
  waves.connect(wavesFilter).connect(swell).connect(wavesGain).connect(master)

  // Zumbido grave: duas senoides levemente desafinadas fazem um "batimento" lento
  const droneGain = ctx.createGain()
  droneGain.gain.value = 0
  const droneFilter = ctx.createBiquadFilter()
  droneFilter.type = 'lowpass'
  droneFilter.frequency.value = 180
  droneFilter.connect(droneGain).connect(master)
  const drones = [43.6, 44.1, 65.4].map((f, i) => {
    const o = ctx.createOscillator()
    o.type = i === 2 ? 'triangle' : 'sine'
    o.frequency.value = f
    const v = ctx.createGain()
    v.gain.value = i === 2 ? 0.25 : 0.5
    o.connect(v).connect(droneFilter)
    return o
  })

  // Bolhas e brilhos passam por aqui (um pouco de eco deixa tudo mais "submerso")
  const fx = ctx.createGain()
  const delay = ctx.createDelay(1)
  delay.delayTime.value = 0.32
  const feedback = ctx.createGain()
  feedback.gain.value = 0.35
  const wet = ctx.createGain()
  wet.gain.value = 0.4
  fx.connect(master)
  fx.connect(delay).connect(feedback).connect(delay)
  delay.connect(wet).connect(master)

  ;[water, waves, lfo, ...drones].forEach((n) => n.start())
  return { ctx, master, waterFilter, waterGain, wavesGain, droneGain, fx }
}

function bubble() {
  const { ctx, fx } = g
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  const v = ctx.createGain()
  const f = 300 + Math.random() * 500
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(f * (2 + Math.random()), t + 0.06)
  v.gain.setValueAtTime(0, t)
  v.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.05, t + 0.008)
  v.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
  o.connect(v).connect(fx)
  o.start(t)
  o.stop(t + 0.1)
}

function spark() {
  const { ctx, fx } = g
  const t = ctx.currentTime
  const notes = [1318.5, 1568, 1760, 2093, 2349.3] // pentatônica aguda
  const o = ctx.createOscillator()
  const v = ctx.createGain()
  o.frequency.value = notes[Math.floor(Math.random() * notes.length)]
  v.gain.setValueAtTime(0, t)
  v.gain.linearRampToValueAtTime(0.018, t + 0.02)
  v.gain.exponentialRampToValueAtTime(0.0001, t + 2.2)
  o.connect(v).connect(fx)
  o.start(t)
  o.stop(t + 2.3)
}

// Bolhas em rajadas: mais frequentes no raso, quase nenhuma abaixo de uns 300 m.
function scheduleBubbles() {
  const d = depthNow()
  const chance = Math.max(0, 1 - d / 300)
  if (chance > 0 && Math.random() < chance) {
    const n = 1 + Math.floor(Math.random() * 5)
    for (let i = 0; i < n; i++) setTimeout(bubble, i * (40 + Math.random() * 90))
  }
  bubbleTimer = setTimeout(scheduleBubbles, 700 + Math.random() * 2200)
}

function scheduleSparks() {
  if (depthNow() > 1000 && Math.random() < 0.7) spark()
  sparkTimer = setTimeout(scheduleSparks, 2500 + Math.random() * 5000)
}

let lastLevel = -1
function apply(force = false) {
  if (!g) return
  const x = level()
  if (!force && Math.abs(x - lastLevel) < 0.002) return
  lastLevel = x
  const t = g.ctx.currentTime
  const glide = 0.8
  g.waterFilter.frequency.setTargetAtTime(1400 * Math.pow(90 / 1400, x), t, glide)
  g.waterGain.gain.setTargetAtTime(0.55 - x * 0.3, t, glide)
  g.wavesGain.gain.setTargetAtTime(Math.max(0, 1 - x * 3.2) * 0.5, t, glide)
  g.droneGain.gain.setTargetAtTime(Math.max(0, (x - 0.5) / 0.5) * 0.22, t, glide * 2)
}

function applyVolume() {
  if (!g) return
  const target = enabled ? (ducks > 0 ? VOLUME * 0.15 : VOLUME) : 0
  g.master.gain.setTargetAtTime(target, g.ctx.currentTime, enabled ? 0.9 : 0.25)
}

async function start() {
  if (!g) g = build()
  apply(true)
  applyVolume()
  await g.ctx.resume()
  clearTimeout(bubbleTimer)
  clearTimeout(sparkTimer)
  scheduleBubbles()
  scheduleSparks()
}

function stop() {
  if (!g) return
  applyVolume()
  clearTimeout(bubbleTimer)
  clearTimeout(sparkTimer)
  const ctx = g.ctx
  setTimeout(() => !enabled && ctx.state === 'running' && ctx.suspend(), 900)
}

export function toggleAmbient() {
  enabled = !enabled
  save()
  if (enabled) start()
  else stop()
}

export function setAmbientDepth(depth) {
  baseDepth = depth
  apply()
}

// Silencia (quase) o ambiente enquanto o som real de uma espécie toca.
export function duckAmbient(on) {
  ducks = Math.max(0, ducks + (on ? 1 : -1))
  applyVolume()
}

// Telas com profundidade "ao vivo" (mergulho, descida) mandam no ambiente enquanto `active`.
export function useAmbientDepth(depth, active = true) {
  useEffect(() => {
    if (!active) return
    override = depth
    apply()
  }, [depth, active])
  useEffect(() => {
    if (!active) return
    return () => {
      override = null
      apply()
    }
  }, [active])
}

export function useAmbient() {
  const [on, setOn] = useState(enabled)
  useEffect(() => {
    const sync = () => setOn(enabled)
    window.addEventListener(EVENT, sync)
    return () => window.removeEventListener(EVENT, sync)
  }, [])
  return [on, toggleAmbient]
}

// Navegadores só tocam áudio depois de um gesto: se o som ficou ligado da última visita,
// ele volta no primeiro clique ou tecla.
if (enabled) {
  const resume = () => {
    window.removeEventListener('pointerdown', resume)
    window.removeEventListener('keydown', resume)
    if (enabled) start()
  }
  window.addEventListener('pointerdown', resume)
  window.addEventListener('keydown', resume)
}

// Aba em segundo plano: pausa tudo.
document.addEventListener('visibilitychange', () => {
  if (!g || !enabled) return
  if (document.hidden) {
    clearTimeout(bubbleTimer)
    clearTimeout(sparkTimer)
    g.ctx.suspend()
  } else start()
})
