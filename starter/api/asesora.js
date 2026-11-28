// Vercel Serverless Function: /api/asesora
// Proveedor por defecto: Gemini (free tier). Cambia AI_PROVIDER=claude si algún día quieres usar Claude (de pago).
// Variables de entorno: GEMINI_API_KEY, GEMINI_MODEL (copia el ID exacto desde Google AI Studio),
//                       AI_PROVIDER (gemini|claude), ANTHROPIC_API_KEY, CLAUDE_MODEL (p. ej. claude-haiku-5-5)
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// Contexto fijo: perfil + paleta + maquillaje + armario (el frontend puede mandar el armario actualizado)
function buildSystem(armarioCliente) {
  const prompt = read('prompts/asesora-system-prompt.md').split('---').slice(1).join('---');
  const ctx = {
    perfil: JSON.parse(read('data/perfil.json')),
    paleta: JSON.parse(read('data/paleta.json')),
    maquillaje: JSON.parse(read('data/maquillaje.json')).productos,
    armario: armarioCliente ?? JSON.parse(read('data/armario.json')),
  };
  return prompt.replace('{{CONTEXTO_JSON}}', JSON.stringify(ctx));
}

// Filtro rápido (barato) antes de llamar a la IA. El prompt de sistema es la segunda barrera.
const TEMAS = /(ropa|prenda|vestid|camis|body|top|jersey|abrigo|falda|pantal|zapat|bolso|joya|pendient|collar|anillo|metal|oro|plata|color|paleta|estaci[oó]n|invierno|oto[ñn]o|maquill|base|corrector|colorete|labial|labio|gloss|sombra|m[aá]scara|r[ií]mel|delineador|eyeliner|ceja|pesta[ñn]|iluminador|bronce|pelo|cabello|tinte|mechas|peinado|look|outfit|estilo|combina|sienta|favorece|queda|comprar|talla|escote|cuello|tejido)/i;

async function callGemini(system, messages, image) {
  const model = process.env.GEMINI_MODEL; // copia el ID desde AI Studio
  const contents = messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  if (image) contents[contents.length - 1].parts.push({ inline_data: { mime_type: image.mime, data: image.base64 } });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { maxOutputTokens: 600, temperature: 0.6 } }),
  });
  if (r.status === 429) throw Object.assign(new Error('limite'), { status: 429 });
  const j = await r.json();
  return j?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ?? '';
}

async function callClaude(system, messages, image) {
  const msgs = messages.map((m) => ({ role: m.role, content: [{ type: 'text', text: m.content }] }));
  if (image) msgs[msgs.length - 1].content.unshift({ type: 'image', source: { type: 'base64', media_type: image.mime, data: image.base64 } });
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.CLAUDE_MODEL || 'claude-haiku-5-5', max_tokens: 600, system, messages: msgs }),
  });
  if (r.status === 429) throw Object.assign(new Error('limite'), { status: 429 });
  const j = await r.json();
  return j?.content?.map((c) => c.text).join('') ?? '';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { messages = [], image = null, armario = null } = req.body || {};
  const last = messages.at(-1)?.content ?? '';
  if (!image && !TEMAS.test(last)) {
    return res.json({ reply: 'Eso se sale de lo mío: yo solo te asesoro sobre ropa, maquillaje y estilo. ¿Te ayudo a elegir algo?' });
  }
  try {
    const system = buildSystem(armario);
    const history = messages.slice(-8); // contexto corto = menos tokens
    const reply = process.env.AI_PROVIDER === 'claude' ? await callClaude(system, history, image) : await callGemini(system, history, image);
    res.json({ reply });
  } catch (e) {
    if (e.status === 429) return res.status(429).json({ reply: 'La asesora descansa un rato (límite gratuito). Prueba en unos minutos.' });
    res.status(500).json({ reply: 'No he podido responder ahora mismo.' });
  }
}
