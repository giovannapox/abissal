import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { photos } from '../data/photos'
import { asset } from '../../../core/utils/asset'

const EASE = [0.2, 0.8, 0.2, 1]

/** Seção "Na vida real": foto (ou ilustração científica) da espécie, com crédito e licença. */
export default function RealPhoto({ species }) {
  const photo = photos[species.id]
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  if (!photo) return null

  return (
    <section className="detail-section real-photo" ref={ref}>
      <motion.div
        className="real-photo-copy"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 1, ease: EASE }}
      >
        <p className="eyebrow">Na vida real</p>
        <h3 className="section-title">
          Do desenho <em>para o mar</em>
        </h3>
        <p className="lead small">
          {photo.illustration
            ? `Quase não existem boas fotos de exemplares vivos de ${species.fullName} no seu ambiente. Esta é uma ilustração científica antiga, feita a partir de exemplares reais.`
            : `Uma foto real de ${species.fullName}. Compare com o desenho lá em cima e repare nos detalhes que só a natureza tem.`}
        </p>
      </motion.div>

      <motion.figure
        className={`real-photo-frame ${photo.illustration ? 'is-illustration' : ''}`}
        initial={{ opacity: 0, scale: 0.94, clipPath: 'inset(12% 12% 12% 12% round 28px)' }}
        whileInView={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 28px)' }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.img src={asset(photo.src)} alt={`${photo.illustration ? 'Ilustração' : 'Foto'}: ${species.fullName}`} loading="lazy" style={{ y }} />
        <figcaption>
          {photo.illustration && <span className="real-photo-tag">Ilustração científica</span>}
          <a href={photo.source} target="_blank" rel="noreferrer">
            {photo.credit} · {photo.license} · Wikimedia Commons
          </a>
        </figcaption>
      </motion.figure>
    </section>
  )
}
