import { ALTO, ANCHO, FPS, RecapRenderer, type RecapOpciones } from './renderer';

// Arma el MP4 en el navegador. Primero con WebCodecs (cuadro por cuadro, más rápido que tiempo real);
// si el navegador no puede, graba el canvas con MediaRecorder mientras se reproduce.
// Las fotos nunca salen del teléfono: no hay ninguna petición de red aquí.

type Foto = ConstructorParameters<typeof RecapRenderer>[1];
export type ResultadoVideo = { blob: Blob; extension: 'mp4' | 'webm' };
type Progreso = (avance: number) => void;

const BITRATE = 8_000_000;

export class NavegadorSinVideo extends Error {}

function lienzoDeExportacion() {
  const canvas = Object.assign(document.createElement('canvas'), { width: ANCHO, height: ALTO });
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new NavegadorSinVideo('Tu navegador no pudo crear el lienzo del video.');
  return { canvas, ctx };
}

async function conWebCodecs(fotos: Foto, opciones: RecapOpciones, alAvanzar: Progreso, signal: AbortSignal) {
  if (typeof VideoEncoder === 'undefined') return null;
  const { Output, Mp4OutputFormat, BufferTarget, CanvasSource, canEncodeVideo, getFirstEncodableVideoCodec } = await import('mediabunny');
  const opcionesCodec = { width: ANCHO, height: ALTO, bitrate: BITRATE };
  // H.264 es lo que mejor aceptan Instagram y TikTok; si no hay, el primero que funcione.
  const codec = (await canEncodeVideo('avc', opcionesCodec))
    ? 'avc'
    : await getFirstEncodableVideoCodec(['hevc', 'vp9', 'av1'], opcionesCodec);
  if (!codec) return null;

  const { canvas, ctx } = lienzoDeExportacion();
  const render = new RecapRenderer(ctx, fotos, opciones);
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  const fuente = new CanvasSource(canvas, { codec, bitrate: BITRATE, keyFrameInterval: 2 });
  output.addVideoTrack(fuente, { frameRate: FPS });
  await output.start();

  try {
    for (let cuadro = 0; cuadro < render.totalCuadros; cuadro++) {
      if (signal.aborted) throw new DOMException('Cancelado', 'AbortError');
      render.dibujar(cuadro);
      await fuente.add(cuadro / FPS, 1 / FPS);
      if (cuadro % 6 === 0) alAvanzar(cuadro / render.totalCuadros);
    }
    await output.finalize();
  } catch (error) {
    await output.cancel().catch(() => undefined);
    throw error;
  }
  const buffer = output.target.buffer;
  if (!buffer) throw new Error('No se pudo terminar el video.');
  alAvanzar(1);
  return { blob: new Blob([buffer], { type: 'video/mp4' }), extension: 'mp4' as const };
}

function tipoGrabacion() {
  if (typeof MediaRecorder === 'undefined') return null;
  const tipos = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  return tipos.find((tipo) => MediaRecorder.isTypeSupported(tipo)) ?? null;
}

async function conMediaRecorder(fotos: Foto, opciones: RecapOpciones, alAvanzar: Progreso, signal: AbortSignal) {
  const tipo = tipoGrabacion();
  const { canvas, ctx } = lienzoDeExportacion();
  if (!tipo || typeof canvas.captureStream !== 'function') return null;

  const render = new RecapRenderer(ctx, fotos, opciones);
  render.dibujar(0);
  const stream = canvas.captureStream(FPS);
  const grabadora = new MediaRecorder(stream, { mimeType: tipo, videoBitsPerSecond: BITRATE });
  const partes: Blob[] = [];
  grabadora.ondataavailable = (event) => {
    if (event.data.size) partes.push(event.data);
  };
  const terminado = new Promise<void>((resolve) => {
    grabadora.onstop = () => resolve();
  });

  // El reloj arranca cuando la grabadora ya está grabando, para no comernos el inicio.
  const empezo = new Promise<void>((resolve) => {
    grabadora.onstart = () => resolve();
  });
  grabadora.start(500);
  await empezo;
  const inicio = performance.now();
  await new Promise<void>((resolve, reject) => {
    const paso = () => {
      if (signal.aborted) {
        reject(new DOMException('Cancelado', 'AbortError'));
        return;
      }
      const cuadro = Math.floor(((performance.now() - inicio) / 1000) * FPS);
      if (cuadro >= render.totalCuadros) {
        // Un respiro con el último cuadro para que la grabadora lo alcance a guardar.
        window.setTimeout(resolve, 300);
        return;
      }
      render.dibujar(cuadro);
      alAvanzar(cuadro / render.totalCuadros);
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }).finally(() => {
    if (grabadora.state !== 'inactive') grabadora.stop();
    stream.getTracks().forEach((track) => track.stop());
  });
  await terminado;
  alAvanzar(1);
  const mime = tipo.split(';')[0];
  return { blob: new Blob(partes, { type: mime }), extension: mime === 'video/mp4' ? ('mp4' as const) : ('webm' as const) };
}

export async function exportarVideo(fotos: Foto, opciones: RecapOpciones, alAvanzar: Progreso, signal: AbortSignal): Promise<ResultadoVideo> {
  let resultado: ResultadoVideo | null = null;
  try {
    resultado = await conWebCodecs(fotos, opciones, alAvanzar, signal);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    console.warn('WebCodecs falló, se intenta con MediaRecorder:', error);
  }
  resultado ??= await conMediaRecorder(fotos, opciones, alAvanzar, signal);
  if (!resultado) throw new NavegadorSinVideo('Este navegador no puede crear videos.');
  return resultado;
}
