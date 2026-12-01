import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { findSpecies, species } from '../data/animals'
import Album from '../components/Album'
import { clearCollection, decodeCollection, discover, encodeCollection, useCollection } from '../data/collection'
import { Creature } from '../components/creatures'
import SplitText from '../../../core/components/SplitText'
import { renderAquariumCard } from '../utils/aquariumCard'
import { worldUrl } from '../../../core/router'

const EASE = [0.2, 0.8, 0.2, 1]

const shareLink = (ids) => worldUrl('abissal', `aquario/${encodeCollection(ids)}`)

// Posição estável de cada bicho no tanque: uma grade de 4 colunas com um leve desvio.
function spot(i, floor) {
  const x = 4 + (i % 4) * 22 + ((i * 17) % 7)
  if (floor) return { left: `${x}%`, bottom: '4%' }
  return { left: `${x}%`, top: `${6 + (Math.floor(i / 4) % 4) * 17 + ((i * 13) % 6)}%` }
}

function Tank({ ids }) {
  return (
    <div className="aq-tank">
      <div className="aq-sand" />
      <AnimatePresence>
        {ids.map((id, i) => {
          const s = findSpecies(id)
          const floor = s.art[0] === 'echino'
          return (
            <motion.div
              key={id}
              className={`aq-swimmer ${floor ? 'on-floor' : ''}`}
              style={{ ...spot(i, floor), '--drift': `${8 + (i % 5) * 2}s`, '--delay': `${-i * 1.7}s` }}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: Math.min(i, 12) * 0.06, ease: EASE }}
              title={s.fullName}
            >
              <Creature art={s.art} />
            </motion.div>
          )
        })}
      </AnimatePresence>
      {!ids.length && <p className="aq-empty">Ainda não há ninguém aqui. Visite uma espécie e ela vem morar no aquário.</p>}
    </div>
  )
}

function ShareSheet({ ids, onClose }) {
  const [blob, setBlob] = useState(null)
  const [url, setUrl] = useState(null)
  const [msg, setMsg] = useState('')
  const link = shareLink(ids)
  const file = blob && new File([blob], 'meu-aquario-abissal.png', { type: 'image/png' })
  const canShareFile = file && navigator.canShare?.({ files: [file] })

  useEffect(() => {
    let alive = true
    let made
    renderAquariumCard(ids, { link }).then((b) => {
      if (!alive) return
      made = URL.createObjectURL(b)
      setBlob(b)
      setUrl(made)
    })
    return () => {
      alive = false
      if (made) URL.revokeObjectURL(made)
    }
  }, [ids, link])

  const text = `Já descobri ${ids.length} de ${species.length} espécies no Abissal! Veja meu aquário: ${link}`

  const share = async () => {
    try {
      await navigator.share({ files: [file], text })
    } catch {
      // Cancelado pela pessoa: nada a fazer.
    }
  }

  const download = () => {
    const a = document.createElement('a')
    a.href = url
    a.download = 'meu-aquario-abissal.png'
    a.click()
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setMsg('Link copiado!')
    } catch {
      setMsg(link)
    }
  }

  return (
    <motion.div className="aq-sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="aq-sheet"
        role="dialog"
        aria-label="Compartilhar meu aquário"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="aq-sheet-close" onClick={onClose} aria-label="Fechar">
          ×
        </button>
        <div className="aq-preview">{url ? <img src={url} alt="Prévia do post do aquário" /> : <span className="aq-loading">Montando o post…</span>}</div>
        <div className="aq-sheet-body">
          <p className="eyebrow">Compartilhar</p>
          <h3 className="section-title">
            Seu aquário <em>em post</em>
          </h3>
          <p className="lead small">Imagem pronta para o feed, stories ou WhatsApp. O link leva direto para o seu aquário.</p>
          <div className="aq-sheet-actions">
            {canShareFile && (
              <button className="btn-primary" onClick={share}>
                Compartilhar
              </button>
            )}
            <button className={canShareFile ? 'btn-small' : 'btn-primary'} onClick={download} disabled={!url}>
              Baixar imagem
            </button>
            <button className="btn-small" onClick={copy}>
              Copiar link
            </button>
          </div>
          {msg && <p className="aq-msg">{msg}</p>}
          <p className="aq-tip">No Instagram, links no post não são clicáveis: cole o link nos stories (figurinha de link) ou na bio.</p>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Aquarium({ code, navigate }) {
  const mine = useCollection()
  const shared = code ? decodeCollection(code) : null
  const viewing = shared || mine
  const [sharing, setSharing] = useState(false)
  const [merged, setMerged] = useState(false)
  const missing = shared ? shared.filter((id) => !mine.includes(id)) : []

  const join = () => {
    discover(...shared)
    setMerged(true)
  }

  return (
    <main className="screen aquarium">
      <header className="explore-head">
        <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          {shared ? 'Aquário compartilhado' : 'Sua coleção'}
        </motion.p>
        <h2 className="display display-md">
          <SplitText text={shared ? 'O aquário de' : 'Meu'} delay={0.2} stagger={0.025} />{' '}
          <em>
            <SplitText text={shared ? 'um amigo' : 'aquário'} delay={0.5} stagger={0.03} />
          </em>
        </h2>
        <motion.p className="lead" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.9, ease: EASE }}>
          {shared
            ? 'Estas são as espécies que essa pessoa já descobriu no Abissal.'
            : 'Cada espécie que você conhece — abrindo a página dela ou tocando nela durante o mergulho — vem nadar aqui. Descubra todas e compartilhe seu aquário.'}
        </motion.p>
      </header>

      <div className="aq-layout">
        <div className="aq-progress">
          <strong>
            {viewing.length}
            <small> / {species.length}</small>
          </strong>
          <span>espécies descobertas</span>
          <i style={{ '--p': `${(viewing.length / species.length) * 100}%` }} />
        </div>

        <Tank ids={viewing} />

        <div className="aq-actions">
          {shared ? (
            <>
              {missing.length > 0 && !merged && (
                <button className="btn-primary" onClick={join}>
                  Juntar {missing.length} ao meu aquário
                </button>
              )}
              {merged && <span className="aq-msg">Pronto! {missing.length} espécies foram para o seu aquário.</span>}
              <button className="btn-small" onClick={() => navigate('aquario')}>
                Ver o meu aquário
              </button>
            </>
          ) : (
            <>
              <button className="btn-primary" onClick={() => setSharing(true)} disabled={!mine.length}>
                Compartilhar meu aquário
              </button>
              {mine.length ? (
                <button className="btn-small" onClick={() => window.confirm('Esvaziar o aquário? Todas as espécies descobertas serão apagadas.') && clearCollection()}>
                  Esvaziar aquário
                </button>
              ) : (
                <button className="btn-small" onClick={() => navigate('explorar')}>
                  Começar a explorar
                </button>
              )}
            </>
          )}
        </div>

        {!shared && <Album mine={mine} navigate={navigate} />}
      </div>

      <AnimatePresence>{sharing && <ShareSheet ids={mine} onClose={() => setSharing(false)} />}</AnimatePresence>
    </main>
  )
}
