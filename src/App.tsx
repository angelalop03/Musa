import { Suspense, useEffect, useState } from 'react';
import { Icono, type NombreIcono } from './components/Iconos';
import { Toasts } from './components/comun';
import { Splash } from './components/Splash';
import Inicio from './pages/Inicio';
import Armario from './pages/Armario';
import Probador from './pages/Probador';
import Maquillaje from './pages/Maquillaje';
import Asesora from './pages/Asesora';
import DeCompras from './pages/DeCompras';
import Paleta from './pages/Paleta';
import Perfil from './pages/Perfil';
import Diario from './pages/Diario';
import Deseos from './pages/Deseos';
import Pelo from './pages/Pelo';
import Olor from './pages/Olor';
import { Cargando } from './components/comun';
import TuAvatar from './pages/TuAvatar';

const TABS: { id: string; txt: string; ic: NombreIcono }[] = [
  { id: 'inicio', txt: 'Inicio', ic: 'casa' },
  { id: 'armario', txt: 'Armario', ic: 'armario' },
  { id: 'probador', txt: 'Probador', ic: 'probador' },
  { id: 'maquillaje', txt: 'Maquillaje', ic: 'maquillaje' },
  { id: 'asesora', txt: 'Asesora', ic: 'asesora' },
];
const PAGINAS: Record<string, React.ComponentType> = {
  inicio: Inicio, armario: Armario, probador: Probador, maquillaje: Maquillaje, asesora: Asesora,
  compras: DeCompras, paleta: Paleta, perfil: Perfil, diario: Diario, deseos: Deseos, pelo: Pelo, olor: Olor, avatar: TuAvatar,
};

const ruta = () => (location.hash.replace(/^#\/?/, '').split('?')[0] || 'inicio').replace(/^hoy$/, 'inicio');

function useTema() {
  const [tema, setTema] = useState<string | null>(() => { try { return localStorage.getItem('musa-tema'); } catch { return null; } });
  const oscuroSistema = matchMedia('(prefers-color-scheme: dark)').matches;
  const oscuro = tema ? tema === 'dark' : oscuroSistema;
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscuro ? '#141013' : '#fbf5f3');
  }, [oscuro]);
  const cambiar = () => {
    const nuevo = oscuro ? 'light' : 'dark';
    document.documentElement.dataset.theme = nuevo;
    try { localStorage.setItem('musa-tema', nuevo); } catch { /* sin almacenamiento */ }
    setTema(nuevo);
  };
  return { oscuro, cambiar };
}

// Muestra el título de la página en la cabecera cuando su h1 sale de la pantalla
function useTituloAlBajar(clave: string) {
  const [titulo, setTitulo] = useState('');
  const [bajado, setBajado] = useState(false);
  useEffect(() => {
    setBajado(false);
    const h1 = document.querySelector('main h1');
    setTitulo((h1 as HTMLElement | null)?.dataset.corto ?? h1?.textContent ?? '');
    if (!h1) return;
    const io = new IntersectionObserver(([e]) => setBajado(!e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: '-64px 0px 0px 0px' });
    io.observe(h1);
    return () => io.disconnect();
  }, [clave]);
  return { titulo, bajado };
}

export default function App() {
  const [hash, setHash] = useState(location.hash);
  const r = ruta();
  const { oscuro, cambiar } = useTema();
  const { titulo, bajado } = useTituloAlBajar(hash);
  useEffect(() => {
    const f = () => { setHash(location.hash); window.scrollTo(0, 0); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  const Pagina = PAGINAS[r] ?? Inicio;
  const activa = TABS.some((t) => t.id === r) ? r : 'inicio';

  return (
    <>
      <div className="app">
        <header className={'top' + (bajado ? ' scrolled' : '')}>
          <a className="marca" href="#/inicio" aria-label="Musa, ir a Inicio" style={r === 'inicio' && !bajado ? { visibility: 'hidden' } : undefined}>Musa</a>
          <span className="titulo" aria-hidden="true">{titulo}</span>
          <span className="sp" />
          {r !== 'compras' && <a className="iconbtn" href="#/compras" aria-label="De compras: analizar una prenda"><Icono n="camara" /></a>}
          <button className="iconbtn" onClick={cambiar} aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}><Icono n={oscuro ? 'sol' : 'luna'} /></button>
        </header>
        <main><Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}><Cargando /></div>}><Pagina key={hash} /></Suspense></main>
      </div>
      <nav className="nav" aria-label="Secciones">
        <ul>
          {TABS.map((t) => (
            <li key={t.id}><a href={'#/' + t.id} aria-current={activa === t.id ? 'page' : undefined}><span className="ic"><Icono n={t.ic} /></span>{t.txt}</a></li>
          ))}
        </ul>
      </nav>
      <Toasts />
      <Splash />
    </>
  );
}
