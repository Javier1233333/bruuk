import { useLayoutEffect } from 'react';
import { Dices, Film, House, Plus, Ticket } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { IS_APP_MODE, MENU_APP } from '../lib/appMode';
import { anoTerminado } from '../recap/cuenta';
import './AppTabBar.css';

const TABS = [
  { to: '/guadalajara/spots', label: 'Inicio', icon: House, match: (path: string) => path === '/guadalajara' || path === '/guadalajara/spots' || path === '/guadalajara/atardeceres' },
  // Rack volvió a ser la tienda de Javi: su lugar en el menú ahora es Eventos y clubes.
  { to: '/guadalajara/eventos', label: 'Clubes', icon: Ticket, match: (path: string) => path === '/guadalajara/eventos' || path.startsWith('/guadalajara/clubes/') },
  { to: '/guadalajara/arma-tu-plan', label: 'Plan', icon: Dices, match: (path: string) => path === '/guadalajara/arma-tu-plan' },
  // Por ahora Momentos es el recap 2026 (el camino de recuerdos queda guardado sin ruta).
  { to: '/momentos', label: 'Momentos', icon: Film, match: (path: string) => path === '/momentos' || path === '/recap' },
];

// Vibración corta al tocar el menú (Android; iOS la ignora).
const tapFeedback = () => navigator.vibrate?.(8);

// Tocar la pestaña en la que ya estás regresa arriba, como en las apps nativas.
const scrollToTop = () => {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  window.scrollTo({ top: 0, behavior });
  document.querySelectorAll<HTMLElement>('.tiktok-scroll-container').forEach((el) => el.scrollTo({ top: 0, behavior }));
};

// Pantallas sin menú: la landing de la web, el login y las páginas sueltas.
const SIN_MENU = new Set(['/login', '/auth/action', '/privacidad', '/negocios']);
const esMicrositioMuseos = window.location.hostname.toLowerCase() === 'museos.bruuk.space';
const llevaMenu = (pathname: string) =>
  MENU_APP && !esMicrositioMuseos && !SIN_MENU.has(pathname) && !pathname.startsWith('/admin') && (IS_APP_MODE || pathname !== '/');

// Menú inferior, en la app instalada y en el navegador. El botón central es "Sube un spot".
export function AppTabBar() {
  const { pathname } = useLocation();
  const visible = llevaMenu(pathname);

  // html.has-app-menu reserva el alto del menú (ver AppTabBar.css).
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('has-app-menu', visible);
  }, [visible]);

  if (!visible) return null;

  const [inicio, clubes, plan, momentos] = TABS;
  const renderTab = ({ to, label, icon: Icon, match }: (typeof TABS)[number], nuevo = false) => (
    <Link
      key={to}
      to={to}
      className={`app-tab ${match(pathname) ? 'is-active' : ''}`}
      aria-current={match(pathname) ? 'page' : undefined}
      onClick={(event) => {
        tapFeedback();
        if (match(pathname)) {
          event.preventDefault();
          scrollToTop();
        }
      }}
    >
      <Icon size={22} strokeWidth={2} aria-hidden="true" />
      <span>{label}</span>
      {nuevo && <b className="app-tab-nuevo">RECAP</b>}
    </Link>
  );

  return (
    <nav className="app-tabbar" aria-label="Menú de Bruuk">
      {renderTab(inicio)}
      {renderTab(clubes)}
      <NavLink to="/sube-un-spot" className={({ isActive }) => `app-tab app-tab-add ${isActive ? 'is-active' : ''}`} aria-label="Sube un spot" onClick={tapFeedback}>
        <i><Plus size={26} strokeWidth={2.6} aria-hidden="true" /></i>
        <span>Spot</span>
      </NavLink>
      {renderTab(plan)}
      {renderTab(momentos, !anoTerminado())}
    </nav>
  );
}
