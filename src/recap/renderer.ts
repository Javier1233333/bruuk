// Motor del recap "my 2026 · in pictures": cada foto entra cerrada y lavada y se abre hacia afuera, y
// TODO el cuadro anterior (con sus recuadros adentro) se encoge a un recuadro que se va a una orilla.
// Así se arma la recursión "foto dentro de foto dentro de foto".
// Como en el trend, nada se mueve suave: la imagen cambia a saltos (~6 por segundo), como stop-motion.
// Todo se dibuja en un canvas del navegador: las fotos nunca salen del teléfono.

export const ANCHO = 1440;
export const ALTO = 1080;
export const FPS = 30;

const PAPEL = '#f7f6ff';
const VIOLETA_PROFUNDO = '#6557d8';
const MUTED = '#8a879b';

// Todo se cuenta en pasos: un paso son PASO cuadros iguales (5 a 30 fps = un salto cada 0.167 s,
// lo que medimos en los videos del trend).
export const PASO = 5;
const INTRO = 5; // la primera foto crece desde un marco sobre papel
const OUTRO = 5; // el último cuadro se encoge sobre papel
const CIERRE = 7; // tarjeta Bruuk
const ZOOM_ENTRADA = 1.9; // la foto nueva entra así de cerrada y se abre hasta 1
const VELOS = [0.8, 0.55, 0.3, 0.1]; // entra sobreexpuesta y se asienta en unos pasos

export const segundosDePasos = (pasos: number) => (pasos * PASO) / FPS;
export const duracionRecap = (fotos: number, pasosPorFoto: number) =>
  fotos ? segundosDePasos(INTRO + fotos * pasosPorFoto + OUTRO + CIERRE) : 0;

export type RecapOpciones = {
  pasosPorFoto: number;
  textoIzq: string;
  textoDer: string;
  grano: boolean;
  semilla: number;
  logo: CanvasImageSource | null;
};

type Lienzo = HTMLCanvasElement | OffscreenCanvas;
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type Foto = ImageBitmap | HTMLImageElement | HTMLCanvasElement;

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function crearLienzo(w: number, h: number): Lienzo {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  return Object.assign(document.createElement('canvas'), { width: w, height: h });
}

function ctxDe(lienzo: Lienzo) {
  const ctx = lienzo.getContext('2d') as Ctx | null;
  if (!ctx) throw new Error('Tu navegador no pudo crear el lienzo del video.');
  return ctx;
}

const tamanoDe = (foto: Foto) =>
  'naturalWidth' in foto ? { w: foto.naturalWidth, h: foto.naturalHeight } : { w: foto.width, h: foto.height };

// Como object-fit: cover, con un zoom extra hacia un punto de la foto (fx, fy de 0 a 1).
// Mientras más zoom, más se acerca al punto; en zoom 1 queda centrada.
function dibujarCover(ctx: Ctx, foto: Foto, x: number, y: number, w: number, h: number, zoom: number, fx = 0.5, fy = 0.5) {
  const { w: iw, h: ih } = tamanoDe(foto);
  const escala = Math.max(w / iw, h / ih) * zoom;
  const sw = w / escala;
  const sh = h / escala;
  const acercar = clamp((zoom - 1) / (ZOOM_ENTRADA - 1));
  const cx = clamp(lerp(0.5, fx, acercar) * iw, sw / 2, iw - sw / 2);
  const cy = clamp(lerp(0.5, fy, acercar) * ih, sh / 2, ih - sh / 2);
  ctx.drawImage(foto, cx - sw / 2, cy - sh / 2, sw, sh, x, y, w, h);
}

// Hacia dónde se va cada recuadro: esquinas y orillas de arriba/abajo (a media altura va el texto).
const DESTINOS = [
  [0.2, 0.22], [0.8, 0.22], [0.2, 0.78], [0.8, 0.78],
  [0.5, 0.2], [0.5, 0.8], [0.34, 0.26], [0.66, 0.74], [0.66, 0.26], [0.34, 0.74],
] as const;

type Recuadro = { cx: number; cy: number; escala: number; dx: number; dy: number; fx: number; fy: number };

export class RecapRenderer {
  private readonly ctx: Ctx;
  private readonly fotos: Foto[];
  private readonly op: RecapOpciones;
  private readonly recuadros: Recuadro[];
  private readonly finSegmento: number[];
  private snap: Lienzo;
  private tmp: Lienzo;
  private snapIndex = -1;
  private grano: CanvasPattern | null = null;
  readonly duracion: number;
  readonly totalPasos: number;
  readonly totalCuadros: number;

  constructor(ctx: Ctx, fotos: Foto[], opciones: RecapOpciones) {
    this.ctx = ctx;
    this.fotos = fotos;
    this.op = opciones;
    this.snap = crearLienzo(ANCHO, ALTO);
    this.tmp = crearLienzo(ANCHO, ALTO);

    const azar = mulberry32(opciones.semilla);
    let previo = -1;
    this.recuadros = fotos.map(() => {
      let i = Math.floor(azar() * DESTINOS.length);
      if (i === previo) i = (i + 1 + Math.floor(azar() * (DESTINOS.length - 1))) % DESTINOS.length;
      previo = i;
      const angulo = azar() * Math.PI * 2;
      return {
        cx: DESTINOS[i][0] + (azar() - 0.5) * 0.06,
        cy: DESTINOS[i][1] + (azar() - 0.5) * 0.06,
        escala: 0.2 + azar() * 0.1,
        dx: Math.cos(angulo) * 0.03,
        dy: Math.sin(angulo) * 0.03,
        // A dónde apunta el zoom de entrada: casi siempre a la mitad de arriba (cielo, caras, letreros).
        fx: 0.3 + azar() * 0.4,
        fy: 0.25 + azar() * 0.3,
      };
    });

    let pasos = 0;
    this.finSegmento = fotos.map((_, i) => (pasos += opciones.pasosPorFoto + (i === 0 ? INTRO : 0)));
    this.totalPasos = pasos + OUTRO + CIERRE;
    this.totalCuadros = this.totalPasos * PASO;
    this.duracion = segundosDePasos(this.totalPasos);
    if (opciones.grano) this.grano = this.crearGrano();
  }

  private crearGrano() {
    const lado = 256;
    const lienzo = crearLienzo(lado, lado);
    const c = ctxDe(lienzo);
    const datos = c.createImageData(lado, lado);
    const azar = mulberry32(7);
    for (let i = 0; i < datos.data.length; i += 4) {
      const v = Math.floor(azar() * 255);
      datos.data[i] = v;
      datos.data[i + 1] = v;
      datos.data[i + 2] = v;
      datos.data[i + 3] = 255;
    }
    c.putImageData(datos, 0, 0);
    return this.ctx.createPattern(lienzo, 'repeat');
  }

  private inicioSegmento(i: number) {
    return i === 0 ? 0 : this.finSegmento[i - 1];
  }

  // Fondo y recuadro del segmento i en su paso local k (sin texto ni grano).
  private dibujarBase(ctx: Ctx, i: number, k: number, anterior: Lienzo | null) {
    const foto = this.fotos[i];
    const r = this.recuadros[i];
    const largo = this.finSegmento[i] - this.inicioSegmento(i);

    if (i === 0) {
      // La primera foto aparece enmarcada sobre papel y crece a saltos hasta llenar el cuadro.
      ctx.fillStyle = PAPEL;
      ctx.fillRect(0, 0, ANCHO, ALTO);
      const escala = lerp(0.6, 1, easeOut(clamp(k / (INTRO - 1))));
      const zoom = lerp(1.35, 1, clamp(k / (largo - 1)));
      const w = ANCHO * escala;
      const h = ALTO * escala;
      dibujarCover(ctx, foto, (ANCHO - w) / 2, (ALTO - h) / 2, w, h, zoom, r.fx, r.fy);
      return;
    }

    // La foto nueva entra cerrada sobre un punto y se abre paso a paso hasta verse completa.
    const zoom = lerp(ZOOM_ENTRADA, 1, clamp(k / (largo - 1)));
    dibujarCover(ctx, foto, 0, 0, ANCHO, ALTO, zoom, r.fx, r.fy);
    const velo = VELOS[k] ?? 0;
    if (velo > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${velo})`;
      ctx.fillRect(0, 0, ANCHO, ALTO);
    }
    if (!anterior) return;

    // El cuadro anterior se encoge a saltos hasta su orilla y luego sigue achicándose poco a poco.
    const encoge = Math.max(2, Math.min(6, Math.round(largo * 0.7)));
    const p = easeOut(clamp((k + 1) / encoge));
    const q = clamp((k + 1 - encoge) / Math.max(1, largo - encoge));
    const escala = lerp(1, r.escala, p) * (1 - 0.15 * q);
    const w = ANCHO * escala;
    const h = ALTO * escala;
    const cx = lerp(0.5, r.cx + r.dx * q, p) * ANCHO;
    const cy = lerp(0.5, r.cy + r.dy * q, p) * ALTO;

    ctx.save();
    ctx.shadowColor = `rgba(0, 0, 0, ${0.22 * p})`;
    ctx.shadowBlur = 20 * p;
    ctx.shadowOffsetY = 4 * p;
    ctx.drawImage(anterior, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
  }

  // Deja en `snap` el último cuadro del segmento k (para usarlo como recuadro del k+1).
  private asegurarSnapshot(k: number) {
    if (this.snapIndex > k) this.snapIndex = -1;
    while (this.snapIndex < k) {
      const i = this.snapIndex + 1;
      // El último paso que se vio en pantalla: así el recuadro es exactamente ese cuadro.
      const largo = this.finSegmento[i] - this.inicioSegmento(i);
      this.dibujarBase(ctxDe(this.tmp), i, largo - 1, i > 0 ? this.snap : null);
      [this.snap, this.tmp] = [this.tmp, this.snap];
      this.snapIndex = i;
    }
  }

  private dibujarTexto(alpha: number) {
    if (alpha <= 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `500 ${Math.round(ALTO * 0.062)}px "DM Sans", sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.shadowColor = 'rgba(0, 0, 0, .45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 2;
    const y = ALTO * 0.5;
    if (this.op.textoIzq.trim()) {
      ctx.textAlign = 'left';
      ctx.fillText(this.op.textoIzq.trim(), ANCHO * 0.055, y);
    }
    if (this.op.textoDer.trim()) {
      ctx.textAlign = 'right';
      ctx.fillText(this.op.textoDer.trim(), ANCHO * 0.945, y);
    }
    ctx.restore();
  }

  private dibujarGrano(cuadro: number) {
    if (!this.grano) return;
    const ctx = this.ctx;
    const azar = mulberry32(cuadro * 9973 + 1);
    ctx.save();
    ctx.globalAlpha = 0.09;
    ctx.globalCompositeOperation = 'overlay';
    ctx.translate(Math.floor(azar() * 256), Math.floor(azar() * 256));
    ctx.fillStyle = this.grano;
    ctx.fillRect(-256, -256, ANCHO + 256, ALTO + 256);
    ctx.restore();
  }

  // La tarjeta Bruuk entra de golpe, como un corte más.
  private dibujarCierre() {
    const ctx = this.ctx;
    ctx.fillStyle = PAPEL;
    ctx.fillRect(0, 0, ANCHO, ALTO);
    const logo = this.op.logo;
    const anchoLogo = 520;
    const altoLogo = anchoLogo * (120 / 375);
    if (logo) ctx.drawImage(logo, (ANCHO - anchoLogo) / 2, ALTO * 0.5 - altoLogo - 14, anchoLogo, altoLogo);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = VIOLETA_PROFUNDO;
    ctx.font = '800 44px Outfit, sans-serif';
    ctx.fillText('HAZ EL TUYO EN BRUUK.SPACE/RECAP', ANCHO / 2, ALTO * 0.5 + 36);
    ctx.fillStyle = MUTED;
    ctx.font = '800 28px Outfit, sans-serif';
    ctx.fillText('MENOS PANTALLA · MÁS MUNDO', ANCHO / 2, ALTO * 0.5 + 106);
    ctx.restore();
  }

  // Dibuja el cuadro n. Es rápido si se avanza en orden; al regresar, reconstruye desde el inicio.
  dibujar(cuadro: number) {
    const paso = Math.floor(cuadro / PASO); // entre saltos los cuadros se repiten (sólo cambia el grano)
    const ctx = this.ctx;
    const n = this.fotos.length;
    const finFotos = this.finSegmento[n - 1];

    if (paso >= finFotos + OUTRO) {
      this.dibujarCierre();
      return;
    }

    if (paso >= finFotos) {
      // Outro: el cuadro completo se encoge a saltos sobre papel y el texto se despide.
      this.asegurarSnapshot(n - 1);
      const k = paso - finFotos;
      const escala = lerp(1, 0.58, easeOut(clamp((k + 1) / (OUTRO - 1))));
      const w = ANCHO * escala;
      const h = ALTO * escala;
      ctx.fillStyle = PAPEL;
      ctx.fillRect(0, 0, ANCHO, ALTO);
      ctx.drawImage(this.snap, (ANCHO - w) / 2, (ALTO - h) / 2, w, h);
      this.dibujarTexto(1 - (k + 1) / OUTRO);
      this.dibujarGrano(cuadro);
      return;
    }

    let i = 0;
    while (i < n - 1 && paso >= this.finSegmento[i]) i++;
    if (i > 0) this.asegurarSnapshot(i - 1);
    this.dibujarBase(ctx, i, paso - this.inicioSegmento(i), i > 0 ? this.snap : null);
    this.dibujarTexto(i === 0 && paso < 2 ? 0 : 1);
    this.dibujarGrano(cuadro);
  }
}

export async function prepararFuentes() {
  await Promise.all(
    ['500 67px "DM Sans"', '800 44px Outfit'].map((font) => document.fonts?.load(font).catch(() => undefined)),
  );
}
