/* ============================================================
   Guía de cine Bruuk (micrositio cine.bruuk.space).
   Fechas de estreno en México, revisadas el 26 de diciembre de 2026.
   poster es el link fijo de la imagen (o una ruta de /public); sin él
   sale el poster tipográfico. Cambiar algo aquí actualiza la página.
   ============================================================ */

export type TipoEstreno = 'g' | 'p';

export type Estreno = {
  fecha: string; // AAAA-MM-DD
  titulo: string;
  poster?: string;
  detalle: string;
  tipo: TipoEstreno; // g = gran estreno, p = temporada de premios
  nota?: string;
};

export type Nominada = {
  titulo: string;
  poster?: string;
  donde: string;
  nominaciones: string;
};

export const ESTRENOS: Estreno[] = [
  { fecha: '2026-12-31', titulo: 'Angry Birds 3: La película', detalle: 'Animación. Red se enfrenta a la paternidad.', tipo: 'g', nota: 'Algunas carteleras la ponen el 1 de enero.' },
  { fecha: '2027-01-01', titulo: 'Licántropo', detalle: 'Terror de Robert Eggers, con Aaron Taylor-Johnson, Willem Dafoe y Lily-Rose Depp.', tipo: 'g', nota: 'También la verás como Werwulf. Cinalis la pone el 31 de diciembre.' },
  { fecha: '2027-01-14', titulo: 'La bola negra', detalle: 'Drama de Javier Calvo y Javier Ambrossi. Siete nominaciones al Globo de Oro. Después llega a Netflix, sin fecha.', tipo: 'p' },
  { fecha: '2027-01-14', titulo: 'Beekeeper 2: Sin piedad', detalle: 'Acción con Jason Statham, dirigida por Timo Tjahjanto.', tipo: 'g' },
  { fecha: '2027-01-14', titulo: 'Hijos de sangre y hueso', detalle: 'Fantasía de Gina Prince-Bythewood.', tipo: 'g', nota: 'Filmaffinity la pone el 21 de enero.' },
  { fecha: '2027-01-21', titulo: 'El gran debut', detalle: 'The Debut, comedia de Jesse Eisenberg. Seis nominaciones al Globo de Oro.', tipo: 'p' },
  { fecha: '2027-01-21', titulo: 'Elsinore', detalle: 'Drama de Simon Stone sobre el actor Ian Charleson. Andrew Scott está nominado a mejor actor.', tipo: 'p' },
  { fecha: '2027-01-28', titulo: 'Rose', detalle: 'Drama histórico. Sandra Hüller está nominada a mejor actriz.', tipo: 'p' },
  { fecha: '2027-01-28', titulo: 'Fjord', detalle: 'Nominada al Globo de Oro a mejor película de drama.', tipo: 'p', nota: 'Fecha por confirmar: otras fuentes dicen 4 de febrero.' },
  { fecha: '2027-02-04', titulo: 'La era de hielo: Mundo de lava', detalle: 'Animación. Regresan Manny, Sid y Diego.', tipo: 'g', nota: 'eCartelera la pone el 28 de enero.' },
  { fecha: '2027-02-04', titulo: 'Club Kid', detalle: 'Nominada al Globo de Oro a mejor película de drama.', tipo: 'p' },
  { fecha: '2027-02-04', titulo: 'Artificial', detalle: 'Con Andrew Garfield y música de Damon Albarn. Nominada por actuaciones y música.', tipo: 'p' },
  { fecha: '2027-02-11', titulo: 'Narnia: El sobrino del mago', detalle: 'Fantasía de Greta Gerwig, con Daniel Craig, Emma Mackey y Carey Mulligan.', tipo: 'g' },
  { fecha: '2027-02-11', titulo: 'All of a Sudden', detalle: 'Cinco nominaciones al Globo de Oro, entre ellas mejor película de drama.', tipo: 'p', nota: 'También aparece como Soudain. Ya tuvo funciones especiales.' },
  { fecha: '2027-03-04', titulo: 'Gatto', detalle: 'Pixar, de Enrico Casarosa. Un gato negro en Venecia.', tipo: 'g' },
  { fecha: '2027-03-11', titulo: 'El Exorcista: Mártires', detalle: 'Terror de Mike Flanagan, con Scarlett Johansson y Chiwetel Ejiofor.', tipo: 'g' },
  { fecha: '2027-03-18', titulo: 'Sonic 4: La película', detalle: 'Aventura de Jeff Fowler, con Jim Carrey.', tipo: 'g' },
  { fecha: '2027-03-25', titulo: 'Godzilla y Kong: Supernova', detalle: 'Acción de Grant Sputore, con escenas filmadas en la Ciudad de México. También en IMAX.', tipo: 'g' },
];

export const SIN_DIA = 'Remain (febrero), El caso de Thomas Crown, Ruiseñor y Day Drinker (marzo).';

export const HITOS = [
  { fecha: '10 ene', texto: 'Globos de Oro' },
  { fecha: '21 ene', texto: 'Nominaciones al Oscar' },
  { fecha: '14 mar', texto: 'Ceremonia del Oscar' },
];

export const NOMINADAS: Nominada[] = [
  { titulo: 'La odisea', donde: 'Renta en Prime Video y Apple TV', nominaciones: 'Nueve nominaciones, la que más tiene' },
  { titulo: 'La invitación (The Invite)', donde: 'Renta en Prime Video y Apple TV', nominaciones: 'Siete nominaciones' },
  { titulo: 'Wild Horse Nine', donde: 'En cines, revisa cartelera', nominaciones: 'Cinco nominaciones' },
  { titulo: 'Proyecto Hail Mary', donde: 'Prime Video', nominaciones: 'Comedia o musical, actor y música' },
  { titulo: 'Un amor posible (Possible Love)', donde: 'Netflix', nominaciones: 'Drama, idioma no inglés, actriz y guion' },
  { titulo: 'Digger', donde: 'En cines, revisa cartelera', nominaciones: 'Dirección para Iñárritu y actuación de Tom Cruise' },
  { titulo: 'I Play Rocky', donde: 'En cines, revisa cartelera', nominaciones: 'Comedia o musical y actor' },
  { titulo: 'Puedes verlo todo', donde: 'En cines, revisa cartelera', nominaciones: 'Logro en taquilla' },
  { titulo: 'Wildwood', donde: 'En cines, revisa cartelera', nominaciones: 'Animación y canción' },
  { titulo: 'Fatherland', donde: 'MUBI', nominaciones: 'Actuación de Sandra Hüller' },
];

export const FUENTES = [
  { nombre: 'eCartelera México', url: 'https://www.ecartelera.com.mx/peliculas/estrenos/' },
  { nombre: 'Cinalis', url: 'https://www.cinalis.com/estrenos/cine' },
  { nombre: 'What2Watch', url: 'https://what2watchai.com/es/guides/movies-coming-out-in-2027/' },
  { nombre: 'Filmaffinity', url: 'https://www.filmaffinity.com/es/rdcat.php?id=upc_th_mx' },
  { nombre: 'Life Boxset', url: 'https://www.lifeboxset.com/cine/globos-oro-2027-peliculas-series-streaming/' },
  { nombre: 'Cinemedios', url: 'https://cinemedios.com/noticias/godzilla-kong-supernova-teaser/' },
  { nombre: 'El Universal', url: 'https://www.eluniversal.com.mx/espectaculos/golden-globes-2027-donde-ver-las-peliculas-y-series-nominadas/' },
  { nombre: 'la Academia', url: 'https://press.oscars.org/news/academy-and-abc-announce-show-dates-99th-and-100th-oscarsr' },
];
