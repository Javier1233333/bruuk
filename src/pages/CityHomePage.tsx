import { ArrowUpRight, CalendarDays, Compass, Dices, Film, Lock, Radio, Route, Store, type LucideIcon } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AsciiDiscoveryBackground } from '../components/AsciiDiscoveryBackground';
import { CityNav } from '../components/CityNav';
import { CURATED_ROUTES } from '../data/curatedRoutes';
import { useSpots } from '../lib/useSpots';
import { useRackPlaces } from '../rack/useRackPlaces';
import { IS_APP_MODE } from '../lib/appMode';
import { hasSignedIn } from '../lib/appSession';
import { CuentaRegresiva } from '../recap/CuentaRegresiva';
import './CityHomePage.css';

type Section = {
  to: string;
  title: string;
  copy: string;
  icon: LucideIcon;
  meta?: string;
  // Spots y Rack son libres (y van en grande); lo demás pide iniciar sesión
  free?: boolean;
  // Abierta sin cuenta, pero en tarjeta chica (las rutas listas)
  open?: boolean;
};

export default function CityHomePage() {
  const { city } = useParams();
  const allSpots = useSpots();
  const rackPlaces = useRackPlaces();
  if (city !== 'guadalajara') return <Navigate to="/guadalajara" replace />;
  // En el modo app, Inicio es Comer y tomar.
  if (IS_APP_MODE) return <Navigate to="/guadalajara/spots" replace />;
  const spotCount = (allSpots as Array<{ city: string }>).filter((spot) => spot.city === 'guadalajara').length;
  const rackCount = rackPlaces.length;
  const signedIn = hasSignedIn();
  const sections: Section[] = [
    { to: '/guadalajara/spots', title: 'Comer y tomar', copy: 'Cafés, comida y bares elegidos a mano.', icon: Compass, meta: `${spotCount} lugares`, free: true },
    { to: '/guadalajara/spots?cat=vintage', title: 'Vintage y tianguis', copy: 'Ropa, objetos y mercados con historia.', icon: Store, meta: `${rackCount} lugares`, free: true },
    { to: '/guadalajara/rutas', title: 'Rutas listas', copy: 'Planes ya armados para salir hoy.', icon: Route, meta: `${CURATED_ROUTES.length} rutas`, open: true },
    { to: '/guadalajara/senales', title: 'Planes y rutas', copy: 'Lo que está por pasar en la ciudad.', icon: Radio },
    { to: '/guadalajara/arma-tu-plan', title: 'Arma tu plan', copy: 'Gira la ruleta y sal hoy.', icon: Dices },
    { to: '/guadalajara/eventos', title: 'Eventos y clubes', copy: 'Club de cine abierto. Conoce gente en persona.', icon: CalendarDays, open: true },
  ];

  return (
    <div className="city-home">
      <CityNav />
      <AsciiDiscoveryBackground />
      {/* Todo en una pantalla: nadie tiene que deslizar para ver las secciones */}
      <main className="city-menu">
        <header className="city-menu-heading">
          <span>/ GUADALAJARA</span>
          <h1>¿Qué quieres descubrir hoy?</h1>
        </header>

        {/* Temporada de recaps: el video se arma en el navegador, sin cuenta */}
        <Link to="/recap" className="city-recap-banner">
          <span className="city-recap-icon"><Film size={22} strokeWidth={2} aria-hidden="true" /></span>
          <span className="city-recap-copy">
            <em>RECAP 2026 · SE ACABA EN <CuentaRegresiva variante="linea" /></em>
            <strong>Tu 2026 en fotos</strong>
            <span>Haz el video del trend “my 2026 in pictures”. Tus fotos no salen de tu teléfono.</span>
          </span>
          <span className="city-recap-cta">HACER EL MÍO <ArrowUpRight size={18} aria-hidden="true" /></span>
        </Link>

        <nav className="city-menu-grid" aria-label="Secciones de Bruuk">
          {sections.map(({ to, title, copy, icon: Icon, meta, free, open }) => {
            const locked = !free && !open && !signedIn;
            return (
              <Link key={to} to={to} className={`city-menu-item ${free ? 'is-main' : ''}`}>
                <span className="city-menu-icon"><Icon size={free ? 24 : 20} strokeWidth={1.9} aria-hidden="true" /></span>
                <span className="city-menu-copy">
                  <strong>{title}</strong>
                  <span>{copy}</span>
                </span>
                <span className="city-menu-meta">
                  {locked
                    ? <><Lock size={13} strokeWidth={2.4} aria-hidden="true" /> CON CUENTA</>
                    : <>{meta && <em>{meta}</em>}<ArrowUpRight size={18} aria-hidden="true" /></>}
                </span>
              </Link>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
