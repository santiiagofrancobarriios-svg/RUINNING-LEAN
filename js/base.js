/* Piezas de interfaz, panel, avisos y deshacer */
let borrador = null;
const AMBITO = { m: () => M(), x: () => borrador };
const leer = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
function poner(o, p, v) { const ks = p.split('.'), u = ks.pop(); let a = o; for (const k of ks) a = a[k] ||= {}; a[u] = v; }
const svg = (d, n = 20) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  inicio: svg('<path d="M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z"/>'), lienzo: svg('<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 15h18M9 4v11M15 4v11M12 15v5"/>'),
  prueba: svg('<path d="M12 3l7 3v5c0 4.6-3 8-7 10-4-2-7-5.4-7-10V6z"/><path d="M9 11.5l2.2 2.2L15.5 9.5"/>'), evidencia: svg('<path d="M20 12a7.5 7.5 0 01-11 6.6L4 20l1.4-4.5A7.5 7.5 0 1120 12z"/>'),
  recorrido: svg('<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h7a3.5 3.5 0 000-7h-4a3.5 3.5 0 010-7h7"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'), mas: svg('<path d="M12 5v14M5 12h14"/>'), duda: svg('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.5 2.5 0 114 2c-.9.6-1.6 1.1-1.6 2.2M12 17v.1"/>', 18),
  baja: svg('<path d="M6 9l6 6 6-6"/>', 18), atras: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'), izq: svg('<path d="M15 5l-7 7 7 7"/>'), der: svg('<path d="M9 5l7 7-7 7"/>'),
  chispa: svg('<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9zM19 16v4M17 18h4"/>'), reloj: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), descarga: svg('<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/>'),
  rojo: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.1"/>'), amarillo: svg('<circle cx="12" cy="12" r="9" stroke-dasharray="3.5 3.5"/>'), verde: svg('<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16 9.5"/>'), nada: svg('<circle cx="12" cy="12" r="9" opacity=".4"/>')
};
const boton = (t, act, id = '', c = '') => `<button type="button" class="btn ${c}" data-act="${act}"${id ? ` data-id="${esc(id)}"` : ''}>${t}</button>`;
const icono = (i, act, lab, c = '', id = '') => `<button type="button" class="ic ${c}" data-act="${act}"${id ? ` data-id="${esc(id)}"` : ''} aria-label="${esc(lab)}" title="${esc(lab)}">${ICO[i]}</button>`;
const idc = (s, p) => 'f-' + s + '-' + p.replace(/\./g, '-');
const campo = (s, p, lab, ph = '', o = {}) => {
  const v = leer(AMBITO[s](), p) ?? '', a = `id="${idc(s, p)}" data-s="${s}" data-p="${p}" placeholder="${esc(ph)}"`;
  const h = o.op ? `<select ${a}>${o.op.map(([k, t]) => `<option value="${esc(k)}"${String(v) === String(k) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`
    : o.num ? `<input ${a} inputmode="decimal" data-num value="${esc(verNum(v))}">` : o.tipo ? `<input ${a} type="${o.tipo}" value="${esc(v)}">` : `<textarea ${a} rows="${o.f || 1}">${esc(v)}</textarea>`;
  return `<label class="campo"><span>${lab}</span>${h}${o.nota ? `<small>${o.nota}</small>` : ''}</label>`;
};
const opciones = (s, p, op, lab) => { const v = leer(AMBITO[s](), p); return `<div class="opc" role="group" aria-label="${esc(lab)}">${op.map(([k, t]) => `<button type="button" data-act="opcion" data-s="${s}" data-p="${p}" data-v="${k}" aria-pressed="${v === k}">${t}</button>`).join('')}</div>`; };
const verNum = v => v === '' || v == null ? '' : nf2.format(v);
const estado = e => `<span class="est ${e || 'nada'}">${ICO[e || 'nada']}<span>${EST[e] || 'Sin probar'}</span></span>`;
const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);
function crecer(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
const crecerTodo = r => r.querySelectorAll('textarea').forEach(crecer);

let relojAviso, resolver = null, foco = null;
function aviso(t) { const e = $('aviso'); e.textContent = t; e.classList.add('on'); clearTimeout(relojAviso); relojAviso = setTimeout(() => e.classList.remove('on'), 3600); }
function abrir(t, h) {
  if ($('capa').hidden) foco = document.activeElement;
  $('panel').innerHTML = `<header><h2>${t}</h2>${icono('x', 'cerrar', 'Cerrar')}</header><div class="cont">${h}</div>`;
  $('capa').hidden = false; crecerTodo($('panel')); $('panel').scrollTop = 0; $('panel').focus();
}
function cerrar() { $('capa').hidden = true; borrador = null; if (foco?.isConnected) foco.focus(); }
function preguntar(t, si) { const f = document.activeElement; $('preg-t').textContent = t; $('preg-si').textContent = si; $('preg').hidden = false; $('preg-no').focus(); return new Promise(r => { resolver = v => { f?.isConnected && f.focus(); r(v); }; }); }
function responder(v) { $('preg').hidden = true; resolver?.(v); resolver = null; }

const pasado = []; let fotoDe = '';
function foto(clave) { if (clave && clave === fotoDe) return; fotoDe = clave; pasado.push({ id: actual, j: JSON.stringify(M()) }); if (pasado.length > 60) pasado.shift(); const b = $('deshacer'); if (b) b.disabled = false; }
const hayPasado = () => pasado.some(x => x.id === actual);
