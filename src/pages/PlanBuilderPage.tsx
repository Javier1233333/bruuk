import { useState } from 'react';
import { ArrowLeft, CircleHelp } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BruukLogo } from '../components/BruukLogo';
import { MENU_APP } from '../lib/appMode';
import { PlanOnboarding } from '../components/PlanOnboarding';
import { hasSeenPlanOnboarding } from '../lib/planOnboarding';
import { PlanRoulette } from './PlanRoulette';
import { usePlanCart } from '../lib/planCart';
import './PlanBuilderPage.css';

// Por ahora "Arma tu plan" es sólo la ruleta: sin el paso de IA (/api/custom-plan),
// ni Preguntas ni Rutas. PlanQuestions y PlanCuratedList se quedan en el código sin uso.
export function PlanBuilderPage() {
  const { city = 'guadalajara' } = useParams();
  // "Mi plan": lo que se juntó en el feed o la ruleta.
  const cart = usePlanCart();
  // La primera vez se explica la sección; luego se abre con "¿Cómo funciona?".
  const [showHelp, setShowHelp] = useState(() => !hasSeenPlanOnboarding());

  if (city !== 'guadalajara') return <Navigate to="/guadalajara/arma-tu-plan" replace />;

  const inProgress = cart.length > 0;

  return (
    <div className={`plan-builder-page ${inProgress ? 'is-in-progress' : ''}`}>
      <header className="plan-builder-nav">
        <Link to="/" aria-label="Ir al inicio"><BruukLogo width={96} /></Link>
        <span>/ ARMA TU PLAN · GDL</span>
        {/* En el modo app se regresa con el menú inferior. */}
        <div className="plan-builder-nav-end">
          <button type="button" className="plan-builder-help" onClick={() => setShowHelp(true)} aria-label="¿Cómo funciona Arma tu plan?">
            <CircleHelp size={17} aria-hidden="true" /> <span>¿CÓMO FUNCIONA?</span>
          </button>
          {!MENU_APP && <Link to="/guadalajara"><ArrowLeft size={17} aria-hidden="true" /> <span>REGRESAR</span></Link>}
        </div>
      </header>

      <main className="plan-builder-main">
        <section className="plan-builder-copy" aria-labelledby="plan-builder-title">
          <span className="plan-builder-kicker">/ RULETA DE SPOTS</span>
          <h1 id="plan-builder-title">GIRA. <em>SAL.</em></h1>
          <p>Dos carretes: zona y qué se antoja. Gira, agrega lo que te lata y sal.</p>
        </section>

        <section className="plan-builder-card" aria-live="polite">
          <PlanRoulette />
        </section>
      </main>
      {showHelp && <PlanOnboarding onClose={() => setShowHelp(false)} />}
    </div>
  );
}

export default PlanBuilderPage;
