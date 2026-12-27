import { createHash } from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { DEFAULT_CONFIG, type AppConfig } from '../src/data/appConfig.js';
import { PELICULAS_CINE } from '../src/data/cine.js';
import { BUNDLED_SUNSETS } from '../src/data/planBuilder.js';
import { getLiveCatalog, publicZones } from './_catalog.js';
import { adminDb, firebaseConfigured } from './_firebase.js';

/* ============================================================
   GET /api/app → todo lo que pinta la app nativa en una llamada:
   lugares (spots + Rack + cultura + atardeceres), hotspots de la
   semana y la configuración editable sin publicar otra versión.

   La configuración vive en Firestore meta/app (se edita desde la
   consola de Firebase). Cualquier campo que falte usa el valor de
   DEFAULT_CONFIG, así que el documento puede no existir.
   ============================================================ */

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

// Sólo se aceptan las llaves conocidas y del mismo tipo que el valor por defecto:
// un error al editar meta/app no puede tumbar la app.
function mergeConfig<T>(defaults: T, override: unknown): T {
  if (!isPlainObject(defaults) || !isPlainObject(override)) return defaults;
  const result: Record<string, unknown> = { ...defaults };
  for (const [key, fallback] of Object.entries(defaults)) {
    const value = override[key];
    if (value === undefined) continue;
    if (key === 'banner') {
      result.banner = isPlainObject(value) && typeof value.text === 'string' && value.text.trim()
        ? { text: value.text.trim().slice(0, 200), url: typeof value.url === 'string' && /^https?:\/\//.test(value.url) ? value.url : undefined }
        : null;
    } else if (Array.isArray(fallback)) {
      if (Array.isArray(value)) result[key] = value.filter((item) => typeof item === 'string');
    } else if (isPlainObject(fallback)) {
      result[key] = mergeConfig(fallback, value);
    } else if (typeof value === typeof fallback) {
      result[key] = value;
    }
  }
  return result as T;
}

async function loadConfig(): Promise<AppConfig> {
  if (!firebaseConfigured) return DEFAULT_CONFIG;
  try {
    const doc = await adminDb().collection('meta').doc('app').get();
    return mergeConfig(DEFAULT_CONFIG, doc.data());
  } catch (error) {
    console.error('App config error:', error);
    return DEFAULT_CONFIG;
  }
}

/* GET /api/app?cine=posters → { [titulo]: url del poster } para cine.bruuk.space.
   Se resuelve en TMDB con TMDB_API_KEY (variable de Vercel). Sólo acepta resultados
   del año de la película (o uno antes/después) para no poner el poster de otra.
   Sin llave o si TMDB falla devuelve {} y la página usa posters tipográficos. */
const TMDB_IMG = 'https://image.tmdb.org/t/p/w342';

async function posterTmdb(key: string, busqueda: string, anio: number): Promise<string | null> {
  for (const year of [anio, anio + 1, anio - 1]) {
    const url = `https://api.themoviedb.org/3/search/movie?${new URLSearchParams({ query: busqueda, primary_release_year: String(year), language: 'es-MX', include_adult: 'false' })}`;
    // Acepta la llave v3 (api_key) o el token de lectura v4 (Bearer)
    const res = key.length > 40
      ? await fetch(url, { headers: { Authorization: `Bearer ${key}`, accept: 'application/json' } })
      : await fetch(`${url}&api_key=${encodeURIComponent(key)}`);
    if (!res.ok) throw new Error(`TMDB ${res.status}`);
    const data = await res.json() as { results?: Array<{ poster_path?: string | null }> };
    const conPoster = data.results?.find((movie) => movie.poster_path);
    if (conPoster?.poster_path) return `${TMDB_IMG}${conPoster.poster_path}`;
  }
  return null;
}

async function postersCine(response: VercelResponse) {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    response.setHeader('Cache-Control', 's-maxage=300');
    return response.status(200).json({});
  }
  const posters: Record<string, string> = {};
  try {
    const resultados = await Promise.all(PELICULAS_CINE.map(async ({ titulo, busqueda, anio }) => {
      try { return [titulo, await posterTmdb(key, busqueda, anio)] as const; } catch { return [titulo, null] as const; }
    }));
    for (const [titulo, url] of resultados) if (url) posters[titulo] = url;
  } catch (err) {
    console.error('cine posters error:', err);
  }
  response.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
  return response.status(200).json(posters);
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Método no permitido.' });
  if (request.query?.cine === 'posters') return postersCine(response);

  const [catalog, config] = await Promise.all([getLiveCatalog(), loadConfig()]);
  const placeIds = new Set(catalog.places.map((place) => place.id));
  const sunsets = BUNDLED_SUNSETS.map((entry) => (typeof entry === 'string' ? entry : entry.id)).filter((id) => placeIds.has(id));

  const content = {
    config,
    places: catalog.places,
    hotspots: catalog.hotspots,
    sunsets,
    // "toda" + las 7 zonas con su selección curada; la ruleta usa value/label/hint.
    zones: [{ value: 'toda', label: 'Toda', hint: 'Toda la ciudad' }, ...publicZones(catalog)],
  };
  // La app compara este número para saber si algo cambió sin revisar todo.
  const version = createHash('sha1').update(JSON.stringify(content)).digest('hex').slice(0, 12);

  response.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  return response.status(200).json({ version, live: catalog.live, ...content });
}
