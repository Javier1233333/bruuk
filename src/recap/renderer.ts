// Motor del recap "my 2026 · in pictures": el "zoom infinito" del trend, igual que se hace en Premiere.
//  1. Cada foto se "hornea" con la anterior encajada en una miniatura (comp_i = foto i + comp_{i-1}).
//  2. Una cámara se aleja: arranca con la miniatura llenando la pantalla (se ve la foto anterior completa)
//     y termina con la foto nueva entera. La foto y su miniatura se mueven juntas.
//  3. Todo va a saltos (~6.7 por segundo), como el efecto de posterizar tiempo.
// Todo se dibuja en un canvas del navegador: las fotos nunca salen del teléfono.

export const ANCHO = 1440;
export const ALTO = 1080;
export const FPS = 30;

const PAPEL = '#f7f6ff';
const VIOLETA_PROFUNDO = '#6557d8';
const MUTED = '#8a879b';

// Un salto dura 4.5 cuadros (alterna 4 y 5 a 30 fps): lo que medimos en los videos del trend.
const CUADROS_POR_SALTO = 4.5;
const INICIO = 4; // la primera foto completa
const ZOOM = 8; // saltos que tarda la cámara en alejarse
const PAUSA = 1; // salto quieto con la foto completa
const POR_FOTO = ZOOM + PAUSA;
const PAUSA_FINAL = 2;
const CIERRE = 8; // tarjeta Bruuk
const ESCALA_FINAL = 0.62; // el último cuadro queda así sobre papel

const totalSaltos = (fotos: number) => INICIO + (fotos - 1) * POR_FOTO + ZOOM + PAUSA_FINAL + CIERRE;
export const duracionRecap = (fotos: number) => (fotos ? (totalSaltos(fotos) * CUADROS_POR_SALTO) / FPS : 0);

export type RecapOpciones = {
  textoIzq: string;
  textoDer: string;
  semilla: number;
  logo: CanvasImageSource | null;
};

type Lienzo = HTMLCanvasElement | OffscreenCanvas;
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type Foto = ImageBitmap | HTMLImageElement | HTMLCanvasElement;
type Ranura = { x: number; y: number; s: number }; // esquina superior izquierda (px) y escala

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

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

// Como object-fit: cover dentro del rect (x, y, w, h).
function dibujarCover(ctx: Ctx, foto: Foto | Lienzo, x: number, y: number, w: number, h: number) {
  const { w: iw, h: ih } = tamanoDe(foto as Foto);
  const escala = Math.max(w / iw, h / ih);
  const sw = w / escala;
  const sh = h / escala;
  ctx.drawImage(foto, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

// Cuánto se ha alejado la cámara en el salto k (0…ZOOM-1): casi parejo, con un final suave.
function avance(k: number) {
  const u = clamp((k + 1) / ZOOM);
  return 0.5 * u + 0.5 * (1 - (1 - u) ** 2);
}

// La cámara: cuando e = 0 la ranura llena la pantalla; cuando e = 1 el cuadro se ve completo.
// Es un zoom alrededor del punto fijo P = R / (1 − s), así la ranura cae exacta en su lugar.
function camara(r: Ranura, e: number) {
  const z = r.s ** -(1 - e);
  const px = r.x / (1 - r.s);
  const py = r.y / (1 - r.s);
  const fondo = { x: px * (1 - z), y: py * (1 - z), w: ANCHO * z, h: ALTO * z };
  const ranura = { x: px + (r.x - px) * z, y: py + (r.y - py) * z, w: ANCHO * r.s * z, h: ALTO * r.s * z };
  return { fondo, ranura };
}

export class RecapRenderer {
  private readonly ctx: Ctx;
  private readonly fotos: Foto[];
  private readonly op: RecapOpciones;
  private readonly ranuras: Ranura[];
  private readonly ranuraFinal: Ranura;
  private comp: Lienzo; // comp_{compIndex}: la foto con toda la cadena de miniaturas horneada
  private tmp: Lienzo;
  private compIndex = -1;
  readonly totalCuadros: number;
  readonly duracion: number;

  constructor(ctx: Ctx, fotos: Foto[], opciones: RecapOpciones) {
    this.ctx = ctx;
    this.fotos = fotos;
    this.op = opciones;
    this.comp = crearLienzo(ANCHO, ALTO);
    this.tmp = crearLienzo(ANCHO, ALTO);

    // Miniaturas de tamaño y lugar distintos, sin repetir esquina dos veces seguidas.
    const azar = mulberry32(opciones.semilla);
    const margen = 0.04;
    let esquinaPrevia = -1;
    this.ranuras = fotos.map(() => {
      const s = 0.2 + azar() * 0.3;
      let esquina = Math.floor(azar() * 4);
      if (esquina === esquinaPrevia) esquina = (esquina + 1 + Math.floor(azar() * 3)) % 4;
      esquinaPrevia = esquina;
      const libreX = 1 - s - margen * 2;
      const libreY = 1 - s - margen * 2;
      // Cada esquina ocupa su mitad del espacio libre; dentro de ella la posición es al azar.
      const fx = (esquina % 2 === 0 ? 0 : 0.5) + azar() * 0.5;
      const fy = (esquina < 2 ? 0 : 0.5) + azar() * 0.5;
      return { x: (margen + fx * libreX) * ANCHO, y: (margen + fy * libreY) * ALTO, s };
    });
    this.ranuraFinal = { x: ((1 - ESCALA_FINAL) / 2) * ANCHO, y: ((1 - ESCALA_FINAL) / 2) * ALTO, s: ESCALA_FINAL };

    this.totalCuadros = Math.ceil(totalSaltos(fotos.length) * CUADROS_POR_SALTO);
    this.duracion = this.totalCuadros / FPS;
  }

  // Deja en `comp` el cuadro horneado de la foto i (foto i con comp_{i-1} en su miniatura).
  private asegurarComp(i: number) {
    if (this.compIndex > i) this.compIndex = -1;
    while (this.compIndex < i) {
      const j = this.compIndex + 1;
      const c = ctxDe(this.tmp);
      dibujarCover(c, this.fotos[j], 0, 0, ANCHO, ALTO);
      if (j > 0) {
        const r = this.ranuras[j];
        c.drawImage(this.comp, r.x, r.y, ANCHO * r.s, ALTO * r.s);
      }
      [this.comp, this.tmp] = [this.tmp, this.comp];
      this.compIndex = j;
    }
  }

  private dibujarTexto(alpha: number) {
    if (alpha <= 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `400 ${Math.round(ALTO * 0.062)}px "DM Sans", sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.shadowColor = 'rgba(0, 0, 0, .35)';
    ctx.shadowBlur = 14;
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
    const salto = Math.floor(cuadro / CUADROS_POR_SALTO); // entre saltos los cuadros se repiten
    const ctx = this.ctx;
    const n = this.fotos.length;
    const finFotos = INICIO + (n - 1) * POR_FOTO;

    if (salto < INICIO) {
      dibujarCover(ctx, this.fotos[0], 0, 0, ANCHO, ALTO);
      this.dibujarTexto(1);
      return;
    }

    if (salto < finFotos) {
      // La cámara se aleja de la foto i-1 hasta ver completa la foto i.
      const i = 1 + Math.floor((salto - INICIO) / POR_FOTO);
      const k = (salto - INICIO) % POR_FOTO;
      this.asegurarComp(i - 1);
      const { fondo, ranura } = camara(this.ranuras[i], k < ZOOM ? avance(k) : 1);
      dibujarCover(ctx, this.fotos[i], fondo.x, fondo.y, fondo.w, fondo.h);
      ctx.drawImage(this.comp, ranura.x, ranura.y, ranura.w, ranura.h);
      this.dibujarTexto(1);
      return;
    }

    const k = salto - finFotos;
    if (k < ZOOM + PAUSA_FINAL) {
      // Final: la misma cámara se aleja hasta dejar todo el recap en un marco sobre papel.
      this.asegurarComp(n - 1);
      const e = k < ZOOM ? avance(k) : 1;
      const { fondo, ranura } = camara(this.ranuraFinal, e);
      ctx.fillStyle = PAPEL;
      ctx.fillRect(fondo.x, fondo.y, fondo.w, fondo.h);
      ctx.drawImage(this.comp, ranura.x, ranura.y, ranura.w, ranura.h);
      this.dibujarTexto(1 - e);
      return;
    }

    this.dibujarCierre();
  }
}

export async function prepararFuentes() {
  await Promise.all(
    ['400 67px "DM Sans"', '800 44px Outfit'].map((font) => document.fonts?.load(font).catch(() => undefined)),
  );
}
