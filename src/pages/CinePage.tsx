import { useEffect, useMemo, useState } from 'react';
import { BruukLogo } from '../components/BruukLogo';
import { ESTRENOS, FUENTES, HITOS, NOMINADAS, SIN_DIA, type TipoEstreno } from '../data/cine';
import './CinePage.css';

/* Guía de cine Bruuk: micrositio en cine.bruuk.space (y /cine para probar).
   Posters de TMDB resueltos por /api/app?cine=posters; sin poster, uno tipográfico. */

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const fecha = (texto: string) => {
  const [a, m, d] = texto.split('-').map(Number);
  return new Date(a, m - 1, d);
};

function cuantoFalta(dia: Date) {
  const ahora = new Date();
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const n = Math.round((dia.getTime() - hoy.getTime()) / 864e5);
  if (n < 0) return 'Ya se estrenó';
  if (n === 0) return 'Hoy';
  if (n === 1) return 'Mañana';
  return `Faltan ${n} días`;
}

function usePosters() {
  const [posters, setPosters] = useState<Record<string, string>>({});
  useEffect(() => {
    let vivo = true;
    fetch('/api/app?cine=posters')
      .then((res) => (res.ok ? res.json() : {}))
      .then((data: unknown) => {
        if (vivo && data && typeof data === 'object' && !Array.isArray(data)) setPosters(data as Record<string, string>);
      })
      .catch(() => {});
    return () => { vivo = false; };
  }, []);
  return posters;
}

function Poster({ titulo, url, pie, tipo }: { titulo: string; url?: string; pie?: string; tipo?: TipoEstreno }) {
  const [roto, setRoto] = useState(false);
  if (url && !roto) {
    return <img className="cine-poster" src={url} alt={`Poster de ${titulo}`} loading="lazy" decoding="async" onError={() => setRoto(true)} />;
  }
  return (
    <div className={`cine-poster cine-poster-tipo ${tipo === 'p' ? 'is-premios' : ''}`} role="img" aria-label={`Poster de ${titulo}`}>
      <span>BRUUK · CINE</span>
      <strong>{titulo}</strong>
      {pie && <em>{pie}</em>}
    </div>
  );
}

type Filtro = '' | TipoEstreno;

export default function CinePage() {
  const posters = usePosters();
  const [filtro, setFiltro] = useState<Filtro>('');

  useEffect(() => {
    const anterior = document.title;
    document.title = 'Qué ver en el cine · Guía Bruuk';
    return () => { document.title = anterior; };
  }, []);

  const meses = useMemo(() => {
    const grupos = new Map<string, typeof ESTRENOS>();
    for (const peli of ESTRENOS) {
      if (filtro && peli.tipo !== filtro) continue;
      const clave = peli.fecha.slice(0, 7);
      grupos.set(clave, [...(grupos.get(clave) ?? []), peli]);
    }
    return [...grupos.entries()];
  }, [filtro]);

  const filtros: Array<[Filtro, string]> = [['', 'Todas'], ['g', 'Grandes estrenos'], ['p', 'Temporada de premios']];

  return (
    <div className="cine-page">
      <header className="cine-top">
        <a href="#inicio" aria-label="Bruuk"><BruukLogo width={96} /></a>
        <nav aria-label="Secciones"><a href="#estrenos">Estrenos</a><a href="#premios">Premios</a></nav>
      </header>

      <section className="cine-hero" id="inicio">
        <div className="cine-screen">
          <h1>Qué ver<br />en el cine</h1>
          <p>Fechas en México, de aquí a marzo de 2027. Escoge una y lleva a alguien.</p>
        </div>
        <svg viewBox="0 0 1200 250" aria-hidden="true">
          <path d="M150 0H1050L1200 250H0Z" fill="#6366f1" opacity=".13" />
          <g fill="#1d1d3c">
            <circle cx="250" cy="72" r="23" /><path d="M212 130q0-34 38-34t38 34z" />
            <circle cx="560" cy="66" r="23" /><path d="M522 130q0-38 38-38t38 38z" />
            <circle cx="634" cy="74" r="22" /><path d="M598 130q0-32 36-32t36 32z" />
            <circle cx="930" cy="70" r="23" /><path d="M892 130q0-36 38-36t38 36z" />
            <path d="M120 116h84v60h-84zM210 116h84v60h-84zM300 116h84v60h-84zM390 116h84v60h-84zM480 116h36v60h-36zM522 116h76v60h-76zM604 116h76v60h-76zM686 116h84v60h-84zM776 116h84v60h-84zM892 116h76v60h-76zM980 116h84v60h-84z" />
          </g>
          <g fill="#3a3a78">
            <path d="M352 196q-4-74 44-74t44 74z" /><circle cx="396" cy="118" r="32" /><path d="M364 118q0-40 34-38 34 2 32 44l-10-20q-30 8-56 14z" />
            <path d="M452 196q0-62 46-62t46 62z" /><circle cx="498" cy="122" r="31" /><circle cx="498" cy="88" r="14" />
            <path d="M702 196q0-68 48-68t48 68z" /><circle cx="750" cy="116" r="33" /><path d="M714 112q4-36 38-34 32 2 34 34z" />
            <path d="M60 178h118v80H60zM190 178h118v80H190zM336 178h118v80H336zM466 178h104v80H466zM582 178h104v80H582zM698 178h108v80H698zM820 178h118v80H820zM950 178h118v80H950zM1080 178h118v80h-118z" />
          </g>
          <path d="M336 178h118M466 178h104M698 178h108" stroke="#6366f1" strokeWidth="4" />
        </svg>
      </section>

      <section className="cine-band" id="estrenos">
        <div className="cine-in">
          <h2>Lo que viene</h2>
          <p className="cine-lead">Son las fechas anunciadas para México, casi siempre en jueves. Los cines las pueden mover, así que revisa la cartelera antes de comprar.</p>
          <div className="cine-fil" role="group" aria-label="Filtrar estrenos">
            {filtros.map(([valor, texto]) => (
              <button key={texto} type="button" aria-pressed={filtro === valor} onClick={() => setFiltro(valor)}>{texto}</button>
            ))}
          </div>
          {meses.map(([clave, pelis]) => (
            <section className="cine-mes" key={clave}>
              <h3>{MESES[fecha(`${clave}-01`).getMonth()]}</h3>
              <div>
                {pelis.map((peli) => {
                  const dia = fecha(peli.fecha);
                  return (
                    <article className="cine-peli" key={peli.titulo}>
                      <div className="cine-dia"><b>{dia.getDate()}</b><span>{DIAS[dia.getDay()]}</span></div>
                      <Poster titulo={peli.titulo} url={posters[peli.titulo]} pie={`${dia.getDate()} ${MESES[dia.getMonth()].slice(0, 3)}`} tipo={peli.tipo} />
                      <div className="cine-info">
                        <h4>{peli.titulo}</h4>
                        <p>{peli.detalle}</p>
                        {peli.nota && <small>{peli.nota}</small>}
                        <span className={`cine-tag ${peli.tipo === 'p' ? 'is-p' : ''}`}>{peli.tipo === 'p' ? 'Premios' : 'Gran estreno'}</span>{' '}
                        <span className="cine-tag">{cuantoFalta(dia)}</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
          <p className="cine-sin"><b>Anunciadas, pero sin día confirmado en México:</b> {SIN_DIA}</p>
        </div>
      </section>

      <section className="cine-band cine-premios" id="premios">
        <div className="cine-in">
          <h2>Temporada de premios</h2>
          <div className="cine-hitos">
            {HITOS.map((hito) => <div key={hito.texto}><b>{hito.fecha}</b><span>{hito.texto}</span></div>)}
          </div>
          <h3>Nominadas que ya puedes ver</h3>
          <p className="cine-lead">Todas compiten en los Globos de Oro. La disponibilidad es la reportada en México en diciembre de 2026.</p>
          <div className="cine-ya">
            {NOMINADAS.map((peli) => (
              <article key={peli.titulo}>
                <Poster titulo={peli.titulo} url={posters[peli.titulo]} tipo="p" />
                <div><b>{peli.titulo}</b><span>{peli.donde}</span><i>{peli.nominaciones}</i></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="cine-band cine-pie">
        <div className="cine-in">
          <strong>Menos pantalla.<br />Más mundo.</strong>
          <p>
            Fechas revisadas el 26 de diciembre de 2026. Fuentes:{' '}
            {FUENTES.map((fuente, i) => (
              <span key={fuente.url}>
                <a href={fuente.url} target="_blank" rel="noopener noreferrer">{fuente.nombre}</a>
                {i < FUENTES.length - 2 ? ', ' : i === FUENTES.length - 2 ? ' y ' : '.'}
              </span>
            ))}
          </p>
          <p className="cine-tmdb">Posters: <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">TMDB</a>. Este sitio usa la API de TMDB, pero TMDB no lo respalda ni lo certifica.</p>
        </div>
      </footer>
    </div>
  );
}
