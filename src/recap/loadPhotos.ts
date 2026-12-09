import { ALTO, ANCHO } from './renderer';

// Abre las fotos elegidas sólo en memoria (ImageBitmap): nada se sube ni se guarda.
export const MAX_FOTOS = 30;
export const MIN_FOTOS = 4;
const MINI = 200;

export type FotoRecap = {
  id: string;
  nombre: string;
  bitmap: ImageBitmap;
  mini: string; // object URL de una miniatura JPEG para la tira
};

async function decodificar(file: File) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // Safari viejo no acepta opciones: se intenta con una <img>, que ya respeta la orientación EXIF.
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return await createImageBitmap(img);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

// El video siempre muestra la foto recortada al centro en 4:3, así que se guarda ya recortada
// y del tamaño del video: con 30 fotos el teléfono no se queda sin memoria.
async function recortar(bitmap: ImageBitmap) {
  const proporcion = ANCHO / ALTO;
  const sw = Math.min(bitmap.width, bitmap.height * proporcion);
  const sh = sw / proporcion;
  const w = Math.round(Math.min(ANCHO, sw));
  const h = Math.round(w / proporcion);
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = canvas.getContext('2d');
  if (!ctx) return bitmap;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, (bitmap.width - sw) / 2, (bitmap.height - sh) / 2, sw, sh, 0, 0, w, h);
  const recortada = await createImageBitmap(canvas);
  bitmap.close();
  return recortada;
}

async function miniatura(bitmap: ImageBitmap) {
  const escala = MINI / Math.min(bitmap.width, bitmap.height);
  const w = Math.round(bitmap.width * escala);
  const h = Math.round(bitmap.height * escala);
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
  return blob ? URL.createObjectURL(blob) : '';
}

let contador = 0;

export async function cargarFotos(files: File[]) {
  const fotos: FotoRecap[] = [];
  const fallidas: string[] = [];
  // Una por una para no llenar la memoria del teléfono con varias fotos grandes a la vez.
  for (const file of files) {
    try {
      const bitmap = await recortar(await decodificar(file));
      fotos.push({ id: `f${Date.now()}-${contador++}`, nombre: file.name, bitmap, mini: await miniatura(bitmap) });
    } catch {
      fallidas.push(file.name);
    }
  }
  return { fotos, fallidas };
}

export function liberarFoto(foto: FotoRecap) {
  foto.bitmap.close();
  if (foto.mini) URL.revokeObjectURL(foto.mini);
}
