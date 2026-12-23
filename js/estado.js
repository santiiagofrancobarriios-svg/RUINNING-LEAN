/* Utilidades, estado, guardado y cálculos. No toca la interfaz salvo el indicador de guardado. */
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o ?? {}));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const hoy = () => iso(new Date());
const masDias = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
const dias = (a, b) => { const f = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((f(b) - f(a)) / 864e5); };
const fecha = (s, corto) => { const [y, m, d] = String(s || '').slice(0, 10).split('-').map(Number); return y && m && d ? new Date(y, m - 1, d).toLocaleDateString('es-CO', corto ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' }) : 'Sin fecha'; };
/* Acepta «1.500.000», «0,5» y «0.5» */
const leerNum = t => {
  t = String(t ?? '').trim().replace(/[^\d.,-]/g, '');
  if (!t) return '';
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = parseFloat(t);
  return isFinite(n) && n >= 0 ? n : '';
};

const COLS = { mod: 'modelos', exp: 'experimentos', ent: 'entrevistas', ver: 'versiones', cic: 'ciclos' };
const S = Object.fromEntries(Object.keys(COLS).map(k => [k, {}]));
let db = null, hojas = null, descargas = null, actual = null;

const nota = t => ({ id: uid('n'), t: String(t) });
const nuevoModelo = (nombre, base) => { const m = Object.assign({ id: uid('m'), nombre, creado: new Date().toISOString(), c: {}, dim: {}, via: {}, omit: [] }, clone(base)); for (const k in m.c) m.c[k] = m.c[k].map(x => x.t != null ? { id: uid('n'), t: x.t } : nota(x)); return m; };
const M = () => S.mod[actual];
const modelos = () => Object.values(S.mod).sort((a, b) => String(a.creado).localeCompare(String(b.creado)));
const delModelo = k => Object.values(S[k]).filter(x => x.modelo === actual);
const recientes = l => l.sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));

/* ---------- guardado: una escritura a la vez por documento ---------- */
const LOCAL = 'dl-running-lean';
const cola = {}, reloj = {}, ocupado = {};
function avisoGuardado(t, c) { const e = $('guardado'); if (e) { e.className = 'guardado ' + (c || ''); e.lastElementChild.textContent = t; } }
function guardar(k, o) {
  if (k === 'mod') o.at = new Date().toISOString();
  S[k][o.id] = o;
  const p = COLS[k] + '/' + o.id;
  cola[p] = { d: o }; avisoGuardado('Guardando', 'va');
  clearTimeout(reloj[p]); reloj[p] = setTimeout(() => vaciar(p), 600); instantanea();
}
function borrar(k, id) { delete S[k][id]; const p = COLS[k] + '/' + id; cola[p] = { x: 1 }; clearTimeout(reloj[p]); vaciar(p); }
async function vaciar(p) {
  if (ocupado[p]) return;
  const it = cola[p]; if (!it) return;
  delete cola[p]; ocupado[p] = 1; let mal = false;
  try {
    if (db) it.x ? await db.doc(p).delete() : await db.doc(p).set(clone(it.d));
    else localStorage.setItem(LOCAL, JSON.stringify(S));
  } catch (e) { mal = true; if (!cola[p]) cola[p] = it; }
  ocupado[p] = 0;
  if (mal) { avisoGuardado('Sin guardar, reintentando', 'mal'); clearTimeout(reloj[p]); reloj[p] = setTimeout(() => vaciar(p), 5000); return; }
  if (cola[p]) return vaciar(p);
  if (!Object.keys(cola).length) avisoGuardado(db ? 'Guardado' : 'Guardado en este navegador');
}
/* Lo pendiente sobrevive a una nueva versión de la página */
function instantanea() {
  try { self.claude?.hot?.snapshot(() => ({ cola: Object.fromEntries(Object.entries(cola).filter(([, x]) => !x.x).map(([p, x]) => [p, clone(x.d)])), actual })); } catch (e) { /* sin soporte */ }
}
const conLimite = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('tiempo')), ms))]);
async function cargar() {
  let aviso = '';
  if (self.claude?.use) {
    try {
      const d = await conLimite(self.claude.use('db'), 10000);
      if (d) {
        const ks = Object.keys(COLS), rs = await conLimite(Promise.all(ks.map(k => d.collection(COLS[k]).get())), 10000);
        rs.forEach((r, i) => r.docs.forEach(x => { S[ks[i]][x.id] = Object.assign(clone(x.data()), { id: x.id }); }));
        db = d;
      } else aviso = 'Esta vista no puede guardar en tu cuenta. Lo que escribas queda solo en este navegador.';
    } catch (e) { aviso = 'No se pudo leer lo guardado en tu cuenta. Lo que escribas ahora queda solo en este navegador. Recarga para volver a intentar.'; }
    self.claude.use('mcp').then(x => { hojas = x; if (cargado && vista === 'entrevistas') pintar(); }, () => {});
    self.claude.use('downloads').then(x => { descargas = x; }, () => {});
  }
  if (!db) try { const x = JSON.parse(localStorage.getItem(LOCAL) || 'null'); if (x) for (const k in S) Object.assign(S[k], x[k]); } catch (e) { /* sin almacenamiento */ }
  for (const m of modelos()) { for (const k of ['c', 'dim', 'via']) m[k] ||= {}; m.omit ||= []; }
  try {
    const hot = self.claude?.hot, h = hot?.ready ? await conLimite(new Promise(r => hot.ready(r)), 1500).catch(() => hot.data) : hot?.data;
    if (h?.cola) for (const [p, d] of Object.entries(h.cola)) { const k = Object.keys(COLS).find(z => COLS[z] === p.split('/')[0]); if (k) guardar(k, d); }
    if (h?.actual && S.mod[h.actual]) actual = h.actual;
  } catch (e) { /* sin soporte */ }
  if (!actual) { let r; try { r = localStorage.getItem(LOCAL + '-actual'); } catch (e) { /* nada */ } actual = S.mod[r] ? r : recientes(modelos())[0]?.id; }
  /* El lienzo en blanco vive en memoria: solo se guarda al escribir */
  if (!actual) { const m = nuevoModelo(''); S.mod[m.id] = m; actual = m.id; }
  avisoGuardado(db ? 'Guardado' : 'En este navegador');
  return aviso;
}

/* ---------- lectura ---------- */
const notas = (m, k) => (m.c[k] || []).filter(x => x.t.trim());
const textos = (m, k) => notas(m, k).map(x => x.t.trim());
const llenas = m => CAJAS.filter(c => notas(m, c.k).length).length;
const enBlanco = m => !llenas(m);
const pendientes = m => ORDEN.filter(k => !notas(m, k).length && !m.omit.includes(k));
/* Qué cumple cada casilla. Una casilla vacía no tiene faltas: está pendiente. */
const revisar = (m, k) => { const N = textos(m, k); return CI[k].rev.map(([t, f]) => ({ t, ok: N.length ? f(N, m) : null })); };
const porAjustar = m => ORDEN.filter(k => revisar(m, k).some(x => x.ok === false));
/* Un solo «no» es riesgo alto; un «no sé» queda por comprobar */
const veredicto = r => { const v = [0, 1, 2].map(i => r?.[i]); return v.some(x => !x) ? '' : v.includes('no') ? 'rojo' : v.includes('ns') ? 'amarillo' : 'verde'; };
const est7 = (m, k) => veredicto(m.dim[k]?.r);
const evaluadas = m => DIMS.filter(d => est7(m, d.k)).length;
const peor = m => ['rojo', 'amarillo'].flatMap(e => DIMS.filter(d => est7(m, d.k) === e).map(d => d.k))[0];
const acciones = (m, k) => DI[k].v.filter((_, i) => ['no', 'ns'].includes(m.dim[k]?.r?.[i])).map(v => v[1]);
const ent = m => Object.values(S.ent).filter(x => x.modelo === m.id).sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')) || String(b.at || '').localeCompare(String(a.at || '')));
const exps = m => recientes(Object.values(S.exp).filter(x => x.modelo === m.id));
const confirman = m => ent(m).filter(x => x.conf === 'si').length;
const funciono = (m, t) => exps(m).some(x => x.tipo === t && x.estado === 'Funcionó');
/* Los cuatro pasos, con lo hecho y lo que falta. El actual es el primero sin terminar. */
function avance(m) {
  const n = llenas(m), p = pendientes(m).length, ev = evaluadas(m), c = confirman(m), E = ent(m).length, x = ['oferta', 'uso'].filter(t => funciono(m, t)).length, rojos = DIMS.filter(d => est7(m, d.k) === 'rojo');
  const L = [
    { n, de: 12, ok: !p && n > 0, s: p === 0 && n < 12 && n ? `${n} de 12 casillas, ${12 - n} para después` : `${n} de 12 casillas` },
    { n: ev, de: 7, ok: ev === 7 && !rojos.length, s: rojos.length ? 'Riesgo alto en ' + rojos.map(d => d.t.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' y $1') : `${ev} de 7 pruebas respondidas` },
    { n: Math.min(c, META_ENT), de: META_ENT, ok: c >= META_ENT, s: E ? `${c} de ${META_ENT} confirman el problema` : 'Sin entrevistas todavía' },
    { n: x, de: 2, ok: x === 2, s: ['Falta la oferta y el uso', 'Falta una de las dos pruebas', 'Pagan y se quedan'][x] }
  ].map((o, i) => ({ ...PASOS[i], ...o }));
  L.actual = L.findIndex(o => !o.ok); return L;
}
/* Una sola cosa por hacer */
function siguiente(m) {
  const a = avance(m).actual, f = pendientes(m), p = f.length ? f : ORDEN, v = exps(m).find(x => x.estado === 'En curso' && x.fin && x.fin <= hoy());
  if (v) return { t: 'Decide qué hacer con tu experimento', p: v.accion, b: 'Ver el resultado', a: 'verExp', id: v.id };
  if (a === 0) return { t: p.length === 12 ? 'Escribe tu Lean Canvas' : p.length === 1 ? 'Te falta una casilla' : `Te faltan ${p.length} casillas`, p: CI[p[0]].q, b: p.length === 12 ? 'Empezar' : 'Continuar', a: 'llenar', id: p[0] };
  if (a === 1) {
    if (evaluadas(m) < 7) { const k = DIMS.find(d => !est7(m, d.k)); return { t: evaluadas(m) ? 'Termina la revisión' : 'Revisa tu modelo', p: k.q, b: evaluadas(m) ? 'Continuar' : 'Empezar la revisión', a: 'irDim', id: k.k }; }
    const k = peor(m); return { t: `Resuelve primero ${DI[k].t.toLowerCase()}`, p: acciones(m, k)[0], b: 'Ver por qué', a: 'irDim', id: k };
  }
  if (a === 2) { const n = META_ENT - confirman(m); return { t: ent(m).length ? n === 1 ? 'Falta una entrevista que lo confirme' : `Faltan ${n} entrevistas que lo confirmen` : 'Registra tu primera entrevista', p: 'Pregunta por lo que ya les pasó, no por lo que harían.', b: 'Nueva entrevista', a: 'nuevaEnt' }; }
  if (a === 3) return funciono(m, 'oferta') ? { t: 'Comprueba que se quedan', p: 'Entrega la primera versión y mira si la vuelven a usar.', b: 'Preparar la prueba de uso', a: 'nuevoExp', id: 'uso' } : { t: 'Haz una oferta antes de construir', p: 'Preséntala uno a uno y pide un compromiso real: un pago, un anticipo o una firma.', b: 'Preparar la oferta', a: 'nuevoExp', id: 'oferta' };
  return { t: 'Tu modelo tiene evidencia', p: 'Revisa la viabilidad con tus números reales antes de crecer.', b: 'Revisar los números', a: 'irDim', id: 'via' };
}

/* ---------- cuentas ---------- */
const plata = (m, n) => (m.via.mon || 'COP') + ' ' + nf.format(n);
function fermi(m) {
  const g = k => +m.via[k] || 0, anual = g('precio') * (g('cobros') || 12), activos = g('meta') && anual ? g('meta') / anual : 0, nuevos = g('vida') ? activos / g('vida') : 0;
  const prospectos = nuevos / ((g('conv') || 1) / 100) * (1 - Math.min(g('rec'), 100) / 100);
  return { anual, activos, nuevos, prospectos, capac: g('capac'), listo: !!(activos && nuevos) };
}
function ruta(m) { const a3 = Math.ceil(fermi(m).activos - 1e-9), a2 = Math.round(a3 / 10); return [Math.max(a3 ? 1 : 0, Math.round(a2 / 10)), a2, a3]; }
const ciclo = m => recientes(Object.values(S.cic).filter(x => x.modelo === m.id))[0];
