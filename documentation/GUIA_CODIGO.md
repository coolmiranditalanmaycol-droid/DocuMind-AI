# Guía para documentar operaciones en el formato SENATI

En la sección 3. EJECUTAR, documentar por bloques funcionales con el código real, archivo, líneas exactas, finalidad, explicación técnica de funciones y variables, relación con otros módulos, resultado y normas técnicas. Los números de línea deben tomarse de la versión final, tras las modificaciones y pruebas.

| Operación | Archivo | Aspectos que explicar |
| --- | --- | --- |
| 1. Configuración del proyecto | package.json y vite.config.js | Dependencias, scripts, rutas relativas y puertos |
| 2. Estructura HTML | frontend/index.html | HTML semántico, UTF-8, viewport, elemento root |
| 3. Inicio React | main.jsx | Importaciones, createRoot y StrictMode |
| 4. Diseño visual | styles.css | Variables, Grid, Flexbox, componentes y media queries |
| 5. Carga del archivo | UploadPanel.jsx | useRef, input file, eventos de selección y arrastre |
| 6. Validación de documentos | documentValidation.js | Extensión, bytes, límites y excepciones |
| 7. Extracción PDF | documentReader.js | Worker, arrayBuffer, getDocument, getPage, getTextContent, cleanup y destroy |
| 8. Lectura TXT | documentReader.js | file.text, await, validación y metadatos |
| 9. Estado y limpieza | App.jsx | useState, useRef, generación, AbortController y reinicio |
| 10. Comunicación frontend | api.js | fetch, POST, JSON, headers y manejo de errores |
| 11. Variables de entorno | backend/src/config.js | process.env, límites y separación de credenciales |
| 12. Servidor HTTP | server.js | Express, CORS, Helmet, JSON, rate limiting y errores |
| 13. Validación del servidor | middleware/validation.js | Validación independiente de las entradas del cliente |
| 14. Protección de solicitudes | middleware/protection.js | Código opcional, hash, comparación y límite diario |
| 15. Rutas REST | routes/documentRoutes.js | Middleware, POST y flujo de petición-respuesta |
| 16. Construcción de prompts | services/prompts.js | Instrucciones, contexto, formato y prevención de instrucciones incrustadas |
| 17. Conexión con IA | services/gemini.js | Clave en cabecera, URL, generateContent, timeout y errores |
| 18. Normalización de respuestas | services/responseParser.js | JSON.parse, listas, campos y verificación de citas |
| 19. Visualización del análisis | AnalysisPanel.jsx | Props, renderizado condicional y map |
| 20. Consultas | ChatPanel.jsx y App.jsx | Formulario, estado, pregunta, evidencia y respuesta |
| 21. Historial local | history.js | LocalStorage, JSON y eliminación |
| 22. Pruebas unitarias | Archivos *.test.js | assert, entradas inválidas y fetch simulado |
| 23. Publicación | README.md | Build, configuración de CORS, credenciales y GitHub Pages |

Las operaciones son una guía; subdividir si un bloque es extenso. No añadir capturas de código comprimido ni resultados sin comprobar. Aplicar validación de datos, privacidad, accesibilidad básica, orden, seguridad y uso responsable de recursos. La inyección de instrucciones en documentos se mitiga, no se elimina por completo.
