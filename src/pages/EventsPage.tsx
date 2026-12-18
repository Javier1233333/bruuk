import { useState } from 'react';
import { ArrowRight, Bell, CalendarDays, Clapperboard, MapPin, Users } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BruukLogo } from '../components/BruukLogo';
import { RegistrationModal } from '../components/RegistrationModal';
import { CLUBES } from '../data/clubes';
import './EventsPage.css';

const FORMATS = [
  { number: '01', title: 'Pocos lugares', copy: 'Grupos chicos para platicar.' },
  { number: '02', title: 'Spots de la guía', copy: 'En lugares que ya recomendamos.' },
  { number: '03', title: 'Sin pantalla', copy: 'Estar ahí, no grabarlo.' },
];

const ESTADO_TEXTO = { abierto: 'INSCRIPCIONES ABIERTAS', lleno: 'CUPO LLENO', pronto: 'PRÓXIMAMENTE' } as const;

// Eventos y clubes: los clubes (como el de cine) tienen registro; los eventos, aviso.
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
        <span className="events-kicker">/ BRUUK EN PERSONA</span>
        <h1>EVENTOS<br />Y CLUBES.</h1>
        <p className="events-lead">Clubes para verse cada mes y encuentros con gente real. Sin pantallas de por medio.</p>

        <section className="events-bloque" aria-labelledby="clubes-titulo">
          <h2 id="clubes-titulo" className="events-subtitulo">/ CLUBES</h2>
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
                  <span><Users size={14} aria-hidden="true" /> {club.cupo} lugares · {club.costo}</span>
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

        <section className="events-bloque" aria-labelledby="eventos-titulo">
          <div className="events-top">
            <h2 id="eventos-titulo" className="events-subtitulo">/ EVENTOS</h2>
            <span className="events-soon">PRÓXIMAMENTE</span>
          </div>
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
