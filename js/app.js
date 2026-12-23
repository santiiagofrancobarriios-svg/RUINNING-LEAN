/* Navegación, eventos y arranque */
const VISTAS = { inicio: ['Inicio', vInicio], lienzo: ['Lienzo', vLienzo], prueba: ['Prueba', vPrueba], evidencia: ['Evidencia', vEvidencia], recorrido: ['Recorrido', vRecorrido] };
let vista = 'inicio', cargado = false;
function pintar() {
  const v = VISTAS[vista][1], z = $('main'), y = z.scrollTop; z.innerHTML = v.html(); v.viva?.(); crecerTodo(z); v.listo?.(); z.scrollTop = y;
  const m = M(); $('cual').textContent = m.nombre || 'Sin nombre'; document.title = 'Lean Canvas DataLum';
}
/* Claude llega después de cargar: no se repinta encima de quien está escribiendo */
function pintarSiLibre() { if (cargado && !/^(TEXTAREA|INPUT|SELECT)$/.test(document.activeElement?.tagName)) pintar(); else if (cargado && document.activeElement.id === 'idea') { ideaTxt = $('idea').value; const n = $('idea').selectionStart; pintar(); $('idea')?.focus(); $('idea')?.setSelectionRange(n, n); } }
function ir() {
  const h = location.hash.slice(1), n = VISTAS[h] ? h : 'inicio', c = n !== vista; if (vista === 'lienzo' && cargado) barrer(); vista = n;
  document.querySelectorAll('#nav a').forEach(a => a.dataset.v === vista ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (!$('capa').hidden) cerrar(); document.body.dataset.v = vista; pintar(); if (c) $('main').scrollTop = 0;
}
const irA = h => { location.hash === '#' + h ? ir() : location.hash = h; };
function elegir(id, h) { actual = id; fotoDe = ''; dimSel = null; vista0 = null; cajaSel = 'seg'; ideaTxt = ''; try { localStorage.setItem(LOCAL + '-actual', id); } catch (e) { /* nada */ } irA(h || vista); }
function cambiar(s, p, v) { if (s === 'm') foto(p); poner(AMBITO[s](), p, v); if (s === 'm') guardar('mod', M()); }
function cambiarNotas() { pintar(); }

async function crear(idea) {
  const m = M(); m.desc = idea; guardar('mod', m); ideaTxt = '';
  if (!claudeIA) return irA('lienzo');
  vista0 = {}; irA('lienzo');
  const id = m.id, r = await iaLienzo(idea); vista0 = null;
  if (r && S.mod[id]) { for (const k in r.c) if (r.c[k].length) m.c[k] = r.c[k].map(nota); if (r.nombre) m.nombre = r.nombre; m.preg = r.preg; guardar('mod', m); aviso('Es una propuesta. Revisa cada casilla y corrige lo que no sea cierto.'); }
  pintar();
}
function responderGuia(omitir) {
  const m = M(), p = pregunta(m), t = $('resp')?.value.trim(); if (!p || !omitir && !t) return $('resp')?.focus();
  if (!omitir) { agregar(p.caja, t); m.omit = m.omit.filter(k => k !== p.caja); } else if (!p.ia) m.omit.push(p.caja);
  if (p.ia) m.preg.shift(); guardar('mod', m); const q = pregunta(m); if (q) cajaSel = q.caja; pintar(); $('resp')?.focus();
  if (!q) aviso('Listo. Ya puedes ponerlo a prueba.');
}

const ACC = {
  cerrar, historial: verHistorial, imagen: bajarImagen, ejemplo() { const m = nuevoModelo('', EJEMPLO); guardar('mod', m); elegir(m.id, 'lienzo'); },
  ideas() { abrir('Tus ideas', `<div class="menu ideas">${recientes(modelos()).map(m => `<button type="button" data-act="elegir" data-id="${m.id}" aria-current="${m.id === actual}"><b>${esc(m.nombre || 'Sin nombre')}</b><span>${ETAPAS[etapa(m)].t}, ${llenas(m)} de 12 casillas</span></button>`).join('')}</div><div class="acc">${boton(ICO.mas + 'Nueva idea', 'nueva')}</div>`); },
  elegir(d) { const p = !$('capa').hidden; cerrar(); elegir(d.id, p ? vista : 'inicio'); },
  nueva() { const v = modelos().find(m => enBlanco(m) && !m.desc), m = v || nuevoModelo('Mi idea'); S.mod[m.id] = m; cerrar(); elegir(m.id, 'inicio'); $('idea')?.focus(); },
  aLienzo() { irA('lienzo'); }, aPrueba() { barrer(); irA('prueba'); if (claudeIA && !evaluadas(M()) && llenas(M()) > 5) ACC.probar(); },
  omitir: () => responderGuia(1), caja(d) { barrer(); cajaSel = d.id; pintar(); }, irCaja(d) { cajaSel = d.id; irA('lienzo'); const e = $('caja-' + d.id); e?.classList.add('luz'); setTimeout(() => e?.classList.remove('luz'), 1800); },
  escribirEn(d, e) { if (enCurso || vista0 || e.target.closest('textarea,button,a')) return; ACC.agregar({ id: d.k }); },
  agregar(d) { if (vista0) return; barrer(); cajaSel = d.id; escribir = agregar(d.id); pintar(); }, agregarDesde(d) { cerrar(); ACC.agregar(d); },
  quitar(d) { quitarNota(d.k, d.id); pintar(); }, ayuda: d => verAyuda(d.id),
  async sugerir(d) { const s = await iaSugerir(M(), d.id); if (s && !$('capa').hidden) verAyuda(d.id, s); },
  tomar(d, e, b) { agregar(d.id, b.textContent.trim()); b.disabled = true; pintar(); aviso('Agregada al lienzo'); },
  deshacer() { let u; while ((u = pasado.pop()) && u.id !== actual); if (!u) return; guardar('mod', JSON.parse(u.j)); fotoDe = ''; pintar(); aviso('Cambio deshecho'); },
  version() { if (enBlanco(M())) return aviso('El lienzo está en blanco'); guardarVersion('Versión ' + (versiones().length + 1)); verHistorial(); },
  async restaurar(d) { const v = S.ver[d.id]; if (!await preguntar(`¿Volver a «${v.nombre}»? Lo que tienes ahora queda en el historial.`, 'Restaurar')) return; guardarVersion('Antes de restaurar'); foto(''); fotoDe = ''; Object.assign(M(), clone(v.datos)); guardar('mod', M()); cerrar(); pintar(); },
  dim(d) { dimSel = d.id; pintar(); if (innerWidth < 900) $('dim').scrollIntoView({ block: 'start' }); }, irDim(d) { dimSel = d.id; irA('prueba'); },
  opcion(d) { const v = leer(AMBITO[d.s](), d.p) === d.v ? '' : d.v; cambiar(d.s, d.p, v); fotoDe = ''; if (d.s === 'm') { dimSel ||= d.p.split('.')[1]; pintar(); } else document.querySelectorAll(`[data-p="${d.p}"][data-v]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); document.querySelector(`[data-p="${d.p}"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); },
  async probar() {
    const m = M(); if (llenas(m) < 4) { aviso('Llena al menos cuatro casillas para poder probarlo.'); return; }
    const r = await iaPrueba(m); if (!r) return; if (evaluadas(m)) guardarVersion('Antes de la nueva prueba'); foto(''); fotoDe = ''; Object.assign(m.dim, r.dim); m.peor = r.peor; guardar('mod', m); if (m.id === actual) { dimSel = null; pintar(); }
  },
  nuevaEnt: () => formEnt(), verEnt: d => formEnt(d.id), nuevoExp: d => formExp('', d.id), verExp: d => formExp(d.id),
  async resumir() { const b = borrador, t = (b.notas || '').trim(); if (t.length < 80) return aviso('Pega un poco más de la conversación.'); const r = await iaEntrevista(M(), t); if (!r || borrador !== b) return; for (const k in r) if (r[k]) b[k] = r[k]; pintarEnt(S.ent[b.id] ? b.id : ''); },
  guardarEnt() { const b = borrador; if (!b.quien?.trim() && !b.aprendi?.trim() && !b.notas?.trim()) return aviso('Escribe con quién hablaste o qué aprendiste'); guardar('ent', { ...b, at: b.at || new Date().toISOString() }); cerrar(); vista === 'evidencia' ? pintar() : irA('evidencia'); },
  async borrarEnt(d) { if (!await preguntar('¿Eliminar esta conversación?', 'Eliminar')) return; borrar('ent', d.id); cerrar(); pintar(); },
  guardarExp() { const b = borrador; if (!b.accion.trim() || !b.criterio.trim()) return aviso('Escribe qué vas a hacer y cuándo se considera que funcionó'); if (b.dec && b.dec !== S.exp[b.id]?.dec) guardarVersion(`${DECISION[b.dec]}: ${txt(b.accion, 50)}`); guardar('exp', { ...b, at: b.at || new Date().toISOString() }); cerrar(); vista === 'evidencia' ? pintar() : irA('evidencia'); },
  async borrarExp(d) { if (!await preguntar('¿Eliminar este experimento?', 'Eliminar')) return; borrar('exp', d.id); cerrar(); pintar(); },
  async hoja(d, e, b) { b.disabled = true; b.textContent = 'Leyendo la hoja'; await traerHoja(); if (b.isConnected) { b.disabled = false; b.textContent = 'Traer de la hoja'; } },
  cicloNuevo() { guardar('cic', { id: uid('c'), modelo: actual, ini: hoy(), at: new Date().toISOString() }); pintar(); },
  cicloCierra(d) { guardarVersion(`Fin del ciclo: ${DECISION[d.id].toLowerCase()}`); const c = ciclo(M()); borrar('cic', c.id); if (d.id === 'pausar') { M().pausa = true; guardar('mod', M()); } pintar(); aviso('La decisión quedó en el historial del lienzo'); },
  variante(d) { const o = S.mod[d.id] || M(); const m = nuevoModelo(o.nombre + ' (variante)', { c: o.c, via: o.via, desc: o.desc, omit: o.omit }); guardar('mod', m); if (!$('capa').hidden) cerrar(); elegir(m.id, 'lienzo'); aviso('Variante creada. Cambia lo que quieras comparar.'); },
  opcionesM: d => verOpciones(d.id), pausar(d) { const m = S.mod[d.id]; m.pausa = !m.pausa; guardar('mod', m); cerrar(); pintar(); },
  async borrarM(d) { const m = S.mod[d.id]; if (!await preguntar(`¿Eliminar «${m.nombre}» con su evidencia y su historial?`, 'Eliminar')) return; for (const k of ['exp', 'ent', 'ver', 'cic']) for (const x of Object.values(S[k])) if (x.modelo === d.id) borrar(k, x.id); borrar('mod', d.id); if (!modelos().length) { const n = nuevoModelo('Mi idea'); S.mod[n.id] = n; } cerrar(); elegir(S.mod[actual] ? actual : modelos()[0].id); },
  detener() { enCurso?.ctl.abort(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACC[b.dataset.act]?.(b.dataset, e, b); });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'guiada') responderGuia(); if (e.target.id === 'nacer') { const t = $('idea').value.trim(); t.length < 12 ? (aviso('Cuenta un poco más: para quién es y qué resuelve.'), $('idea').focus()) : crear(t); } });
document.addEventListener('input', e => {
  const t = e.target, { s, p, n, i } = t.dataset; if (t.tagName === 'TEXTAREA') crecer(t);
  if (t.id === 'idea') ideaTxt = t.value;
  if (n) { const x = M().c[n]?.find(y => y.id === i); if (!x) return; foto(i); x.t = t.value; guardar('mod', M()); $('cuantas').textContent = llenas(M()) + ' de 12 casillas'; return; }
  if (!p || !AMBITO[s]?.()) return; cambiar(s, p, 'num' in t.dataset ? leerNum(t.value) : t.value);
  if (p === 'nombre') $('cual').textContent = t.value || 'Sin nombre'; VISTAS[vista][1].viva?.();
});
document.addEventListener('focusin', e => { const t = e.target; if (t.dataset && 'num' in t.dataset) { t.value = String(leer(AMBITO[t.dataset.s](), t.dataset.p) ?? '').replace('.', ','); t.select(); } });
document.addEventListener('focusout', e => {
  const t = e.target; if (!t.dataset) return; if ('num' in t.dataset && AMBITO[t.dataset.s]?.()) t.value = verNum(leer(AMBITO[t.dataset.s](), t.dataset.p)); if (t.dataset.p || t.dataset.n) fotoDe = '';
  if (t.dataset.n && !t.value.trim() && t.isConnected) { quitarNota(t.dataset.n, t.dataset.i); t.closest('.nota')?.remove(); }
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key === 'Escape') { if (!$('preg').hidden) responder(false); else if (!$('capa').hidden) cerrar(); else if (t.dataset?.n) t.blur(); }
  if (e.key === 'Enter' && t.dataset?.n && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (t.value.trim()) { const { n, i } = t.dataset; escribir = agregar(n, '', i); pintar(); } }
  if (e.key === 'Enter' && t.id === 'idea' && (e.metaKey || e.ctrlKey)) $('nacer').requestSubmit();
  if (e.key === 'Backspace' && t.dataset?.n && !t.value) { e.preventDefault(); const { n, i } = t.dataset, L = M().c[n], j = L.findIndex(x => x.id === i); escribir = L[j - 1]?.id || ''; quitarNota(n, i); pintar(); }
  if (e.key === 'Tab') { const c = !$('preg').hidden ? $('preg') : !$('capa').hidden ? $('panel') : null; if (c) { const f = [...c.querySelectorAll('button:not(:disabled),input,select,textarea,a')], a = f[0], z = f.at(-1); if (e.shiftKey && (document.activeElement === a || document.activeElement === c)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
});
$('preg-si').onclick = () => responder(true); $('preg-no').onclick = () => responder(false); $('velo').onclick = cerrar;
addEventListener('hashchange', ir); ancha.addEventListener('change', () => { if (vista === 'lienzo') pintar(); });
let an = innerWidth; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; crecerTodo(document); } });
document.fonts?.ready.then(() => crecerTodo(document));
(async () => {
  $('nav').innerHTML = Object.entries(VISTAS).map(([k, [t]]) => `<a href="#${k}" data-v="${k}">${ICO[k]}<span>${t}</span></a>`).join('');
  $('baja').innerHTML = ICO.baja; const a = await cargar(); cargado = true; if (a) { $('alerta').textContent = a; $('alerta').hidden = false; } ir();
})();
