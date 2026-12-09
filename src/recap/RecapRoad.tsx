import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { trazo, type Punto } from '../momentos/camino';
import { desvioDe, flotacionDe, formaDe } from '../momentos/orbita';
import type { FotoRecap } from './loadPhotos';

// Las fotos del recap sobre el camino de Momentos: círculos hechos a mano que flotan,
// alternando de lado. De arriba a abajo es el orden del video.

const MARGEN = 16;
const CABEZA = 64;

type Props = {
  fotos: FotoRecap[];
  puedeAgregar: boolean;
  cargando: boolean;
  onAgregar: () => void;
  onMover: (index: number, delta: number) => void;
  onQuitar: (foto: FotoRecap) => void;
};

export function RecapRoad({ fotos, puedeAgregar, cargando, onAgregar, onMover, onQuitar }: Props) {
  const contenedor = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(0);

  useLayoutEffect(() => {
    const el = contenedor.current;
    if (!el) return;
    const observer = new ResizeObserver(([entrada]) => setAncho(Math.round(entrada.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { nodos, puntos, alto, cabeza } = useMemo(() => {
    const tamano = Math.round(112 * (ancho < 360 ? 0.88 : 1));
    const cabeza = { x: ancho / 2, y: 20 + CABEZA / 2 };
    const puntos: Punto[] = [cabeza];
    let cursor = cabeza.y + CABEZA / 2 + 12;
    const nodos: { foto: FotoRecap; index: number; lado: 'izq' | 'der'; x: number; y: number; tamano: number }[] = [];
    fotos.forEach((foto, index) => {
      const lado = index % 2 === 0 ? 'izq' : 'der';
      const desvio = Math.abs(desvioDe(foto.id));
      const x = lado === 'izq' ? MARGEN + 6 + desvio + tamano / 2 : ancho - MARGEN - 6 - desvio - tamano / 2;
      // Lados alternos: el siguiente círculo sube un poco junto al anterior, como en Momentos.
      const y = cursor + 28 - (index > 0 ? tamano * 0.3 : 0) + tamano / 2;
      puntos.push({ x, y });
      nodos.push({ foto, index, lado, x, y, tamano });
      cursor = y + tamano / 2;
    });
    const final = { x: ancho / 2, y: cursor + 70 };
    puntos.push(final);
    return { nodos, puntos, alto: final.y + 70, cabeza };
  }, [fotos, ancho]);

  const final = puntos[puntos.length - 1];

  return (
    <div ref={contenedor} className="momentos-road recap-road" style={{ height: ancho ? alto : 0 }}>
      {ancho > 0 && (
        <>
          <svg className="momentos-road-path" width={ancho} height={alto} aria-hidden="true">
            <path d={trazo(puntos)} />
            <circle cx={final.x} cy={final.y} r={5} />
          </svg>

          <button
            type="button"
            className="momentos-road-nuevo"
            style={{ left: cabeza.x - CABEZA / 2, top: cabeza.y - CABEZA / 2 }}
            onClick={onAgregar}
            disabled={!puedeAgregar || cargando}
          >
            <i><Plus size={24} strokeWidth={2} aria-hidden="true" /></i>
            <span>{cargando ? 'Abriendo fotos…' : puedeAgregar ? 'Agregar fotos' : 'Ya son 30'}</span>
          </button>

          <ol className="momentos-road-list">
            {nodos.map(({ foto, index, lado, x, y, tamano }) => {
              const flotacion = flotacionDe(foto.id);
              const numero = String(index + 1).padStart(2, '0');
              const style: CSSProperties = lado === 'izq'
                ? { top: y - tamano / 2, left: x - tamano / 2, right: 8, height: tamano }
                : { top: y - tamano / 2, left: 8, right: ancho - x - tamano / 2, height: tamano };
              return (
                <li key={foto.id} className={`momento-nodo recap-nodo is-${lado}`} style={style}>
                  <span className="momento-nodo-flota" style={{ '--flota-dur': flotacion.duracion, '--flota-delay': flotacion.retraso } as CSSProperties}>
                    <span className="momento-circulo" style={{ width: tamano, height: tamano, borderRadius: formaDe(foto.id) }}>
                      <img src={foto.mini} alt={`Foto ${index + 1}`} draggable={false} />
                    </span>
                  </span>
                  <span className="momento-nodo-cedula">
                    <small>FOTO {numero}{index === 0 && <i> · ABRE</i>}{index === fotos.length - 1 && index > 0 && <i> · CIERRA</i>}</small>
                    <span className="recap-nodo-acciones">
                      <button type="button" onClick={() => onMover(index, -1)} disabled={index === 0} aria-label={`Subir foto ${numero}`}><ArrowUp size={16} /></button>
                      <button type="button" onClick={() => onMover(index, 1)} disabled={index === fotos.length - 1} aria-label={`Bajar foto ${numero}`}><ArrowDown size={16} /></button>
                      <button type="button" className="is-quitar" onClick={() => onQuitar(foto)} aria-label={`Quitar foto ${numero}`}><X size={16} /></button>
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>

          <p className="momentos-road-fin" style={{ top: alto - 50 }}>Aquí termina tu 2026 · sigue la tarjeta BRUUK</p>
        </>
      )}
    </div>
  );
}
