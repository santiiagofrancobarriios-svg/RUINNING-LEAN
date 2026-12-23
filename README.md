# Lean Canvas DataLum

El Lean Canvas se llena sobre la propia plantilla. A partir de lo escrito se arman las pruebas de estrés, los supuestos, el ciclo de 90 días, las entrevistas, la auditoría, las versiones y la presentación.

Es una página estática, sin compilación. Abre `index.html`: guarda en el navegador. Publicada como artefacto de Claude, guarda en la base de datos del artefacto.

| Archivo | Contenido |
| --- | --- |
| `js/datos.js` | Textos: bloques, guías, criterios, guion y ejemplo |
| `js/estado.js` | Guardado, carga y cálculos |
| `js/base.js` | Piezas de interfaz y deshacer |
| `js/lienzo.js` | La plantilla editable y su descarga como imagen |
| `js/modelos.js` | Modelos, versiones y auditoría |
| `js/estres.js` | Deseabilidad, viabilidad y factibilidad |
| `js/validacion.js` | Supuestos, ciclo, entrevistas y presentación |
| `js/app.js` | Navegación y eventos |

Prueba, con Playwright instalado: `node pruebas/humo.js [carpeta-de-capturas]`
