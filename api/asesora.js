// Vercel Serverless Function: /api/asesora (basada en starter/api/asesora.js)
// Proveedor por defecto: Gemini (free tier). AI_PROVIDER=claude solo si algún día quieres pagar.
// Variables de entorno: GEMINI_API_KEY, GEMINI_MODEL (copia el ID exacto desde Google AI Studio),
//                       AI_PROVIDER (gemini|claude), ANTHROPIC_API_KEY, CLAUDE_MODEL
// Modos: chat (normal), prenda (foto de compras), referencia (busca la prenda en internet con Google Search)
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// La búsqueda de Google no entra en el free tier de Gemini (comprobado el 27 nov 2026): se activa solo con GEMINI_BUSQUEDA=si
const BUSQUEDA = () => process.env.GEMINI_BUSQUEDA === 'si' && process.env.AI_PROVIDER !== 'claude';

function buildSystem(armarioCliente, modo, buscar = BUSQUEDA()) {
  const prompt = read('prompts/asesora-system-prompt.md').split('---').slice(1).join('---');
  const ctx = {
    perfil: JSON.parse(read('data/perfil.json')),
    paleta: JSON.parse(read('data/paleta.json')),
    maquillaje: JSON.parse(read('data/maquillaje.json')).productos.map(({ marca, nombre, tipo, hex, valoracion }) => ({ marca, nombre, tipo, hex, valoracion })),
    armario: armarioCliente ?? JSON.parse(read('data/armario.json')),
    cuidado: JSON.parse(read('data/cuidado.json')),
  };
  let extra = '';
  if (modo === 'referencia' && buscar) {
    extra = `\n\nMODO DE COMPRAS (referencia): Ángela está en una tienda o navegando. Usa la búsqueda para encontrar la prenda por su referencia, enlace o descripción. Di qué prenda has encontrado (marca, nombre, colores disponibles y su HEX aproximado, corte, escote y tejido). Después da el veredicto ✅/⚠️/❌ para cada color disponible según su paleta y si el corte le favorece según su visagismo. Si no la encuentras con seguridad, dilo claramente y pide una foto o el nombre exacto; no inventes.`;
  } else if (modo === 'referencia') {
    extra = `\n\nMODO DE COMPRAS (referencia, SIN acceso a internet): NO puedes buscar la prenda ni abrir enlaces. Está terminantemente prohibido inventar o suponer qué colores, tejido o corte tiene una referencia concreta. Trabaja SOLO con lo que Ángela te da: la captura de pantalla de la web (si la adjunta, léela con atención: colores disponibles, nombre, composición, foto del corte), el color que indique y la descripción que escriba. Si falta información, di en una línea qué necesitas (una captura de la página o el color) y, mientras, valora lo que sí sabes (por ejemplo, el tipo de escote o el color que menciona). Da el veredicto ✅/⚠️/❌ por cada color que conozcas con certeza.`;
  } else if (modo === 'prenda') {
    extra = `\n\nMODO DE COMPRAS (foto): analiza la prenda de la foto. Ten en cuenta que la luz de las tiendas calienta los colores. Da el veredicto ✅/⚠️/❌, valora corte, escote y tejido, y sugiere con qué de su armario combinarla.`;
  }
  return prompt.replace('{{CONTEXTO_JSON}}', JSON.stringify(ctx)) + extra;
}

// Filtro rápido (barato) antes de llamar a la IA. El prompt de sistema es la segunda barrera.
const TEMAS = /(ropa|prenda|vestid|vestir|camis|body|top|jersey|abrigo|chaqueta|blazer|falda|pantal|vaquer|zapat|bota|sandalia|bolso|joya|pendient|collar|anillo|pulsera|metal|oro|plata|color|paleta|estaci[oó]n|invierno|oto[ñn]o|maquill|base|corrector|colorete|labial|labio|pintalabios|gloss|sombra|m[aá]scara|r[ií]mel|delineador|eyeliner|kohl|ceja|pesta[ñn]|iluminador|bronce|polvo|pelo|cabello|melena|tinte|mechas|peinado|pein|onda|ondula|rizo|blowout|champ|mascarilla|acondicionador|aceite|s[eé]rum|espuma|mousse|laca|fijador|protector|secador|secar|moldeador|cepillo|plancha|tenacilla|rulo|churrito|frizz|encresp|puntas|ra[ií]z|lavar|lavo|lavado|grasa|volumen|dur(?:a|e|an|ar)|aguant|olor|oler|huel|aroma|perfum|colonia|fragancia|body ?mist|bruma|desodorante|vainilla|coco|crema|hidratante|ducha|gel|corte|flequillo|look|outfit|estilo|combina|sienta|favorece|queda|pongo|poner|llevar|comprar|compra|tienda|talla|escote|cuello|tejido|boda|cena|fiesta|evento|armario|referencia|ref\.|zara|stradivarius|mango|bershka|massimo|pull|h&m|uniqlo|cos\b|primark|sephora|druni|kiko|https?:)/i;

// GEMINI_MODEL admite varios IDs separados por comas: si uno está saturado (503) o sin cuota (429), prueba el siguiente.
// En modo referencia, si la búsqueda de Google no está disponible, responde sin ella.
async function callGeminiConReserva(armario, modo, messages, image) {
  const modelos = process.env.GEMINI_MODEL.split(',').map((m) => m.trim()).filter(Boolean);
  const buscar = modo === 'referencia' && BUSQUEDA();
  const intentos = buscar ? [...modelos.map((m) => [m, true]), ...modelos.map((m) => [m, false])] : modelos.map((m) => [m, false]);
  let ultimo;
  for (const [modelo, conBusqueda] of intentos) {
    try {
      // Sin búsqueda, el prompt le prohíbe inventar datos de la prenda
      return await callGemini(modelo, buildSystem(armario, modo, conBusqueda), messages, image, conBusqueda);
    } catch (e) {
      ultimo = e;
      if (![429, 500, 503, 404].includes(e.status)) throw e;
    }
  }
  throw ultimo;
}

async function callGemini(model, system, messages, image, buscar, sinPensar = true) {
  const contents = messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  if (image) contents[contents.length - 1].parts.push({ inline_data: { mime_type: image.mime, data: image.base64 } });
  // Los Gemini nuevos «piensan» antes de responder y ese pensamiento gasta el límite de salida:
  // sin pensar, la respuesta llega completa y antes. Si un modelo no lo admite, se reintenta con margen amplio.
  const generationConfig = sinPensar
    ? { maxOutputTokens: 1500, temperature: 0.6, thinkingConfig: { thinkingBudget: 0 } }
    : { maxOutputTokens: 4000, temperature: 0.6 };
  const body = { systemInstruction: { parts: [{ text: system }] }, contents, generationConfig };
  if (buscar) body.tools = [{ google_search: {} }];
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  // Algunos modelos (p. ej. gemini-3.5-flash-lite) rechazan el ajuste de pensamiento con un 400 genérico
  // («Request contains an invalid argument»): ante cualquier 400 se reintenta sin él
  if (r.status === 400 && sinPensar) return callGemini(model, system, messages, image, buscar, false);
  if (!r.ok) throw Object.assign(new Error(j?.error?.message || 'error'), { status: r.status });
  const cand = j?.candidates?.[0];
  const reply = cand?.content?.parts?.map((p) => p.text).filter(Boolean).join('') ?? '';
  const fuentes = (cand?.groundingMetadata?.groundingChunks ?? []).map((c) => c.web).filter(Boolean).map((w) => ({ titulo: w.title, url: w.uri }));
  return { reply, fuentes };
}

async function callClaude(system, messages, image) {
  const msgs = messages.map((m) => ({ role: m.role, content: [{ type: 'text', text: m.content }] }));
  if (image) msgs[msgs.length - 1].content.unshift({ type: 'image', source: { type: 'base64', media_type: image.mime, data: image.base64 } });
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.CLAUDE_MODEL || 'claude-haiku-5-5', max_tokens: 700, system, messages: msgs }),
  });
  if (r.status === 429) throw Object.assign(new Error('limite'), { status: 429 });
  const j = await r.json();
  return { reply: j?.content?.map((c) => c.text).join('') ?? '', fuentes: [] };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { messages = [], image = null, armario = null, modo = 'chat' } = req.body || {};
  const last = messages.at(-1)?.content ?? '';
  if (!image && modo === 'chat' && !TEMAS.test(last)) {
    return res.json({ reply: 'Eso se sale de lo mío: yo solo te asesoro sobre ropa, maquillaje, pelo, olor y estilo. ¿Te ayudo a elegir algo?' });
  }
  const claude = process.env.AI_PROVIDER === 'claude';
  if (claude ? !process.env.ANTHROPIC_API_KEY : !process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL) {
    return res.status(503).json({ reply: 'La asesora aún no está configurada: falta GEMINI_API_KEY o GEMINI_MODEL en .env.local (en local) o en las variables de entorno de Vercel. Mira docs/05-ia-gratis.md.' });
  }
  try {
    const history = messages.slice(-8).filter((m) => m.content);
    const out = claude ? await callClaude(buildSystem(armario, modo, false), history, image) : await callGeminiConReserva(armario, modo, history, image);
    res.json({ reply: out.reply || 'No he podido responder ahora mismo.', fuentes: out.fuentes });
  } catch (e) {
    if (e.status === 429) return res.status(429).json({ reply: 'La asesora descansa un rato (límite gratuito). Prueba en unos minutos.' });
    if (e.status === 503) return res.status(503).json({ reply: 'Los servidores de Google están saturados ahora mismo. Prueba en un par de minutos.' });
    console.error('[asesora]', e.message);
    res.status(500).json({ reply: 'No he podido responder ahora mismo.' });
  }
}
