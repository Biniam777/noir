import { lazy, Suspense, useState } from 'react'
import { ArrowDown, ArrowRight, Menu, X } from 'lucide-react'
const FragranceScene = lazy(() => import('./three/scenes/FragranceScene'))

const navigation = [
  { label: 'Discover', href: '#discover' },
  { label: 'Collection', href: '#collection' },
  { label: 'Our Story', href: '#story' },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <main>
      <div className="announcement">
        <p>THE ART OF SCENT — DISCOVER THE WORLD OF NOIR</p>
      </div>

      <header className="site-header">
        <a className="wordmark" href="#" aria-label="NOIR home">
          NOIR<span>.</span>
        </a>

        <nav className={`navigation ${menuOpen ? 'navigation-open' : ''}`}>
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a className="header-cta" href="#collection">
          Explore fragrances <ArrowRight size={14} />
        </a>

        <button
          className="mobile-menu"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </header>

      <section className="hero-section" id="discover">
        <div className="hero-content">
          <p className="eyebrow">
            <span /> AN EXPRESSION OF INDIVIDUALITY
          </p>

          <h1>
            Beyond
            <br />
            <span>the ordinary.</span>
          </h1>

          <p className="hero-description">
            A world of extraordinary fragrances, crafted for those who
            leave an impression without saying a word.
          </p>

          <a className="primary-button" href="#collection">
            Discover the collection
            <ArrowRight size={16} />
          </a>
        </div>

        <div className="hero-artwork">
          <div className="artwork-glow" />

          <div className="artwork-frame scene-frame">
            <Suspense fallback={<div className="scene-loading">PREPARING THE EXPERIENCE</div>}>
              <FragranceScene />
            </Suspense>
            <span className="artwork-index">NO. 001 — THE SIGNATURE</span>
            <span className="artwork-caption">A STUDY IN ELEGANCE</span>
          </div>

          <div className="hero-side-note">EAU DE PARFUM · 01</div>
        </div>

        <div className="hero-footer">
          <span>01 / THE NOIR EXPERIENCE</span>
          <a href="#story">
            SCROLL TO EXPLORE <ArrowDown size={13} />
          </a>
          <span>EST. MMXXVI</span>
        </div>
      </section>

      <section className="intro-section" id="story">
        <p className="eyebrow">THE PHILOSOPHY OF NOIR</p>
        <h2>
          Scent is more than a fragrance.
          <br />
          <span>It is a signature.</span>
        </h2>
        <p>
          Created for the moments that become memories. NOIR celebrates
          the beauty of individuality through distinctive fragrances
          and timeless design.
        </p>
      </section>

      <section className="collection-placeholder" id="collection">
        <p className="eyebrow">THE COLLECTION</p>
        <h2>Discover your signature.</h2>
        <p>Something extraordinary is taking shape.</p>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#">
          NOIR<span>.</span>
        </a>
        <p>THE ART OF SCENT.</p>
        <span>© 2026 NOIR. ALL RIGHTS RESERVED.</span>
      </footer>
    </main>
  )
}

export default App
