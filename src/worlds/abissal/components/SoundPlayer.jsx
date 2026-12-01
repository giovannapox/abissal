import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { sounds, silentReason } from '../data/sounds'
import { asset } from '../../../core/utils/asset'
import { duckAmbient } from '../audio/ambient'

const BARS = 32

export default function SoundPlayer({ species }) {
  const sound = sounds[species.id]
  const audioRef = useRef(null)
  const barsRef = useRef([])
  const graph = useRef(null)
  const raf = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  // Enquanto o som real toca, o ambiente baixa para não atrapalhar.
  useEffect(() => {
    if (!playing) return
    duckAmbient(true)
    return () => duckAmbient(false)
  }, [playing])

  // Encerra o áudio ao trocar de tela.
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current)
      audioRef.current?.pause()
      graph.current?.ctx.close()
    },
    [],
  )

  if (!sound) {
    const reason = silentReason(species)
    return (
      <motion.div
        className="sound sound-silent"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.45, duration: 0.8 }}
      >
        <span className="sound-btn is-muted" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
            <path d="M17 9l4 6M21 9l-4 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </span>
        <span className="sound-text">
          <strong>{reason.title}</strong>
          <small>{reason.text}</small>
        </span>
      </motion.div>
    )
  }

  const draw = () => {
    const { analyser, data } = graph.current
    analyser.getByteFrequencyData(data)
    barsRef.current.forEach((bar, i) => {
      if (bar) bar.style.transform = `scaleY(${0.08 + (data[i] / 255) * 0.92})`
    })
    const a = audioRef.current
    if (a?.duration) setProgress(a.currentTime / a.duration)
    raf.current = requestAnimationFrame(draw)
  }

  const toggle = async () => {
    const audio = audioRef.current
    if (!graph.current) {
      const ctx = new AudioContext()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 128
      analyser.smoothingTimeConstant = 0.75
      ctx.createMediaElementSource(audio).connect(analyser)
      analyser.connect(ctx.destination)
      graph.current = { ctx, analyser, data: new Uint8Array(analyser.frequencyBinCount) }
    }
    if (audio.paused) {
      await graph.current.ctx.resume()
      await audio.play()
      setPlaying(true)
      raf.current = requestAnimationFrame(draw)
    } else {
      audio.pause()
    }
  }

  const onPause = () => {
    setPlaying(false)
    cancelAnimationFrame(raf.current)
    barsRef.current.forEach((bar) => bar && (bar.style.transform = ''))
  }

  return (
    <motion.div
      className={`sound ${playing ? 'is-playing' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.45, duration: 0.8 }}
    >
      <audio ref={audioRef} src={asset(sound.src)} preload="none" onPause={onPause} onEnded={() => setProgress(0)} />
      <button className="sound-btn" onClick={toggle} aria-label={playing ? 'Pausar som' : `Ouvir ${species.fullName}`}>
        <svg className="sound-ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="22" pathLength="1" strokeDasharray={`${progress} 1`} />
        </svg>
        {playing ? (
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
            <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M8 5l11 7-11 7z" fill="currentColor" />
          </svg>
        )}
      </button>

      <span className="sound-text">
        <strong>{playing ? 'Ouvindo…' : `Ouvir ${sound.label}`}</strong>
        <small>
          {sound.note && <>{sound.note} · </>}
          <a href={sound.source} target="_blank" rel="noreferrer">
            {sound.credit} · {sound.license}
          </a>
        </small>
      </span>

      <span className="sound-bars" aria-hidden="true">
        {Array.from({ length: BARS }).map((_, i) => (
          <span key={i} ref={(el) => (barsRef.current[i] = el)} style={{ animationDelay: `${-i * 0.09}s` }} />
        ))}
      </span>
    </motion.div>
  )
}
