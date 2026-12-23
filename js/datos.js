/* Definiciones del método: bloques, guías, criterios y catálogos. Sin estado. */
const ETAPAS = ['Adquisición', 'Activación', 'Retención', 'Ingresos', 'Recomendación'];
const TIPOS = { D: 'Deseabilidad', V: 'Viabilidad', F: 'Factibilidad' };
const ARQ = { directo: 'Directo', multi: 'Multilados', mercado: 'Mercado' };
const ACTORES = { multi: ['Cliente', 'Usuario'], mercado: ['Comprador', 'Vendedor'] };
const MONEDAS = ['COP', 'USD'];
const COBROS = ['Suscripción', 'Honorarios por proyecto', 'Comisión por transacción', 'Venta única', 'Otro'];
const UNIDADES = ['por mes', 'por proyecto', 'por usuario al mes', 'por transacción', 'pago único'];
const VENTAJAS = ['En blanco por ahora', 'Ventaja real', 'Historia de ventaja'];
const ESTADOS_MODELO = ['En diseño', 'En auditoría', 'En pruebas de estrés', 'En entrevistas', 'Validada', 'Pivotada', 'Descartada'];

/* s = la respuesta es un supuesto por probar; sub = subcasilla de la plantilla */
const BLOQUES = [
  { id: 'b1', n: 1, t: 'Segmentos de clientes', c: 'Segmentos', a: 'seg', tp: 'D', q: '¿Quién paga y quién siente el dolor con más urgencia?',
    f: [
      { k: 'tam', l: 'Segmento', ph: 'Mercado total, en una etiqueta simple', s: 1 },
      { k: 'paga', l: 'Quién paga', ph: 'El cliente', s: 1 },
      { k: 'usa', l: 'Quién usa', ph: 'Si es distinto. También otros actores que influyen' },
      { k: 'ea', l: 'Primeros adoptantes', ph: 'Los pocos rasgos que los distinguen', s: 1, sub: 1 },
      { k: 'dis', l: 'Disparador de cambio', ph: 'El evento que los empuja a buscar algo distinto', s: 1, sub: 1 }],
    g: ['Separa al cliente, que paga, del usuario, que no paga.', 'El segmento es el mercado total. Los primeros adoptantes son una parte específica de él.', 'Usa el menor número de rasgos distintivos e incluye el evento que los llevó a buscar algo distinto.', 'Nunca escribas «todos».'] },
  { id: 'b2', n: 2, t: 'Problema', c: 'Problema', a: 'pro', tp: 'D', q: '¿Qué está roto en la forma actual de hacerlo?',
    f: [
      { k: 'p1', l: '1', ph: 'El problema más urgente', s: 1, num: 1, nom: 'Problema 1' },
      { k: 'p2', l: '2', ph: 'Opcional', s: 1, num: 1, nom: 'Problema 2' },
      { k: 'p3', l: '3', ph: 'Opcional', s: 1, num: 1, nom: 'Problema 3' },
      { k: 'alt', l: 'Alternativas existentes', ph: 'Cómo lo resuelven hoy: hojas de cálculo, chats, trabajo manual, no hacer nada', s: 1, sub: 1 }],
    g: ['Escribe de uno a tres problemas, los más urgentes para el cliente.', 'Descríbelos como obstáculos de la alternativa que usan hoy, sin mencionar tu solución.', 'Busca alternativas fuera de tu categoría: correo, hojas de cálculo, trabajo manual o no hacer nada.'] },
  { id: 'b3', n: 3, t: 'Propuesta de valor única', c: 'Propuesta', a: 'pvu', tp: 'D', q: '¿Por qué eres diferente y mereces atención?',
    f: [
      { k: 'tit', l: 'Titular', ph: 'El resultado que logra el cliente, en 120 caracteres', s: 1, max: 120, big: 1 },
      { k: 'sub', l: 'Subtítulo', ph: 'El porqué: cómo lo logras y qué te diferencia' },
      { k: 'hc', l: 'Frase de alto concepto', ph: 'Opcional. «X para Y», para contarla de palabra', sub: 1 }],
    g: ['Conecta el mensaje con el problema número uno.', 'Háblale al primer adoptante. No lo diluyas para llegar al cliente promedio.', 'Habla del resultado que desea, no de características ni beneficios.', 'El titular dice qué es y para quién. El subtítulo dice por qué.', 'La frase de alto concepto es para contarla de palabra, no para la página de aterrizaje.'] },
  { id: 'b4', n: 4, t: 'Solución', c: 'Solución', a: 'sol', tp: 'F', q: '¿Qué es lo más simple que atiende cada problema?',
    f: [
      { k: 's1', l: '1', ph: 'Para el problema 1', s: 1, num: 1, nom: 'Solución 1' },
      { k: 's2', l: '2', ph: 'Para el problema 2', s: 1, num: 1, nom: 'Solución 2' },
      { k: 's3', l: '3', ph: 'Para el problema 3', s: 1, num: 1, nom: 'Solución 3' }],
    g: ['Esboza lo más sencillo que atienda cada problema de la lista.', 'No la definas por completo todavía: el problema cambia después de las primeras conversaciones.'] },
  { id: 'b5', n: 5, t: 'Canales', c: 'Canales', a: 'can', tp: 'V', q: '¿Cuál es el camino hacia los clientes?',
    f: [
      { k: 'dir', l: 'Para aprender', ph: 'Canal directo con primeros adoptantes', s: 1 },
      { k: 'esc', l: 'Para crecer', ph: 'Canal que da volumen después', s: 1 }],
    g: ['Al comienzo sirve cualquier canal que te permita hablar con clientes: la meta es aprender.', 'Piensa en los canales escalables desde el primer día y empieza a probarlos temprano.', 'Descarta los que no aplican a la etapa actual.'] },
  { id: 'b6', n: 6, t: 'Fuentes de ingresos', c: 'Ingresos', a: 'ing', tp: 'V', q: '¿Cuánto cobras y cómo?',
    f: [
      { k: 'pre', l: 'Precio', type: 'num', ph: '0' },
      { k: 'mon', l: 'Moneda', type: 'sel', o: MONEDAS },
      { k: 'uni', l: 'Unidad', type: 'sel', o: UNIDADES },
      { k: 'mod', l: 'Tipo de cobro', type: 'sel', o: COBROS, vacio: 'Tipo de cobro' },
      { k: 'pru', l: 'Cómo se prueba', ph: 'Piloto prepagado, periodo de prueba…' }],
    g: ['No aplaces la decisión del precio.', 'El precio es parte del producto: cambia cómo se percibe y qué clientes atrae.', 'Cobrar es la primera forma de validar.'] },
  { id: 'b7', n: 7, t: 'Estructura de costos', c: 'Costos', a: 'cos', tp: 'V', q: '¿Cuánto cuesta llegar a un producto mínimo?',
    f: [
      { k: 'mvp', l: 'Lanzar el producto mínimo', type: 'num', ph: '0' },
      { k: 'burn', l: 'Gasto al mes', type: 'num', ph: '0' },
      { k: 'cap', l: 'Capital disponible', type: 'num', ph: '0' },
      { k: 'cat', l: 'En qué se va', ph: 'Personas, incluido tu tiempo, herramientas, infraestructura' }],
    g: ['Calcula los próximos tres a seis meses, no tres o cinco años.', 'Estima cuánto cuesta definir, construir y lanzar el producto mínimo, y el gasto mensual continuo.', 'Actualiza los costos al llegar a cada hito.'] },
  { id: 'b8', n: 8, t: 'Métricas clave', c: 'Métricas', a: 'met', tp: 'V', q: '¿Qué números dicen pronto si funciona?',
    f: [1, 2, 3, 4, 5].map(i => ({ k: 'm' + i, l: 'Métrica ' + i, type: 'met', ph: i < 4 ? 'Resultado del cliente' : 'Opcional' })),
    g: ['Elige entre tres y cinco métricas.', 'Mide resultados del cliente, no cantidad de trabajo producido.', 'Da prioridad a los indicadores adelantados, sin dejar por fuera los ingresos.'] },
  { id: 'b9', n: 9, t: 'Ventaja injusta', c: 'Ventaja', a: 'ven', tp: 'V', q: '¿Qué no se puede copiar ni comprar?',
    f: [
      { k: 'modo', l: 'Situación', type: 'sel', o: VENTAJAS, vacio: 'Situación' },
      { k: 'txt', l: 'Descripción', ph: 'Lo que tienes, o la historia de cómo lo construirás', s: 1 }],
    g: ['Déjala para el final.', 'No cuentan la pasión, el código, las características ni ser el primero.', 'Busca en fuentes reales: información interna, expertos, equipo, autoridad, efectos de red, comunidad, clientes actuales o posicionamiento.', 'Si no hay ventaja, escribe la historia de cómo se construirá. Es mejor el blanco que una ventaja débil.'] }
];
const BI = Object.fromEntries(BLOQUES.map(b => [b.id, b]));

const FALSAS = /pasi[oó]n|primer[oa]s? en|ser el primero|c[oó]digo|funcionalidad/i;
const TODOS = /\btod[oa]s\b/i;

/* Criterios por bloque: [texto, función → true, false o null (lo decide la persona)] */
const CRITERIOS = {
  b1: [['Hay un primer adoptante concreto', d => !!d.ea && !TODOS.test(d.ea)], ['Tiene un disparador de cambio', d => !!d.dis], ['Está claro quién paga', d => !!d.paga]],
  b2: [['Entre uno y tres problemas', d => !!(d.p1 || d.p2 || d.p3)], ['Hay una alternativa existente real', d => !!d.alt], ['Se defiende sin mencionar la solución', () => null]],
  b3: [['Titular de 120 caracteres o menos', d => !!d.tit && d.tit.length <= 120], ['El subtítulo explica el porqué', d => !!d.sub], ['Expresa el resultado que desea el cliente', () => null]],
  b4: [['Cada solución responde a un problema', (d, m) => unoAUno(m)], ['Es lo más sencillo posible', () => null]],
  b5: [['Hay un canal para aprender', d => !!d.dir], ['Hay un canal escalable en la mira', d => !!d.esc]],
  b6: [['Hay un precio en números', (d, m) => numV(m, 'b6', 'pre') > 0], ['El tipo de cobro está definido', d => !!d.mod], ['El precio atrae al cliente que buscas', () => null]],
  b7: [['El producto mínimo tiene costo', (d, m) => numV(m, 'b7', 'mvp') > 0], ['El gasto mensual está calculado', (d, m) => numV(m, 'b7', 'burn') > 0]],
  b8: [['Entre tres y cinco métricas', (d, m) => nMet(m) >= 3], ['Cada una tiene su etapa', (d, m) => nMet(m) > 0 && [1, 2, 3, 4, 5].every(i => !d['m' + i] || d['e' + i])]],
  b9: [['Sin falsas ventajas', d => !FALSAS.test(d.txt || '')], ['Ventaja, historia o blanco declarado', d => d.modo === VENTAJAS[0] || !!(d.modo && d.txt)]]
};

/* Doce criterios de auditoría: [nombre, pregunta, función(modelo) → [sugerencia, evidencia]] */
const AUDITORIA = [
  ['Una sola página', '¿Se lee completo en una página, con pocas palabras y letra normal?', m => [null, palabras(m) + ' palabras en el lienzo']],
  ['Primeros adoptantes', '¿Hay un perfil específico dentro del mercado, sin la etiqueta «todos»?', m => { const e = val(m, 'b1', 'ea'); return [!!e && !TODOS.test(e), e || 'Sin perfil']; }],
  ['Problemas contenidos', '¿Se priorizaron de uno a tres problemas?', m => { const c = nProb(m); return [c > 0, c + (c === 1 ? ' problema' : ' problemas')]; }],
  ['Alternativas reales', '¿Está documentado lo que el cliente usa hoy, aunque sea manual?', m => { const a = val(m, 'b2', 'alt'); return [!!a, a || 'Sin alternativas']; }],
  ['Propuesta de valor', '¿El titular tiene 120 caracteres o menos, habla de resultados y hay frase de alto concepto?', m => { const t = val(m, 'b3', 'tit'), h = val(m, 'b3', 'hc'); return [t && t.length <= 120 && h ? null : false, t.length + ' caracteres' + (h ? ', con frase de alto concepto' : ', sin frase de alto concepto')]; }],
  ['Solución independiente', '¿La solución es breve y cada función responde a un problema?', m => { const u = unoAUno(m); return [u, u ? 'Relación uno a uno' : 'Hay problemas o soluciones sin pareja']; }],
  ['Dos canales', '¿Hay un canal directo para aprender y uno escalable para crecer?', m => { const a = val(m, 'b5', 'dir'), b = val(m, 'b5', 'esc'); return [!!(a && b), (a || 'Sin canal directo') + ' · ' + (b || 'Sin canal escalable')]; }],
  ['Cobro desde el primer día', '¿El precio y el tipo de cobro son exactos, sin «por definir» ni «gratis»?', m => [numV(m, 'b6', 'pre') > 0 && !!val(m, 'b6', 'mod'), precioTxt(m) || 'Sin precio']],
  ['Costos a corto plazo', '¿Están la pista y el gasto mensual, sin previsiones a cinco años?', m => { const p = pista(m); return [!!p && numV(m, 'b7', 'mvp') > 0, p ? 'Pista de ' + nf1.format(p) + ' meses' : 'Sin pista calculada']; }],
  ['Métricas del cliente', '¿Hay de tres a cinco métricas centradas en el cliente y no en tareas?', m => { const c = nMet(m); return [c >= 3 ? null : false, c + ' métricas']; }],
  ['Sin falsas ventajas', '¿Hay una ventaja real, una historia o un blanco declarado?', m => { const s = val(m, 'b9', 'modo'), t = val(m, 'b9', 'txt'); return [s === VENTAJAS[0] || !!(s && t && !FALSAS.test(t)), s ? s + (t ? ': ' + t : '') : 'Sin declarar']; }],
  ['Una sola historia', '¿Describe un único modelo de negocio, sin mezclar segmentos incompatibles?', m => [null, 'Modelo ' + ARQ[m.arq].toLowerCase()]]
];

const FUERZAS = [
  { k: 'empuje', t: 'Empuje', d: 1, q: '¿Qué evento hizo que la forma actual ya no alcanzara?' },
  { k: 'tiron', t: 'Tirón', d: 1, q: '¿Qué resultado promete la propuesta que hoy no se logra?' },
  { k: 'inercia', t: 'Inercia', d: -1, q: '¿Qué costumbre o costo mantiene a la persona donde está?' },
  { k: 'friccion', t: 'Fricción', d: -1, q: '¿Qué temor o esfuerzo aparece al empezar con la solución?' }
];
/* Lienzo de fuerzas por entrevista */
const CAPTURA = {
  empuje: [['ev', 'Eventos desencadenantes', 'Del primer pensamiento a la búsqueda activa'], ['dis', 'Disparador de cambio', 'Mala experiencia, cambio de circunstancias o concienciación'], ['des', 'Resultado deseado', 'Qué quería lograr y cómo lo mediría'], ['jue', 'Qué está en juego', 'Qué pasaba si no hacía nada']],
  tiron: [['con', 'Opciones que consideró', 'Qué más evaluó'], ['ele', 'Solución elegida', 'Cuál, dónde la encontró y cuánto pagó'], ['pv', 'Por qué esa', 'La razón de la elección'], ['esp', 'Resultado esperado', 'Qué esperaba lograr']],
  inercia: [['exi', 'Solución existente', 'Lo que usaba antes. En blanco si nada'], ['rot', 'Qué está roto', 'Problemas concretos tras el disparador'], ['bar', 'Barreras para cambiar', 'Hábitos y costos de cambio']],
  friccion: [['ans', 'Ansiedades', 'Temores al empezar'], ['ado', 'Barreras de adopción', 'Dificultades durante el uso'], ['det', 'Otros detalles', 'Lo demás que sirva']],
  sigue: [['rea', 'Resultado real', 'Lo que obtuvo de verdad'], ['cum', 'Próxima cumbre', 'Si seguirá igual o buscará algo nuevo']]
};
const GUION = [
  ['Bienvenida', 2, 'Dejar claro que no es una venta y que no hay respuestas incorrectas.', ['¿Tiene sentido lo que buscamos hoy?']],
  ['Ancla', 5, 'El momento en que eligió o usó la alternativa existente.', ['¿Cuándo empezó a usarla?', '¿Quién más participó?']],
  ['Desencadenantes', 5, 'Lo que ocurrió antes y lo llevó a buscar algo.', ['¿Cuándo notó por primera vez que necesitaba algo distinto?', '¿Qué habría pasado si no hacía nada?']],
  ['Selección', 5, 'Opciones, canal, razón y precio.', ['¿Qué más consideró?', '¿Dónde la conoció?', '¿Por qué eligió esa?', '¿Cuánto pagó?']],
  ['Uso temprano', 5, 'Primeras impresiones y tropiezos.', ['¿Cómo fue el comienzo?', '¿Cuánto tardó en funcionar?', '¿Cómo supo que servía?']],
  ['Uso recurrente', 5, 'Frecuencia y dificultades, si aplica.', ['¿Cada cuánto la usa?', '¿Cuándo fue la última vez?']],
  ['Qué sigue', 5, 'Si el trabajo quedó resuelto.', ['¿Logró lo que buscaba al comienzo?', '¿Y ahora qué?']],
  ['Cierre', 3, 'Agradecer, pedir permiso de seguimiento y referidos.', ['¿Podemos volver a contactarle?', '¿A quién más nos presentaría?']]
];
const EXP_TIPOS = ['Entrevistas de problema', 'Diseño de la solución', 'Entrega de la oferta', 'Página o anuncio de prueba', 'Otro'];
const EXP_ESTADOS = ['Planeado', 'En curso', 'Validado', 'Invalidado', 'No concluyente'];
const EXP_PREGUNTAS = ['Descubrimiento', ...ETAPAS, 'Tracción'];
const SPRINTS = [['Modelado y priorización', 'Objetivo, restricción y campañas'], ['Descubrimiento 1', '10 a 15 personas, coincidencia amplia'], ['Descubrimiento 2', '10 a 15 primeros adoptantes'], ['Diseño de la solución', 'Producto mínimo definido'], ['Entrega de la oferta 1', 'Presentar uno a uno'], ['Entrega de la oferta 2', 'Compromisos tangibles']];

/* Ejemplo ficticio, solo se carga si la persona lo pide */
const EJEMPLO = {
  nombre: 'Ejemplo: recorridos para arquitectos', arq: 'directo', sc: { a: 4, b: 4, c: 3 },
  b: {
    b1: { tam: 'Estudios de arquitectura', paga: 'Socio director del estudio', usa: 'Arquitecto que presenta al cliente final', ea: 'Estudios de 5 a 20 personas que ya modelan en 3D', dis: 'Perdieron un proyecto porque el cliente no entendió los planos' },
    b2: { p1: 'El cliente final no entiende el espacio con renders estáticos', p2: 'Cada cambio obliga a rehacer las imágenes', p3: 'Las reuniones de aprobación se repiten', alt: 'Renders, planos en PDF, maquetas físicas y videollamadas con pantalla compartida' },
    b3: { tit: 'Que tu cliente apruebe el proyecto en la primera reunión', sub: 'Un recorrido que se abre desde un enlace, hecho con el modelo que ya tienes', hc: 'Street View para obras que aún no existen' },
    b4: { s1: 'Recorrido navegable desde el celular', s2: 'Se actualiza al volver a subir el modelo', s3: 'Comentarios anclados al espacio' },
    b5: { dir: 'Visitas a estudios conocidos y referidos', esc: 'Complemento dentro del programa de modelado' },
    b6: { pre: 80, mon: 'USD', uni: 'por mes', mod: 'Suscripción', pru: 'Piloto prepagado de un proyecto' },
    b7: { mvp: 9000, burn: 3000, cap: 18000, cat: 'Dos fundadores, servidores y licencias' },
    b8: { m1: 'Estudios que piden una demostración', e1: 'Adquisición', m2: 'Primer recorrido enviado a un cliente', e2: 'Activación', m3: 'Estudios con dos proyectos al mes', e3: 'Retención', m4: 'Estudios que pagan', e4: 'Ingresos' },
    b9: { modo: 'Historia de ventaja', txt: 'Biblioteca de recorridos que mejora con cada estudio que publica' }
  },
  sup: { 'b2-p1': { im: 5, inc: 4 }, 'b6-pre': { im: 5, inc: 5 }, 'b1-dis': { im: 4, inc: 4 }, 'b5-esc': { im: 3, inc: 5 }, 'b4-s1': { im: 4, inc: 2 }, 'b2-alt': { im: 3, inc: 2 } },
  des: { empuje: 'Perdieron un proyecto por una presentación que no se entendió', fempuje: 4, tiron: 'Aprobación en una sola reunión', ftiron: 4, inercia: 'Ya pagan un proveedor de renders de confianza', finercia: 3, friccion: 'Temor a que el recorrido falle frente al cliente', ffriccion: 3 },
  via: { meta: 1000000, vida: 48, conv: 1, rec: 20, seg: 12000, capac: 600, piso: 60, techo: 400 },
  fac: { cprueba: 10, ccontacto: 10, ahora: 'Vender el piloto a diez estudios antes de construir', sig: 'Lanzar el recorrido desde el modelo y lograr que repitan', desp: 'Crecer dentro de los programas de modelado' }
};
