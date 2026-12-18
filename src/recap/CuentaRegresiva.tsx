import { useCuentaRegresiva } from './cuenta';
import './CuentaRegresiva.css';

const dos = (n: number) => String(n).padStart(2, '0');

type Variante = 'grande' | 'pill' | 'linea';

export function CuentaRegresiva({ variante, className = '' }: { variante: Variante; className?: string }) {
  const { dias, horas, minutos, segundos, terminado } = useCuentaRegresiva();
  const etiqueta = terminado
    ? 'Se acabó el 2026'
    : `Faltan ${dias} días, ${horas} horas, ${minutos} minutos y ${segundos} segundos para que se acabe el 2026`;

  if (terminado) {
    return <span className={`cuenta cuenta-${variante} is-fin ${className}`}>¡Feliz 2027! Aún puedes hacer tu recap</span>;
  }

  if (variante === 'grande') {
    const casillas = [
      [dias, 'DÍAS'],
      [horas, 'HRS'],
      [minutos, 'MIN'],
      [segundos, 'SEG'],
    ] as const;
    return (
      <div className={`cuenta cuenta-grande ${className}`} role="timer" aria-live="off" aria-label={etiqueta}>
        {casillas.map(([valor, nombre]) => (
          <span key={nombre} className="cuenta-casilla" aria-hidden="true">
            <strong>{nombre === 'DÍAS' ? valor : dos(valor)}</strong>
            <small>{nombre}</small>
          </span>
        ))}
      </div>
    );
  }

  return (
    <span className={`cuenta cuenta-${variante} ${className}`} role="timer" aria-live="off" aria-label={etiqueta}>
      <span aria-hidden="true">{dias}d {dos(horas)}:{dos(minutos)}:{dos(segundos)}</span>
    </span>
  );
}
