// Pelo low poly: casco que cubre el cráneo hasta la línea del pelo + mechones (cintas facetadas)
// que nacen en la raya, rodean la cabeza y caen con volumen tipo blowout, ondas grandes y puntas curvadas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { loft, orientarFuera, type Anillo } from '../geo/loft';
import { puntoCraneo, type MetricasCabeza } from '../cara/geometria';
import { radioTorso, type Esqueleto } from '../cuerpo/esqueleto';

export type OpcionesPelo = {
  color: string;   // raíz
  puntas: string;  // puntas (más claras en sus fotos)
  largo: number;   // metros por debajo del mentón
  volumen: number; // 0–1
  ondas: number;   // 0–1
  raya: number;    // desplazamiento lateral de la raya (m); + = hacia su izquierda
  mechones: number;
};
export const PELO_INICIAL: OpcionesPelo = { color: '#2a1b14', puntas: '#6b4733', largo: 0.36, volumen: 0.7, ondas: 0.7, raya: 0.012, mechones: 110 };

const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Punto de la superficie del cráneo en un ángulo (desde el frente, alrededor del eje vertical) y una altura
function enCabeza(h: MetricasCabeza, a: number, y: number, k = 1) {
  // Misma bóveda que el cráneo (puntoCraneo): más llena por arriba, nuca recogida por detrás
  const uy = (y - h.centro.y) / h.ry;
  const lleno = uy > 0 ? Math.min(1.18, Math.pow(Math.max(0.05, 1 - uy * uy), -0.14)) : 1;
  const nuca = uy < 0 && Math.cos(a) < 0 ? 1 - 0.42 * uy * uy : 1;
  const f = Math.sqrt(Math.max(0.02, 1 - uy ** 2)) * lleno;
  const rz = (Math.cos(a) > 0 ? Math.max(h.rzDelante, 0.06) : h.rzAtras) * nuca;
  return new THREE.Vector3(h.centro.x + Math.sin(a) * h.rx * f * k, y, h.centro.z + Math.cos(a) * rz * f * k);
}
const radioCabeza = (h: MetricasCabeza, a: number, y: number) => { const p = enCabeza(h, a, y); return Math.hypot(p.x - h.centro.x, p.z - h.centro.z); };

// Línea del pelo en la frente: los puntos altos del óvalo facial medidos en su foto
function lineaPelo(h: MetricasCabeza) {
  const alto = h.ovalo.filter((v) => v.y > h.centro.y - 0.01).sort((a, b) => a.x - b.x);
  return (x: number) => {
    if (x <= alto[0].x) return alto[0].y - (alto[0].x - x) * 1.5;
    if (x >= alto[alto.length - 1].x) { const u = alto[alto.length - 1]; return u.y - (x - u.x) * 1.5; }
    for (let i = 0; i < alto.length - 1; i++) if (x >= alto[i].x && x <= alto[i + 1].x) {
      const k = (x - alto[i].x) / (alto[i + 1].x - alto[i].x);
      return alto[i].y + (alto[i + 1].y - alto[i].y) * k;
    }
    return h.top;
  };
}

export function geometriaCasco(h: MetricasCabeza) {
  const linea = lineaPelo(h);
  const g = new THREE.IcosahedronGeometry(1, 4);
  const p = g.attributes.position as THREE.BufferAttribute;
  const keep: number[] = [];
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < p.count; i += 3) {
    let uy = 0, uz = 0;
    for (let j = 0; j < 3; j++) {
      const ux = p.getX(i + j), y = p.getY(i + j), z = p.getZ(i + j);
      uy += y / 3; uz += z / 3;
      v[j].copy(puntoCraneo(h, ux, y, z, 1.045, 0.006));
    }
    const cx = (v[0].x + v[1].x + v[2].x) / 3, cy = (v[0].y + v[1].y + v[2].y) / 3;
    // Por detrás llega a la nuca; por delante, hasta la línea del pelo (un pelín por encima)
    // El borde superior de la cara medida coincide con su línea del pelo: el casco empieza justo ahí y tapa la unión
    const ok = uz < 0 ? uy > -0.42 : cy > linea(cx) - 0.004;
    if (ok) keep.push(...v.flatMap((w) => [w.x, w.y, w.z]));
  }
  const out = new THREE.BufferGeometry();
  orientarFuera(keep, h.centro);
  out.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3));
  out.computeVertexNormals();
  return out;
}

export function geometriaMechones(h: MetricasCabeza, e: Esqueleto, o: OpcionesPelo) {
  let semilla = 13;
  const rnd = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const raiz = new THREE.Color(o.color), puntas = new THREE.Color(o.puntas);
  const geos: THREE.BufferGeometry[] = [];
  const delanteN = Math.round(o.mechones * 0.48);
  const eje = new THREE.Vector2(h.centro.x, h.centro.z);
  const yOreja = h.centro.y - h.ry * 0.15;
  const yMenton = h.menton.y;

  for (let i = 0; i < o.mechones; i++) {
    const lado: 1 | -1 = i % 2 ? 1 : -1;
    const delante = i < delanteN;
    // Del lado contrario a la raya hay más pelo y más volumen (raya ligeramente lateral)
    const ladoGrande = Math.sign(o.raya) === -lado ? 1.12 : 0.94;
    // Los de delante caen desde la sien, por detrás del pómulo: de perfil se le ve el ojo
    const a0 = lado * (delante ? 1.35 + rnd() * 0.55 : 1.95 + rnd() * 1.13);
    // Fase de la onda continua alrededor de la cabeza: los mechones vecinos ondulan juntos y forman ondas grandes (blowout)
    const fase = Math.abs(a0) * 2.2 + rnd() * 0.5;
    const largo = o.largo * (delante ? 0.92 + rnd() * 0.16 : 1 + rnd() * 0.2);
    const yPunta = yMenton - largo;
    const vol = o.volumen * 0.075 * (0.7 + rnd() * 0.5) * ladoGrande;

    // Raíz sobre la raya: de la frente (delante) a la coronilla (detrás)
    const elev = delante ? 1.0 + rnd() * 0.5 : 1.45 + rnd() * 0.75;
    // Sobre la misma bóveda que el cráneo, un pelín por dentro del casco
    const sagital = (k: number) => { const q = puntoCraneo(h, 0, Math.sin(elev), Math.cos(elev), k); q.x = h.centro.x + o.raya + lado * 0.004; return q; };
    const ctrl: THREE.Vector3[] = [
      sagital(0.98),
      // Los de atrás bajan directos desde la coronilla (si pasaran por el lateral delantero harían «orejas»)
      enCabeza(h, a0 * (delante ? 0.35 : 0.85), h.centro.y + h.ry * (delante ? 0.86 : 0.8), 1.045),
      enCabeza(h, a0 * (delante ? 0.8 : 0.95), h.centro.y + h.ry * 0.5, 1.08),
      enCabeza(h, a0, yOreja + 0.02, 1.1 + vol * 3),
    ];
    for (let y = yOreja - 0.03; y >= yPunta; y -= 0.032) {
      let a = a0;
      // Los de delante pasan por delante del hombro y caen sobre el pecho
      if (delante && y < e.hombros + 0.07) a = lado * (Math.abs(a0) + (0.6 - Math.abs(a0)) * suave(e.hombros + 0.07, e.hombros - 0.09, y));
      const rCab = y > yMenton - 0.02 ? radioCabeza(h, a, Math.max(y, h.centro.y - h.ry * 0.95)) * 1.1 : 0;
      const rCue = y < e.baseCuello + 0.03 ? radioTorso(e, a, y) + 0.016 : 0.05;
      const volY = vol * suave(yOreja, yMenton - 0.03, y) * (1 - 0.35 * suave(yMenton - 0.15, yPunta, y));
      const amp = o.ondas * (0.004 + 0.016 * suave(yOreja, yMenton - 0.08, y)) + o.ondas * 0.012 * suave(yPunta + 0.07, yPunta, y);
      // Onda en «S» en un plano (dentro-fuera y un poco de lado, en fase): sin hélices de sacacorchos.
      // Al final, la punta se curva hacia fuera como en un blowout.
      const s = Math.sin((y - yOreja) * (Math.PI * 2 / 0.14) + fase);
      const onda = 0.35 * amp * s;
      const fuera = amp * s + 0.022 * o.ondas * suave(yPunta + 0.07, yPunta, y);
      const r = Math.max(rCab, rCue) + volY + fuera;
      const dir = new THREE.Vector2(Math.sin(a), Math.cos(a));
      const tan = new THREE.Vector2(Math.cos(a), -Math.sin(a));
      const xz = eje.clone().addScaledVector(dir, r).addScaledVector(tan, onda);
      ctrl.push(new THREE.Vector3(xz.x, y, xz.y));
    }
    const curva = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
    const n = 18;
    const anillos: Anillo[] = [];
    const jit = (rnd() - 0.5) * 0.08;
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      const c = curva.getPointAt(u);
      const d = curva.getTangentAt(u);
      // El ancho de la cinta va siempre en horizontal alrededor de la cabeza (no gira con las ondas: nada de «trenzas»)
      const radial = new THREE.Vector3(c.x - h.centro.x, 0, c.z - h.centro.z).normalize();
      const ancho = new THREE.Vector3(0, 1, 0).cross(radial);
      ancho.addScaledVector(d, -ancho.dot(d)).normalize();
      const grosor = new THREE.Vector3().crossVectors(d, ancho).normalize();
      if (grosor.dot(radial) < 0) grosor.negate();
      const w = (0.006 + 0.01 * suave(0, 0.12, u) + 0.017 * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.9) - 0.015 * suave(0.75, 1, u)) * (delante ? 1.15 : 1.35);
      const col = raiz.clone().lerp(puntas, Math.pow(u, 1.4)).offsetHSL(0, 0, jit);
      anillos.push({ c, rx: Math.max(0.0025, w), rz: Math.max(0.0015, w * 0.32), ejeX: ancho, ejeZ: grosor, color: col });
    }
    geos.push(loft(anillos, { segmentos: 5, tapaFin: true }));
  }
  geos.push(masaInterior(h, e, o, yOreja, yMenton, raiz, puntas));
  const g = mergeGeometries(geos);
  geos.forEach((x) => x.dispose());
  return g;
}

// Capa interior por detrás de los mechones: rellena los huecos entre ellos (sin ella se ven el cuello y el fondo)
// y da a la melena una silueta continua. Va un poco por dentro de los mechones y en un tono más oscuro (sombra interior).
function masaInterior(h: MetricasCabeza, e: Esqueleto, o: OpcionesPelo, yOreja: number, yMenton: number, raiz: THREE.Color, puntas: THREE.Color) {
  const yPunta = yMenton - o.largo * 0.97 + 0.05;
  const vol = o.volumen * 0.075 * 0.85;
  const cols = 18, a0 = 1.2, a1 = Math.PI * 2 - 1.2;
  const filas: number[] = [];
  for (let y = yOreja + 0.03; y > yPunta; y -= 0.03) filas.push(y);
  filas.push(yPunta);
  const punto = (a: number, y: number) => {
    const rCab = y > yMenton - 0.02 ? radioCabeza(h, a, Math.max(y, h.centro.y - h.ry * 0.95)) * 1.06 : 0;
    const rCue = y < e.baseCuello + 0.03 ? radioTorso(e, a, y) + 0.012 : 0.05;
    const volY = vol * suave(yOreja, yMenton - 0.03, y) * (1 - 0.35 * suave(yMenton - 0.15, yPunta, y));
    const r = Math.max(rCab, rCue) + volY * 0.6;
    return new THREE.Vector3(h.centro.x + Math.sin(a) * r, y, h.centro.z + Math.cos(a) * r);
  };
  const pos: number[] = [], col: number[] = [];
  const sombra = raiz.clone().multiplyScalar(0.7);
  for (let i = 0; i < filas.length - 1; i++) {
    const u = i / (filas.length - 1);
    const c = sombra.clone().lerp(puntas.clone().multiplyScalar(0.75), Math.pow(u, 1.6));
    for (let k = 0; k < cols; k++) {
      // El borde inferior se recorta en picos para que no parezca una cortina
      const aA = a0 + ((a1 - a0) * k) / cols, aB = a0 + ((a1 - a0) * (k + 1)) / cols;
      const yBajo = i === filas.length - 2 ? filas[i + 1] + (k % 2 ? 0.03 : 0) : filas[i + 1];
      const p1 = punto(aA, filas[i]), p2 = punto(aB, filas[i]), p3 = punto(aA, yBajo), p4 = punto(aB, i === filas.length - 2 ? filas[i + 1] + ((k + 1) % 2 ? 0.03 : 0) : filas[i + 1]);
      pos.push(...p1.toArray(), ...p3.toArray(), ...p2.toArray(), ...p2.toArray(), ...p3.toArray(), ...p4.toArray());
      for (let j = 0; j < 6; j++) col.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
