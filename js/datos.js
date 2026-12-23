/* Textos y definiciones. Sin estado. */
/* fino = la casilla continúa debajo con una línea suave, como en la plantilla.
   ini = comienzos de nota que ayudan a no dejar nada por fuera. rev = lo que debe cumplir la casilla. */
const dice = r => N => N.some(x => r.test(x)), entre = (a, b) => N => N.length >= a && N.length <= b, sin = r => N => !N.some(x => r.test(x)), cifras = N => N.filter(x => /\d/.test(x)).length;
const TODOS = /(^|\s)(todos|todas|todo el mundo|cualquiera|cualquier (persona|empresa))(\s*[.,;]|\s*$)/i;
const CAJAS = [
  { k: 'pro', t: 'Problema', c: 'Problema', a: '1/1/2/3', fino: 1, q: '¿Cuáles son los problemas más urgentes de tu cliente?', g: 'Escríbelos como los contaría el cliente, sin mencionar tu solución. Una nota por problema, el más grave primero.', ini: [], rev: [['Tres problemas como máximo', entre(1, 3)]] },
  { k: 'sol', t: 'Solución', c: 'Solución', a: '1/3/2/5', q: '¿Qué es lo mínimo que resuelve cada problema?', g: 'Una idea por problema. No la detalles todavía: va a cambiar cuando hables con clientes.', ini: [], rev: [['Tres ideas como máximo', entre(1, 3)], ['Hay una por cada problema', (N, m) => N.length >= textos(m, 'pro').length]] },
  { k: 'pvu', t: 'Propuesta de valor única', c: 'Propuesta', a: '1/5/2/7', fino: 1, q: '¿Qué logra tu cliente contigo que hoy no logra?', g: 'Habla del resultado que quiere, no de lo que hace tu producto. Primero el titular; si hace falta, un subtítulo que explique por qué.', ini: ['Porque '], rev: [['El titular cabe en 120 caracteres', N => N.length > 0 && N[0].length <= 120]] },
  { k: 'ven', t: 'Ventaja injusta', c: 'Ventaja', a: '1/7/2/9', q: '¿Qué tienes que no se pueda copiar ni comprar?', g: 'La pasión, el código y ser los primeros no cuentan. Si todavía no la tienes, escribe cómo la vas a construir o déjala para después.', ini: ['La vamos a construir con '], rev: [['No es pasión, código ni ser los primeros', N => N.length > 0 && sin(/pasi[oó]n|c[oó]digo|(ser|somos|fuimos) (el|la|los|las)? ?primer/i)(N)]] },
  { k: 'seg', t: 'Segmentos de clientes', c: 'Clientes', a: '1/9/2/11', fino: 1, q: '¿Quién tiene el problema y quién paga por resolverlo?', g: 'Cliente es quien paga; usuario es quien lo usa. Si son personas distintas, escribe las dos.', ini: ['Paga: ', 'Usa: '], rev: [['No dice «todos»', N => N.length > 0 && sin(TODOS)(N)], ['Se sabe quién paga', dice(/paga|compra|contrata/i)]] },
  { k: 'alt', t: 'Alternativas existentes', c: 'Alternativas', a: '2/1/3/3', q: '¿Cómo lo resuelven hoy?', g: 'Casi nunca es un competidor directo. Piensa en hojas de cálculo, chats, trabajo manual, otra persona o no hacer nada.', ini: [], rev: [['Hay al menos una alternativa real', entre(1, 99)]] },
  { k: 'met', t: 'Métricas clave', c: 'Métricas', a: '2/3/3/5', q: '¿Qué números te dicen pronto si va bien?', g: 'Mide lo que hace el cliente, no cuánto trabajas. Por ejemplo, cuántos llegan, cuántos prueban, cuántos vuelven y cuántos pagan.', ini: ['Llegan: ', 'Prueban: ', 'Vuelven: ', 'Pagan: '], rev: [['Son entre tres y cinco', entre(3, 5)]] },
  { k: 'hlc', t: 'Concepto en una frase', c: 'Concepto', a: '2/5/3/7', q: '¿Cómo lo explicas comparándolo con algo conocido?', g: 'La fórmula es «algo que todos conocen, para tu cliente». Sirve para contarlo de palabra, no para la página web.', ini: ['Es como '], rev: [['Es una sola frase', entre(1, 1)]] },
  { k: 'can', t: 'Canales', c: 'Canales', a: '2/7/3/9', q: '¿Cómo vas a llegar a tus clientes?', g: 'Necesitas dos: uno directo para conversar con ellos ahora y otro que traiga volumen después.', ini: ['Para empezar: ', 'Para crecer: '], rev: [['Hay uno para empezar y otro para crecer', entre(2, 99)]] },
  { k: 'ea', t: 'Primeros adoptantes', c: 'Adoptantes', a: '2/9/3/11', q: '¿Quiénes lo necesitan ya, y qué les acaba de pasar?', g: 'Descríbelos con pocos rasgos que puedas reconocer y con el hecho que los lleva a buscar algo distinto.', ini: ['Les acaba de pasar: '], rev: [['Es un perfil concreto, no «todos»', N => N.length > 0 && sin(TODOS)(N)]] },
  { k: 'cos', t: 'Estructura de costos', c: 'Costos', a: '3/1/4/6', q: '¿Cuánto cuesta lanzar y cuánto gastas al mes?', g: 'Solo los próximos tres a seis meses. Cuenta las personas, tu propio tiempo, las herramientas y los servicios.', ini: ['Lanzar cuesta ', 'Al mes gastamos ', 'Alcanza para (meses): '], rev: [['Dice el costo de lanzar y el gasto al mes, en números', N => cifras(N) >= 2]] },
  { k: 'ing', t: 'Fuentes de ingresos', c: 'Ingresos', a: '3/6/4/11', q: '¿Cuánto cobras y cómo?', g: 'Escribe un precio desde hoy, aunque cambie. Que alguien pague es la primera prueba de que sirve.', ini: ['Precio: ', 'Se cobra por ', 'Primera prueba pagada: '], rev: [['Tiene un precio en números', N => cifras(N) >= 1], ['No queda «por definir»', N => N.length > 0 && sin(/por definir|gratis|pendiente/i)(N)]] }
];
const CI = Object.fromEntries(CAJAS.map(c => [c.k, c]));
/* El orden en que se pregunta: primero la persona y su problema */
const ORDEN = ['seg', 'pro', 'alt', 'ea', 'pvu', 'hlc', 'sol', 'can', 'ing', 'cos', 'met', 'ven'];

/* Cada prueba son tres afirmaciones. Lo que no es un sí trae la acción que lo resuelve. */
const DIMS = [
  { k: 'cla', t: 'Claridad', q: '¿Se entiende en una lectura para quién es y qué resuelve?', cj: ['seg', 'pro', 'pvu'], v: [['El cliente es concreto y no «todos»', 'Reescribe el segmento con un tipo de cliente que puedas buscar por nombre.'], ['El problema se entiende sin hablar de la solución', 'Vuelve a escribir el problema como lo contaría el cliente.'], ['Alguien de afuera repite la propuesta con sus palabras', 'Lee la propuesta a tres personas y pide que te la repitan.']] },
  { k: 'des', t: 'Deseabilidad', q: '¿Lo quieren tanto como para dejar lo que usan hoy?', cj: ['pro', 'alt', 'ea'], v: [['Hay un hecho concreto que los lleva a buscar un cambio', 'Pregunta en las entrevistas qué pasó el día que buscaron algo distinto.'], ['Lo que usan hoy les cuesta tiempo o dinero', 'Pide que calculen cuánto les cuesta al mes seguir igual.'], ['La mejora compensa el esfuerzo de cambiar', 'Averigua qué intentaron antes y por qué lo dejaron.']] },
  { k: 'via', t: 'Viabilidad', q: '¿Da los ingresos que necesitas?', cj: ['ing', 'cos', 'can'], v: [['El precio está en números', 'Define un precio inicial y escríbelo en Fuentes de ingresos.'], ['Existen suficientes clientes para tu meta', 'Haz la cuenta de abajo y compárala con cuántos clientes así existen.'], ['Puedes conseguir los prospectos que hacen falta', 'Si no alcanzan, sube el precio antes de buscar más canales.']] },
  { k: 'fac', t: 'Factibilidad', q: '¿Puedes construirlo y entregarlo con lo que tienes?', cj: ['sol', 'cos', 'met'], v: [['La primera versión cabe en pocas semanas', 'Recorta la solución a un solo problema.'], ['El dinero alcanza para lanzarla', 'Vende la primera entrega por adelantado o reduce el alcance.'], ['Tienen las capacidades o saben quién las tiene', 'Haz una lista de lo que falta y con quién se cubre.']] },
  { k: 'def', t: 'Defensibilidad', q: '¿Qué impide que otro lo copie?', cj: ['ven'], v: [['La ventaja no se puede comprar', 'Busca algo que solo ustedes tengan: datos, relaciones o reputación.'], ['Crece a medida que hay más clientes', 'Define qué guardas o aprendes con cada cliente nuevo.'], ['Hay un plan creíble para construirla', 'Escribe el primer paso y la fecha en Ventaja injusta.']] },
  { k: 'mom', t: 'Momento', q: '¿Por qué ahora y no hace dos años?', cj: ['ea', 'can'], v: [['Algo cambió en la tecnología, la ley o los hábitos', 'Escribe qué cambió y desde cuándo.'], ['El cambio ya se nota en tus clientes', 'Pregunta en las entrevistas qué hacen distinto desde hace un año.'], ['Todavía no hay un ganador claro', 'Busca quién más lo intenta y anótalo en Alternativas.']] },
  { k: 'mis', t: 'Misión', q: '¿Es un problema en el que quieren trabajar tres años?', cj: ['pro', 'seg'], v: [['Les importa este cliente', 'Pasa un día con un cliente antes de seguir.'], ['Conocen el problema de cerca', 'Suma a alguien que lo haya vivido.'], ['El resultado compensa el esfuerzo', 'Escribe qué tiene que ser verdad en tres años para que valga la pena.']] }
];
const DI = Object.fromEntries(DIMS.map(d => [d.k, d]));
const EST = { rojo: 'Riesgo alto', amarillo: 'Por comprobar', verde: 'Sólida' };
const RESP = [['si', 'Sí'], ['ns', 'No sé'], ['no', 'No']];

const PASOS = [
  { k: 'lienzo', t: 'Lean Canvas', p: 'Escribes el modelo completo: 12 preguntas cortas.' },
  { k: 'revision', t: 'Revisión', p: 'Respondes siete pruebas y ves qué parte es la más débil.' },
  { k: 'entrevistas', t: 'Entrevistas', p: 'Subes lo que cuentan los clientes y armas su historia en seis escenas.' },
  { k: 'experimentos', t: 'Experimentos', p: 'Compruebas si pagan y si se quedan.' }
];
const META_ENT = 5;

/* La historia de una entrevista, siempre en este orden. cj = casilla del lienzo que alimenta. */
const ESCENAS = [
  { k: 'e1', t: 'Lo de antes falla', f: 'Empuje', q: '¿Qué pasó exactamente el día que algo falló? ¿Qué habría pasado si no hacían nada?', cj: 'pro' },
  { k: 'e2', t: 'Sabe qué necesita', f: 'Atracción', q: 'Cuando decidieron arreglarlo, ¿qué esperaban lograr?', cj: 'pvu' },
  { k: 'e3', t: 'Elige una opción', f: 'Atracción', q: '¿Qué opciones miraron y por qué eligieron la que usan hoy?', cj: 'alt' },
  { k: 'e4', t: 'La usa por primera vez', f: 'Fricción', q: '¿Cómo fueron las primeras semanas? ¿Qué le costó más al equipo?', cj: 'sol' },
  { k: 'e5', t: 'Se vuelve costumbre', f: 'Inercia', q: '¿Qué tienen que hacer a mano cada semana para que funcione? ¿Por qué no lo han cambiado?', cj: 'alt' },
  { k: 'e6', t: 'Lo que sigue', f: 'Próximo paso', q: '¿Qué tendría que pasar en los próximos seis meses para que decidieran cambiar?', cj: 'ea' }
];
const CONF = { si: 'Confirma el problema', parte: 'Lo confirma en parte', no: 'No lo confirma' };

const EXP_TIPOS = { oferta: 'Oferta', uso: 'Uso', otro: 'Otra prueba' };
const EXP_EST = ['Planeado', 'En curso', 'Funcionó', 'No funcionó'];
const DECISION = { seguir: 'Perseverar', pivotar: 'Pivotar', pausar: 'Pausar' };
