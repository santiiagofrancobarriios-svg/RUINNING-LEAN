/* Piezas de interfaz y enlace de campos. Cada campo lleva data-s (ámbito) y data-p (ruta). */
let borrador = null, borradorAud = null;
const AMBITO = { m: () => M(), c: () => cicloActual(), x: () => borrador, a: () => borradorAud };
const leer = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
function poner(o, p, v) { const ks = p.split('.'), u = ks.pop(); let a = o; for (const k of ks) a = a[k] ||= {}; a[u] = v; }

const idc = (s, p) => 'f-' + s + '-' + p.replace(/\./g, '-');
const attr = (s, p) => `id="${idc(s, p)}" data-s="${s}" data-p="${p}"`;
const area = (s, p, ph, lab, cls = '') => `<textarea rows="1" class="${cls}" ${attr(s, p)} placeholder="${esc(ph)}" aria-label="${esc(lab)}">${esc(leer(AMBITO[s](), p))}</textarea>`;
const texto = (s, p, ph, lab, tipo = 'text') => `<input type="${tipo}" ${attr(s, p)} placeholder="${esc(ph)}" aria-label="${esc(lab)}" value="${esc(leer(AMBITO[s](), p))}">`;
const verNum = v => v === '' || v == null ? '' : nf2.format(v);
const numero = (s, p, ph, lab) => `<input type="text" inputmode="decimal" data-num ${attr(s, p)} placeholder="${esc(ph)}" aria-label="${esc(lab)}" value="${esc(verNum(leer(AMBITO[s](), p)))}">`;
const lista = (s, p, op, lab, vacio) => { const v = String(leer(AMBITO[s](), p) ?? ''); return `<select ${attr(s, p)} aria-label="${esc(lab)}">${vacio != null ? `<option value="">${esc(vacio)}</option>` : ''}${op.map(o => { const [k, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(k)}"${v === String(k) ? ' selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`; };
const campo = (l, h, ayuda) => `<div class="campo"><span class="lab">${l}</span>${h}${ayuda ? `<span class="ayuda">${ayuda}</span>` : ''}</div>`;
const escala = (s, p, lab, n = 5) => { const v = +leer(AMBITO[s](), p) || 0; return `<div class="escala" role="group" aria-label="${esc(lab)}">${Array.from({ length: n }, (_, i) => `<button type="button" data-act="escala" data-s="${s}" data-p="${p}" data-v="${i + 1}" class="${i < v ? 'on' : ''}" aria-pressed="${i + 1 === v}" aria-label="${esc(lab)}: ${i + 1}">${i + 1}</button>`).join('')}</div>`; };
const boton = (t, act, d = '', c = '') => `<button type="button" class="btn ${c}" data-act="${act}" ${d}>${t}</button>`;
const chip = (t, c = '') => `<span class="chip ${c}">${esc(t)}</span>`;
const cab = (t, p, h = '') => `<div class="cab"><div><h1>${t}</h1><p>${p}</p></div>${h ? `<div class="acc">${h}</div>` : ''}</div>`;
const vacio = (t, h = '') => `<div class="nada"><p>${t}</p>${h}</div>`;
const marca = o => `<i class="marca ${o === null ? 'duda' : o ? 'si' : 'no'}" aria-hidden="true"></i><span class="sr">${o === null ? 'Lo decides tú: ' : o ? 'Cumple: ' : 'Falta: '}</span>`;

const sale = (id, h) => { const e = $(id); if (e && e.innerHTML !== h) e.innerHTML = h; };
function crecer(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
const crecerTodo = r => r.querySelectorAll('textarea').forEach(crecer);

/* ---------- avisos, panel y confirmación ---------- */
let relojAviso, resolver = null, foco = null;
function aviso(t) { const e = $('aviso'); e.textContent = t; e.classList.add('on'); clearTimeout(relojAviso); relojAviso = setTimeout(() => e.classList.remove('on'), 3400); }
function abrir(h, ancho) {
  foco = document.activeElement;
  $('panel').innerHTML = `<button type="button" class="cerrar" data-act="cerrar" aria-label="Cerrar">${ICO.x}</button>${h}`;
  $('panel').classList.toggle('ancho', !!ancho); $('capa').hidden = false; document.body.classList.add('fijo');
  crecerTodo($('panel')); $('panel').scrollTop = 0; $('panel').focus();
}
function cerrar() { $('capa').hidden = true; document.body.classList.remove('fijo'); borrador = null; document.querySelectorAll('.celda.sel').forEach(c => c.classList.remove('sel')); foco?.isConnected && foco.focus(); }
function preguntar(t, si) { $('preg-t').textContent = t; $('preg-si').textContent = si; $('preg').hidden = false; $('preg-no').focus(); return new Promise(r => { resolver = r; }); }
function responder(v) { $('preg').hidden = true; resolver?.(v); resolver = null; }
async function copiar(t, ok) { try { await navigator.clipboard.writeText(t); aviso(ok); } catch (e) { abrir(`<h2>Copia el texto</h2><p>El navegador no permitió copiarlo solo.</p><textarea readonly>${esc(t)}</textarea>`); } }

const svg = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'), info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/>'),
  reloj: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'), atras: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'),
  izq: svg('<path d="M15 5l-7 7 7 7"/>'), der: svg('<path d="M9 5l7 7-7 7"/>')
};

/* ---------- deshacer: una foto por campo editado ---------- */
const pasado = [];
let fotoDe = '';
function foto(clave) {
  if (clave && clave === fotoDe) return;
  fotoDe = clave; pasado.push({ id: actual, j: JSON.stringify(M()) }); if (pasado.length > 60) pasado.shift();
  const b = $('deshacer'); if (b) b.disabled = false;
}
