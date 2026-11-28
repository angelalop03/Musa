# IA gratuita para la asesora

## Resumen honesto
- **La API de Claude no es gratis.** No tiene un plan gratuito; solo da un pequeño crédito de prueba al registrarse. Claude Haiku 5.5 es muy barato, pero hay que poner tarjeta.
- **La opción gratis de verdad es la API de Gemini (Google AI Studio).** Tiene un free tier sin tarjeta para los modelos Flash y Flash-Lite, que aceptan texto e imágenes, con límites de peticiones por minuto y por día.
- **Privacidad:** en el free tier de Gemini, Google puede usar las peticiones para mejorar sus productos. Si vas a mandar fotos de tu cara, tenlo en cuenta. Alternativa: que la IA solo reciba fotos de prendas o productos y texto, y que el análisis de tu cara se haga en el navegador (sin IA).

Comprobado el 27 nov 2026. Los nombres de los modelos y los límites cambian a menudo: **copia el ID exacto del modelo desde AI Studio**, no de tutoriales.

## Arquitectura recomendada

```
PWA (React + Vite) ──fetch──▶ /api/asesora (Vercel Serverless) ──▶ Gemini API (free)
                                     │
                                     └─ (opcional) Claude API si un día quieres pagar
```

- La API key va **solo** en la función serverless (variables de entorno de Vercel), nunca en el frontend.
- La función:
  1. Comprueba que la pregunta sea de estilo (prompt de sistema + filtro rápido de palabras clave).
  2. Inyecta el contexto (`data/perfil.json`, `paleta.json`, `maquillaje.json` y un resumen del armario).
  3. Limita las respuestas a ~250 palabras.
- Un único cambio de variable de entorno (`AI_PROVIDER=gemini|claude`) permite cambiar de proveedor. Ver `starter/api/asesora.js`.

## Pasos para conseguir la key
1. Entra en Google AI Studio con tu cuenta de Google.
2. «Get API key» → crear la key en un proyecto nuevo.
3. Guárdala en `.env.local` (`GEMINI_API_KEY=...`) y en Vercel → Settings → Environment Variables.
4. En AI Studio, mira qué modelos tienen free tier y cópiate el ID del Flash que quieras en `GEMINI_MODEL`.

## Para no pasarse del free tier
- Límite en la app: p. ej. 20 mensajes al día (contador en IndexedDB).
- Reducir las fotos antes de enviarlas (máx. 768 px de lado, JPEG al 80 %).
- Resolver lo que se pueda sin IA: el semáforo de color, el probador y las rutinas funcionan en local.
- Ante un error 429 (límite), mostrar «La asesora descansa un rato; prueba en unos minutos».

## Comprobado con la clave de Ángela (28 nov 2026)
- **Modelo**: `gemini-3.5-flash` funciona en el free tier (texto e imágenes). Reserva: `gemini-3.5-flash-lite` y `gemini-flash-latest`. Los 3.7 y 3.8 Flash daban 503 (saturados). `GEMINI_MODEL` admite la lista separada por comas y la función prueba el siguiente si uno falla.
- **Pensamiento**: los Gemini nuevos «piensan» y ese pensamiento gasta el límite de salida (las respuestas salían cortadas). La función envía `thinkingConfig: { thinkingBudget: 0 }`: respuestas completas y más rápidas.
- **Búsqueda de Google** (grounding): **no** entra en el free tier (429 «quota exceeded» desde la primera llamada). Sin búsqueda, el modelo se inventaba los colores de una referencia, así que «De compras → Referencia» le prohíbe inventar y trabaja con una **captura de pantalla** de la web del producto. Si algún día activas la facturación, pon `GEMINI_BUSQUEDA=si`.
