import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BruukLogo } from '../components/BruukLogo';
import { RegistrationModal } from '../components/RegistrationModal';
import './EventsPage.css';

const FORMATS = [
  { number: '01', title: 'Pocos lugares', copy: 'Grupos chicos para platicar.' },
  { number: '02', title: 'Spots de la guía', copy: 'En lugares que ya recomendamos.' },
  { number: '03', title: 'Sin pantalla', copy: 'Estar ahí, no grabarlo.' },
];

// Eventos: todavía no hay fechas, sólo el aviso. Los clubes viven en ClubsPage.
export default function EventsPage() {
  const { city } = useParams();
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  if (city !== 'guadalajara') return <Navigate to="/guadalajara/eventos" replace />;

  return (
    <div className="events-page">
      <header className="events-nav">
        <Link to="/" aria-label="Ir al inicio"><BruukLogo width={96} /></Link>
        <span className="events-nav-titulo">/ GUADALAJARA</span>
      </header>

      <main className="events-main">
        <div className="events-top">
          <span className="events-kicker">/ BRUUK EN PERSONA</span>
          <span className="events-soon">PRÓXIMAMENTE</span>
        </div>
        <h1>EVENTOS.</h1>
        <p className="events-lead">Estamos preparando los primeros encuentros de Bruuk en Guadalajara. Déjanos tu correo y te avisamos cuando haya fecha.</p>

        <section className="events-bloque" aria-label="Cómo serán los eventos">
          <ol className="events-formats">
            {FORMATS.map((format) => (
              <li key={format.number}>
                <b>{format.number}</b>
                <div><strong>{format.title}</strong><p>{format.copy}</p></div>
              </li>
            ))}
          </ol>
          <div className="events-actions">
            <button type="button" className="events-primary" onClick={() => setIsJoinOpen(true)}>
              <Bell size={18} aria-hidden="true" /> AVÍSAME DE EVENTOS
            </button>
          </div>
        </section>
      </main>

      <RegistrationModal isOpen={isJoinOpen} onClose={() => setIsJoinOpen(false)} />
    </div>
  );
}
