/* Navegación, eventos y arranque */
const VISTAS = {
  lienzo: ['Lienzo', vLienzo, 0], modelos: ['Modelos', vModelos, 0],
  deseabilidad: ['Deseabilidad', vDeseabilidad, 1], viabilidad: ['Viabilidad', vViabilidad, 1], factibilidad: ['Factibilidad', vFactibilidad, 1],
  supuestos: ['Supuestos', vSupuestos, 2], ciclo: ['Ciclo de 90 días', vCiclo, 2], entrevistas: ['Entrevistas', vEntrevistas, 2],
  auditoria: ['Auditoría', vAuditoria, 3], versiones: ['Versiones', vVersiones, 3], presentacion: ['Presentación', vPresentacion, 3]
};
let vista = 'lienzo';
function selector() { $('cual').innerHTML = modelos().map(m => `<option value="${esc(m.id)}"${m.id === actual ? ' selected' : ''}>${esc(m.nombre || 'Sin nombre')}</option>`).join(''); }
function pintar() { const v = VISTAS[vista][1], y = scrollY; $('main').innerHTML = v.html(); crecerTodo($('main')); v.viva?.(); crecerTodo($('main')); selector(); scrollTo(0, y); }
function viva() { VISTAS[vista][1].viva?.(); vivaPanel(); }
function ir() {
  const h = location.hash.slice(1), n = VISTAS[h] ? h : 'lienzo', cambio = n !== vista; vista = n;
  document.querySelectorAll('#nav a').forEach(a => { const on = a.dataset.v === vista; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) { const p = $('nav'); p.scrollLeft = a.offsetLeft - p.clientWidth / 2 + a.offsetWidth / 2; } });
  if (!$('capa').hidden) cerrar();
  document.body.dataset.v = vista; pintar(); if (cambio) scrollTo(0, 0);
}
function elegir(id) { actual = id; fotoDe = ''; try { localStorage.setItem(LOCAL + '-actual', id); } catch (e) { /* nada */ } pintar(); }
const guardarAmbito = s => { if (s === 'm') guardar('mod', M()); if (s === 'c') guardar('cic', cicloActual()); };
const cambiar = (s, p, v) => { if (s === 'm') foto(p); poner(AMBITO[s](), p, v); guardarAmbito(s); };

const ACC = {
  cerrar, guia: d => verGuia(d.id), reloj: alternarReloj, imagen: bajarImagen, version: formVersion, nuevo() { const m = nuevoModelo('Modelo ' + (modelos().length + 1)); guardar('mod', m); actual = m.id; location.hash === '#lienzo' ? elegir(m.id) : location.hash = 'lienzo'; },
  escala(d) { const v = +leer(AMBITO[d.s](), d.p) === +d.v ? 0 : +d.v; cambiar(d.s, d.p, v); fotoDe = ''; repintarEn(d); },
  sino(d) { cambiar(d.s, d.p, leer(AMBITO[d.s](), d.p) === d.v ? '' : d.v); repintarEn(d); },
  bloque(d) { bloqueSel = d.id; pintar(); },
  actor(d) { const m = M(); foto('tag'); fotoDe = ''; m.tag[d.id] = ((m.tag[d.id] || 0) + 1) % 3; guardar('mod', m); pintar(); $('main').querySelector(`[data-act=actor][data-id="${d.id}"]`)?.focus(); },
  deshacer() { let u; while ((u = pasado.pop()) && u.id !== actual); if (!u) return; guardar('mod', JSON.parse(u.j)); fotoDe = ''; pintar(); aviso('Cambio deshecho'); },
  async ejemplo() { const m = nuevoModelo('', EJEMPLO); guardar('mod', m); elegir(m.id); aviso('Es un modelo ficticio aparte. Tu lienzo sigue en blanco.'); },
  abrirModelo(d) { actual = d.id; try { localStorage.setItem(LOCAL + '-actual', d.id); } catch (e) { /* nada */ } location.hash = 'lienzo'; },
  duplicar(d) { const o = S.mod[d.id], m = Object.assign(clone(o), { id: uid('m'), nombre: o.nombre + ' (copia)', primaria: false, creado: new Date().toISOString() }); guardar('mod', m); elegir(m.id); aviso('Variante creada. Ya está abierta.'); },
  primaria(d) { for (const m of modelos()) { const p = m.id === d.id; if (!!m.primaria !== p) { m.primaria = p; guardar('mod', m); } } pintar(); },
  async borrarModelo(d) { const m = S.mod[d.id]; if (!await preguntar(`¿Eliminar «${m.nombre}» con sus versiones, auditorías, ciclos y experimentos?`, 'Eliminar')) return; for (const k of ['exp', 'ver', 'aud', 'cic']) for (const x of Object.values(S[k])) if (x.modelo === d.id) borrar(k, x.id); borrar('mod', d.id); elegir(actual === d.id ? (modelos().find(x => x.primaria) || modelos()[0]).id : actual); },
  decision: formDecision,
  guardarDecision() { if (!borrador.motivo.trim()) return aviso('Escribe los hechos que la respaldan'); const { clase, ...x } = borrador; guardar('dec', { ...x, at: new Date().toISOString() }); cerrar(); pintar(); },
  guardarVersion() { if (!BLOQUES.some(b => lleno(M(), b.id))) return aviso('El lienzo está en blanco'); if (!borrador.nombre.trim()) return aviso('Escribe un nombre'); guardar('ver', { ...borrador, fecha: hoy(), at: new Date().toISOString(), datos: clone(M().b) }); cerrar(); aviso('Versión guardada'); if (vista === 'versiones') pintar(); },
  comparar(d) { cmpA = 'v:' + d.id; cmpB = 'm:' + actual; pintar(); $('dif').scrollIntoView({ block: 'center' }); },
  async restaurar(d) { const v = S.ver[d.id]; if (!await preguntar(`¿Reemplazar el lienzo actual por «${v.nombre}»? Puedes deshacerlo desde el lienzo.`, 'Restaurar')) return; foto(''); fotoDe = ''; M().b = clone(v.datos); guardar('mod', M()); pintar(); aviso('Lienzo restaurado'); },
  sugerir() { let n = 0; AUDITORIA.forEach(([, , f], i) => { const s = f(M())[0]; if (s !== null && !borradorAud.r['c' + i]) { borradorAud.r['c' + i] = s ? 'si' : 'no'; n++; } }); pintar(); aviso(n ? 'Listo. Los que tienen interrogante los decides tú.' : 'No quedan sugerencias por usar'); },
  guardarAud() { const r = AUDITORIA.map((_, i) => borradorAud.r['c' + i]); if (r.some(x => !x)) return aviso('Califica los doce puntos antes de guardar'); const score = r.filter(x => x === 'si').length; guardar('aud', { ...borradorAud, score, fecha: hoy(), at: new Date().toISOString(), datos: clone(M().b) }); if (score === 12) { M().estado = 'En pruebas de estrés'; guardar('mod', M()); } borradorAud = null; pintar(); aviso(score === 12 ? 'Aprobado. Sigue con las pruebas de estrés.' : 'Auditoría guardada'); },
  copiarHistoria: () => copiar(historia(false), 'Historia copiada'),
  palanca(d) { palanca = +d.v; pintar(); }, senal(d) { cambiar('m', 'fac.senal', d.v); viva(); },
  irSup(d, e) { e.preventDefault(); const x = $('s-' + d.id); x.scrollIntoView({ block: 'center' }); x.classList.add('luz'); setTimeout(() => x.classList.remove('luz'), 1600); },
  async probar(d) { formExp(null, d.id); }, experimento: () => formExp(), editarExp: d => formExp(d.id),
  abrirCiclo() { guardar('cic', { id: uid('c'), modelo: actual, ini: hoy(), at: new Date().toISOString(), fab: {} }); pintar(); },
  restric(d) { const c = cicloActual(); c.res = +c.res === +d.v && c.res != null ? null : +d.v; guardar('cic', c); viva(); },
  evid(d) { const v = borrador.ivs; borrador.ivs = v.includes(d.id) ? v.filter(i => i !== d.id) : [...v, d.id]; vivaPanel(); },
  enlazar() { const v = $('ivn').value.trim().toUpperCase(); if (!v) return; if (!borrador.ivs.includes(v)) borrador.ivs.push(v); $('ivn').value = ''; vivaPanel(); },
  guardarExp() { const x = borrador; if (!x.sup) return aviso('Elige el supuesto que prueba'); if (!x.acc?.trim() || !x.res?.trim()) return aviso('Escribe la acción y el resultado esperado'); if (!x.ini || !x.fin || x.fin < x.ini) return aviso('Revisa las fechas'); guardar('exp', { ...x, at: new Date().toISOString() }); cerrar(); pintar(); aviso('Experimento guardado'); },
  async borrarExp(d) { if (!await preguntar('¿Eliminar este experimento?', 'Eliminar')) return; borrar('exp', d.id); cerrar(); pintar(); },
  async hoja(d, e, b) { b.disabled = true; b.textContent = 'Leyendo la hoja'; await leerHoja(); pintar(); }, guion(d) { guionSel = +d.v; pintar(); },
  entrevista: () => formEnt(), verEnt: d => formEnt(d.id),
  guardarEnt() { const c = borrador.cod.trim().toUpperCase(); if (!c) return aviso('Escribe el ID'); if (Object.values(S.ent).some(e => e.id !== borrador.id && e.cod === c)) return aviso('Ya hay una captura con ese ID'); guardar('ent', { ...borrador, cod: c, at: new Date().toISOString() }); cerrar(); pintar(); aviso('Entrevista guardada'); },
  async borrarEnt(d) { if (!await preguntar('¿Eliminar esta captura? La hoja no cambia.', 'Eliminar')) return; borrar('ent', d.id); cerrar(); pintar(); },
  copiarPres: () => copiar(laminas().map(([t, x], i) => `${i + 1}. ${t}\n${x.join('\n') || '(por escribir)'}`).join('\n\n'), 'Presentación copiada'),
  lamina(d) { const l = $('laminas'); l.scrollBy({ left: +d.v * (l.firstElementChild.offsetWidth + 16) }); }
};
/* Tras pulsar una escala o un sí/no se repinta solo lo que cambia y se conserva el foco */
function repintarEn(d) {
  const v = String(leer(AMBITO[d.s](), d.p) ?? '');
  document.querySelectorAll(`[data-p="${d.p}"][data-s="${d.s}"][data-v]`).forEach(b => { const e = b.dataset.act === 'escala'; b.classList.toggle('on', e ? +b.dataset.v <= +v : b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); });
  viva(); if (vista === 'entrevistas') pintar();
  document.querySelector(`[data-p="${d.p}"][data-s="${d.s}"][data-v="${d.v}"]`)?.focus({ preventScroll: true });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACC[b.dataset.act]?.(b.dataset, e, b); });
document.addEventListener('input', e => {
  const t = e.target, { s, p } = t.dataset; if (!p || !AMBITO[s]?.()) return;
  if (s === 'c' && p === 'ini') return;
  cambiar(s, p, 'num' in t.dataset ? leerNum(t.value) : t.value);
  if (t.tagName === 'TEXTAREA') crecer(t); if (p === 'nombre' && s === 'm') selector(); viva();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'cual') return elegir(t.value);
  if (t.id === 'cmpA') { cmpA = t.value; return viva(); } if (t.id === 'cmpB') { cmpB = t.value; return viva(); }
  if (t.dataset.s === 'c' && t.dataset.p === 'ini' && t.value) { cambiar('c', 'ini', t.value); pintar(); }
  if (t.dataset.s === 'm' && t.dataset.p === 'arq') pintar();
});
document.addEventListener('focusin', e => { const t = e.target; if (t.dataset && 'num' in t.dataset) { t.value = String(leer(AMBITO[t.dataset.s](), t.dataset.p) ?? '').replace('.', ','); t.select(); } });
document.addEventListener('focusout', e => { const t = e.target; if (t.dataset && 'num' in t.dataset && AMBITO[t.dataset.s]?.()) t.value = verNum(leer(AMBITO[t.dataset.s](), t.dataset.p)); if (t.dataset?.p) fotoDe = ''; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('preg').hidden) responder(false); else if (!$('capa').hidden) cerrar(); }
  if (e.key === 'Enter' && e.target.id === 'ivn') { e.preventDefault(); ACC.enlazar(); }
  if (e.key === 'Tab') { const c = !$('preg').hidden ? $('preg') : !$('capa').hidden ? $('panel') : null; if (c) { const f = [...c.querySelectorAll('button:not(:disabled),input,select,textarea,a')]; const a = f[0], z = f.at(-1); if (e.shiftKey && (document.activeElement === a || document.activeElement === c)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
  if (e.target.id === 'laminas' && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); ACC.lamina({ v: e.key === 'ArrowLeft' ? -1 : 1 }); }
});
$('preg-si').onclick = () => responder(true); $('preg-no').onclick = () => responder(false); $('velo').onclick = cerrar;
addEventListener('hashchange', ir); ancha.addEventListener('change', () => { if (vista === 'lienzo') pintar(); });
let anchoAnt = innerWidth; addEventListener('resize', () => { if (innerWidth === anchoAnt) return; anchoAnt = innerWidth; crecerTodo(document); if (vista === 'factibilidad') viva(); });
document.fonts?.ready.then(() => crecerTodo(document));

(async () => {
  let ant = 0; $('nav').innerHTML = Object.entries(VISTAS).map(([k, [t, , g]]) => { const s = g !== ant ? '<i></i>' : ''; ant = g; return `${s}<a href="#${k}" data-v="${k}">${t}</a>`; }).join('');
  const a = await cargar(); if (a) { $('alerta').textContent = a; $('alerta').hidden = false; }
  ir();
})();
