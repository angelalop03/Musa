# Mi asesora de estilo

App personal y diaria para Ángela: colorimetría, armario, maquillaje y una asesora con IA que **solo** responde sobre ropa, maquillaje, pelo y cómo te sientan las cosas.

Todo lo que se ha hablado en la conversación de análisis (diagnóstico de color, paleta, productos de maquillaje, prendas, tutoriales) está recogido aquí para que Claude Code pueda construir la app sin tener que explicárselo de nuevo.

## Cómo empezar

1. Abre esta carpeta en VS Code y lanza Claude Code en ella.
2. Escríbele: **«Lee CLAUDE.md y construye la fase 1»**.
3. Para la IA gratuita, consigue una API key de Google AI Studio (ver `docs/05-ia-gratis.md`) y guárdala en `.env.local` como `GEMINI_API_KEY`. Nunca la subas a GitHub.

## Qué hay en la carpeta

| Ruta | Contenido |
|---|---|
| `CLAUDE.md` | Instrucciones para Claude Code: stack, fases, reglas de diseño y de IA |
| `docs/01-perfil-de-color.md` | Diagnóstico de colorimetría actualizado y su razonamiento |
| `docs/02-maquillaje.md` | Inventario de productos, rutina soft bronze glam, problema de la máscara |
| `docs/03-armario.md` | Prendas y joyas mencionadas, con su valoración |
| `docs/04-especificacion-app.md` | Funciones, pantallas, modelo de datos y fases |
| `docs/05-ia-gratis.md` | Qué IA usar gratis, límites, privacidad y alternativa de pago |
| `docs/06-pelo-y-olor.md` | Rutina de ondas que duran y ritual de olor en capas |
| `prompts/asesora-system-prompt.md` | Prompt de sistema de la asesora (restringida a estilo) |
| `data/*.json` | Perfil, paleta, maquillaje y armario en formato listo para la app |
| `starter/` | Código base: función serverless de IA y utilidades de color |
| `referencias/` | Las tres páginas creadas en la conversación (informe, probador, tutorial) |

## Nota sobre el diagnóstico

El informe HTML de `referencias/` es la **versión 1** (Invierno Brillante). Después, al ver que el caqui salvia te sienta bien y que el esmeralda, el zafiro y el cobalto restan protagonismo a tus ojos, el diagnóstico se ajustó a **Invierno Profundo, en su lado neutro**. La versión buena es `docs/01-perfil-de-color.md` y `data/paleta.json`.

## La app: **Musa**

PWA hecha con React + Vite + TypeScript. Todo se guarda en el móvil (IndexedDB), sin cuenta.

| Sección | Qué hace |
|---|---|
| **Inicio** | Portada de revista: titulares, tu color y tu labial del día, reglas de oro e índice |
| **De compras** (icono de cámara) | Foto de una prenda → semáforo de color al instante, sin IA. Referencia o enlace → la asesora la busca en internet y te da el veredicto |
| **Armario** | Prendas con semáforo, filtros y detección de color desde la foto |
| **Probador** | Avatar 3D con tus rasgos (escote, manga, tejido, metal) o tu foto recoloreada, con A/B |
| **Maquillaje** | Vista global del look y paso a paso sobre tu cara 3D (4 rutinas); tocador para probarte tus productos |
| **Pelo** | Ondas tipo blowout que duran: lavado, noche, mañana y día 2, con tus productos OGX, Pantene, Cecotec y churritos |
| **Olor** | Ritual en capas (OGX, Dove coco, Zara Cocoa Sunset), mapa de dónde aplicarla y reloj del día |
| **Asesora** | Chat con IA gratuita (Gemini), limitado a estilo y a 20 consultas al día |
| Perfil, Paleta, Diario, Deseos, Pelo, Olor | Desde la pantalla Inicio |

### En local
```powershell
npm install
npm run dev
```
Para la asesora, copia `.env.example` a `.env.local` y rellena `GEMINI_API_KEY` y `GEMINI_MODEL` (ver `docs/05-ia-gratis.md`). En local, `/api/asesora` lo sirve el propio Vite.

### En Vercel
Importa el repositorio (framework Vite) y añade `GEMINI_API_KEY` y `GEMINI_MODEL` en Settings → Environment Variables. Abre la web en el móvil y pulsa «Añadir a pantalla de inicio».

### Tu foto del probador
En la carpeta `privado/` (ignorada por git) están `foto.jpg` y `mascara.png`, sacadas del prototipo. En la app: Probador → «Añade tu foto» → elige `foto.jpg` → «Ya tengo una máscara» → `mascara.png`. También puedes pintar la prenda con el dedo sobre cualquier foto nueva.
