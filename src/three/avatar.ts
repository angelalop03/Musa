// Avatar 3D de Ángela (estilizado, construido por código a partir de su foto):
// cara ovalada alargada con mandíbula definida, nariz recta, labios carnosos, pecas y piel oliva bronceada;
// ojos 3D gris azulado con halo verde agua; cejas oscuras pobladas; pelo castaño oscuro con raya al medio,
// volumen tipo blowout, ondas grandes y puntas más claras; collar de estrella.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { svgCara, svgResalte, svgMascaraPelo, svgHuecosOjos, pintarSVG, OJOS_CHART, type Capa } from './texturas';
import type { Zona } from '../data/rutinas';

export type Escote = 'V' | 'R' | 'B';
export type Manga = 'larga' | 'sin';
export type Tejido = 'mate' | 'saten' | 'terciopelo';
export type Metal = 'oro' | 'plata';
export type EstadoAvatar = {
  prenda: string; escote: Escote; manga: Manga; tejido: Tejido; metal: Metal;
  labio: string | null; maquillaje: Capa[]; resalte: Zona[]; encuadre: 'busto' | 'cara'; girar: boolean;
};
export const ESTADO_INICIAL: EstadoAvatar = {
  prenda: '#6D1A36', escote: 'V', manga: 'larga', tejido: 'saten', metal: 'oro', labio: null, maquillaje: [], resalte: [], encuadre: 'busto', girar: true,
};

// Medidas en metros. La textura de la cara usa la «face chart» 240×230: x 58..182, y 20..200
const RX = 0.077, RY = 0.097, RZ = 0.092;
const OFF = 0.042; // el cuerpo sube para que el cuello tenga la longitud justa
const SKIN = '#C99677';
const aX = (cx: number) => ((cx - 120) / 62) * RX;
const aY = (cy: number) => (-(cy - 110) / 90) * RY;
const G = (x: number, y: number) => Math.exp(-(x * x + y * y));
const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Escultura de la cabeza: elipsoide + rasgos (cuencas, tabique y punta de la nariz, pómulos, labios, barbilla)
function deformar(ux: number, uy: number, uz: number) {
  let X = ux * RX, Y = uy * RY, Z = uz * RZ;
  if (uy < 0) {
    const t = -uy;
    X *= 1 - 0.36 * Math.pow(t, 1.6) - (t > 0.78 ? 0.6 * (t - 0.78) : 0);
    Z *= 1 - 0.1 * t * t;
  }
  if (uz < 0) Z *= 0.95;
  const f = suave(0.25, 0.6, uz);
  if (f > 0) {
    const ex = aX(OJOS_CHART.x), ey = aY(OJOS_CHART.y);
    let d = 0;
    d -= 0.0075 * (G((X - ex) / 0.0135, (Y - ey) / 0.0095) + G((X + ex) / 0.0135, (Y - ey) / 0.0095));
    d += 0.0042 * (G((X - ex) / 0.019, (Y - 0.02) / 0.0065) + G((X + ex) / 0.019, (Y - 0.02) / 0.0065));
    // Nariz recta: tabique que sube hacia la punta, punta, aletas y surco
    const tramo = Math.exp(-Math.pow((Y + 0.012) / 0.026, 4));
    d += (0.004 + 0.013 * Math.min(1, Math.max(0, (0.012 - Y) / 0.046))) * Math.exp(-Math.pow(X / 0.0058, 2)) * tramo;
    d += 0.0055 * G(X / 0.0085, (Y + 0.033) / 0.0075);
    d += 0.0038 * (G((X - 0.0105) / 0.0058, (Y + 0.036) / 0.0055) + G((X + 0.0105) / 0.0058, (Y + 0.036) / 0.0055));
    d -= 0.003 * G(X / 0.011, (Y + 0.043) / 0.0035);
    // Pómulos y hueco bajo el pómulo
    d += 0.0052 * (G((X - 0.043) / 0.018, (Y + 0.012) / 0.016) + G((X + 0.043) / 0.018, (Y + 0.012) / 0.016));
    d -= 0.0028 * (G((X - 0.05) / 0.014, (Y + 0.047) / 0.014) + G((X + 0.05) / 0.014, (Y + 0.047) / 0.014));
    // Labios carnosos y comisura
    d += 0.0055 * G(X / 0.017, (Y + 0.0505) / 0.0048);
    d += 0.0065 * G(X / 0.0155, (Y + 0.0615) / 0.0058);
    d -= 0.0022 * G(X / 0.021, (Y + 0.0558) / 0.0014);
    // Barbilla
    d += 0.0048 * G(X / 0.016, (Y + 0.087) / 0.012);
    Z += d * f;
  }
  return new THREE.Vector3(X, Y, Z);
}

// UV proyectada de frente (coincide con texturas.ts). La nuca va a las esquinas, que son piel o pelo.
function geometriaCabeza(escala = 1, modo: 'piel' | 'pelo' = 'piel') {
  const g = new THREE.SphereGeometry(1, 160, 120);
  g.rotateZ(Math.PI / 2); // polos en los lados (tapados por el pelo): sin brillos raros en la coronilla
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const ux = p.getX(i), uy = p.getY(i), uz = p.getZ(i);
    const v = deformar(ux, uy, uz).multiplyScalar(escala);
    p.setXYZ(i, v.x, v.y, v.z);
    if (uz < -0.15) { if (modo === 'pelo' && uy < -0.25) uv.setXY(i, 0.5, 0.005); else uv.setXY(i, ux > 0 ? 0.99 : 0.01, 0.99); }
    else uv.setXY(i, (v.x / escala / RX + 1) / 2, (v.y / escala / RY + 1) / 2);
  }
  g.computeVertexNormals();
  return g;
}

// Profundidad de la superficie de la cara en (X, Y), para colocar los ojos
function zSuperficie(X: number, Y: number) {
  const ux = X / RX, uy = Y / RY;
  return deformar(ux, uy, Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy))).z;
}

// Globo ocular: esclerótica, iris gris azulado con halo verde agua, anillo oscuro y pupila
function texturaOjo() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d')!;
  const g0 = x.createRadialGradient(128, 128, 30, 128, 128, 128); g0.addColorStop(0, '#f6f1ec'); g0.addColorStop(0.8, '#efe6e0'); g0.addColorStop(1, '#e2c9c2');
  x.fillStyle = g0; x.fillRect(0, 0, 256, 256);
  const r = 58;
  const g1 = x.createRadialGradient(128, 128, 8, 128, 128, r);
  g1.addColorStop(0, '#7f9a8e'); g1.addColorStop(0.32, '#a9c4b8'); g1.addColorStop(0.55, '#90a9ad'); g1.addColorStop(0.86, '#7891a0'); g1.addColorStop(1, '#3f4f57');
  x.fillStyle = g1; x.beginPath(); x.arc(128, 128, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1;
  for (let i = 0; i < 70; i++) { const a = (i / 70) * Math.PI * 2; x.beginPath(); x.moveTo(128 + Math.cos(a) * 20, 128 + Math.sin(a) * 20); x.lineTo(128 + Math.cos(a) * (r - 6), 128 + Math.sin(a) * (r - 6)); x.stroke(); }
  x.strokeStyle = '#3a474d'; x.lineWidth = 5; x.beginPath(); x.arc(128, 128, r - 2, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#0d0d0f'; x.beginPath(); x.arc(128, 128, 21, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function geometriaOjo(R: number) {
  const g = new THREE.SphereGeometry(R, 40, 30);
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / R * 0.5 + 0.5, p.getY(i) / R * 0.5 + 0.5);
  return g;
}

// Torso: perfil de la cadera al cuello, girado; frente en +z
const PERFIL: [number, number][] = [[0.15, -0.8], [0.148, -0.7], [0.137, -0.6], [0.134, -0.55], [0.148, -0.46], [0.16, -0.4], [0.17, -0.335], [0.177, -0.29], [0.168, -0.258], [0.125, -0.228], [0.078, -0.208], [0.046, -0.192]];
const PROF = 0.62;
function geometriaTorso(extra = 0, pliegues = false) {
  const pts = PERFIL.map(([r, y]) => new THREE.Vector2(r + extra, y));
  const g = new THREE.LatheGeometry(pts, 128, Math.PI, Math.PI * 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), z = p.getZ(i);
    const y = p.getY(i);
    if (pliegues && y < -0.44) { const a = Math.atan2(x, z); const k = 1 + 0.012 * Math.sin(a * 9 + y * 22) * Math.min(1, (-0.44 - y) * 6); x *= k; z *= k; }
    if (z > 0) z += 0.05 * (G((x + 0.062) / 0.05, (y + 0.405) / 0.05) + G((x - 0.062) / 0.05, (y + 0.405) / 0.05));
    p.setXYZ(i, x, y, z * PROF);
  }
  g.computeVertexNormals();
  return g;
}
const radioTorso = (a: number, y: number) => {
  let r = PERFIL[0][0];
  for (let i = 0; i < PERFIL.length - 1; i++) {
    const [r0, y0] = PERFIL[i], [r1, y1] = PERFIL[i + 1];
    if (y >= y0 && y <= y1) r = r0 + ((y - y0) / (y1 - y0)) * (r1 - r0);
  }
  if (y > PERFIL[PERFIL.length - 1][1]) r = 0.045;
  const s = Math.sin(a), c = Math.cos(a);
  return 1 / Math.sqrt((s / r) ** 2 + (c / (r * PROF)) ** 2);
};

// Pelo: raya al medio, pegado en la coronilla, volumen blowout desde el pómulo, ondas grandes y puntas más claras
function geometriaPelo() {
  const rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const geos: THREE.BufferGeometry[] = [];
  const raiz = new THREE.Color('#21150f'), medio = new THREE.Color('#3a271d'), punta = new THREE.Color('#6e4b36');
  const enCabeza = (a: number, e: number, k: number) => new THREE.Vector3(RX * k * Math.cos(e) * Math.sin(a), RY * k * Math.sin(e), RZ * k * Math.cos(e) * Math.cos(a));
  const raya = (th: number, lado: number) => new THREE.Vector3(lado * 0.008, RY * 0.97 * Math.sin(th), RZ * 0.97 * Math.cos(th));
  const colorear = (g: THREE.BufferGeometry) => {
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const t = Math.min(1, Math.max(0, (0.02 - p.getY(i)) / 0.58));
      if (t < 0.5) c.copy(raiz).lerp(medio, t * 2); else c.copy(medio).lerp(punta, Math.pow((t - 0.5) * 2, 1.4));
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  };
  const N = 380;
  for (let i = 0; i < N; i++) {
    const lado = i % 2 ? 1 : -1;
    const delante = rnd() < 0.52;
    const a0 = lado * (delante ? 0.98 + rnd() * 0.6 : 1.62 + rnd() * 1.48);
    const grupo = Math.round(Math.abs(a0) * 5);
    const fase = grupo * 1.3 + rnd() * 1.9;
    const largo = -0.5 - rnd() * 0.12 - (delante ? 0.02 : 0);
    const volumen = (0.5 + rnd() * 0.5) * 0.032;
    const pts: THREE.Vector3[] = [];
    if (delante) {
      pts.push(raya(0.95 + rnd() * 0.55, lado));
      pts.push(enCabeza(lado * 0.42, 1.0, 1.04));
      pts.push(enCabeza(a0 * 0.92, 0.62, 1.06));
      pts.push(enCabeza(a0, 0.2, 1.09));
    } else {
      const th = 1.55 + rnd() * 0.85;
      pts.push(raya(th, lado));
      pts.push(enCabeza(a0, 0.95, 1.05));
      pts.push(enCabeza(a0, 0.55, 1.07));
      pts.push(enCabeza(a0, 0.12, 1.1));
    }
    for (let y = -0.045; y >= largo; y -= 0.022) {
      let a = a0;
      if (delante && y < -0.16) a = lado * (Math.abs(a0) + (0.6 - Math.abs(a0)) * Math.min(1, (-0.16 - y) / 0.17));
      const rCabeza = y > -0.11 ? Math.hypot(RX * Math.sin(a), RZ * Math.cos(a)) * 1.12 : 0;
      const vol = volumen * suave(-0.03, -0.24, y) * (1 - 0.35 * suave(-0.4, -0.6, y));
      const r = Math.max(rCabeza, radioTorso(a, y - OFF) + 0.012) + 0.004 + vol;
      const amp = 0.003 + 0.013 * suave(-0.1, -0.32, y) + 0.01 * suave(largo + 0.1, largo, y);
      const onda = amp * Math.sin(y * 34 + fase);
      const fuera = 0.005 * Math.cos(y * 34 + fase) * suave(-0.1, -0.3, y);
      const px = Math.sin(a) * (r + fuera) + Math.cos(a) * onda, pz = Math.cos(a) * (r + fuera) - Math.sin(a) * onda;
      pts.push(new THREE.Vector3(px, y, pz));
    }
    const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    geos.push(colorear(new THREE.TubeGeometry(curva, 72, 0.0036 + rnd() * 0.0024, 5, false)));
  }
  // Masa de pelo por detrás para dar volumen y tapar huecos
  const perfil = [[0.074, 0.06], [0.086, 0], [0.098, -0.08], [0.15, -0.17], [0.205, -0.27], [0.225, -0.37], [0.222, -0.47], [0.2, -0.58]].map(([r, y]) => new THREE.Vector2(r, y));
  const masa = new THREE.LatheGeometry(perfil, 72, Math.PI * 0.6, Math.PI * 0.8);
  const mp = masa.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < mp.count; i++) {
    const y = mp.getY(i), a = Math.atan2(mp.getX(i), mp.getZ(i));
    const k = 1 + 0.07 * Math.sin(a * 13 + y * 30) * Math.min(1, -y * 3);
    mp.setXYZ(i, mp.getX(i) * k, y, mp.getZ(i) * k * 0.8);
  }
  masa.computeVertexNormals();
  geos.push(colorear(masa));
  const g = mergeGeometries(geos);
  geos.forEach((x) => x.dispose());
  return g;
}

function capsula(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) {
  const d = b.clone().sub(a);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, d.length(), 8, 24), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

function estrella(r: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * rr, y = -Math.sin(a) * rr;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.002, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0008, bevelSegments: 2 });
}

// Recorte del escote en la textura alfa de la prenda (blanco = tela)
function pintarEscote(c: HTMLCanvasElement, escote: Escote, manga: Manga) {
  const x = c.getContext('2d')!, W = c.width, H = c.height;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#000';
  const cx = W / 2;
  x.beginPath();
  if (escote === 'V') { x.moveTo(cx - W * 0.075, 0); x.lineTo(cx, H * 0.36); x.lineTo(cx + W * 0.075, 0); }
  else if (escote === 'R') { x.ellipse(cx, 0, W * 0.07, H * 0.1, 0, 0, Math.PI); }
  else { x.ellipse(cx, 0, W * 0.2, H * 0.05, 0, 0, Math.PI); x.ellipse(0, 0, W * 0.2, H * 0.05, 0, 0, Math.PI); x.ellipse(W, 0, W * 0.2, H * 0.05, 0, 0, Math.PI); }
  x.fill();
  x.beginPath(); x.ellipse(0, 0, W * 0.06, H * 0.05, 0, 0, Math.PI * 2); x.ellipse(W, 0, W * 0.06, H * 0.05, 0, 0, Math.PI * 2); x.fill();
  if (manga === 'sin' && escote !== 'B') {
    for (const u of [0.25, 0.75]) { x.beginPath(); x.ellipse(W * u, 0, W * 0.1, H * 0.075, 0, 0, Math.PI); x.fill(); }
  }
}

const TEJIDOS: Record<Tejido, Partial<THREE.MeshPhysicalMaterialParameters>> = {
  mate: { roughness: 0.88, sheen: 0.15, sheenRoughness: 0.9, clearcoat: 0 },
  saten: { roughness: 0.3, sheen: 0.9, sheenRoughness: 0.28, clearcoat: 0.35, clearcoatRoughness: 0.25 },
  terciopelo: { roughness: 1, sheen: 1, sheenRoughness: 0.75, clearcoat: 0 },
};

export class EscenaAvatar {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.02, 20);
  private controls: OrbitControls;
  private estado: EstadoAvatar = { ...ESTADO_INICIAL };
  private telaMat: THREE.MeshPhysicalMaterial;
  private metalMat: THREE.MeshStandardMaterial;
  private caraCanvas = document.createElement('canvas');
  private caraTex: THREE.CanvasTexture;
  private resalteCanvas = document.createElement('canvas');
  private resalteTex: THREE.CanvasTexture;
  private resalteMat: THREE.MeshBasicMaterial;
  private escoteCanvas = document.createElement('canvas');
  private escoteTex: THREE.CanvasTexture;
  private reflejo: THREE.PointLight;
  private mangas: THREE.Mesh[] = [];
  private objetivo = { pos: new THREE.Vector3(), mira: new THREE.Vector3() };
  private ro: ResizeObserver;
  private reloj = new THREE.Clock();
  private parado = 0;
  private ficha = 0;

  constructor(private canvas: HTMLCanvasElement, inicial: Partial<EstadoAvatar> = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.45;

    // Luz de estudio: principal cálida desde arriba a la derecha, relleno frío, contraluz para el pelo
    this.scene.add(new THREE.HemisphereLight('#fff6f0', '#3b2a31', 0.6));
    const clave = new THREE.DirectionalLight('#fff1e4', 2.5); clave.position.set(0.7, 0.9, 1.3); this.scene.add(clave);
    const relleno = new THREE.DirectionalLight('#e6ecff', 0.75); relleno.position.set(-1.1, 0.2, 0.7); this.scene.add(relleno);
    const contra = new THREE.DirectionalLight('#ffe9d6', 2); contra.position.set(-0.3, 0.8, -1.3); this.scene.add(contra);
    this.reflejo = new THREE.PointLight('#ffffff', 0.12, 0.5, 2); this.reflejo.position.set(0, -0.2, 0.16); this.scene.add(this.reflejo);

    // Texturas
    this.caraCanvas.width = this.caraCanvas.height = 1024;
    this.caraTex = new THREE.CanvasTexture(this.caraCanvas); this.caraTex.colorSpace = THREE.SRGBColorSpace; this.caraTex.anisotropy = 4;
    this.resalteCanvas.width = this.resalteCanvas.height = 512;
    this.resalteTex = new THREE.CanvasTexture(this.resalteCanvas);
    this.escoteCanvas.width = 512; this.escoteCanvas.height = 256;
    this.escoteTex = new THREE.CanvasTexture(this.escoteCanvas);
    const lienzo = (w: number) => { const c = document.createElement('canvas'); c.width = c.height = w; return c; };
    const peloCanvas = lienzo(512), huecosCanvas = lienzo(1024);
    const peloTex = new THREE.CanvasTexture(peloCanvas), huecosTex = new THREE.CanvasTexture(huecosCanvas);
    pintarSVG(svgMascaraPelo(), peloCanvas).then(() => { peloTex.needsUpdate = true; });
    pintarSVG(svgHuecosOjos(), huecosCanvas).then(() => { huecosTex.needsUpdate = true; });

    // Materiales
    const piel = new THREE.MeshPhysicalMaterial({ color: SKIN, roughness: 0.6, sheen: 0.35, sheenColor: new THREE.Color('#ffb4a2'), sheenRoughness: 0.6, clearcoat: 0.05 });
    const cara = new THREE.MeshPhysicalMaterial({ map: this.caraTex, alphaMap: huecosTex, alphaTest: 0.5, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#ffb09c'), sheenRoughness: 0.55, clearcoat: 0.1, clearcoatRoughness: 0.45 });
    const pelo = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.46, sheen: 0.7, sheenColor: new THREE.Color('#8a6346'), sheenRoughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.3 });
    const casco = new THREE.MeshPhysicalMaterial({ color: '#21150f', roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color('#6b4a36'), alphaMap: peloTex, alphaTest: 0.5, side: THREE.DoubleSide });
    this.telaMat = new THREE.MeshPhysicalMaterial({ color: '#6D1A36', side: THREE.DoubleSide, alphaMap: this.escoteTex, alphaTest: 0.5 });
    this.metalMat = new THREE.MeshStandardMaterial({ color: '#e9c46f', metalness: 1, roughness: 0.16 });
    this.resalteMat = new THREE.MeshBasicMaterial({ map: this.resalteTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, color: '#c27d8f' });

    // Cabeza
    const cabeza = new THREE.Group();
    cabeza.add(new THREE.Mesh(geometriaCabeza(), cara));
    const brillo = new THREE.Mesh(geometriaCabeza(1.002), this.resalteMat); brillo.renderOrder = 2; cabeza.add(brillo);

    // Ojos 3D en las cuencas, vistos a través de la abertura del párpado
    const R = 0.0134;
    const ojoMat = new THREE.MeshPhysicalMaterial({ map: texturaOjo(), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 });
    const fondoMat = new THREE.MeshStandardMaterial({ color: '#5a3631', roughness: 1 });
    const ex = aX(OJOS_CHART.x), ey = aY(OJOS_CHART.y), ez = zSuperficie(ex, ey);
    for (const s of [-1, 1]) {
      const ojo = new THREE.Mesh(geometriaOjo(R), ojoMat);
      ojo.position.set(s * ex, ey + 0.0019, ez - R + 0.0016);
      ojo.rotation.y = s * -0.06;
      cabeza.add(ojo);
      const fondo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.6, 20, 14), fondoMat);
      fondo.position.set(s * ex, ey, ez - R * 2.75); cabeza.add(fondo);
    }
    for (const s of [-1, 1]) {
      const oreja = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), piel);
      oreja.scale.set(0.007, 0.022, 0.014); oreja.position.set(s * RX * 0.97, -0.01, -0.006); cabeza.add(oreja);
    }
    cabeza.add(new THREE.Mesh(geometriaCabeza(1.045, 'pelo'), casco));
    cabeza.add(new THREE.Mesh(geometriaPelo(), pelo));
    this.scene.add(cabeza);

    // Cuello, torso, prenda y brazos
    const cuerpo = new THREE.Group(); cuerpo.position.y = OFF; this.scene.add(cuerpo);
    const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.046, 0.16, 32), piel); cuello.position.set(0, -0.15, -0.012); cuerpo.add(cuello);
    cuerpo.add(new THREE.Mesh(geometriaTorso(), piel));
    cuerpo.add(new THREE.Mesh(geometriaTorso(0.0035, true), this.telaMat));
    const brazos: [THREE.Vector3, THREE.Vector3, number][] = [];
    for (const s of [-1, 1]) {
      brazos.push([new THREE.Vector3(s * 0.163, -0.285, -0.005), new THREE.Vector3(s * 0.2, -0.54, -0.012), 0.031]);
      brazos.push([new THREE.Vector3(s * 0.2, -0.54, -0.012), new THREE.Vector3(s * 0.212, -0.79, 0.03), 0.027]);
    }
    for (const [a, b, r] of brazos) {
      cuerpo.add(capsula(a, b, r, piel));
      const m = capsula(a, b, r * 1.14, this.telaMat); this.mangas.push(m); cuerpo.add(m);
    }

    // Collar fino con estrella (como el suyo)
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.0009, 8, 96), this.metalMat);
    collar.rotation.x = Math.PI / 2 - 0.42; collar.scale.set(1, 0.72, 1); collar.position.set(0, -0.228, 0.008); cuerpo.add(collar);
    const colgante = new THREE.Mesh(estrella(0.0075), this.metalMat); colgante.position.set(0, -0.268, 0.058); colgante.rotation.x = -0.35; cuerpo.add(colgante);

    // Cámara y controles
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, rotateSpeed: 0.75, minDistance: 0.25, maxDistance: 2.4, minPolarAngle: Math.PI * 0.28, maxPolarAngle: Math.PI * 0.64, autoRotateSpeed: 0.9 });
    this.controls.addEventListener('start', () => { this.controls.autoRotate = false; this.parado = 0; });
    this.controls.addEventListener('end', () => { this.parado = performance.now(); });

    this.ro = new ResizeObserver(() => this.redimensionar());
    this.ro.observe(canvas.parentElement ?? canvas);
    this.actualizar({ ...inicial }, true);
    this.camera.position.copy(this.objetivo.pos); this.controls.target.copy(this.objetivo.mira);
    this.renderer.setAnimationLoop(() => this.fotograma());
  }

  private redimensionar() {
    const el = this.canvas.parentElement ?? this.canvas;
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w / h > 1 ? 22 : 26;
    this.camera.updateProjectionMatrix();
  }

  actualizar(p: Partial<EstadoAvatar>, forzar = false) {
    const antes = this.estado;
    const e = (this.estado = { ...this.estado, ...p });
    const tejido = TEJIDOS[e.tejido];
    this.telaMat.setValues({ color: new THREE.Color(e.prenda), sheenColor: new THREE.Color(e.prenda).lerp(new THREE.Color('#ffffff'), e.tejido === 'terciopelo' ? 0.35 : 0.55), ...tejido });
    this.telaMat.needsUpdate = true;
    this.reflejo.color.set(e.prenda);
    this.metalMat.color.set(e.metal === 'oro' ? '#e9c46f' : '#e1e4ea');
    this.mangas.forEach((m) => (m.visible = e.manga === 'larga'));
    if (forzar || antes.escote !== e.escote || antes.manga !== e.manga) { pintarEscote(this.escoteCanvas, e.escote, e.manga); this.escoteTex.needsUpdate = true; }
    if (forzar || antes.labio !== e.labio || JSON.stringify(antes.maquillaje) !== JSON.stringify(e.maquillaje)) {
      const yo = ++this.ficha;
      pintarSVG(svgCara(e.maquillaje, e.labio), this.caraCanvas).then(() => { if (yo === this.ficha) this.caraTex.needsUpdate = true; });
    }
    if ((forzar || antes.resalte.join() !== e.resalte.join()) && e.resalte.length) {
      pintarSVG(svgResalte(e.resalte), this.resalteCanvas).then(() => { this.resalteTex.needsUpdate = true; });
    }
    if (forzar || antes.encuadre !== e.encuadre) {
      if (e.encuadre === 'cara') { this.objetivo.mira.set(0, -0.012, 0.02); this.objetivo.pos.set(0.12, 0.0, 0.62); }
      else { this.objetivo.mira.set(0, -0.165, 0); this.objetivo.pos.set(0.26, -0.09, 1.42); }
      this.parado = -1;
    }
    this.controls.autoRotate = e.girar && this.parado !== 0;
  }

  private fotograma() {
    const t = this.reloj.getElapsedTime();
    if (this.parado === -1) {
      this.camera.position.lerp(this.objetivo.pos, 0.08);
      this.controls.target.lerp(this.objetivo.mira, 0.08);
      if (this.camera.position.distanceTo(this.objetivo.pos) < 0.002) this.parado = performance.now();
    } else if (this.estado.girar && this.parado > 0 && performance.now() - this.parado > 3500) {
      this.controls.autoRotate = true;
    }
    this.resalteMat.opacity = this.estado.resalte.length ? 0.32 + 0.26 * Math.sin(t * 3.2) : 0;
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  destruir() {
    this.renderer.setAnimationLoop(null);
    this.ro.disconnect();
    this.controls.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach((x) => { const mm = x as THREE.MeshStandardMaterial; mm.map?.dispose(); mm.alphaMap?.dispose(); x.dispose(); });
    });
    [this.caraTex, this.resalteTex, this.escoteTex].forEach((t) => t.dispose());
    this.renderer.dispose();
  }
}
