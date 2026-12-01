// Geometrías low poly (caras planas, un color por triángulo) de la cara, el cráneo y los ojos
import * as THREE from 'three';
import type { MedidaCara } from '../medir';
import type { CaraProcesada } from './procesar';
import { orientarFuera } from '../geo/loft';
import { TRIANGULOS, OVALO, clasificar, type Region } from './topologia';

export type ModoColor = 'foto' | 'paleta';
export type OpcionesColor = { modo: ModoColor; contraste: number; piel: string; labios: string; cejas: string };

const c3 = new THREE.Color();
function aplanar(hex: string, ref: THREE.Color, contraste: number) {
  // Acerca la luminosidad al tono medio de la piel: la luz 3D pone el volumen, el color solo matiza
  c3.set(hex);
  const h = { h: 0, s: 0, l: 0 }, r = { h: 0, s: 0, l: 0 };
  c3.getHSL(h); ref.getHSL(r);
  return new THREE.Color().setHSL(h.h, h.s * (0.6 + 0.4 * contraste), r.l + (h.l - r.l) * contraste);
}

function coloresCara(m: MedidaCara, c: CaraProcesada, o: OpcionesColor) {
  const reg: Region[] = clasificar((i) => [c.p[i].x, c.p[i].y]);
  const piel = new THREE.Color(o.piel), labios = new THREE.Color(o.labios), cejas = new THREE.Color(o.cejas);
  const colores = TRIANGULOS.map((_, k) => {
    const r = reg[k];
    if (o.modo === 'foto') {
      const crudo = new THREE.Color(m.colorTri[k]);
      const hsl = { h: 0, s: 0, l: 0 }; crudo.getHSL(hsl);
      // Mechones de pelo sobre la piel en la foto: se sustituyen por piel
      if (r === 'piel' && hsl.l < 0.26) return piel.clone();
      return aplanar(m.colorTri[k], piel, r === 'piel' ? o.contraste : Math.min(1, o.contraste + 0.35));
    }
    return r === 'labios' ? labios : r === 'cejas' ? cejas : r === 'pestanas' ? new THREE.Color('#1c1412') : r === 'parpadoInf' ? piel.clone().offsetHSL(0, 0.02, -0.06) : piel;
  });
  return { reg, colores };
}

// Tono medio de la piel de la cara tal como se pinta: el cráneo, el cuello y el cuerpo lo usan para no verse de otro color
export function pielMedia(m: MedidaCara, c: CaraProcesada, o: OpcionesColor) {
  const { reg, colores } = coloresCara(m, c, o);
  const suma = new THREE.Color(0, 0, 0); let n = 0;
  colores.forEach((col, k) => { if (reg[k] === 'piel') { suma.r += col.r; suma.g += col.g; suma.b += col.b; n++; } });
  return n ? '#' + new THREE.Color(suma.r / n, suma.g / n, suma.b / n).getHexString() : o.piel;
}

// Grupo 0: piel y rasgos; grupo 1: labios (material con algo de brillo)
export function geometriaCara(m: MedidaCara, c: CaraProcesada, o: OpcionesColor) {
  const { reg, colores } = coloresCara(m, c, o);
  const capas = [{ pos: [] as number[], col: [] as number[] }, { pos: [] as number[], col: [] as number[] }];
  TRIANGULOS.forEach((t, k) => {
    let [a, b, d] = t;
    // Orden antihorario visto de frente → la normal mira hacia fuera
    const A = c.p[a], B = c.p[b], Dv = c.p[d];
    if ((B.x - A.x) * (Dv.y - A.y) - (B.y - A.y) * (Dv.x - A.x) < 0) [b, d] = [d, b];
    const capa = capas[reg[k] === 'labios' ? 1 : 0];
    for (const i of [a, b, d]) capa.pos.push(c.p[i].x, c.p[i].y, c.p[i].z);
    const color = colores[k];
    for (let j = 0; j < 3; j++) capa.col.push(color.r, color.g, color.b);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...capas[0].pos, ...capas[1].pos], 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute([...capas[0].col, ...capas[1].col], 3));
  const n0 = capas[0].pos.length / 3, n1 = capas[1].pos.length / 3;
  g.addGroup(0, n0, 0); g.addGroup(n0, n1, 1);
  g.computeVertexNormals();
  return g;
}

// Cráneo: icosaedro deformado que cierra la cabeza por detrás de la cara y nunca la atraviesa
// Medidas de la cabeza (en metros, origen en el nasion) compartidas por cráneo, pelo y cuerpo.
// La coronilla queda 5 cm por encima del punto más alto de la malla (el 10 de MediaPipe está bajo la línea del pelo):
// así la cabeza mide ≈ 21 cm de la coronilla al mentón, como una cabeza adulta.
export function metricasCabeza(c: CaraProcesada) {
  const p = c.p;
  const ovalo = OVALO.map((i) => p[i]);
  const xs = ovalo.map((v) => v.x);
  const ancho = (Math.max(...xs) - Math.min(...xs)) / 2;
  const top = p[10].y + 0.05, base = p[152].y + 0.02;
  const lados = (p[234].z + p[454].z) / 2;
  const centro = new THREE.Vector3(0, (top + base) / 2, lados - 0.012);
  return {
    ovalo, centro, top, menton: p[152].clone(),
    rx: ancho * 1.02, ry: (top - base) / 2, rzAtras: 0.098, rzDelante: Math.max(0.03, -centro.z + 0.004),
    oreja: new THREE.Vector3(ancho * 1.0, (p[234].y + p[454].y) / 2 - 0.01, lados - 0.006),
  };
}
export type MetricasCabeza = ReturnType<typeof metricasCabeza>;

// Forma del cráneo a partir de una dirección (ux, uy, uz) de la esfera unidad. La usan el cráneo y el casco del pelo.
// Bóveda: por arriba la sección horizontal es más llena que la de un elipsoide (cráneo redondo, no huevo);
// por abajo y por detrás la nuca se recoge hacia el cuello.
type FormaCraneo = { centro: THREE.Vector3; rx: number; ry: number; rzAtras: number; rzDelante: number };
export function puntoCraneo(h: FormaCraneo, ux: number, uy: number, uz: number, k = 1, extraDelante = 0) {
  const lleno = uy > 0 ? Math.min(1.18, Math.pow(Math.max(0.05, 1 - uy * uy), -0.14)) : 1;
  const nuca = uy < 0 && uz < 0 ? 1 - 0.42 * uy * uy : 1;
  return new THREE.Vector3(
    h.centro.x + ux * h.rx * k * lleno * (uy < 0 ? 1 - 0.25 * uy * uy : 1),
    h.centro.y + uy * h.ry * k,
    h.centro.z + uz * lleno * nuca * (uz > 0 ? h.rzDelante + extraDelante : h.rzAtras * k),
  );
}

export function geometriaCraneo(c: CaraProcesada) {
  const p = c.p;
  const { ovalo, centro, rx, ry, rzAtras, rzDelante } = metricasCabeza(c);
  const g = new THREE.IcosahedronGeometry(1, 3);
  const pp = g.attributes.position as THREE.BufferAttribute;
  const dentro = (x: number, y: number) => {
    let d = false;
    for (let i = 0, j = ovalo.length - 1; i < ovalo.length; j = i++) {
      const xi = ovalo[i].x, yi = ovalo[i].y, xj = ovalo[j].x, yj = ovalo[j].y;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
    }
    return d;
  };
  for (let i = 0; i < pp.count; i++) {
    const ux = pp.getX(i), uy = pp.getY(i), uz = pp.getZ(i);
    const v = puntoCraneo({ centro, rx, ry, rzAtras, rzDelante }, ux, uy, uz);
    // Detrás de la cara: se esconde unos milímetros por detrás del punto de la cara más cercano
    if (uz > -0.2 && dentro(v.x, v.y)) {
      let mejor = p[0], dd = Infinity;
      for (const q of p.slice(0, 468)) { const e = (q.x - v.x) ** 2 + (q.y - v.y) ** 2; if (e < dd) { dd = e; mejor = q; } }
      // Junto a los ojos se hunde más para dejar sitio al globo ocular
      const cerca = [c.irisD.c, c.irisI.c].some((o) => Math.hypot(o.x - v.x, o.y - v.y) < 0.02);
      v.z = Math.min(v.z, mejor.z - (cerca ? 0.02 : 0.006));
    }
    pp.setXYZ(i, v.x, v.y, v.z);
  }
  // Cada triángulo mira hacia fuera desde el centro de la cabeza
  orientarFuera(pp.array as Float32Array, centro);
  pp.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

// Globo ocular low poly: esclerótica, iris con su color y anillo oscuro, pupila
export function geometriaOjo(radioIris: number, colorIris: string) {
  const R = 0.012;
  const g = new THREE.IcosahedronGeometry(R, 4).toNonIndexed();
  const pos = g.attributes.position as THREE.BufferAttribute;
  const ang = Math.asin(Math.min(0.95, radioIris / R)), angPupila = ang * 0.33;
  // La foto capta el iris en la sombra de las pestañas: se aclara un poco para que se lea su color
  const iris = new THREE.Color(colorIris).offsetHSL(0, 0.08, 0.1), anillo = iris.clone().offsetHSL(0, 0, -0.22), centro = iris.clone().offsetHSL(0.04, 0.05, 0.06);
  const blanco = new THREE.Color('#efe9e4'), negro = new THREE.Color('#0c0a0b');
  const col: number[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3, cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const t = Math.acos(Math.max(-1, Math.min(1, cz / Math.hypot(cx, cy, cz))));
    const color = t < angPupila ? negro : t < ang * 0.62 ? centro : t < ang * 0.88 ? iris : t < ang ? anillo : blanco;
    for (let j = 0; j < 3; j++) col.push(color.r, color.g, color.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return { g, R };
}
