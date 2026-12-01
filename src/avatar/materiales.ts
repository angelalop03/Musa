// Materiales del avatar (fase 4). Todos con caras planas: el volumen lo dan la luz y las facetas.
// Se comparten por tipo y color para no crear un material por malla.
import * as THREE from 'three';

export type TipoMaterial = 'piel' | 'tela' | 'tela-oscura' | 'calzado' | 'pelo' | 'metal' | 'labios';

const cache = new Map<string, THREE.Material>();
const claro = (hex: string, l: number) => new THREE.Color(hex).offsetHSL(0, -0.05, l);

export function material(tipo: TipoMaterial, color = '#ffffff', extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}): THREE.Material {
  const clave = `${tipo}|${color}|${JSON.stringify(extra)}`;
  const hecho = cache.get(clave);
  if (hecho) return hecho;
  const base = { color, flatShading: true, vertexColors: true, metalness: 0 } as const;
  let m: THREE.Material;
  switch (tipo) {
    case 'piel':
      // Piel: mate con un velo cálido en los bordes (sheen), que imita el melocotón de la piel a contraluz
      m = new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.62, sheen: 0.35, sheenRoughness: 0.55, sheenColor: new THREE.Color('#ffd2bf'), ...extra });
      break;
    case 'labios':
      m = new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.2, sheenColor: new THREE.Color('#ffc4c4'), ...extra });
      break;
    case 'tela':
      // Punto y algodón: sin brillo, con el velo de las fibras en los bordes
      m = new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.86, sheen: 0.7, sheenRoughness: 0.7, sheenColor: claro(color, 0.22), side: THREE.DoubleSide, ...extra });
      break;
    case 'tela-oscura':
      // Negro y marino: sin el velo de las fibras se verían planos como un agujero
      m = new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.8, sheen: 0.6, sheenRoughness: 0.6, sheenColor: claro(color, 0.22), side: THREE.DoubleSide, ...extra });
      break;
    case 'calzado':
      m = new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25, ...extra });
      break;
    case 'pelo':
      // Pelo: brillo suave y cálido que recorre los mechones
      m = new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.55, sheen: 0.35, sheenRoughness: 0.45, sheenColor: new THREE.Color('#9a6a4c'), side: THREE.DoubleSide, ...extra });
      break;
    case 'metal':
      m = new THREE.MeshStandardMaterial({ color, flatShading: true, metalness: 1, roughness: 0.22, ...extra });
      break;
  }
  cache.set(clave, m);
  return m;
}

// Las telas muy oscuras necesitan otro tratamiento para que se lea su volumen
export const tipoTela = (hex: string): TipoMaterial => (new THREE.Color(hex).getHSL({ h: 0, s: 0, l: 0 }).l < 0.18 ? 'tela-oscura' : 'tela');
