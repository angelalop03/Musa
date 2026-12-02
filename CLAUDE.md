# CLAUDE.md: Mi asesora de estilo

Estás construyendo una PWA personal para Ángela (desarrolladora; Windows + PowerShell; despliega en Vercel; conoce React, Vite y Supabase). Lee primero, en este orden:

1. `docs/04-especificacion-app.md`: qué construir y en qué fases.
2. `docs/01-perfil-de-color.md`: el diagnóstico (fuente de verdad: **Invierno Profundo, lado neutro**).
3. `docs/05-ia-gratis.md`: la IA debe ser **gratuita** (Gemini free tier). No uses la API de Claude salvo que Ángela lo pida.
4. `data/*.json`: datos iniciales; la app los importa tal cual.
5. `referencias/*.html`: prototipos ya hechos (probador con recoloreado de foto, tutorial con caras SVG por zonas). Reutiliza sus ideas y su estética.

## Stack
- React + Vite + TypeScript, PWA (vite-plugin-pwa), CSS propio (sin librerías de UI pesadas).
- Datos locales en IndexedDB (idb-keyval o Dexie). Sin login en fases 1–2.
- Función serverless en `api/asesora.js` (Vercel) basada en `starter/api/asesora.js`.
- Utilidades de color: `starter/color.js` (HEX↔LAB, ΔE2000, color dominante, semáforo).

## Fases
- **Fase 1**: Perfil, Paleta, Comprobador de color (sin IA), Probador (recoloreado), Maquillaje (rutina con casillas e inventario con dibujos SVG).
- **Fase 2**: Diario y Lista de deseos (Ángela quitó el Armario y el Look del día).
- **Fase 3**: Asesora IA (chat + foto), restringida a estilo, con límite diario.
Termina y prueba cada fase antes de pasar a la siguiente. Pregunta a Ángela antes de añadir dependencias de pago.

## Reglas
- Todo en español de España.
- Móvil primero; barra inferior con Inicio · Probador · Paleta · Maquillaje · Asesora.
- Estética: blanco, tinta y burdeos `#6D1A36`; Bodoni Moda (títulos) + Inter (texto); modo oscuro; dibujos SVG propios.
- Nunca expongas API keys en el frontend. `.env.local` en `.gitignore`.
- El veredicto de color debe respetar las reglas de oro de `docs/01-perfil-de-color.md` y lo que Ángela ya ha comprobado: el caqui salvia le funciona con maquillaje rosado, los azules y verdes muy saturados le restan protagonismo a los ojos, y un violeta profundo (no eléctrico) se los resalta; si el veredicto dice que un color es eléctrico (como #7A219E), manda el veredicto.
- La foto personal de `referencias/probador-colores.html` es privada: no la subas a ningún repositorio público.
