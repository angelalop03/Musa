import { useEffect, useRef, useState } from 'react';
import { useGuardado } from '../lib/db';
import { preguntar, usoDeHoy, LIMITE_DIARIO, type Mensaje } from '../lib/asesora';
import { reducirFoto } from '../lib/img';
import { useArmario } from '../lib/stores';
import { Cabecera, Cargando } from '../components/comun';
import { Texto } from '../components/Texto';
import { Icono } from '../components/Iconos';

const SUGERENCIAS = ['¿Me sienta este color?', '¿Qué labial me pongo con mi top burdeos?', '¿Cómo hago que el blowout me dure hasta mañana?', '¿Cómo hago que mi colonia dure todo el día?', '¿Qué me falta en el armario?'];

export default function Asesora() {
  const [chat, setChat] = useGuardado<Mensaje[]>('asesora-chat', []);
  const [texto, setTexto] = useState('');
  const [foto, setFoto] = useState<string | null>(null);
  const [pensando, setPensando] = useState(false);
  const [usados, setUsados] = useState(0);
  const [armario] = useArmario();
  const fin = useRef<HTMLDivElement>(null);

  useEffect(() => { usoDeHoy().then(setUsados); }, [pensando]);
  useEffect(() => { fin.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [chat.length, pensando]);

  const enviar = async (t = texto) => {
    if ((!t.trim() && !foto) || pensando) return;
    const yo: Mensaje = { role: 'user', content: t.trim() || '¿Qué te parece esto para mí?', foto: foto ?? undefined };
    const historia = [...chat, yo];
    setChat(historia); setTexto(''); setFoto(null); setPensando(true);
    const resumenArmario = armario.map(({ nombre, tipo, hex, veredicto, estado, notas }) => ({ nombre, tipo, hex, veredicto, estado, notas }));
    const r = await preguntar(historia.slice(-8), { foto: yo.foto, armario: resumenArmario });
    setChat((c) => [...c, { role: 'assistant', content: r.reply }]);
    setPensando(false);
  };

  return (
    <div>
      <Cabecera kicker="Pregunta lo que quieras" titulo="Tu asesora" lede="Pregúntale sobre ropa, colores, maquillaje, pelo, olor o accesorios. Conoce tu perfil, tu paleta, tu neceser, tu armario y tus productos de pelo y olor." />
      <p className="small" style={{ marginTop: 6 }}>{usados} de {LIMITE_DIARIO} consultas al día · IA gratuita (Gemini). Las fotos que envíes pasan por Google: mejor prendas y productos que tu cara.</p>

      <section className="chat" aria-live="polite">
        {chat.length === 0 && (
          <div className="stack">
            <div className="msg ella">¡Hola, Ángela! Soy tu asesora. Mándame una foto de una prenda o pregúntame lo que quieras sobre tu estilo.</div>
            <div className="row">{SUGERENCIAS.map((s) => <button key={s} className="chip" onClick={() => enviar(s)}>{s}</button>)}</div>
          </div>
        )}
        {chat.map((m, i) => (
          <div key={i} className={'msg ' + (m.role === 'user' ? 'yo' : 'ella')}>
            {m.foto && <img src={m.foto} alt="Foto enviada" />}
            {m.role === 'assistant' ? <Texto>{m.content}</Texto> : m.content}
          </div>
        ))}
        {pensando && <div className="msg ella"><Cargando /></div>}
        <div ref={fin} />
      </section>

      <div className="composer">
        <label className="iconbtn" aria-label="Adjuntar foto" style={{ cursor: 'pointer' }}>
          <Icono n="camara" />
          <input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setFoto(await reducirFoto(f)); e.target.value = ''; }} />
        </label>
        <div style={{ flex: 1 }} className="stack">
          {foto && <div className="adjunto"><img src={foto} alt="" /><span>Foto lista</span><button className="btn ghost sm" onClick={() => setFoto(null)}>Quitar</button></div>}
          <textarea className="input" rows={1} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribe tu pregunta…" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } }} />
        </div>
        <button className="iconbtn" style={{ background: 'var(--wine)', color: '#fff', borderColor: 'var(--wine)' }} onClick={() => enviar()} disabled={pensando} aria-label="Enviar"><Icono n="enviar" /></button>
      </div>
      {chat.length > 0 && <div className="row end"><button className="btn ghost sm" onClick={() => setChat([])}>Nueva conversación</button></div>}
    </div>
  );
}
