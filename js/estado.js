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
let db = null, hojas = null, descargas = null, claudeIA = null, actual = null;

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
  let aviso = '', viejo = null;
  if (self.claude?.use) {
    try {
      const d = await conLimite(self.claude.use('db'), 10000);
      if (d) {
        const ks = Object.keys(COLS), rs = await conLimite(Promise.all(ks.map(k => d.collection(COLS[k]).get())), 10000);
        rs.forEach((r, i) => r.docs.forEach(x => { S[ks[i]][x.id] = Object.assign(clone(x.data()), { id: x.id }); }));
        db = d;
      } else aviso = 'Esta vista no puede guardar en tu cuenta. Lo que escribas queda solo en este navegador.';
    } catch (e) { aviso = 'No se pudo leer lo guardado en tu cuenta. Lo que escribas ahora queda solo en este navegador. Recarga para volver a intentar.'; }
    self.claude.use('mcp').then(x => { hojas = x; }, () => {});
    self.claude.use('sample').then(x => { claudeIA = x; document.body.classList.toggle('con-ia', !!x); if (x) pintarSiLibre(); }, () => {});
    self.claude.use('downloads').then(x => { descargas = x; }, () => {});
  }
  if (!db) try { const x = JSON.parse(localStorage.getItem(LOCAL) || 'null'); if (x) for (const k in S) Object.assign(S[k], x[k]); } catch (e) { /* sin almacenamiento */ }
  for (const m of Object.values(S.mod)) { if (m.b && !m.c) { convertir(m); viejo = m; } for (const k of ['c', 'dim', 'via']) m[k] ||= {}; m.omit ||= []; }
  try {
    const hot = self.claude?.hot, h = hot?.ready ? await conLimite(new Promise(r => hot.ready(r)), 1500).catch(() => hot.data) : hot?.data;
    if (h?.cola) for (const [p, d] of Object.entries(h.cola)) { const k = Object.keys(COLS).find(z => COLS[z] === p.split('/')[0]); if (k) guardar(k, d); }
    if (h?.actual && S.mod[h.actual]) actual = h.actual;
  } catch (e) { /* sin soporte */ }
  if (!actual) { let r; try { r = localStorage.getItem(LOCAL + '-actual'); } catch (e) { /* nada */ } actual = S.mod[r] ? r : recientes(modelos())[0]?.id; }
  /* Quien solo tenía el ejemplo anterior empieza con una idea propia; el ejemplo sigue en la lista */
  if (viejo && modelos().length === 1 && /^Ejemplo:/.test(viejo.nombre)) actual = null;
  /* El lienzo en blanco vive en memoria: solo se guarda al escribir */
  if (!actual) { const m = nuevoModelo('Mi idea'); S.mod[m.id] = m; actual = m.id; }
  avisoGuardado(db ? 'Guardado' : 'En este navegador');
  return aviso;
}

/* Los modelos del formato anterior pasan a notas por casilla */
function convertir(m) {
  const b = m.b, v = (x, k) => String(b[x]?.[k] ?? '').trim(), f = (...l) => l.filter(Boolean).map(nota), n = (x, k) => +b[x]?.[k] || 0, mon = v('b6', 'mon') || 'COP', $$ = (x, t) => x ? `${mon} ${nf.format(x)} ${t}` : '';
  m.c = { seg: f(v('b1', 'tam'), v('b1', 'paga') && 'Paga: ' + v('b1', 'paga'), v('b1', 'usa') && 'Usa: ' + v('b1', 'usa')), ea: f(v('b1', 'ea'), v('b1', 'dis')), pro: f(v('b2', 'p1'), v('b2', 'p2'), v('b2', 'p3')), alt: f(v('b2', 'alt')), pvu: f(v('b3', 'tit'), v('b3', 'sub')), hlc: f(v('b3', 'hc')), sol: f(v('b4', 's1'), v('b4', 's2'), v('b4', 's3')), can: f(v('b5', 'dir'), v('b5', 'esc')), ing: f($$(n('b6', 'pre'), v('b6', 'uni') || 'por mes'), v('b6', 'pru')), cos: f($$(n('b7', 'mvp'), 'para lanzar'), $$(n('b7', 'burn'), 'al mes'), $$(n('b7', 'cap'), 'disponibles'), v('b7', 'cat')), met: f(...[1, 2, 3, 4, 5].map(i => v('b8', 'm' + i))), ven: f(v('b9', 'txt')) };
  m.via = { ...m.via, precio: n('b6', 'pre') || '', mon, cobros: /mes/.test(v('b6', 'uni') || 'mes') ? 12 : 1 }; m.dim = {}; delete m.b;
}

/* ---------- lectura ---------- */
const notas = (m, k) => (m.c[k] || []).filter(x => x.t.trim());
const llenas = m => CAJAS.filter(c => notas(m, c.k).length).length;
const enBlanco = m => !llenas(m);
const pendientes = m => ORDEN.filter(k => !notas(m, k).length && !m.omit.includes(k));
const evaluadas = m => DIMS.filter(d => m.dim[d.k]?.e).length;
const peor = m => { const r = e => DIMS.filter(d => m.dim[d.k]?.e === e).map(d => d.k), a = [...r('rojo'), ...r('amarillo')]; const top = r('rojo').length ? r('rojo') : a; return top.includes(m.peor) ? m.peor : top[0]; };
const ent = m => recientes(Object.values(S.ent).filter(x => x.modelo === m.id));
const exps = m => recientes(Object.values(S.exp).filter(x => x.modelo === m.id));
const confirman = m => ent(m).filter(x => x.conf === 'si').length;
const META_ENT = 5;
/* Cada etapa se gana con evidencia y en orden */
function etapa(m) {
  if (evaluadas(m) < 7 || DIMS.some(d => m.dim[d.k].e === 'rojo')) return 0;
  if (confirman(m) < META_ENT) return 1;
  const ok = t => exps(m).some(x => x.tipo === t && x.estado === 'Funcionó');
  return !ok('oferta') ? 2 : !ok('uso') ? 3 : 4;
}
/* Una sola cosa por hacer */
function paso(m) {
  const p = pendientes(m), v = exps(m).find(x => x.estado === 'En curso' && x.fin && x.fin <= hoy()), d = peor(m), e = etapa(m);
  if (p.length) return { t: p.length === 12 ? 'Llena tu lienzo' : p.length === 1 ? 'Falta una casilla' : `Faltan ${p.length} casillas`, p: CI[p[0]].q, b: 'Responder', h: 'lienzo' };
  if (v) return { t: 'Decide qué hacer con tu experimento', p: v.accion, b: 'Ver resultado', a: 'verExp', id: v.id };
  if (evaluadas(m) < 7) return { t: 'Pon a prueba tu lienzo', p: 'Siete preguntas que muestran en qué se apoya tu idea y qué puede tumbarla.', b: 'Empezar la prueba', h: 'prueba' };
  if (!e) return { t: `Empieza por ${DI[d].t.toLowerCase()}`, p: m.dim[d].s || DI[d].q, b: 'Ver por qué', a: 'irDim', id: d };
  if (e === 1) { const n = META_ENT - confirman(m); return { t: n === 1 ? 'Habla con una persona más' : `Habla con ${n} personas`, p: 'Pregunta por lo que ya les pasó, no por lo que harían.', b: 'Registrar conversación', a: 'nuevaEnt' }; }
  if (e === 2) return { t: 'Haz una oferta antes de construir', p: 'Preséntala uno a uno y pide un compromiso real: un pago, un anticipo o una firma.', b: 'Diseñar la oferta', a: 'nuevoExp', id: 'oferta' };
  if (e === 3) return { t: 'Comprueba que se quedan', p: 'Entrega la primera versión y mira si vuelven a usarla.', b: 'Diseñar la prueba', a: 'nuevoExp', id: 'uso' };
  return { t: 'Tu modelo tiene evidencia', p: 'Ya puedes ocuparte de crecer. Revisa la viabilidad con tus números reales.', b: 'Revisar los números', a: 'irDim', id: 'via' };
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
