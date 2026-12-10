import { useEffect, useState } from 'react';

// Lo que falta para que se acabe el 2026, en la hora del teléfono de cada quien.
const FIN_DE_ANO = new Date(2027, 0, 1).getTime();

function calcular(ahora: number) {
  const resto = Math.max(0, FIN_DE_ANO - ahora);
  const s = Math.floor(resto / 1000);
  return {
    dias: Math.floor(s / 86400),
    horas: Math.floor((s % 86400) / 3600),
    minutos: Math.floor((s % 3600) / 60),
    segundos: s % 60,
    terminado: resto === 0,
  };
}

export function useCuentaRegresiva() {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return calcular(ahora);
}

export const anoTerminado = () => Date.now() >= FIN_DE_ANO;
