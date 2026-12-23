# Lean Canvas DataLum

Convierte una idea en un Lean Canvas y la pone a prueba. Se describe la idea, Claude llena la plantilla y pregunta lo que falta; después vienen las siete pruebas, la evidencia y el recorrido por etapas. Todo se puede hacer también a mano.

Es una página estática, sin compilación. Abierta como archivo guarda en el navegador y funciona sin Claude. Como artefacto de Claude guarda en su base de datos.

| Archivo | Contenido |
| --- | --- |
| `js/datos.js` | Casillas, preguntas, pruebas, etapas y ejemplo |
| `js/estado.js` | Guardado, conversión del formato anterior, etapas y cuentas |
| `js/base.js` | Piezas de interfaz, panel y deshacer |
| `js/claude.js` | Lo que se le pide a Claude |
| `js/lienzo.js` | La plantilla, el historial y la imagen |
| `js/vistas.js` | Inicio, prueba, evidencia y recorrido |
| `js/app.js` | Navegación y eventos |

Prueba, con Playwright instalado: `node pruebas/humo.js [carpeta-de-capturas]`
