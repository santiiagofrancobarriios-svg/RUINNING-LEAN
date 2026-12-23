/* Textos y definiciones. Sin estado. */
/* fino = la casilla continúa debajo con una línea suave, como en la plantilla */
const CAJAS = [
  { k: 'pro', t: 'Problema', c: 'Problema', a: '1/1/2/3', fino: 1, q: '¿Cuáles son los tres problemas más urgentes de tu cliente?', g: 'Descríbelos como obstáculos de lo que usa hoy, sin mencionar tu solución.', ej: 'Las reuniones de aprobación se repiten' },
  { k: 'sol', t: 'Solución', c: 'Solución', a: '1/3/2/5', q: '¿Qué es lo más simple que resuelve cada problema?', g: 'Una idea por problema. No la definas del todo: cambiará cuando hables con clientes.', ej: 'Recorrido que se abre en el celular' },
  { k: 'pvu', t: 'Propuesta de valor única', c: 'Propuesta', a: '1/5/2/7', fino: 1, q: '¿Qué logra tu cliente contigo que hoy no logra?', g: 'Habla del resultado que quiere, no de funciones. Una frase corta y directa.', ej: 'Que apruebe el proyecto en la primera reunión' },
  { k: 'ven', t: 'Ventaja injusta', c: 'Ventaja', a: '1/7/2/9', q: '¿Qué tienes que no se pueda copiar ni comprar?', g: 'La pasión y el código no cuentan. Si todavía no la tienes, escribe cómo la vas a construir.', ej: 'Biblioteca que mejora con cada estudio' },
  { k: 'seg', t: 'Segmentos de clientes', c: 'Clientes', a: '1/9/2/11', fino: 1, q: '¿Quién tiene el problema y quién paga?', g: 'Separa a quien paga de quien usa. Nunca escribas «todos».', ej: 'Estudios de arquitectura' },
  { k: 'alt', t: 'Alternativas existentes', c: 'Alternativas', a: '2/1/3/3', q: '¿Cómo lo resuelven hoy?', g: 'Mira fuera de tu categoría: hojas de cálculo, chats, trabajo manual o no hacer nada.', ej: 'Planos en PDF y videollamadas' },
  { k: 'met', t: 'Métricas clave', c: 'Métricas', a: '2/3/3/5', q: '¿Qué números te dirán pronto si funciona?', g: 'De tres a cinco. Mide lo que hace el cliente, no cuánto trabajas.', ej: 'Estudios que piden una demostración' },
  { k: 'hlc', t: 'Concepto en una frase', c: 'Concepto', a: '2/5/3/7', q: '¿Cómo lo explicas con algo conocido: «X para Y»?', g: 'Sirve para contarlo de palabra y que se entienda al instante.', ej: 'Street View para obras que aún no existen' },
  { k: 'can', t: 'Canales', c: 'Canales', a: '2/7/3/9', q: '¿Cómo vas a llegar a tus clientes?', g: 'Uno directo para aprender ahora y uno que dé volumen después.', ej: 'Visitas a estudios conocidos' },
  { k: 'ea', t: 'Primeros adoptantes', c: 'Adoptantes', a: '2/9/3/11', q: '¿Quiénes lo necesitan ya, y qué les pasó?', g: 'Pocos rasgos que los distingan y el evento que los empuja a buscar algo distinto.', ej: 'Perdieron un proyecto por no explicarlo bien' },
  { k: 'cos', t: 'Estructura de costos', c: 'Costos', a: '3/1/4/6', q: '¿Cuánto cuesta lanzar y sostenerte los próximos seis meses?', g: 'Personas, incluido tu tiempo, herramientas e infraestructura.', ej: 'USD 3.000 al mes en dos personas' },
  { k: 'ing', t: 'Fuentes de ingresos', c: 'Ingresos', a: '3/6/4/11', q: '¿Cuánto vas a cobrar y cómo?', g: 'Pon un precio desde el primer día. Cobrar es la primera forma de validar.', ej: 'USD 80 al mes por estudio' }
];
const CI = Object.fromEntries(CAJAS.map(c => [c.k, c]));
/* El orden en que se pregunta: primero la persona y su problema */
const ORDEN = ['seg', 'pro', 'alt', 'ea', 'pvu', 'hlc', 'sol', 'can', 'ing', 'cos', 'met', 'ven'];

const DIMS = [
  { k: 'cla', t: 'Claridad', q: '¿Se entiende en una lectura para quién es y qué resuelve?', cj: ['seg', 'pro', 'pvu'], v: ['El cliente es concreto y no «todos»', 'El problema se entiende sin hablar de la solución', 'La propuesta se puede repetir de memoria'] },
  { k: 'des', t: 'Deseabilidad', q: '¿Lo quieren tanto como para dejar lo que usan hoy?', cj: ['pro', 'alt', 'ea'], v: ['Hay un evento que los empuja a cambiar', 'La alternativa de hoy les cuesta tiempo o dinero', 'La mejora justifica el esfuerzo de cambiar'] },
  { k: 'via', t: 'Viabilidad', q: '¿Da los ingresos que necesitas?', cj: ['ing', 'cos', 'can'], v: ['El precio está en números', 'Hay suficientes clientes para tu meta', 'Puedes conseguir los prospectos que hacen falta'] },
  { k: 'fac', t: 'Factibilidad', q: '¿Puedes construirlo y entregarlo con lo que tienes?', cj: ['sol', 'cos', 'met'], v: ['La primera versión cabe en pocas semanas', 'El dinero alcanza para lanzarla', 'Tienes las capacidades o sabes quién las tiene'] },
  { k: 'def', t: 'Defensibilidad', q: '¿Qué impide que otro lo copie?', cj: ['ven'], v: ['La ventaja no se puede comprar', 'Crece a medida que tienes más clientes', 'O hay un plan creíble para construirla'] },
  { k: 'mom', t: 'Momento', q: '¿Por qué ahora y no hace dos años?', cj: ['ea', 'can'], v: ['Algo cambió en la tecnología, la ley o los hábitos', 'El cambio ya se nota en tus clientes', 'Todavía no hay un ganador claro'] },
  { k: 'mis', t: 'Misión', q: '¿Es un problema en el que quieres trabajar tres años?', cj: ['pro', 'seg'], v: ['Te importa este cliente', 'Conoces el problema de cerca', 'El resultado vale el esfuerzo para ti'] }
];
const DI = Object.fromEntries(DIMS.map(d => [d.k, d]));
const EST = { rojo: 'Riesgo alto', amarillo: 'Por comprobar', verde: 'Sólida' };

const ETAPAS = [
  { t: 'Idea', p: 'Lienzo escrito' },
  { t: 'Plausible', p: 'Pasa las 7 pruebas' },
  { t: 'Problema real', p: '5 personas lo confirman' },
  { t: 'Demanda', p: 'Alguien aceptó la oferta' },
  { t: 'Solución', p: 'La usan y se quedan' }
];
const EXP_TIPOS = { oferta: 'Oferta', uso: 'Uso', otro: 'Otra prueba' };
const EXP_EST = ['Planeado', 'En curso', 'Funcionó', 'No funcionó'];
const DECISION = { seguir: 'Perseverar', pivotar: 'Pivotar', pausar: 'Pausar' };
const FUERZAS = [
  ['empuje', 'Qué lo empujó', 'El evento que lo hizo buscar algo distinto'],
  ['tiron', 'Qué lo atrajo', 'El resultado que esperaba lograr'],
  ['inercia', 'Qué lo ataba', 'La costumbre o el costo de cambiar'],
  ['friccion', 'Qué le preocupaba', 'Los temores al empezar']
];
const GUION = ['¿Cuándo fue la última vez que te pasó esto?', '¿Qué ocurrió ese día para que buscaras algo distinto?', '¿Qué más consideraste y por qué elegiste eso?', '¿Cuánto te costó, en dinero o en tiempo?', '¿Qué fue lo más difícil al empezar?', '¿Quedó resuelto o sigues buscando?'];

const EJEMPLO = {
  nombre: 'Ejemplo: recorridos para arquitectos', ejemplo: true,
  c: {
    pro: ['El cliente final no entiende el espacio con imágenes estáticas', 'Cada cambio obliga a rehacer las imágenes', 'Las reuniones de aprobación se repiten'],
    alt: ['Planos en PDF, maquetas y videollamadas'], sol: ['Recorrido que se abre desde el celular', 'Se actualiza al volver a subir el modelo', 'Comentarios anclados al espacio'],
    met: ['Estudios que piden una demostración', 'Primer recorrido enviado', 'Estudios que pagan'], pvu: ['Que tu cliente apruebe el proyecto en la primera reunión'],
    hlc: ['Street View para obras que aún no existen'], ven: ['Biblioteca de recorridos que mejora con cada estudio'], can: ['Visitas a estudios conocidos', 'Complemento en el programa de modelado'],
    seg: ['Estudios de arquitectura', 'Paga el socio director'], ea: ['Estudios de 5 a 20 personas que perdieron un proyecto por no explicarlo bien'],
    cos: ['USD 9.000 para lanzar', 'USD 3.000 al mes en dos personas'], ing: ['USD 80 al mes por estudio']
  },
  dim: {
    cla: { e: 'verde', p: 'El cliente, el problema y el resultado se entienden en una lectura.', s: 'Prueba la frase con tres arquitectos y pide que la repitan.' },
    des: { e: 'amarillo', p: 'El disparador es concreto, pero nadie lo ha confirmado todavía.', s: 'Habla con cinco estudios que hayan perdido un proyecto este año.' },
    via: { e: 'rojo', p: 'A USD 80 al mes necesitas más de mil estudios para llegar a la meta.', s: 'Prueba un precio por proyecto, que se compare con lo que cuesta perderlo.' },
    fac: { e: 'amarillo', p: 'El costo de lanzar cabe en el capital, con poco margen.', s: 'Haz el primer recorrido a mano para un solo estudio.' },
    def: { e: 'amarillo', p: 'La biblioteca es una historia de ventaja, todavía no una ventaja.', s: 'Define qué aprende la biblioteca con cada estudio nuevo.' },
    mom: { e: 'amarillo', p: 'El celular ya abre modelos en 3D, aunque falta ver si el cliente final los usa.', s: 'Pregunta cuántos clientes abrieron un modelo en el último mes.' },
    mis: { e: 'verde', p: 'El equipo viene de estudios de arquitectura y conoce el problema.', s: 'Escribe en una frase qué quieres que cambie en tres años.' }
  },
  peor: 'via', via: { precio: 80, mon: 'USD', cobros: 12, meta: 1000000, vida: 48, conv: 1, rec: 20, capac: 600 }
};
