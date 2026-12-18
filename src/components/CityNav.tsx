import { Film, LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BruukLogo } from './BruukLogo';
import { BruukSelect } from './BruukSelect';
import { IS_APP_MODE, MENU_APP } from '../lib/appMode';
import { useAppSession } from '../lib/appSession';
import { useRecommendationTransition } from './RecommendationTransition';
import './CityNav.css';

type CitySection = 'spots' | 'rack' | 'planes';

export function CityNav({ active, trailing }: { active?: CitySection; trailing?: ReactNode }) {
  const transitionTo = useRecommendationTransition();
  const session = useAppSession();
  // Con el menú de app (app instalada y navegador) las secciones están abajo; arriba queda el recap.
  if (MENU_APP && active) {
    return (
      <header className="city-nav is-feed-nav is-app-nav">
        {/* En la web el logo regresa a la landing; en la app instalada, al feed */}
        <Link className="city-nav-logo" to={IS_APP_MODE ? '/guadalajara/spots' : '/'} aria-label="Inicio"><BruukLogo width={104} /></Link>
        <div className="city-nav-app-actions">
          <Link className="city-nav-change city-nav-events" to="/recap"><Film size={16} strokeWidth={2.2} aria-hidden="true" /> RECAP 2026</Link>
          {session && (
            <button type="button" className="city-nav-change city-nav-signout" onClick={() => void session.signOut()} aria-label={`Cerrar sesión (${session.email ?? 'cuenta'})`}>
              <LogOut size={16} strokeWidth={2.2} aria-hidden="true" />
            </button>
          )}
        </div>
      </header>
    );
  }
  return (
    <header className={`city-nav ${active ? 'is-feed-nav' : 'is-home-nav'}`}>
      <Link className="city-nav-logo" to="/" aria-label="Volver al landing de Bruuk"><BruukLogo width={104} /></Link>
      {!active && (
        <div className="city-nav-selector">
          <span>/ CIUDAD</span>
          <BruukSelect
            ariaLabel="Cambiar ciudad"
            value="guadalajara"
            onChange={(city) => transitionTo(`/${city}`)}
            options={[
              { value: 'guadalajara', label: 'GUADALAJARA' },
              { value: 'cdmx', label: 'CDMX · PRÓXIMAMENTE', disabled: true },
              { value: 'monterrey', label: 'MONTERREY · PRÓXIMAMENTE', disabled: true },
              { value: 'madrid', label: 'MADRID · PRÓXIMAMENTE', disabled: true },
            ]}
          />
        </div>
      )}
      {/* En Inicio la pregunta ya es el título de la página: aquí solo la categoría */}
      {active && <div className="city-nav-sections">
          <div className="city-nav-category">
            <span>/ CATEGORÍA</span>
            <BruukSelect
              ariaLabel="Cambiar categoría"
              value={active}
              onChange={(category) => transitionTo(`/guadalajara/${category === 'planes' ? 'senales' : category}`)}
              options={[
                { value: 'spots', label: 'COMER Y TOMAR' },
                { value: 'rack', label: 'VINTAGE Y TIANGUIS' },
                { value: 'planes', label: 'PLANES Y RUTAS' },
              ]}
            />
          </div>
      </div>}
      <div className="city-nav-trailing">
        {trailing ?? (
          <Link className="city-nav-change city-nav-recap" to="/recap" aria-label="Recap 2026: tu año en fotos">
            <Film size={16} strokeWidth={2.2} aria-hidden="true" /> <span>RECAP 2026</span>
          </Link>
        )}
      </div>
    </header>
  );
}
