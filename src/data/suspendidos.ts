/* ============================================================
   Spots suspendidos: se ocultan en todo el sitio (feed, inicio,
   ruleta y /api/spots) sin borrarlos de Firestore ni del JSON.
   Su reseña se siente genérica: sin detalles concretos de qué pedir
   o con avisos de "pocas reseñas" u "opiniones irregulares".
   Para reactivar uno, borra su id de esta lista.
   ============================================================ */
export const SPOTS_SUSPENDIDOS = new Set<string>([
  'spot_011', // Kalido Café
  'spot_012', // Ventura Café
  'spot_020', // Casa Emergente
  'spot_024', // RUFUS.rest
  'spot_029', // Zarco Cafetería
  'spot_032', // Panopia café
  'spot_035', // OBRERO.
  'spot_039', // Café Casa Independencia
  'spot_040', // Membrillo Cocina
  'spot_042', // Lince Café Bar
  'spot_043', // Palomanegra Café Bar
  'spot_045', // ÂNDRA
  'spot_046', // Rayo Café
  'spot_047', // KONA
  'spot_049', // Plantada café
  'spot_050', // Biolento_
  'spot_101', // La Rechingada
  'spot_103', // ANIDA
  'spot_115', // ZAMGÜIS
  'spot_116', // Momotabi Ramen House
  'spot_118', // Pollitos Kiki
  'spot_121', // THE NORMAL GDL
  'spot_122', // lady lee - rooftop
  'spot_123', // Pardo Club
  'spot_124', // Tito Club
  'spot_125', // Sauna Disco
  'spot_130', // Espuma Bar
]);

export const spotVisible = (spot: { id: string }) => !SPOTS_SUSPENDIDOS.has(spot.id);
