import { ArrowLeft, ArrowRight, Download, ImagePlus, Lock, Pause, Play, Plus, Share2, Shuffle, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { CityNav } from '../components/CityNav';
import { compartirArchivo, descargarArchivo, logoComoImagen } from '../lib/shareFile';
import { cargarFotos, liberarFoto, MAX_FOTOS, MIN_FOTOS, type FotoRecap } from './loadPhotos';
import { ALTO, ANCHO, duracionRecap, FPS, prepararFuentes, RecapRenderer } from './renderer';
import type { ResultadoVideo } from './exportVideo';
import './Recap.css';

// Recap "my 2026 · in pictures": eliges fotos, Bruuk arma el video del trend y lo guardas.
// Todo pasa en el navegador: las fotos no se suben ni se guardan en ningún servidor.

const VELOCIDADES = [
  { valor: 0.55, etiqueta: 'RÁPIDO' },
  { valor: 0.75, etiqueta: 'NORMAL' },
  { valor: 1, etiqueta: 'LENTO' },
] as const;

type Estado =
  | { fase: 'editando' }
  | { fase: 'generando'; avance: number }
  | { fase: 'listo'; video: ResultadoVideo; url: string };

const mezclar = <T,>(lista: T[]) => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

export default function RecapPage() {
  const [fotos, setFotos] = useState<FotoRecap[]>([]);
  const [cargando, setCargando] = useState(false);
  const [aviso, setAviso] = useState('');
  const [textoIzq, setTextoIzq] = useState('my 2026');
  const [textoDer, setTextoDer] = useState('in pictures');
  const [segundos, setSegundos] = useState<number>(0.75);
  const [grano, setGrano] = useState(true);
  const [semilla, setSemilla] = useState(2026);
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [fuentesListas, setFuentesListas] = useState(false);
  const [reproduciendo, setReproduciendo] = useState(true);
  const [estado, setEstado] = useState<Estado>({ fase: 'editando' });
  const [arrastrando, setArrastrando] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fotosRef = useRef(fotos);
  const cancelarRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fotosRef.current = fotos;
  }, [fotos]);

  useEffect(() => {
    void prepararFuentes().then(() => setFuentesListas(true));
    // flushSync (para pintar el logo) no corre dentro de un efecto: se deja para el siguiente turno.
    const temporizador = window.setTimeout(() => void logoComoImagen(1040, '#0b0a12').then(setLogo), 0);
    return () => {
      window.clearTimeout(temporizador);
      fotosRef.current.forEach(liberarFoto);
      cancelarRef.current?.abort();
    };
  }, []);

  const opciones = useMemo(
    () => ({ segundosPorFoto: segundos, textoIzq, textoDer, grano, semilla, logo }),
    [segundos, textoIzq, textoDer, grano, semilla, logo],
  );
  const hayVideo = fotos.length >= MIN_FOTOS;
  const duracion = duracionRecap(fotos.length, segundos);

  // Vista previa en vivo: el mismo motor que exporta, reproducido en bucle.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !fotos.length || !fuentesListas || !reproduciendo || estado.fase !== 'editando') return;
    const render = new RecapRenderer(ctx, fotos.map((foto) => foto.bitmap), opciones);
    let raf = 0;
    const inicio = performance.now();
    const paso = () => {
      const cuadro = Math.floor(((performance.now() - inicio) / 1000) * FPS) % render.totalCuadros;
      render.dibujar(cuadro);
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [fotos, opciones, fuentesListas, reproduciendo, estado.fase]);

  async function agregar(files: File[]) {
    const imagenes = files.filter((file) => file.type.startsWith('image/') || /\.(heic|heif)$/i.test(file.name));
    if (!imagenes.length) return;
    const espacio = MAX_FOTOS - fotosRef.current.length;
    if (espacio <= 0) {
      setAviso(`Máximo ${MAX_FOTOS} fotos. Quita alguna para agregar otra.`);
      return;
    }
    setCargando(true);
    setAviso('');
    const { fotos: nuevas, fallidas } = await cargarFotos(imagenes.slice(0, espacio));
    setCargando(false);
    setFotos((actuales) => [...actuales, ...nuevas]);
    const mensajes = [];
    if (imagenes.length > espacio) mensajes.push(`Sólo cupieron ${espacio}: el máximo es ${MAX_FOTOS} fotos.`);
    if (fallidas.length) mensajes.push(`No pudimos abrir ${fallidas.length === 1 ? 'una foto' : `${fallidas.length} fotos`} (prueba en JPG o desde la galería).`);
    setAviso(mensajes.join(' '));
    setReproduciendo(true);
  }

  function alElegir(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    void agregar(files);
  }

  function alSoltar(event: DragEvent) {
    event.preventDefault();
    setArrastrando(false);
    void agregar(Array.from(event.dataTransfer.files));
  }

  function mover(index: number, delta: number) {
    setFotos((actuales) => {
      const destino = index + delta;
      if (destino < 0 || destino >= actuales.length) return actuales;
      const copia = [...actuales];
      [copia[index], copia[destino]] = [copia[destino], copia[index]];
      return copia;
    });
  }

  function quitar(foto: FotoRecap) {
    setFotos((actuales) => actuales.filter((f) => f.id !== foto.id));
    liberarFoto(foto);
  }

  async function generar() {
    if (!hayVideo) return;
    const controlador = new AbortController();
    cancelarRef.current = controlador;
    setEstado({ fase: 'generando', avance: 0 });
    try {
      await prepararFuentes();
      const logoFinal = logo ?? (await logoComoImagen(1040, '#0b0a12'));
      const { exportarVideo } = await import('./exportVideo');
      const video = await exportarVideo(
        fotos.map((foto) => foto.bitmap),
        { ...opciones, logo: logoFinal },
        (avance) => setEstado({ fase: 'generando', avance }),
        controlador.signal,
      );
      setEstado({ fase: 'listo', video, url: URL.createObjectURL(video.blob) });
    } catch (error) {
      setEstado({ fase: 'editando' });
      if (error instanceof DOMException && error.name === 'AbortError') return;
      console.error(error);
      setAviso('Este navegador no pudo crear el video. Abre bruuk.space/recap en Safari o Chrome (fuera de Instagram o TikTok) e inténtalo otra vez.');
    } finally {
      cancelarRef.current = null;
    }
  }

  function volverAEditar() {
    if (estado.fase === 'listo') URL.revokeObjectURL(estado.url);
    setEstado({ fase: 'editando' });
  }

  const nombreArchivo = (video: ResultadoVideo) => `bruuk-recap-2026.${video.extension}`;

  return (
    <div className="recap-page">
      <CityNav />
      <main className="recap-main">
        <header className="recap-heading">
          <span>/ RECAP 2026</span>
          <h1>Tu 2026 en fotos</h1>
          <p>Elige tus fotos del año y BRUUK arma el video del trend <em>“my 2026 in pictures”</em>, listo para Reels y TikTok.</p>
          <p className="recap-privacy"><Lock size={14} strokeWidth={2.4} aria-hidden="true" /> Todo pasa en tu teléfono: tus fotos no se suben ni se guardan en ningún lado.</p>
        </header>

        <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={alElegir} />

        {!fotos.length ? (
          <button
            type="button"
            className={`recap-drop ${arrastrando ? 'is-over' : ''}`}
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => { event.preventDefault(); setArrastrando(true); }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={alSoltar}
            disabled={cargando}
          >
            <ImagePlus size={34} strokeWidth={1.8} aria-hidden="true" />
            <strong>{cargando ? 'ABRIENDO FOTOS…' : 'ELEGIR FOTOS'}</strong>
            <span>Entre {MIN_FOTOS} y {MAX_FOTOS} fotos · se recortan en horizontal 4:3</span>
          </button>
        ) : (
          <div className="recap-editor">
            <section className="recap-stage" aria-label="Vista previa">
              <div className="recap-preview">
                <canvas ref={canvasRef} width={ANCHO} height={ALTO} />
                {estado.fase === 'listo' && (
                  <video src={estado.url} controls playsInline autoPlay loop muted className="recap-result" />
                )}
                {estado.fase === 'generando' && (
                  <div className="recap-progress" role="status">
                    <strong>ARMANDO TU VIDEO… {Math.round(estado.avance * 100)}%</strong>
                    <span className="recap-bar"><i style={{ width: `${estado.avance * 100}%` }} /></span>
                    <button type="button" onClick={() => cancelarRef.current?.abort()}>CANCELAR</button>
                  </div>
                )}
              </div>
              {estado.fase === 'listo' ? (
                <div className="recap-done">
                  <button
                    type="button"
                    className="recap-primary"
                    onClick={() => void compartirArchivo(estado.video.blob, nombreArchivo(estado.video), 'Mi 2026 en fotos · hecho en bruuk.space/recap').catch(() => descargarArchivo(estado.video.blob, nombreArchivo(estado.video)))}
                  >
                    <Share2 size={18} aria-hidden="true" /> GUARDAR / COMPARTIR
                  </button>
                  <button type="button" className="recap-secondary" onClick={() => descargarArchivo(estado.video.blob, nombreArchivo(estado.video))}>
                    <Download size={16} aria-hidden="true" /> DESCARGAR
                  </button>
                  <button type="button" className="recap-link" onClick={volverAEditar}>EDITAR DE NUEVO</button>
                  <p>Súbelo a Reels o TikTok y ponle el sonido en tendencia desde ahí.</p>
                </div>
              ) : (
                <div className="recap-stage-bar">
                  <button type="button" className="recap-chip" onClick={() => setReproduciendo((r) => !r)} disabled={estado.fase !== 'editando'}>
                    {reproduciendo ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                    {reproduciendo ? 'PAUSA' : 'VER'}
                  </button>
                  <span>{fotos.length} {fotos.length === 1 ? 'foto' : 'fotos'} · {duracion.toFixed(0)} s</span>
                  <button type="button" className="recap-primary" onClick={() => void generar()} disabled={!hayVideo || estado.fase !== 'editando'}>
                    {hayVideo ? 'GENERAR VIDEO' : `AGREGA ${MIN_FOTOS - fotos.length} MÁS`}
                  </button>
                </div>
              )}
            </section>

            {estado.fase === 'editando' && (
              <aside className="recap-controls">
                <div className="recap-block">
                  <div className="recap-block-head">
                    <span>/ ORDEN</span>
                    <button type="button" className="recap-chip" onClick={() => { setFotos(mezclar); setSemilla((s) => s + 1); }}>
                      <Shuffle size={14} aria-hidden="true" /> MEZCLAR
                    </button>
                  </div>
                  <ol
                    className={`recap-strip ${arrastrando ? 'is-over' : ''}`}
                    onDragOver={(event) => { event.preventDefault(); setArrastrando(true); }}
                    onDragLeave={() => setArrastrando(false)}
                    onDrop={alSoltar}
                  >
                    {fotos.map((foto, index) => (
                      <li key={foto.id}>
                        <img src={foto.mini} alt={`Foto ${index + 1}`} />
                        <b>{String(index + 1).padStart(2, '0')}</b>
                        <div className="recap-thumb-actions">
                          <button type="button" onClick={() => mover(index, -1)} disabled={index === 0} aria-label="Mover antes"><ArrowLeft size={14} /></button>
                          <button type="button" onClick={() => quitar(foto)} aria-label="Quitar foto"><X size={14} /></button>
                          <button type="button" onClick={() => mover(index, 1)} disabled={index === fotos.length - 1} aria-label="Mover después"><ArrowRight size={14} /></button>
                        </div>
                      </li>
                    ))}
                    {fotos.length < MAX_FOTOS && (
                      <li>
                        <button type="button" className="recap-add" onClick={() => inputRef.current?.click()} disabled={cargando}>
                          <Plus size={22} aria-hidden="true" />
                          <span>{cargando ? 'ABRIENDO…' : 'AGREGAR'}</span>
                        </button>
                      </li>
                    )}
                  </ol>
                </div>

                <div className="recap-block">
                  <span>/ TEXTO</span>
                  <div className="recap-texts">
                    <label>Izquierda<input value={textoIzq} maxLength={24} onChange={(e) => setTextoIzq(e.target.value)} /></label>
                    <label>Derecha<input value={textoDer} maxLength={24} onChange={(e) => setTextoDer(e.target.value)} /></label>
                  </div>
                </div>

                <div className="recap-block recap-row">
                  <div>
                    <span>/ VELOCIDAD</span>
                    <div className="recap-segmented" role="radiogroup" aria-label="Velocidad">
                      {VELOCIDADES.map(({ valor, etiqueta }) => (
                        <button key={valor} type="button" role="radio" aria-checked={segundos === valor} className={segundos === valor ? 'is-on' : ''} onClick={() => setSegundos(valor)}>
                          {etiqueta}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="recap-toggle">
                    <input type="checkbox" checked={grano} onChange={(e) => setGrano(e.target.checked)} />
                    <i aria-hidden="true" />
                    GRANO DE PELÍCULA
                  </label>
                </div>
              </aside>
            )}
          </div>
        )}

        {aviso && <p className="recap-aviso" role="alert">{aviso}</p>}
      </main>
    </div>
  );
}
