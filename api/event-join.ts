import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  CLUBES_POR_SLUG,
  COMENTARIO_MAX,
  COMENTARIO_MIN,
  EDAD_MAX,
  EDAD_MIN,
  instagramValido,
  limpiarInstagram,
  limpiarWhatsapp,
  whatsappValido,
} from '../src/data/clubes.js';
import { firebaseConfigured } from './_firebase.js';
import { clientIp, sheetSafe, takeSlot } from './_security.js';

const EVENTS: Record<string, { title: string; venue: string; depositAmount: number; depositCurrency: 'MXN' }> = {
  'club-de-vinilos-la-perla': {
    title: 'Club de vinilos: escuchar el disco completo',
    venue: 'La Perla Records & Books',
    depositAmount: 150,
    depositCurrency: 'MXN',
  },
  'intercambio-vintage-bad-people': {
    title: 'Intercambio vintage: una pieza entra, otra sale',
    venue: 'Bad people Gdl Vintage Store',
    depositAmount: 100,
    depositCurrency: 'MXN',
  },
  'ruta-tianguis-cultural': {
    title: 'Ruta Tianguis Cultural: caminar para encontrar',
    venue: 'Tianguis Cultural',
    depositAmount: 80,
    depositCurrency: 'MXN',
  },
};

const clean = (value: unknown) =>
  typeof value === 'string' ? value.trim().slice(0, 180) : '';

const limpiar = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function enviarTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  // Chat propio para clubes si existe; si no, el mismo de los spots.
  const chatId = process.env.TELEGRAM_CLUBES_CHAT_ID || process.env.TELEGRAM_SPOTS_CHAT_ID;
  if (!token || !chatId) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }),
    });
    if (!res.ok) console.error('Club Telegram error:', res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error('Club Telegram error:', error);
    return false;
  }
}

async function enviarSheet(email: string, preferences: Record<string, unknown>) {
  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  if (!scriptUrl) return false;
  try {
    const res = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: process.env.SHEETS_SECRET, email, preferences, timestamp: new Date().toISOString() }),
    });
    if (!res.ok) console.error('Club Sheets error:', await res.text());
    return res.ok;
  } catch (error) {
    console.error('Club Sheets error:', error);
    return false;
  }
}

// Registro a un club (Eventos y clubes): llega a Telegram y a la hoja; basta con que uno funcione.
async function registroClub(request: VercelRequest, response: VercelResponse) {
  const body = request.body ?? {};
  // Campo trampa: los bots lo llenan, las personas no lo ven.
  if (limpiar(body.website, 100)) return response.status(200).json({ success: true, folio: 'BRK-RECIBIDO' });

  const club = CLUBES_POR_SLUG.get(limpiar(body.club, 40));
  const nombre = limpiar(body.nombre, 60);
  const apellido = limpiar(body.apellido, 60);
  const edad = Number(body.edad);
  const whatsappCrudo = limpiar(body.whatsapp, 30);
  const instagramCrudo = limpiar(body.instagram, 40);
  const comentario = limpiar(body.comentario, COMENTARIO_MAX);
  const aceptaPrivacidad = body.aceptaPrivacidad === true;

  if (!club) return response.status(400).json({ error: 'Este club no está disponible.' });
  if (club.estado !== 'abierto') return response.status(400).json({ error: 'Las inscripciones de este club no están abiertas.' });
  if (nombre.length < 2) return response.status(400).json({ error: 'Escribe tu nombre.' });
  if (apellido.length < 2) return response.status(400).json({ error: 'Escribe tu apellido.' });
  if (!Number.isInteger(edad) || edad < EDAD_MIN || edad > EDAD_MAX) return response.status(400).json({ error: `La edad debe estar entre ${EDAD_MIN} y ${EDAD_MAX} años.` });
  if (!whatsappValido(whatsappCrudo)) return response.status(400).json({ error: 'Escribe tu WhatsApp a 10 dígitos.' });
  if (!instagramValido(instagramCrudo)) return response.status(400).json({ error: 'Escribe un usuario de Instagram válido.' });
  if (comentario.length < COMENTARIO_MIN) return response.status(400).json({ error: 'Cuéntanos un poco más en tu comentario.' });
  if (!aceptaPrivacidad) return response.status(400).json({ error: 'Necesitamos tu autorización para guardar tu registro.' });

  // Máximo 5 registros por hora desde la misma conexión.
  if (firebaseConfigured && !(await takeSlot('clubJoinIps', clientIp(request), 5, 60 * 60 * 1000).catch(() => true))) {
    return response.status(429).json({ error: 'Ya recibimos varios registros desde aquí. Inténtalo en un rato.' });
  }

  const whatsapp = limpiarWhatsapp(whatsappCrudo);
  const instagram = limpiarInstagram(instagramCrudo);
  const folio = `BRK-${club.slug.slice(0, 4).toUpperCase()}-${Date.now().toString(36).slice(-5).toUpperCase()}`;
  const recibido = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'medium', timeStyle: 'short' });

  const texto = [
    `🎬 <b>Registro · ${escapeHtml(club.nombre)}</b>`,
    '',
    `<b>Nombre:</b> ${escapeHtml(`${nombre} ${apellido}`)}`,
    `<b>Edad:</b> ${edad}`,
    `<b>WhatsApp:</b> <a href="https://wa.me/52${whatsapp}">${whatsapp}</a>`,
    `<b>Instagram:</b> <a href="https://instagram.com/${instagram}">@${instagram}</a>`,
    '',
    `<b>Comentario:</b> ${escapeHtml(comentario)}`,
    '',
    `<i>${folio} · ${escapeHtml(recibido)}</i>`,
  ].join('\n');

  const [telegram, sheet] = await Promise.all([
    enviarTelegram(texto),
    enviarSheet('', {
      type: 'club_registration',
      folio,
      club: club.slug,
      clubName: club.nombre,
      nombre: sheetSafe(nombre),
      apellido: sheetSafe(apellido),
      edad,
      whatsapp: sheetSafe(whatsapp),
      instagram: `@${instagram}`,
      comentario: sheetSafe(comentario),
      aceptaPrivacidad,
    }),
  ]);

  if (!telegram && !sheet) return response.status(502).json({ error: 'No pudimos guardar tu registro. Inténtalo otra vez.' });
  return response.status(200).json({ success: true, folio });
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Método no permitido.' });
  }
  if (request.body?.kind === 'club') return registroClub(request, response);

  const eventSlug = clean(request.body?.eventSlug);
  const name = clean(request.body?.name);
  const email = clean(request.body?.email).toLowerCase();
  const phone = clean(request.body?.phone);
  const instagramRaw = clean(request.body?.instagram).replace(/^@/, '');
  const instagram = instagramRaw.toLowerCase();
  const website = clean(request.body?.website);
  const consent = request.body?.consent === true;
  const displayConsent = request.body?.displayConsent === true;
  const guests = Number(request.body?.guests);
  const event = EVENTS[eventSlug];

  if (website) return response.status(200).json({ success: true, reservationCode: 'BRK-RECIBIDO' });
  if (!event) return response.status(400).json({ error: 'Este evento no está disponible.' });
  if (name.length < 2) return response.status(400).json({ error: 'Escribe tu nombre completo.' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return response.status(400).json({ error: 'Escribe un correo válido.' });
  if (!/^[a-z0-9._]{1,30}$/.test(instagram)) return response.status(400).json({ error: 'Escribe un usuario de Instagram válido.' });
  if (!Number.isInteger(guests) || guests < 1 || guests > 4) return response.status(400).json({ error: 'Selecciona entre 1 y 4 personas.' });
  if (!consent) return response.status(400).json({ error: 'Necesitamos tu autorización para gestionar el registro.' });

  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  if (!scriptUrl) return response.status(500).json({ error: 'El registro no está configurado todavía.' });

  const reservationCode = `BRK-${eventSlug.slice(0, 3).toUpperCase()}-${Date.now().toString(36).slice(-5).toUpperCase()}`;

  try {
    const scriptResponse = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: process.env.SHEETS_SECRET,
        email: sheetSafe(email),
        preferences: {
          type: 'event_registration',
          reservationCode,
          eventSlug,
          eventName: event.title,
          venue: event.venue,
          name: sheetSafe(name),
          phone: sheetSafe(phone),
          instagram: `@${instagram}`,
          guests,
          consent,
          displayConsent,
          publicName: displayConsent ? sheetSafe(name) : '',
          publicInstagram: displayConsent ? `@${instagram}` : '',
          paymentStatus: event.depositAmount > 0 ? 'deposit_pending' : 'not_required',
          depositAmount: event.depositAmount,
          depositCurrency: event.depositCurrency,
        },
        timestamp: new Date().toISOString(),
      }),
    });

    if (!scriptResponse.ok) {
      console.error('Event registration Sheets error:', await scriptResponse.text());
      return response.status(502).json({ error: 'No pudimos guardar tu lugar. Inténtalo nuevamente.' });
    }

    return response.status(200).json({ success: true, reservationCode });
  } catch (error) {
    console.error('Event registration error:', error);
    return response.status(500).json({ error: 'No pudimos guardar tu lugar. Inténtalo nuevamente.' });
  }
}
