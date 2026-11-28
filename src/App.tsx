import { useEffect, useState } from 'react';
import { Icono, type NombreIcono } from './components/Iconos';
import { Toasts } from './components/comun';
import Hoy from './pages/Hoy';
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

const TABS: { id: string; txt: string; ic: NombreIcono }[] = [
  { id: 'hoy', txt: 'Hoy', ic: 'hoy' },
  { id: 'armario', txt: 'Armario', ic: 'armario' },
  { id: 'probador', txt: 'Probador', ic: 'probador' },
  { id: 'maquillaje', txt: 'Maquillaje', ic: 'maquillaje' },
  { id: 'asesora', txt: 'Asesora', ic: 'asesora' },
];
const PAGINAS: Record<string, () => JSX.Element> = {
  hoy: Hoy, armario: Armario, probador: Probador, maquillaje: Maquillaje, asesora: Asesora,
  compras: DeCompras, paleta: Paleta, perfil: Perfil, diario: Diario, deseos: Deseos, pelo: Pelo,
};

const ruta = () => (location.hash.replace(/^#\/?/, '').split('?')[0] || 'hoy');

function useTema() {
  const [tema, setTema] = useState<string | null>(() => { try { return localStorage.getItem('musa-tema'); } catch { return null; } });
  const oscuroSistema = matchMedia('(prefers-color-scheme: dark)').matches;
  const oscuro = tema ? tema === 'dark' : oscuroSistema;
  const cambiar = () => {
    const nuevo = oscuro ? 'light' : 'dark';
    document.documentElement.dataset.theme = nuevo;
    try { localStorage.setItem('musa-tema', nuevo); } catch { /* sin almacenamiento */ }
    setTema(nuevo);
  };
  return { oscuro, cambiar };
}

export default function App() {
  const [hash, setHash] = useState(location.hash);
  const r = ruta();
  const { oscuro, cambiar } = useTema();
  useEffect(() => {
    const f = () => { setHash(location.hash); window.scrollTo(0, 0); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  const Pagina = PAGINAS[r] ?? Hoy;
  const activa = TABS.some((t) => t.id === r) ? r : 'hoy';

  return (
    <>
      <div className="app">
        <div className="top">
          <a className="marca" href="#/hoy">Musa</a>
          <span className="sp" />
          <a className="iconbtn" href="#/compras" aria-label="De compras: analizar una prenda"><Icono n="camara" /></a>
          <button className="iconbtn" onClick={cambiar} aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}><Icono n={oscuro ? 'sol' : 'luna'} /></button>
        </div>
        <main><Pagina key={hash} /></main>
      </div>
      <nav className="nav" aria-label="Secciones">
        <ul>
          {TABS.map((t) => (
            <li key={t.id}><a href={'#/' + t.id} aria-current={activa === t.id ? 'page' : undefined}><Icono n={t.ic} />{t.txt}</a></li>
          ))}
        </ul>
      </nav>
      <Toasts />
    </>
  );
}
