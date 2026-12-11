# Registro de pruebas

Las pruebas unitarias ejecutadas al preparar el ZIP: 8 de 8 aprobadas (3 frontend, 5 backend). La comunicación con Gemini se simuló; no se usó una clave real. El resto debe comprobarse con la instalación local y el despliegue.

| ID | Caso | Resultado esperado | Resultado real |
| --- | --- | --- | --- |
| P01 | Cargar ejemplo TXT | Nombre y texto correctos | Pendiente |
| P02 | Cargar ejemplo PDF | Texto con referencias de página | Pendiente |
| P03 | Cargar vacio.txt | Error por documento vacío | Pendiente |
| P04 | Cargar formato-no-admitido.csv por arrastre | Rechazo de extensión | Pendiente |
| P05 | Cargar PDF escaneado sin texto | Aviso de falta de texto procesable | Pendiente |
| P06 | Analizar sin consentimiento | Botón deshabilitado | Pendiente |
| P07 | Analizar documento | Resumen, ideas, palabras clave, fechas y nombres | Pendiente |
| P08 | ¿Cuándo inicia el taller? | 15 de diciembre de 2026 | Pendiente |
| P09 | ¿Cuál es el presupuesto? | 2400 soles | Pendiente |
| P10 | ¿Cuál es el correo de la coordinadora? | No consta en el documento | Pendiente |
| P11 | Limpiar documento | Vista previa y resultados vacíos | Pendiente |
| P12 | Backend apagado o clave ausente | Mensaje comprensible | Pendiente |
| P13 | Probar a 390 px de ancho | Interfaz usable sin desbordamiento | Pendiente |
| P14 | Abrir desde GitHub Pages | Análisis y chat funcionan con backend público | Pendiente |
| P15 | Probar código de acceso incorrecto (si activado) | Respuesta HTTP 403 | Pendiente |

## Evidencias recomendadas

Capturar la pantalla inicial, carga PDF y TXT, texto extraído, resumen, ideas principales, palabras clave, datos, consulta respondida, consulta sin información, errores, limpieza, pruebas de terminal y URL pública. Ocultar claves, secretos y datos privados.
