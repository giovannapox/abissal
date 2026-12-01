import Catalog from '../components/Catalog'
import SplitText from '../../../core/components/SplitText'
import { bodies } from '../data/bodies'

export default function Bodies({ navigate }) {
  return (
    <main className="cz-page">
      <header className="cz-page-head">
        <span className="cz-eyebrow">Catálogo</span>
        <h1 className="cz-display">
          <SplitText text="Todos os" delay={0.2} /> <em><SplitText text="astros" delay={0.4} /></em>
        </h1>
        <p className="cz-lead">
          {bodies.length} lugares para visitar: estrelas, planetas, luas e planetas anões. Escolha uma categoria ou procure pelo
          nome.
        </p>
      </header>
      <section className="cz-section">
        <Catalog navigate={navigate} />
      </section>
    </main>
  )
}
