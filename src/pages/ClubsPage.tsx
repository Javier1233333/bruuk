import { useState } from 'react';
import { ArrowRight, Bell, CalendarDays, Clapperboard, MapPin, Ticket, Users } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BruukLogo } from '../components/BruukLogo';
import { RegistrationModal } from '../components/RegistrationModal';
import { CLUBES } from '../data/clubes';
import './EventsPage.css';

const ESTADO_TEXTO = { abierto: 'INSCRIPCIONES ABIERTAS', lleno: 'CUPO LLENO', pronto: 'PRÓXIMAMENTE' } as const;

// Clubes de Bruuk (como el de cine), cada uno con su registro. Los eventos viven en EventsPage.
export default function ClubsPage() {
  const { city } = useParams();
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  if (city !== 'guadalajara') return <Navigate to="/guadalajara/clubes" replace />;

  return (
    <div className="events-page">
      <header className="events-nav">
        <Link to="/" aria-label="Ir al inicio"><BruukLogo width={96} /></Link>
        <span className="events-nav-titulo">/ GUADALAJARA</span>
      </header>

      <main className="events-main">
        <span className="events-kicker">/ BRUUK EN PERSONA</span>
        <h1>CLUBES.</h1>
        <p className="events-lead">Para verse cada mes con gente real. Sin pantallas de por medio.</p>

        <section className="events-bloque" aria-label="Clubes">
          <div className="events-clubes">
            {CLUBES.map((club) => (
              <Link key={club.slug} to={`/guadalajara/clubes/${club.slug}`} className="events-club" style={{ background: club.acento }}>
                <span className="events-club-top">
                  <Clapperboard size={22} aria-hidden="true" />
                  <em className={`is-${club.estado}`}>{ESTADO_TEXTO[club.estado]}</em>
                </span>
                <strong>{club.titulo[0]} {club.titulo[1]}</strong>
                <span className="events-club-lema">{club.lema}</span>
                <span className="events-club-datos">
                  <span><CalendarDays size={14} aria-hidden="true" /> {club.cuando}</span>
                  <span><MapPin size={14} aria-hidden="true" /> {club.donde}</span>
                  <span><Ticket size={14} aria-hidden="true" /> {club.costo}</span>
                </span>
                <span className="events-club-cta">{club.estado === 'abierto' ? 'QUIERO ENTRAR' : 'VER CLUB'} <ArrowRight size={18} aria-hidden="true" /></span>
              </Link>
            ))}
            <div className="events-club is-proximo">
              <span className="events-club-top"><Users size={22} aria-hidden="true" /><em className="is-pronto">MÁS CLUBES PRONTO</em></span>
              <strong>¿QUÉ CLUB TE GUSTARÍA?</strong>
              <span className="events-club-lema">Lectura, vinilos, caminatas… Te avisamos cuando abramos otro.</span>
              <button type="button" className="events-secondary" onClick={() => setIsJoinOpen(true)}><Bell size={16} aria-hidden="true" /> AVÍSAME</button>
            </div>
          </div>
        </section>
      </main>

      <RegistrationModal isOpen={isJoinOpen} onClose={() => setIsJoinOpen(false)} />
    </div>
  );
}
