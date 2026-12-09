export type Punto = { x: number; y: number };

// Curva suave entre los puntos: cada tramo baja en vertical y gira hacia el siguiente, como un camino.
export function trazo(puntos: Punto[]) {
  return puntos.reduce((d, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = puntos[i - 1];
    const medio = (p.y - prev.y) / 2;
    return `${d} C ${prev.x} ${prev.y + medio}, ${p.x} ${p.y - medio}, ${p.x} ${p.y}`;
  }, '');
}
