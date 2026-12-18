/* ============================================================
   Clubes de Bruuk (Eventos y clubes). Los usa la página y
   /api/event-join para validar el registro.
   ⚠️ Datos de ejemplo: confirma cuándo, dónde, cupo y costo
   antes de anunciarlo. Cambiarlos aquí actualiza todo el sitio.
   ============================================================ */

export type ClubEstado = 'abierto' | 'lleno' | 'pronto';

export type Club = {
  slug: string;
  nombre: string;
  // Palabra grande del título (CLUB DE / CINE)
  titulo: [string, string];
  kicker: string;
  lema: string;
  descripcion: string;
  comoFunciona: { titulo: string; texto: string }[];
  cuando: string;
  donde: string;
  cupo: number;
  costo: string;
  estado: ClubEstado;
  // Pregunta del comentario del registro
  pregunta: string;
  acento: string;
};

export const CLUBES: Club[] = [
  {
    slug: 'cine',
    nombre: 'Club de cine Bruuk',
    titulo: ['CLUB DE', 'CINE.'],
    kicker: '/ CLUB 001 · GUADALAJARA',
    lema: 'Vemos una película juntos y platicamos después.',
    descripcion:
      'Una vez al mes elegimos una película, la vemos en pantalla grande y nos quedamos a platicarla en persona. Sin celulares durante la función, sin saber de cine: sólo ganas de ver algo bueno con gente nueva.',
    comoFunciona: [
      { titulo: 'Te registras', texto: 'Llenas el formulario. Revisamos que seas persona real.' },
      { titulo: 'Te escribimos', texto: 'Por WhatsApp te mandamos la película, la sede y la hora.' },
      { titulo: 'Vemos y platicamos', texto: 'Función sin pantallas y plática después. Grupos chicos.' },
    ],
    // ⚠️ Por confirmar
    cuando: 'Una vez al mes',
    donde: 'Sede por anunciar · GDL',
    cupo: 20,
    costo: 'Gratis',
    estado: 'abierto',
    pregunta: '¿Por qué crees que un club de cine es buena idea? ¿Alguna sugerencia o película?',
    acento: '#8b7cf6',
  },
];

export const CLUBES_POR_SLUG = new Map(CLUBES.map((club) => [club.slug, club]));

// Reglas del registro (las mismas en el formulario y en la API)
export const EDAD_MIN = 16;
export const EDAD_MAX = 99;
export const COMENTARIO_MIN = 10;
export const COMENTARIO_MAX = 600;
// 10 dígitos de México; acepta +52 o 52 adelante, espacios y guiones.
export const limpiarWhatsapp = (valor: string) => valor.replace(/[\s()-]/g, '').replace(/^\+?52(?=\d{10}$)/, '');
export const whatsappValido = (valor: string) => /^\d{10}$/.test(limpiarWhatsapp(valor));
export const limpiarInstagram = (valor: string) => valor.trim().replace(/^@/, '').toLowerCase();
export const instagramValido = (valor: string) => /^[a-z0-9._]{1,30}$/.test(limpiarInstagram(valor));
