// Fotos: reducir en el navegador antes de guardar o enviar (máx. 768 px, JPEG 80 %)
export function cargarImagen(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, ko) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = ko;
    i.src = src;
  });
}

export function leerArchivo(f: File): Promise<string> {
  return new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => ok(r.result as string);
    r.onerror = ko;
    r.readAsDataURL(f);
  });
}

export async function reducirFoto(f: File | string, max = 768, calidad = 0.8): Promise<string> {
  const src = typeof f === 'string' ? f : await leerArchivo(f);
  const img = await cargarImagen(src);
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k);
  c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', calidad);
}
