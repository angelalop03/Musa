# Especificación de la app

## Objetivo
Una PWA para usar a diario desde el móvil que responda tres preguntas:
1. **¿Me sienta bien esto?** (una prenda, un color, un producto que voy a comprar)
2. **¿Qué me pongo hoy?** (look del día con lo que tengo)
3. **¿Cómo me maquillo?** (rutina paso a paso con mis productos)

Gratis de mantener: Vercel (hobby), almacenamiento local o Supabase (free tier) e IA gratuita (Gemini free tier). Ver `05-ia-gratis.md`.

## Funciones por prioridad

### Fase 1: núcleo sin IA (100 % gratis y offline)
- **Mi perfil**: diagnóstico, rasgos y reglas de oro (de `data/perfil.json`).
- **Mi paleta**: muestras por categoría con HEX, «por qué» y «cómo combinar». Tocar copia el HEX.
- **Comprobador de color**: subir o hacer foto de una prenda, elegir el área (o usar el centro) → se extrae el color dominante en el navegador (canvas) → semáforo verde, ámbar o rojo comparando con la paleta mediante distancia de color ΔE (ver `starter/color.js`). Sin IA y sin coste.
- **Probador**: mi foto con la camisa recoloreada al color elegido y comparación A/B (como `referencias/probador-colores.html`).
- **Maquillaje**: inventario con dibujos, rutina paso a paso con casillas y temporizador, y diagnóstico de la máscara (como `referencias/tutorial-soft-bronze-glam.html`).

### Fase 2: armario y looks
- **Armario**: añadir prendas (foto, tipo, color detectado automáticamente, temporada y etiquetas). Valoración automática según la paleta.
- **Look del día**: propone 3 combinaciones con prendas del armario según las reglas (neutro oscuro + 1 color, cerca de la cara un color profundo…), y el labio y los ojos que van con ellas.
- **Diario**: guardar el look que me puse y puntuar «cómo me sentí». Sirve para aprender mis preferencias reales (p. ej. el caqui salvia funciona).
- **Lista de deseos**: pegar referencia, enlace o foto de lo que voy a comprar → veredicto.

### Fase 3: asesora IA
- Chat restringido a ropa, colorimetría, maquillaje, pelo, accesorios y «cómo me sienta».
- Se le puede adjuntar una foto (prenda, look o producto).
- Recibe siempre el contexto: perfil, paleta, inventario de maquillaje y prendas relevantes.
- Fuera de tema → rechazo amable y en una línea.
- Límite diario de mensajes en la app para no agotar el free tier.

## Pantallas (móvil primero)
Barra inferior: **Hoy** · **Armario** · **Probador** · **Maquillaje** · **Asesora**
- Hoy: look sugerido, labial del día y acceso rápido al comprobador de color.
- Armario: cuadrícula de prendas con un punto de semáforo en cada una; filtros por color y tipo.
- Probador: foto, carrusel de colores y A/B.
- Maquillaje: rutinas (diaria, sofisticada, noche) e inventario.
- Asesora: chat con botón de cámara y sugerencias rápidas («¿me sienta este color?», «¿qué labial con esto?»).

## Modelo de datos

```ts
type Perfil = { estacion: string; secundaria: string; rasgos: Rasgo[]; reglas: string[] }
type ColorPaleta = { nombre: string; hex: string; categoria: 'neutro'|'top'|'especial'|'elegante'|'romantico'|'sensual'|'evitar'; porque: string; combina: string; cercaCara: boolean }
type Prenda = { id: string; nombre: string; tipo: 'top'|'body'|'vestido'|'abrigo'|'jersey'|'pantalon'|'falda'|'zapato'|'bolso'|'joya'; hex: string; foto?: string; veredicto: 'ok'|'limite'|'evitar'; notas?: string; estado: 'tengo'|'pedido'|'deseo' }
type Producto = { id: string; marca: string; nombre: string; tipo: string; tono?: string; hex?: string; uso: string; valoracion: 'si'|'moderacion'|'revisar'|'no' }
type Paso = { orden: number; titulo: string; minutos: number; productos: string[]; zonas: string[]; instrucciones: string[]; truco?: string; evita?: string }
type EntradaDiario = { fecha: string; prendas: string[]; maquillaje?: string; puntuacion: 1|2|3|4|5; nota?: string }
```

Almacenamiento: fase 1 y 2 en IndexedDB (sin cuenta); opcional, sincronizar con Supabase más adelante (Ángela ya lo usa en otros proyectos).

## Lógica del semáforo de color
1. Convertir el HEX a CIELAB.
2. Calcular ΔE2000 frente a todos los colores de la paleta (incluidos los de «evitar»).
3. Si el más cercano es de la paleta buena con ΔE < 12 → **verde**; si es de «evitar» con ΔE < 12 → **rojo**; en otro caso, **ámbar**.
4. Reglas extra: saturación muy alta (croma > 70) junto a la cara → ámbar («compite con tus ojos»); luminosidad entre 55 y 75 con croma bajo y tono cálido → ámbar («puede apagarte»).

## Diseño
- Estética editorial y elegante: blanco, tinta y burdeos `#6D1A36` como acento; tipografía Bodoni Moda + Inter (como las páginas de `referencias/`).
- Dibujos SVG propios (caras con zonas, productos), sin fotos de stock.
- Modo oscuro.
