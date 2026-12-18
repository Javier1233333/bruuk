import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { BruukLogo } from '../components/BruukLogo';

export const cargarImagen = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });

// El logo es un SVG blanco: aquí se pinta del color que pida el lienzo.
export async function logoComoImagen(ancho: number, color: string) {
  const container = document.createElement('div');
  const root = createRoot(container);
  flushSync(() => root.render(createElement(BruukLogo, { width: ancho, height: ancho * (120 / 375) })));
  const svg = container.innerHTML.replaceAll('#ffffff', color);
  root.unmount();
  return cargarImagen(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
}

// Comparte el archivo con la hoja del sistema (Instagram, WhatsApp…); si no se puede, lo descarga.
export async function compartirArchivo(blob: Blob, nombre: string, texto: string) {
  const file = new File([blob], nombre, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: texto });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      throw error;
    }
    return;
  }
  descargarArchivo(blob, nombre);
}

export function descargarArchivo(blob: Blob, nombre: string) {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: nombre });
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ¿La hoja del sistema acepta este archivo? (en móviles sí; en casi todas las computadoras no).
export function puedeCompartirArchivo(file: File) {
  try {
    return typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] }) === true;
  } catch {
    return false;
  }
}

export type ResultadoCompartir = 'compartido' | 'cancelado' | 'bloqueado' | 'copiado' | 'fallido';

// Comparte sólo el archivo, sin texto: en iPhone el texto esconde "Guardar video"
// y hace que Instagram reciba el texto en vez del video.
// Hay que llamarla directo desde el toque (sin await antes) o el teléfono la bloquea.
export async function compartirSoloArchivo(file: File): Promise<ResultadoCompartir> {
  try {
    await navigator.share({ files: [file] });
    return 'compartido';
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'cancelado';
    if (error instanceof DOMException && error.name === 'NotAllowedError') return 'bloqueado';
    return 'fallido';
  }
}

// Comparte un link con la hoja del sistema; en computadora lo copia.
export async function compartirLink(url: string, texto: string): Promise<ResultadoCompartir> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ url, text: texto });
      return 'compartido';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelado';
    }
  }
  try {
    await navigator.clipboard.writeText(`${texto} ${url}`);
    return 'copiado';
  } catch {
    return 'fallido';
  }
}
