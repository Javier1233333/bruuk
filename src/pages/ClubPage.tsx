import { useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Check, MapPin, Send, Ticket, Users } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BruukLogo } from '../components/BruukLogo';
import {
  CLUBES_POR_SLUG,
  COMENTARIO_MAX,
  COMENTARIO_MIN,
  EDAD_MAX,
  EDAD_MIN,
  instagramValido,
  whatsappValido,
} from '../data/clubes';
import { compartirLink } from '../lib/shareFile';
import './ClubPage.css';

type Campos = { nombre: string; apellido: string; edad: string; whatsapp: string; instagram: string; comentario: string; website: string };
type Estado = { fase: 'llenando' } | { fase: 'enviando' } | { fase: 'listo'; folio: string };

const VACIO: Campos = { nombre: '', apellido: '', edad: '', whatsapp: '', instagram: '', comentario: '', website: '' };

// Página de un club (por ahora el de cine): qué es, cómo funciona y el registro.
// Pública: el link se comparte en videos y no pide cuenta.
export default function ClubPage() {
  const { slug = '' } = useParams();
  const club = CLUBES_POR_SLUG.get(slug);
  const [campos, setCampos] = useState<Campos>(VACIO);
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);
  const [estado, setEstado] = useState<Estado>({ fase: 'llenando' });
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  if (!club) return <Navigate to="/guadalajara/eventos" replace />;

  const cambiar = (campo: keyof Campos) => (event: { target: { value: string } }) => setCampos((actual) => ({ ...actual, [campo]: event.target.value }));

  const validar = () => {
    const edad = Number(campos.edad);
    if (campos.nombre.trim().length < 2) return 'Escribe tu nombre.';
    if (campos.apellido.trim().length < 2) return 'Escribe tu apellido.';
    if (!Number.isInteger(edad) || edad < EDAD_MIN || edad > EDAD_MAX) return `La edad debe estar entre ${EDAD_MIN} y ${EDAD_MAX} años.`;
    if (!whatsappValido(campos.whatsapp)) return 'Escribe tu WhatsApp a 10 dígitos.';
    if (!instagramValido(campos.instagram)) return 'Escribe tu usuario de Instagram (sin espacios).';
    if (campos.comentario.trim().length < COMENTARIO_MIN) return 'Cuéntanos un poco más en tu comentario.';
    if (!aceptaPrivacidad) return 'Acepta el aviso de privacidad para guardar tu registro.';
    return '';
  };

  const enviar = async (event: FormEvent) => {
    event.preventDefault();
    const problema = validar();
    setError(problema);
    if (problema) return;
    setEstado({ fase: 'enviando' });
    try {
      const respuesta = await fetch('/api/event-join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'club', club: club.slug, ...campos, edad: Number(campos.edad), aceptaPrivacidad }),
      });
      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) throw new Error(datos.error || 'No pudimos guardar tu registro.');
      setEstado({ fase: 'listo', folio: datos.folio ?? '' });
      // Lleva la vista a la tarjeta de éxito (queda debajo del hero)
      requestAnimationFrame(() => document.getElementById('club-listo')?.scrollIntoView({ block: 'start' }));
    } catch (envioError) {
      setEstado({ fase: 'llenando' });
      setError(envioError instanceof Error ? envioError.message : 'No pudimos guardar tu registro. Inténtalo otra vez.');
    }
  };

  const invitar = () => {
    void compartirLink(`https://bruuk.space/guadalajara/clubes/${club.slug}`, `Me registré al ${club.nombre}. ${club.lema} Entra tú también:`).then((resultado) => {
      if (resultado === 'copiado') setAviso('Link copiado. Pégalo donde quieras.');
    });
  };

  const datos = [
    { icon: CalendarDays, texto: club.cuando },
    { icon: MapPin, texto: club.donde },
    { icon: Users, texto: `${club.cupo} lugares` },
    { icon: Ticket, texto: club.costo },
  ];

  return (
    <div className="club-page" style={{ '--club-acento': club.acento } as CSSProperties}>
      <header className="club-nav">
        <Link to="/" aria-label="Ir al inicio"><BruukLogo width={92} /></Link>
        <span className="club-nav-titulo">/ EVENTOS Y CLUBES</span>
        <Link to="/guadalajara/eventos" className="club-back"><ArrowLeft size={16} aria-hidden="true" /> CLUBES</Link>
      </header>

      <main className="club-main">
        <section className="club-hero" aria-labelledby="club-titulo">
          <div className="club-hero-top">
            <span className="club-kicker">{club.kicker}</span>
            {club.estado === 'abierto' && <span className="club-estado"><i aria-hidden="true" /> INSCRIPCIONES ABIERTAS</span>}
          </div>
          <h1 id="club-titulo">{club.titulo[0]}<br /><em>{club.titulo[1]}</em></h1>
          <p className="club-lema">{club.lema}</p>
          <ul className="club-datos">
            {datos.map(({ icon: Icon, texto }) => (
              <li key={texto}><Icon size={16} aria-hidden="true" /> {texto}</li>
            ))}
          </ul>
          {/* Cinta de película: decorativa */}
          <div className="club-cinta" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</div>
        </section>

        {estado.fase === 'listo' ? (
          <section className="club-listo" id="club-listo" role="status">
            <span className="club-listo-check"><Check size={30} strokeWidth={3} aria-hidden="true" /></span>
            <h2>¡ESTÁS DENTRO!</h2>
            <p>Te escribimos por WhatsApp con la película, la sede y la hora. Guarda tu folio:</p>
            {estado.folio && <strong className="club-folio">{estado.folio}</strong>}
            <button type="button" className="club-boton" onClick={invitar}><Send size={18} aria-hidden="true" /> INVITA A ALGUIEN</button>
            {aviso && <p className="club-aviso">{aviso}</p>}
            <Link to="/guadalajara/eventos" className="club-link">Ver más clubes y eventos <ArrowRight size={15} aria-hidden="true" /></Link>
          </section>
        ) : (
          <>
            <section className="club-info" aria-labelledby="club-como">
              <p className="club-descripcion">{club.descripcion}</p>
              <h2 id="club-como" className="club-subtitulo">/ CÓMO FUNCIONA</h2>
              <ol className="club-pasos">
                {club.comoFunciona.map((paso, index) => (
                  <li key={paso.titulo}>
                    <b>{String(index + 1).padStart(2, '0')}</b>
                    <div><strong>{paso.titulo}</strong><p>{paso.texto}</p></div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="club-registro" aria-labelledby="club-registro-titulo" id="registro">
              <h2 id="club-registro-titulo">QUIERO ENTRAR</h2>
              <p className="club-registro-lead">Toma un minuto. Sin cuenta y sin contraseñas.</p>
              <form className="club-form" onSubmit={(event) => void enviar(event)} noValidate>
                <div className="club-fila">
                  <label>Nombre<input name="nombre" value={campos.nombre} onChange={cambiar('nombre')} autoComplete="given-name" maxLength={60} required /></label>
                  <label>Apellido<input name="apellido" value={campos.apellido} onChange={cambiar('apellido')} autoComplete="family-name" maxLength={60} required /></label>
                </div>
                <div className="club-fila club-fila-edad">
                  <label>Edad<input name="edad" value={campos.edad} onChange={cambiar('edad')} inputMode="numeric" type="number" min={EDAD_MIN} max={EDAD_MAX} required /></label>
                  <label>WhatsApp<input name="whatsapp" value={campos.whatsapp} onChange={cambiar('whatsapp')} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="33 1234 5678" maxLength={20} required /></label>
                </div>
                <label>
                  Usuario de Instagram
                  <span className="club-prefijo"><i aria-hidden="true">@</i><input name="instagram" value={campos.instagram} onChange={cambiar('instagram')} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="tu.usuario" maxLength={31} required /></span>
                  <small>Lo usamos para confirmar que eres una persona real. No lo publicamos.</small>
                </label>
                <label>
                  {club.pregunta}
                  <textarea name="comentario" value={campos.comentario} onChange={cambiar('comentario')} rows={4} maxLength={COMENTARIO_MAX} required />
                </label>
                {/* Campo trampa para bots: oculto para personas */}
                <input className="club-trampa" name="website" value={campos.website} onChange={cambiar('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <label className="club-check">
                  <input type="checkbox" checked={aceptaPrivacidad} onChange={(event) => setAceptaPrivacidad(event.target.checked)} />
                  <span>Acepto el <Link to="/privacidad">aviso de privacidad</Link> y que Bruuk me contacte por WhatsApp para este club.</span>
                </label>
                {error && <p className="club-error" role="alert">{error}</p>}
                <button type="submit" className="club-boton" disabled={estado.fase === 'enviando'}>
                  {estado.fase === 'enviando' ? 'GUARDANDO…' : <>REGISTRARME <ArrowRight size={18} aria-hidden="true" /></>}
                </button>
              </form>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
