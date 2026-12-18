import { useMemo } from 'react';
import spotsData from '../data/spots.json';
import { spotVisible } from '../data/suspendidos';
import { createCollectionHook } from './useCollection';

// Forma común de un spot; cada página castea a su propio tipo.
export type SpotRecord = (typeof spotsData)[number] & Record<string, unknown>;

// Spots desde /api/spots (Firestore, editables en /admin/spots); respaldo: src/data/spots.json.
const useSpotsCrudos = createCollectionHook<SpotRecord>('/api/spots', spotsData as SpotRecord[]);

// Sin los suspendidos (src/data/suspendidos.ts), venga de la API o del respaldo.
export function useSpots() {
  const spots = useSpotsCrudos();
  return useMemo(() => spots.filter(spotVisible), [spots]);
}
