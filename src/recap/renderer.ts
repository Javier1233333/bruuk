// Motor del recap "my 2026 · in pictures": cada foto llena el cuadro con un zoom lento hacia afuera y,
// al cambiar, TODO el cuadro anterior (con sus recuadros adentro) se encoge a un recuadro y se va a una
// orilla encima de la foto nueva. Así se arma la recursión "foto dentro de foto dentro de foto".
// Todo se dibuja en un canvas del navegador: las fotos nunca salen del teléfono.

export const ANCHO = 1440;
export const ALTO = 1080;
export const FPS = 30;

const PAPEL = '#f7f6ff';
const VIOLETA_PROFUNDO = '#6557d8';
const MUTED = '#8a879b';

const INTRO = 0.9; // la primera foto crece desde un marco sobre papel
const OUTRO = 0.9; // el último cuadro se encoge sobre papel
const CIERRE = 1.2; // tarjeta Bruuk

export const duracionRecap = (fotos: number, segundosPorFoto: number) =>
  fotos ? INTRO + fotos * segundosPorFoto + OUTRO + CIERRE : 0;

export type RecapOpciones = {
  segundosPorFoto: number;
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
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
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

// Como object-fit: cover, con un zoom extra centrado.
function dibujarCover(ctx: Ctx, foto: Foto, x: number, y: number, w: number, h: number, zoom: number) {
  const { w: iw, h: ih } = tamanoDe(foto);
  const escala = Math.max(w / iw, h / ih) * zoom;
  const sw = w / escala;
  const sh = h / escala;
  ctx.drawImage(foto, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

// Hacia dónde se va cada recuadro: esquinas y orillas de arriba/abajo (a media altura va el texto).
const DESTINOS = [
  [0.2, 0.22], [0.8, 0.22], [0.2, 0.78], [0.8, 0.78],
  [0.5, 0.2], [0.5, 0.8], [0.34, 0.26], [0.66, 0.74], [0.66, 0.26], [0.34, 0.74],
] as const;

type Recuadro = { cx: number; cy: number; escala: number; dx: number; dy: number };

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
        escala: 0.18 + azar() * 0.08,
        dx: Math.cos(angulo) * 0.025,
        dy: Math.sin(angulo) * 0.025,
      };
    });

    let t = 0;
    this.finSegmento = fotos.map((_, i) => (t += opciones.segundosPorFoto + (i === 0 ? INTRO : 0)));
    this.duracion = t + OUTRO + CIERRE;
    this.totalCuadros = Math.round(this.duracion * FPS);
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

  // Fondo y recuadro del segmento i en su tiempo local t (sin texto ni grano).
  private dibujarBase(ctx: Ctx, i: number, t: number, anterior: Lienzo | null) {
    const foto = this.fotos[i];
    const largo = this.finSegmento[i] - this.inicioSegmento(i);
    const zoom = lerp(1.2, 1, easeOut(clamp(t / largo)));

    if (i === 0) {
      ctx.fillStyle = PAPEL;
      ctx.fillRect(0, 0, ANCHO, ALTO);
      // La primera foto aparece enmarcada sobre papel y crece hasta llenar el cuadro.
      const p = easeInOut(clamp((t - 0.25) / (INTRO - 0.25)));
      const escala = lerp(0.68, 1, p);
      const w = ANCHO * escala;
      const h = ALTO * escala;
      dibujarCover(ctx, foto, (ANCHO - w) / 2, (ALTO - h) / 2, w, h, zoom);
      return;
    }

    dibujarCover(ctx, foto, 0, 0, ANCHO, ALTO, zoom);
    // Entra un poco lavada, como película recién expuesta.
    const velo = 0.32 * (1 - clamp(t / 0.2));
    if (velo > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${velo})`;
      ctx.fillRect(0, 0, ANCHO, ALTO);
    }
    if (!anterior) return;

    const r = this.recuadros[i];
    const transicion = clamp(largo * 0.5, 0.26, 0.45);
    const p = easeInOut(clamp(t / transicion));
    const q = clamp((t - transicion) / Math.max(0.01, largo - transicion));
    const escala = lerp(1, r.escala, p) * (1 - 0.1 * q);
    const w = ANCHO * escala;
    const h = ALTO * escala;
    const cx = lerp(0.5, r.cx + r.dx * q, p) * ANCHO;
    const cy = lerp(0.5, r.cy + r.dy * q, p) * ALTO;
    const x = cx - w / 2;
    const y = cy - h / 2;

    ctx.save();
    ctx.shadowColor = `rgba(0, 0, 0, ${0.28 * p})`;
    ctx.shadowBlur = 24 * p;
    ctx.shadowOffsetY = 6 * p;
    ctx.drawImage(anterior, x, y, w, h);
    ctx.restore();
  }

  // Deja en `snap` el último cuadro del segmento k (para usarlo como recuadro del k+1).
  private asegurarSnapshot(k: number) {
    if (this.snapIndex > k) this.snapIndex = -1;
    while (this.snapIndex < k) {
      const i = this.snapIndex + 1;
      const largo = this.finSegmento[i] - this.inicioSegmento(i);
      this.dibujarBase(ctxDe(this.tmp), i, largo, i > 0 ? this.snap : null);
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

  private dibujarCierre(t: number) {
    const ctx = this.ctx;
    ctx.fillStyle = PAPEL;
    ctx.fillRect(0, 0, ANCHO, ALTO);
    const p = easeOut(clamp(t / 0.45));
    ctx.save();
    ctx.globalAlpha = p;
    ctx.translate(0, (1 - p) * 18);
    const logo = this.op.logo;
    const anchoLogo = 520;
    const altoLogo = anchoLogo * (120 / 375);
    if (logo) ctx.drawImage(logo, (ANCHO - anchoLogo) / 2, ALTO * 0.5 - altoLogo - 14, anchoLogo, altoLogo);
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
    const t = cuadro / FPS;
    const ctx = this.ctx;
    const n = this.fotos.length;
    const finFotos = this.finSegmento[n - 1];

    if (t >= finFotos + OUTRO) {
      this.dibujarCierre(t - finFotos - OUTRO);
      return;
    }

    if (t >= finFotos) {
      // Outro: el cuadro completo se encoge sobre papel y el texto se despide.
      this.asegurarSnapshot(n - 1);
      const p = easeInOut(clamp((t - finFotos) / (OUTRO * 0.8)));
      const escala = lerp(1, 0.64, p);
      const w = ANCHO * escala;
      const h = ALTO * escala;
      ctx.fillStyle = PAPEL;
      ctx.fillRect(0, 0, ANCHO, ALTO);
      ctx.save();
      ctx.globalAlpha = 1 - clamp((t - finFotos - OUTRO * 0.6) / (OUTRO * 0.4));
      ctx.drawImage(this.snap, (ANCHO - w) / 2, (ALTO - h) / 2, w, h);
      ctx.restore();
      this.dibujarTexto(1 - p);
      this.dibujarGrano(cuadro);
      return;
    }

    let i = 0;
    while (i < n - 1 && t >= this.finSegmento[i]) i++;
    if (i > 0) this.asegurarSnapshot(i - 1);
    this.dibujarBase(ctx, i, t - this.inicioSegmento(i), i > 0 ? this.snap : null);
    this.dibujarTexto(i === 0 ? easeOut(clamp((t - 0.2) / 0.5)) : 1);
    this.dibujarGrano(cuadro);
  }
}

export async function prepararFuentes() {
  await Promise.all(
    ['500 67px "DM Sans"', '800 44px Outfit'].map((font) => document.fonts?.load(font).catch(() => undefined)),
  );
}
