# Lean Canvas DataLum

Registra un modelo de negocio y lo pone a prueba en cuatro pasos: Lean Canvas, revisión, entrevistas y experimentos. Todo se llena a mano o se trae de un documento; no usa inteligencia artificial.

Es una página estática, sin compilación. Abierta como archivo guarda en el navegador. Como artefacto de Claude guarda en su base de datos.

| Archivo | Contenido |
| --- | --- |
| `js/datos.js` | Preguntas y reglas de las casillas, pruebas de la revisión y escenas |
| `js/estado.js` | Guardado, avance de los cuatro pasos y cuentas |
| `js/base.js` | Piezas de interfaz, panel y deshacer |
| `js/lienzo.js` | La plantilla, las versiones y la imagen |
| `js/llenar.js` | Las 12 preguntas y la lectura de documentos |
| `js/escenas.js` | Los seis dibujos de la historia |
| `js/entrevistas.js` | Entrevistas, frases marcadas e historia |
| `js/vistas.js` | Inicio, revisión, experimentos y modelos |
| `js/app.js` | Navegación y eventos |

Prueba, con Playwright instalado: `node pruebas/humo.js [carpeta-de-capturas]`
