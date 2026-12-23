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

const COLS = { mod: 'modelos', exp: 'experimentos', ent: 'entrevistas', ver: 'versiones', aud: 'auditorias', dec: 'decisiones', cic: 'ciclos', meta: 'meta' };
const S = Object.fromEntries(Object.keys(COLS).map(k => [k, {}]));
let db = null, hojas = null, descargas = null, actual = null;

const nuevoModelo = (nombre, base) => Object.assign({ id: uid('m'), nombre, arq: 'directo', estado: ESTADOS_MODELO[0], creado: new Date().toISOString(), b: {}, sup: {}, des: {}, via: {}, fac: {}, tag: {}, sc: {} }, clone(base));
const M = () => S.mod[actual];
const modelos = () => Object.values(S.mod).sort((a, b) => String(a.creado).localeCompare(String(b.creado)));
const codigo = m => 'VAR-' + String(modelos().findIndex(x => x.id === m.id) + 1).padStart(2, '0');
const delModelo = k => Object.values(S[k]).filter(x => x.modelo === actual);
const recientes = l => l.sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));

/* ---------- guardado: una escritura a la vez por documento ---------- */
const LOCAL = 'dl-running-lean';
const cola = {}, reloj = {}, ocupado = {};
function avisoGuardado(t, c) { const e = $('guardado'); if (e) { e.className = 'guardado ' + (c || ''); e.lastElementChild.textContent = t; } }
function guardar(k, o) {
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
    self.claude.use('mcp').then(x => { hojas = x; }, () => {});
    self.claude.use('downloads').then(x => { descargas = x; }, () => {});
  }
  if (!db) try { const x = JSON.parse(localStorage.getItem(LOCAL) || 'null'); if (x) for (const k in S) Object.assign(S[k], x[k]); } catch (e) { /* sin almacenamiento */ }
  /* Un modelo dañado o incompleto no debe tumbar la página */
  for (const m of Object.values(S.mod)) { for (const k of ['b', 'sup', 'des', 'via', 'fac', 'tag', 'sc']) m[k] ||= {}; if (!ARQ[m.arq]) m.arq = 'directo'; }
  try {
    const hot = self.claude?.hot, h = hot?.ready ? await conLimite(new Promise(r => hot.ready(r)), 1500).catch(() => hot.data) : hot?.data;
    if (h?.cola) for (const [p, d] of Object.entries(h.cola)) { const k = Object.keys(COLS).find(z => COLS[z] === p.split('/')[0]); if (k) guardar(k, d); }
    if (h?.actual && S.mod[h.actual]) actual = h.actual;
  } catch (e) { /* sin soporte */ }
  if (!actual) { let r; try { r = localStorage.getItem(LOCAL + '-actual'); } catch (e) { /* nada */ } actual = S.mod[r] ? r : (modelos().find(m => m.primaria) || modelos()[0])?.id; }
  /* El lienzo en blanco vive en memoria: solo se guarda al escribir */
  if (!actual) { const m = nuevoModelo('Plan A', { primaria: true }); S.mod[m.id] = m; actual = m.id; }
  avisoGuardado(db ? 'Guardado' : 'En este navegador');
  return aviso;
}

/* ---------- lectura del lienzo ---------- */
const val = (m, b, k) => String(m.b[b]?.[k] ?? '').trim();
const numV = (m, b, k) => { const n = parseFloat(m.b[b]?.[k]); return isFinite(n) ? n : 0; };
const nProb = m => ['p1', 'p2', 'p3'].filter(k => val(m, 'b2', k)).length;
const nMet = m => [1, 2, 3, 4, 5].filter(i => val(m, 'b8', 'm' + i)).length;
const unoAUno = m => nProb(m) > 0 && [1, 2, 3].every(i => !!val(m, 'b2', 'p' + i) === !!val(m, 'b4', 's' + i));
const lleno = (m, b) => BI[b].f.some(f => f.type !== 'sel' && val(m, b, f.k)) || (b === 'b9' && !!val(m, 'b9', 'modo'));
const palabras = m => BLOQUES.flatMap(b => b.f.map(f => val(m, b.id, f.k))).join(' ').split(/\s+/).filter(Boolean).length;
const moneda = m => val(m, 'b6', 'mon') || 'COP';
const dinero = (m, n) => moneda(m) + ' ' + nf.format(n);
const precioTxt = m => { const p = numV(m, 'b6', 'pre'); return p ? dinero(m, p) + ' ' + (val(m, 'b6', 'uni') || 'por mes') + (val(m, 'b6', 'mod') ? ', ' + val(m, 'b6', 'mod').toLowerCase() : '') : ''; };
const pista = m => { const b = numV(m, 'b7', 'burn'), c = numV(m, 'b7', 'cap'); return b && c ? c / b : 0; };
function evaluar(m, b) { const d = Object.fromEntries(Object.entries(m.b[b] || {}).map(([k, x]) => [k, String(x ?? '').trim()])); return CRITERIOS[b].map(([t, f]) => [t, f(d, m)]); }
function estadoBloque(m, b) { if (!lleno(m, b)) return 'vacio'; return evaluar(m, b).every(x => x[1] !== false) ? 'ok' : 'falta'; }

/* ---------- supuestos ---------- */
function supuestos(m) {
  const L = [];
  for (const b of BLOQUES) for (const f of b.f) if (f.s && val(m, b.id, f.k)) L.push([b, f.k, f.nom || f.l, val(m, b.id, f.k)]);
  if (precioTxt(m)) L.push([BI.b6, 'pre', 'Precio', precioTxt(m)]);
  if (numV(m, 'b7', 'mvp')) L.push([BI.b7, 'mvp', 'Costo del producto mínimo', dinero(m, numV(m, 'b7', 'mvp'))]);
  return L.map(([b, k, lab, t]) => { const id = b.id + '-' + k, x = m.sup[id] || {}, im = +x.im || 0, inc = +x.inc || 0; return { id, b, lab, t, tp: x.tp || b.tp, im, inc, r: im * inc }; })
    .sort((a, b) => b.r - a.r || 'DVF'.indexOf(a.tp) - 'DVF'.indexOf(b.tp) || a.b.n - b.b.n);
}
const nivel = r => !r ? 'n' : r >= 15 ? 'a' : r >= 8 ? 'm' : 'b';
function estadoSup(mid, id) {
  const X = Object.values(S.exp).filter(e => e.modelo === mid && e.sup === id);
  const fin = recientes(X.filter(e => e.estado === 'Validado' || e.estado === 'Invalidado'));
  if (fin.length) return fin[0].estado === 'Validado' ? ['Validado', 'ok'] : ['Invalidado', 'mal'];
  return X.some(e => e.estado === 'En curso') ? ['En prueba', 'va'] : ['Sin probar', ''];
}

/* ---------- viabilidad y factibilidad ---------- */
function fermi(m, x = 1) {
  const v = m.via, g = k => +v[k] || 0, uni = val(m, 'b6', 'uni') || 'por mes';
  const cobros = g('cobros') || (/mes/.test(uni) ? 12 : 1), precio = numV(m, 'b6', 'pre') * x, anual = precio * cobros;
  const activos = g('meta') && anual ? g('meta') / anual : 0, vida = g('vida') || 0, abandono = vida ? 1 / vida : 0;
  const nuevos = activos * abandono, conv = (g('conv') || 1) / 100, prospectos = nuevos / conv, rec = Math.min(g('rec'), 100) / 100, conRec = prospectos * (1 - rec);
  const adoptantes = g('seg') * .16;
  return { cobros, precio, anual, activos, vida, abandono, nuevos, conv, prospectos, rec, conRec, adoptantes, capac: g('capac'), listo: !!(activos && vida) };
}
/* true pasa, false no alcanza, null faltan datos */
function veredicto(f) {
  if (!f.listo || !(f.capac || f.adoptantes)) return null;
  if (f.adoptantes && f.adoptantes < f.activos) return false;
  return f.capac ? f.capac >= f.conRec : null;
}
function ruta(m) {
  const a3 = Math.ceil(fermi(m).activos - 1e-9), a2 = Math.round(a3 / 10), a1 = Math.max(a3 ? 1 : 0, Math.round(a2 / 10));
  const clientes = Math.ceil(a1 / 12), cp = (+m.fac.cprueba || 10) / 100, cc = (+m.fac.ccontacto || 10) / 100;
  return { a1, a2, a3, clientes, pruebas: Math.ceil(clientes / cp - 1e-9), contactos: Math.ceil(clientes / cp / cc - 1e-9) };
}
const cicloActual = () => recientes(delModelo('cic'))[0];
