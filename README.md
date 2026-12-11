# DocuMind AI — Analizador inteligente de documentos

**Tarea 09 | Taller de Desarrollo de Aplicaciones con Machine Learning | SENATI**

Autor: Hanz Piero Valdez Espinoza.

Aplicación web que extrae el texto de documentos PDF y TXT, genera resúmenes, identifica ideas, palabras clave, fechas, nombres y datos, y responde preguntas mediante Gemini. El archivo se lee en el navegador; únicamente el texto se envía al servidor cuando el usuario acepta el procesamiento.

## Requisitos

- Node.js 22 o posterior y npm (comprobar con `node -v` y `npm -v`).
- Visual Studio Code, navegador moderno y conexión a Internet.
- Una clave de Gemini API de Google AI Studio: https://aistudio.google.com/apikey

## 1. Ejecutar el backend (PowerShell)

Abre la carpeta `DocuMind-AI` en VS Code. En una terminal:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Abre `backend/.env` y escribe tu clave en `GEMINI_API_KEY=`. No compartas ni publiques este archivo. `GEMINI_MODEL` tiene un valor inicial configurable; si Google no habilita ese modelo para tu cuenta, elige uno disponible en AI Studio que admita `generateContent` y JSON.

```powershell
npm run dev
```

Comprueba http://localhost:3001/api/health. Debe devolver `status: ok`; `aiConfigured: true` solo indica que hay una clave configurada, no que sea válida.

## 2. Ejecutar el frontend (segunda terminal)

Desde la carpeta raíz del proyecto:

```powershell
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173. Selecciona un PDF o TXT de `examples`, revisa el texto, marca la casilla de consentimiento y pulsa **Analizar con IA**. Después formula una pregunta. La lectura de archivos funciona sin API Key; las funciones de IA necesitan una clave válida.

## 3. Arquitectura

```text
Usuario -> React + PDF.js (navegador)
                     |
                     | HTTPS / JSON (texto y pregunta)
                     v
             Node.js + Express
             Validación, límites y acceso
                     |
                     v
                  Gemini API
                     |
                     v
             JSON -> React -> Usuario
```

La clave solo vive en el backend. El historial guarda únicamente nombres, tipos y fechas en LocalStorage; no se utiliza una base de datos porque el enunciado no exige almacenamiento persistente central. Las preguntas se procesan individualmente usando todo el texto, no el historial del chat. El sistema no entrena un modelo propio.

## 4. Estructura

- `frontend/index.html`: punto de entrada HTML.
- `frontend/src/App.jsx`: integración y estado de la aplicación.
- `frontend/src/components/`: carga, análisis y preguntas.
- `frontend/src/services/`: validación, extracción, comunicación e historial.
- `frontend/src/styles.css`: diseño y adaptación a pantallas.
- `backend/src/server.js`: servidor HTTP, CORS, límites y errores.
- `backend/src/config.js`: variables de entorno.
- `backend/src/routes/`: endpoints REST.
- `backend/src/middleware/`: validación y protección de solicitudes.
- `backend/src/services/`: prompts, conexión a Gemini y validación de respuestas.
- `backend/tests/`: pruebas automatizadas.
- `examples/`: archivos ficticios de prueba.
- `documentation/`: planificación, pruebas y guía para el informe.

## 5. Endpoints REST

| Método | Ruta | Función |
| --- | --- | --- |
| GET | `/api/health` | Verificar el estado del servidor |
| POST | `/api/analyze` | Recibe `{ "text": "..." }` y devuelve resumen, ideas y datos |
| POST | `/api/ask` | Recibe `{ "text": "...", "question": "..." }` y devuelve respuesta y citas |

Las rutas de IA aceptan `X-Demo-Code` si se activa `DEMO_ACCESS_CODE` en el servidor. CORS no es autenticación: se recomienda usar ese código para demos públicas, configurar límites y vigilar el consumo en el proveedor.

## 6. Pruebas

Ejecuta `npm test` dentro de `frontend` y `backend`. Las pruebas unitarias no consumen cuota. Los casos manuales están en `documentation/PRUEBAS.md`.

## 7. Publicar el código y la aplicación

### Backend en Render

1. Crea un repositorio GitHub y sube el proyecto sin `.env` ni `node_modules`. Comprueba que `git status` no muestre credenciales.
2. Crea un Web Service conectado al repositorio en https://render.com/.
3. Root Directory: `backend`; Build Command: `npm install`; Start Command: `npm start`.
4. En Environment agrega `GEMINI_API_KEY`, `GEMINI_MODEL`, `ALLOWED_ORIGINS` (por ejemplo `https://TU-USUARIO.github.io`), `TRUST_PROXY=1`, `DAILY_AI_LIMIT=60` y un `DEMO_ACCESS_CODE` fuerte que compartirás en privado con el instructor. Render proporciona PORT.
5. Copia la URL HTTPS del servicio y verifica `/api/health`.

### Frontend en GitHub Pages (Settings → Pages → Deploy from a branch)

1. En `frontend`, crea `.env` desde `.env.example` y configura `VITE_API_URL=https://TU-SERVICIO.onrender.com` (sin `/api`). Esta URL no es secreta.
2. Ejecuta los siguientes comandos desde `frontend`:

```powershell
npm run build
if (Test-Path ..\docs) { Remove-Item ..\docs -Recurse -Force }
New-Item -ItemType Directory ..\docs | Out-Null
Copy-Item .\dist\* ..\docs -Recurse -Force
New-Item -ItemType File ..\docs\.nojekyll -Force | Out-Null
```

La eliminación anterior se limita a la carpeta `docs` de este proyecto, reservada al build. La documentación fuente está en `documentation`.

3. Desde la raíz, añade los cambios y publica:

```powershell
cd ..
git add .
git status
git commit -m "Publicar DocuMind AI"
git push origin main
```

Si aún no existe un repositorio local, primero crea el remoto en GitHub y ejecuta `git init -b main`, `git remote add origin URL_DEL_REPOSITORIO`; después realiza el primer commit y `git push -u origin main`.

4. GitHub → Settings → Pages → Source: Deploy from a branch → `main` → `/docs` → Save.
5. Abre el enlace que GitHub genera y prueba el análisis real. No subas `frontend/dist` directamente sin configurar la URL pública. No uses una API Key en una variable `VITE_`.

## 8. Límites y consideraciones

- Archivos PDF/TXT de hasta 10 MB, 80 páginas PDF y 120 000 caracteres de texto. PDF escaneado sin capa textual requiere OCR, que queda fuera del alcance.
- El orden de lectura de PDF con columnas o diseños complejos puede variar.
- Gemini puede cometer errores; verifica los resultados frente al documento. Las citas mostradas se contrastan con el texto, pero eso no garantiza que toda la respuesta sea correcta.
- No uses documentos con información privada o sensible. Google recibe el texto para procesarlo; consulta sus condiciones de datos y privacidad.
- El límite global diario y el límite por IP son en memoria y se reinician con el proceso. No sustituyen las cuotas ni controles de gasto del proveedor. El código de acceso opcional protege la demostración, no constituye un sistema completo de autenticación.
- No se incluyen claves reales, dependencias instaladas ni build de producción; el build se genera después de configurar el backend público.

## Referencias oficiales

- React: https://react.dev/
- PDF.js: https://github.com/mozilla/pdf.js
- Express: https://expressjs.com/
- Gemini API: https://ai.google.dev/gemini-api/docs
- Vite: https://vite.dev/guide/static-deploy
- GitHub Pages: https://docs.github.com/en/pages
