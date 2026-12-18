import { useState } from 'react';
import { Sparkles, Map, Globe, ArrowRight, Compass, Film, Dices, Users } from 'lucide-react';
import { ManifestoModal } from './components/ManifestoModal';
import { PrivacyModal } from './components/PrivacyModal';
import { UsagePolicyModal } from './components/UsagePolicyModal';
import { BruukLogo } from './components/BruukLogo';
import { useRecommendationTransition } from './components/RecommendationTransition';
import { useSpots } from './lib/useSpots';
import { CuentaRegresiva } from './recap/CuentaRegresiva';
import './App.css';

const CAROUSEL_IMAGES = [
  { src: '/img/bruukcarrusel1.webp', alt: 'Comunidad Bruuk 1' },
  { src: '/img/bruukcarrusel2.webp', alt: 'Comunidad Bruuk 2' },
  { src: '/img/bruukcarrusel3.webp', alt: 'Comunidad Bruuk 3' },
];

type FeaturedSpot = {
  id: string;
  name: string;
  type: string;
  highlight?: string;
  imageUrl: string;
  city: string;
};

const FEATURED_IDS = ['spot_003', 'spot_018', 'spot_105', 'spot_131'];

const CATEGORY_LINKS = [
  { to: '/guadalajara/spots', label: 'COMER Y TOMAR', hint: 'Cafés, comida y noche' },
  { to: '/guadalajara/rack', label: 'VINTAGE Y TIANGUIS', hint: 'Ropa, objetos y mercados' },
  { to: '/guadalajara/rutas', label: 'RUTAS LISTAS', hint: 'Planes ya armados para salir hoy' },
  { to: '/guadalajara/senales', label: 'PLANES Y RUTAS', hint: 'Museos, rutas y eventos' },
  { to: '/guadalajara/arma-tu-plan', label: 'ARMA TU PLAN', hint: 'Gira la ruleta o contesta cinco preguntas' },
];

function App() {
  const allSpots = useSpots() as FeaturedSpot[];
  const GDL_SPOT_COUNT = allSpots.filter((spot) => spot.city === 'guadalajara').length;
  const FEATURED_SPOTS = FEATURED_IDS
    .map((id) => allSpots.find((spot) => spot.id === id))
    .filter((spot): spot is FeaturedSpot => Boolean(spot));
  const [isManifestoOpen, setIsManifestoOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isUsagePolicyOpen, setIsUsagePolicyOpen] = useState(false);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const transitionTo = useRecommendationTransition();

  const nextPhoto = () => setCarouselIdx((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
  const prevPhoto = () => setCarouselIdx((prev) => (prev - 1 + CAROUSEL_IMAGES.length) % CAROUSEL_IMAGES.length);

  return (
    <div className="app-wrapper">
      <header className="header">
        <div className="container">
          <div className="logo">
            <BruukLogo />
          </div>
          <nav className="header-main-nav" aria-label="Navegación principal">
            <button
              className="header-secondary-link header-recap-link"
              type="button"
              onClick={() => transitionTo('/recap')}
              aria-label="Recap 2026: tu año en fotos"
            >
              <Film size={15} strokeWidth={2.5} aria-hidden="true" /> <span>RECAP 2026</span>
            </button>
            <button
              className="header-secondary-link header-submit-spot-link"
              type="button"
              onClick={() => transitionTo('/sube-un-spot')}
            >
              SUBE UN SPOT <span aria-hidden="true">＋</span>
            </button>
            <button
              className="header-secondary-link"
              type="button"
              onClick={() => transitionTo('/descubrir')}
            >
              DESCUBRIR <ArrowRight size={15} strokeWidth={2.5} />
            </button>
          </nav>
        </div>
      </header>

      <main>
        {/* Spacious Dark Main Hero Section */}
        <section className="hero-main-dark">
          <div className="container">
            <button type="button" className="hero-recap-pill animate-fade-in" onClick={() => transitionTo('/recap')}>
              <i aria-hidden="true" />
              <span>RECAP 2026 · SE ACABA EN</span>
              <CuentaRegresiva variante="pill" />
              <ArrowRight size={15} strokeWidth={3} aria-hidden="true" />
            </button>
            <h1 className="animate-fade-in animate-glitch-loop brand-gradient-text glitch-hover" data-text="Menos pantalla. Más mundo.">
              Menos pantalla.<br />Más mundo.
            </h1>
            <p className="hero-subtitle-p animate-fade-in delay-1">
              Bruuk es una guía de Guadalajara hecha por personas: lugares reales para salir, una ruleta para decidir a dónde ir y clubes para conocer gente en persona.
            </p>
            <div className="hero-actions animate-fade-in delay-2">
              <button className="btn btn-primary btn-mega" onClick={() => transitionTo('/guadalajara/spots')}>
                <Compass size={22} strokeWidth={2.5} />
                EXPLORAR GUADALAJARA <ArrowRight size={20} strokeWidth={3} />
              </button>
            </div>
          </div>
        </section>

        <section className="bruuk-explainer-section" aria-labelledby="bruuk-explainer-title">
          <div className="container bruuk-explainer-grid">
            <div className="bruuk-explainer-copy">
              <span className="bruuk-explainer-eyebrow">/ QUÉ ES BRUUK</span>
              <h2 id="bruuk-explainer-title">
                SALIR, PERO<br />MÁS FÁCIL.
              </h2>
              <p>
                Bruuk te ayuda a dejar el celular y salir. Te decimos a dónde ir, te ayudamos a decidir
                y te juntamos con gente que quiere lo mismo. Gratis y sin anuncios disfrazados.
              </p>
            </div>

            <div className="bruuk-explainer-board" aria-label="Cómo funciona Bruuk">
              <div className="bruuk-explainer-points">
                <article>
                  <span>01</span>
                  <div><strong><Compass size={19} aria-hidden="true" /> DESCUBRE</strong><p>Cafés, comida, bares y vintage elegidos a mano. Sin rankings pagados.</p></div>
                </article>
                <article>
                  <span>02</span>
                  <div><strong><Dices size={19} aria-hidden="true" /> GIRA</strong><p>¿No sabes a dónde ir? La ruleta te elige un lugar para hoy.</p></div>
                </article>
                <article>
                  <span>03</span>
                  <div><strong><Users size={19} aria-hidden="true" /> ÚNETE</strong><p>Clubes y eventos en persona, como el club de cine. Conoce gente fuera del chat.</p></div>
                </article>
              </div>
            </div>

            <div className="bruuk-explainer-footer">
              <span>GUADALAJARA / EDICIÓN 001</span>
              <div className="bruuk-explainer-actions">
                <button type="button" className="bruuk-explainer-radar-link" onClick={() => transitionTo('/guadalajara/clubes/cine')}>
                  CLUB DE CINE <Film size={18} />
                </button>
                <button
                  className="bruuk-explainer-cta"
                  onClick={() => transitionTo('/guadalajara/spots')}
                >
                  EXPLORAR GUADALAJARA <ArrowRight size={20} strokeWidth={3} />
                </button>
              </div>
            </div>
          </div>
        </section>


        <section className="landing-recap" aria-labelledby="landing-recap-title">
          <div className="container landing-recap-grid">
            <div className="landing-recap-copy">
              <span className="landing-recap-kicker">/ SE ACABA EL 2026</span>
              <h2 id="landing-recap-title">TU 2026<br />EN FOTOS.</h2>
              <CuentaRegresiva variante="grande" />
              <p>Elige tus fotos y Bruuk arma el video del trend <strong>“my 2026 in pictures”</strong>. Gratis, sin cuenta y tus fotos no salen de tu teléfono.</p>
              <button className="landing-recap-cta" type="button" onClick={() => transitionTo('/recap')}>
                HAZ TU RECAP <ArrowRight size={20} strokeWidth={3} aria-hidden="true" />
              </button>
            </div>
            <div className="landing-recap-marcos" aria-hidden="true">
              <i><i><i><i /></i></i></i>
              <span>my 2026</span>
              <span>in pictures</span>
            </div>
          </div>
        </section>

        <section className="landing-spots" aria-labelledby="landing-spots-title">
          <div className="container">
            <header className="landing-spots-head">
              <span>/ ASÍ SE VE BRUUK</span>
              <h2 id="landing-spots-title">LUGARES REALES.<br />RAZONES CONCRETAS.</h2>
              <p>Cada lugar trae una razón para ir. Estos son cuatro de los {GDL_SPOT_COUNT} que ya están en la guía.</p>
            </header>

            <div className="landing-spots-grid">
              {FEATURED_SPOTS.map((spot) => (
                <a
                  key={spot.id}
                  className="landing-spot"
                  href="/guadalajara/spots"
                  onClick={(event) => { event.preventDefault(); transitionTo('/guadalajara/spots'); }}
                >
                  <img src={spot.imageUrl} alt={spot.name} loading="lazy" decoding="async" />
                  <div className="landing-spot-body">
                    <span>{spot.type}</span>
                    <h3>{spot.name}</h3>
                    {spot.highlight && <p><b>VE POR</b>{spot.highlight}</p>}
                  </div>
                </a>
              ))}
            </div>

            <nav className="landing-categories" aria-label="Qué puedes encontrar en Bruuk">
              {CATEGORY_LINKS.map((category) => (
                <a
                  key={category.to}
                  href={category.to}
                  onClick={(event) => { event.preventDefault(); transitionTo(category.to); }}
                >
                  <strong>{category.label}</strong>
                  <span>{category.hint}</span>
                  <ArrowRight size={20} strokeWidth={3} aria-hidden="true" />
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* Cities Map Section */}
        <section className="cities-map-section">
          <div className="container cities-map-container">
            <div className="cities-map-content">
              <span className="cities-eyebrow">/ El mapa apenas empieza</span>
              <h2 className="cities-title">
                Empezamos por GDL<br />Vamos por más.
              </h2>
              <p className="cities-subtitle">
                Las ciudades disponibles son el inicio de una red diseñada para crecer lugar por lugar.
              </p>
            </div>
            <div className="cities-buttons">
              <button className="city-map-btn btn-guadalajara" onClick={() => transitionTo('/guadalajara/spots')}>
                <span>GUADALAJARA</span>
                <ArrowRight size={22} strokeWidth={3} />
              </button>
              <button className="city-map-btn btn-mas-ciudades" disabled>
                <span>MÁS CIUDADES</span>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', opacity: 0.6 }}>PRÓXIMAMENTE</span>
              </button>
            </div>
          </div>
        </section>


        {/* Features Section */}
        <section className="features">
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <h2 className="brand-gradient-text" style={{ fontSize: '3rem', letterSpacing: '-1px' }}>HAZ QUE SUCEDA</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', fontSize: '1.2rem', maxWidth: '600px', margin: '1rem auto 0' }}>
                Tu teléfono es una herramienta para salir a la calle, no una cárcel. Te damos lo esencial para que dejes de planear y empieces a vivir.
              </p>
            </div>

            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">
                  <Sparkles size={28} color="#fff" />
                </div>
                <h3>Spots Curados</h3>
                <p>Una selección honesta de locales en Guadalajara. Cafés, bares y rincones auténticos a los que de verdad vale la pena ir.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <Globe size={28} color="#fff" />
                </div>
                <h3>Sin Algoritmos</h3>
                <p>Feeds aleatorios y transparentes. Sin publicidad oculta, sin contenido patrocinado y sin reseñas de influencers comprados.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <Map size={28} color="#fff" />
                </div>
                <h3>Navegación Visual</h3>
                <p>Navega la ciudad a toda velocidad con nuestro feed de spots vertical. Rápido, visual y optimizado para móvil.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Nosotros Section */}
        <section className="nosotros">
          <div className="container">
            <div className="nos-intro">
              <span className="nos-tag">/ Nosotros</span>
              <p className="nos-big">Salir era fácil.<br />Quedarse en casa, también.<br />Bruuk nació en el medio.</p>
            </div>

            <div className="nos-layout">
              <div className="nos-story">
                <p>Un grupo de amigos hartos de que los planes murieran en el chat. Hartos de ver contenido de vida en vez de vivirla. Hartos de que la tecnología nos prometiera conexión y nos diera scroll infinito.</p>
                <p>No tenemos inversores ni oficina bonita. Tenemos una convicción: <strong>las mejores cosas pasan cuando la gente se junta en persona.</strong> El resto es decoración.</p>
                <p>Bruuk no es simplemente otra aplicación móvil. Empezamos como una comunidad y evolucionaremos en el futuro para integrar encuentros y dinámicas presenciales. De momento, queremos construir las bases con las personas que de verdad quieren volver al mundo real.</p>
              </div>

              <div className="nos-carousel">
                <div className="carousel-view">
                  <img src={CAROUSEL_IMAGES[carouselIdx].src} alt={CAROUSEL_IMAGES[carouselIdx].alt} key={carouselIdx} className="carousel-img animate-fade-in" loading="lazy" decoding="async" />
                  <div className="carousel-counter">
                    {carouselIdx + 1} / {CAROUSEL_IMAGES.length}
                  </div>
                </div>
                <div className="carousel-nav">
                  <button className="carousel-btn" onClick={prevPhoto} aria-label="Anterior">
                    &larr;
                  </button>
                  <button className="carousel-btn" onClick={nextPhoto} aria-label="Siguiente">
                    &rarr;
                  </button>
                </div>
              </div>
            </div>

            <div className="nos-closing">
              <span>Bruuk es el puente.</span>
              <span>El encuentro es el fin.</span>
              <span>La comunidad es el punto.</span>
            </div>
          </div>
        </section>

        {/* Expande Bruuk desactivado hasta configurar sus keys.
        <section id="lleva-bruuk" className="bruuko-callout" aria-labelledby="bruuko-title">
          <div className="container">
            <div className="bruuko-grid">
              <div className="bruuko-intro">
                <span className="bruuko-eyebrow"><MapPin size={16} /> / Expande Bruuk</span>
                <h2 id="bruuko-title">LLEVA BRUUK A TU CIUDAD.</h2>
                <p>Bruuk crece con gente que conoce su ciudad y quiere compartirla. Si te mueven los lugares con historia, las comunidades reales y los planes fuera del feed, ayúdanos a abrir el siguiente punto del mapa.</p>
                <p className="bruuko-note">No necesitas ser influencer ni experto: buscamos ojos locales, curiosidad y ganas de activar experiencias para la gente de tu ciudad.</p>
              </div>
              <div className="bruuko-form-card">
                {bruukoStatus === 'success' ? (
                  <div className="bruuko-success" role="status">
                    <span className="bruuko-success-icon"><Check size={30} strokeWidth={3} /></span>
                    <h3>YA ERES PARTE DEL MAPA.</h3>
                    <p>Te escribiremos cuando sea momento de llevar Bruuk a tu ciudad.</p>
                    <button className="bruuko-reset" type="button" onClick={() => setBruukoStatus('idle')}>Registrar otra ciudad</button>
                  </div>
                ) : (
                  <form onSubmit={handleBruukoSubmit} noValidate>
                    <label className="bruuko-label" htmlFor="bruuko-email"><Mail size={16} /> Tu correo</label>
                    <input id="bruuko-email" className="bruuko-email-input" type="email" inputMode="email" autoComplete="email" placeholder="tu@correo.com" value={bruukoEmail} onChange={(event) => setBruukoEmail(event.target.value)} disabled={bruukoStatus === 'loading'} required />
                    <fieldset className="bruuko-cities" disabled={bruukoStatus === 'loading'}>
                      <legend>¿En qué ciudad estás?</legend>
                      <div className="bruuko-city-options">
                        {BRUUKO_CITIES.map((city) => (
                          <label className={`bruuko-city-option ${bruukoCity === city ? 'is-selected' : ''}`} key={city}>
                            <input type="radio" name="bruuko-city" value={city} checked={bruukoCity === city} onChange={() => { setBruukoCity(city); setOtherBruukoCity(''); }} />
                            <span>{city}</span>
                          </label>
                        ))}
                        <label className={`bruuko-city-option bruuko-city-search ${bruukoCity === 'other' ? 'is-selected' : ''}`}>
                          <input type="radio" name="bruuko-city" value="other" checked={bruukoCity === 'other'} onChange={() => setBruukoCity('other')} />
                          <BruukCombobox id="bruuko-city-search" className="is-light" inputClassName="bruuko-city-input" floatingLabel="¿NO VES TU CIUDAD?" value={otherBruukoCity} suggestions={CITY_SUGGESTIONS} placeholder="Escribe o busca tu ciudad" ariaLabel="Busca tu ciudad" onFocus={() => setBruukoCity('other')} onChange={(value) => { setOtherBruukoCity(value); setBruukoCity('other'); }} />
                        </label>
                      </div>
                    </fieldset>
                    {bruukoStatus === 'error' && <p className="bruuko-error" role="alert">{bruukoError}</p>}
                    <button className="btn btn-primary bruuko-submit" type="submit" disabled={bruukoStatus === 'loading'}>
                      {bruukoStatus === 'loading' ? 'ENVIANDO...' : <>PROPONER MI CIUDAD <ArrowRight size={19} strokeWidth={3} /></>}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
        */}

        {/* Newsletter Section */}
        <section className="community-spot-cta" aria-labelledby="community-spot-title">
          <div className="container community-spot-cta-inner">
            <span>/ EL MAPA TAMBIÉN ES DE USTEDES</span>
            <h2 id="community-spot-title">¿TIENES UN SPOT<br />QUE TE GUSTA?</h2>
            <p>Cada cierto tiempo subimos una guía humana con nuestros descubrimientos y, esperamos, también con los de ustedes. No tiene que estar en Guadalajara.</p>
            <button type="button" onClick={() => transitionTo('/sube-un-spot')}>SUBIR UN SPOT <ArrowRight size={20} strokeWidth={3} /></button>
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="newsletter">
          <div className="container">
            <div className="newsletter-wrapper">
              <div className="newsletter-content">
                <h2 className="glitch-hover">EXPLORA LA CIUDAD</h2>
                <p>Descubre una selección curada de spots, tiendas, antigüedades y tianguis. Sal a la calle hoy.</p>
                <div className="newsletter-form" style={{ justifyContent: 'center', gap: '1.2rem', flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" onClick={() => transitionTo('/guadalajara/spots')}>
                    EXPLORAR GUADALAJARA <ArrowRight size={20} strokeWidth={3} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="site-footer-topline">
            <BruukLogo width={112} />
          </div>

          <div className="site-footer-main">
            <div className="site-footer-statement">
              <span>UNA GUÍA HECHA POR PERSONAS</span>
              <strong>MENOS PANTALLA.<br />MÁS MUNDO.</strong>
              <p>Spots, hallazgos y rutas para volver a mirar la ciudad.</p>
            </div>

            <nav className="site-footer-nav" aria-label="Navegación del pie de página">
              <div>
                <span>EXPLORAR</span>
                <a href="/guadalajara/spots">Comer y tomar</a>
                <a href="/guadalajara/rack">Vintage y tianguis</a>
                <a href="/guadalajara/senales">Planes y rutas</a>
                <a href="/guadalajara/rutas">Rutas para salir hoy</a>
                <a href="/sube-un-spot">Sube un spot</a>
              </div>
              <div>
                <span>CONTACTO</span>
                <a href="mailto:contacto@bruuk.space">Contacto</a>
              </div>
            </nav>

          </div>

          <div className="site-footer-bottom">
            <p>&copy; {new Date().getFullYear()} BRUUK.</p>
            <div className="site-footer-legal">
              <button type="button" onClick={() => setIsPrivacyOpen(true)}>Privacidad</button>
              <button type="button" onClick={() => setIsUsagePolicyOpen(true)}>Políticas de uso</button>
              <button type="button" onClick={() => setIsManifestoOpen(true)}>Manifiesto</button>
            </div>
            <p>NO SIGAS LAS REGLAS. SIGUE LA SEÑAL.</p>
          </div>
        </div>
      </footer>

      <ManifestoModal
        isOpen={isManifestoOpen}
        onClose={() => setIsManifestoOpen(false)}
      />

      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />

      <UsagePolicyModal
        isOpen={isUsagePolicyOpen}
        onClose={() => setIsUsagePolicyOpen(false)}
      />
    </div>
  );
}

export default App;
