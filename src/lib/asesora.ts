// Cliente de la asesora IA (/api/asesora). La clave vive solo en el servidor.
import { leer, guardar, hoyISO } from './db';

export const LIMITE_DIARIO = 20;
export type Mensaje = { role: 'user' | 'assistant'; content: string; foto?: string };
export type Modo = 'chat' | 'prenda' | 'referencia';

export async function usoDeHoy() {
  const u = await leer<{ dia: string; n: number }>('asesora-uso');
  return u?.dia === hoyISO() ? u.n : 0;
}

export async function preguntar(messages: Mensaje[], opciones: { foto?: string; modo?: Modo; armario?: unknown } = {}) {
  const usados = await usoDeHoy();
  if (usados >= LIMITE_DIARIO) {
    return { reply: `Hoy ya has usado tus ${LIMITE_DIARIO} consultas. Mañana más; mientras, el semáforo de color y el probador funcionan sin límite.`, error: true };
  }
  let image = null;
  if (opciones.foto) {
    const [cab, base64] = opciones.foto.split(',');
    image = { mime: cab.match(/data:(.*?);/)?.[1] ?? 'image/jpeg', base64 };
  }
  try {
    const r = await fetch('/api/asesora', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: messages.map(({ role, content }) => ({ role, content })), image, modo: opciones.modo ?? 'chat', armario: opciones.armario ?? null }),
    });
    const j = await r.json().catch(() => ({ reply: '' }));
    if (r.ok && j.reply) await guardar('asesora-uso', { dia: hoyISO(), n: usados + 1 });
    return { reply: j.reply || 'No he podido responder ahora mismo.', error: !r.ok, fuentes: j.fuentes as { titulo: string; url: string }[] | undefined };
  } catch {
    return { reply: navigator.onLine ? 'No he podido conectar con la asesora.' : 'Estás sin conexión. El semáforo de color funciona igual; la asesora necesita internet.', error: true };
  }
}
