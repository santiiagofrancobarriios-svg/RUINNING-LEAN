/* Navegación, eventos y arranque */
/* paso = el paso del menú al que pertenece cada vista */
const VISTAS = { inicio: [vInicio, 'inicio'], llenar: [vLlenar, 'lienzo'], lienzo: [vLienzo, 'lienzo'], traer: [vTraer, 'lienzo'], revision: [vRevision, 'revision'], entrevistas: [vEntrevistas, 'entrevistas'], entrevista: [vEntrevista, 'entrevistas'], experimentos: [vExperimentos, 'experimentos'] };
let vista = 'inicio', cargado = false;
function pintarMenu() {
  const m = M(), L = avance(m), p = VISTAS[vista][1], nuevo = enBlanco(m) && !m.nombre; $('cual').textContent = m.nombre || (nuevo ? 'Modelo nuevo' : 'Sin nombre');
  $('nav').innerHTML = `<a href="#inicio"${p === 'inicio' ? ' aria-current="page"' : ''}>${ICO.inicio}<span>Inicio</span></a>` + L.map((o, i) => `<a href="#${o.k}"${p === o.k ? ' aria-current="page"' : ''} class="${o.ok ? 'hecho' : i === L.actual ? 'va' : ''}"><i class="num">${o.ok ? ICO.ok : i + 1}</i><span>${o.t}</span><small>${o.ok ? '' : o.n ? `${o.n}/${o.de}` : ''}</small></a>`).join('');
}
function pintar() { const v = VISTAS[vista][0], z = $('main'), y = z.scrollTop; z.innerHTML = v.html(); pintarMenu(); v.viva?.(); crecerTodo(z); v.listo?.(); z.scrollTop = y; }
function ir() {
  pintado = location.hash; const [h, id] = location.hash.slice(1).split('/'), n = VISTAS[h] ? h : 'inicio', antes = vista + entSel; if (cargado) barrer();
  if (n === 'entrevista') { const x = decodeURIComponent(id || ''); if (x !== entSel) { modoEnt = 'historia'; editando = false; elegido = ''; } entSel = x; }
  if (vista !== n && n !== 'revision') dimSel = null;
  vista = n; if (!$('capa').hidden) cerrar(); document.body.dataset.v = vista; pintar(); if (vista + entSel !== antes) $('main').scrollTop = 0;
}
/* Se pinta al momento; el evento que llega después no repite */
let pintado = '';
const irA = h => { location.hash = h; ir(); };
function elegir(id, h) { actual = id; fotoDe = ''; dimSel = null; cajaSel = 'seg'; try { localStorage.setItem(LOCAL + '-actual', id); } catch (e) { /* nada */ } irA(h || 'inicio'); }
function cambiar(s, p, v) { if (s === 'm') foto(p); poner(AMBITO[s](), p, v); if (s === 'm') guardar('mod', M()); if (s === 'e') guardar('ent', AMBITO.e()); }

function crear(nombre) { const m = M(); m.nombre = nombre || 'Mi modelo'; guardar('mod', m); cajaSel = 'seg'; irA('llenar'); }
function seguir() {
  const m = M(), k = cajaSel; barrer(); if (!notas(m, k).length && !m.omit.includes(k)) { aviso('Escribe una nota o déjala para después.'); return pintar(); }
  $('aviso').classList.remove('on'); const s = siguienteCaja(m, k); if (s) { cajaSel = s; pintar(); $('main').scrollTop = 0; } else { irA('lienzo'); aviso(pendientes(m).length ? 'Guardado' : 'Tu Lean Canvas quedó registrado. Lo puedes corregir cuando quieras.'); }
}

const ACC = {
  cerrar, modelos: verModelos, seguir, traer: () => irA('traer'), pasar, aRevision: () => irA('revision'),
  historial: verHistorial, imagen() { if (!$('capa').hidden) cerrar(); bajarImagen(); },
  masLienzo() { abrir('Opciones del lienzo', `<div class="menu">${boton(ICO.descarga + 'Descargar como imagen', 'imagen', '', 'suave')}${boton(ICO.reloj + 'Versiones guardadas', 'historial', '', 'suave')}${boton(ICO.pega + 'Traer un lienzo ya escrito', 'traer', '', 'suave')}</div>`); },
  elegir(d) { cerrar(); elegir(d.id); },
  nueva() { const v = modelos().find(m => enBlanco(m) && !m.nombre), m = v || nuevoModelo(''); S.mod[m.id] = m; if (!$('capa').hidden) cerrar(); elegir(m.id); $('nombre')?.focus(); },
  llenar(d) { cajaSel = d.id || pendientes(M())[0] || cajaSel; M().omit = M().omit.filter(k => k !== d.id || notas(M(), k).length); if (vista === 'llenar') { barrer(); pintar(); $('main').scrollTop = 0; } else irA('llenar'); },
  luego() { const m = M(); barrer(); if (!notas(m, cajaSel).length && !m.omit.includes(cajaSel)) { m.omit.push(cajaSel); guardar('mod', m); } seguir(); },
  iniciar(d) { const L = M().c[d.id] ||= [], v = L.find(x => !x.t.trim()); if (v) { v.t = d.t; escribir = v.id; } else escribir = agregar(d.id, d.t); pintar(); },
  caja(d) { barrer(); cajaSel = d.id; pintar(); }, irCaja(d) { cajaSel = d.id; irA('lienzo'); const e = $('caja-' + d.id); e?.classList.add('luz'); setTimeout(() => e?.classList.remove('luz'), 1800); },
  escribirEn(d, e) { if (e.target.closest('textarea,button,a')) return; ACC.agregar({ id: d.k }); },
  agregar(d) { barrer(); cajaSel = d.id; escribir = agregar(d.id); pintar(); }, agregarDesde(d) { cerrar(); ACC.agregar(d); },
  quitar(d) { quitarNota(d.k, d.id); pintar(); }, ayuda: d => verAyuda(d.id),
  /* Una nota vacía que se abrió y se cerró no cuenta como cambio */
  deshacer() { const sin = m => JSON.stringify([m.nombre, m.via, m.dim, m.omit, ORDEN.map(k => textos(m, k))]), y = sin(M()); let u; while ((u = pasado.pop()) && (u.id !== actual || sin(JSON.parse(u.j)) === y)); if (!u) return pintar(); const v = JSON.parse(u.j); for (const k of ORDEN) v.c[k] = (v.c[k] || []).filter(x => x.t.trim()); guardar('mod', v); fotoDe = ''; pintar(); aviso('Cambio deshecho'); },
  version() { if (enBlanco(M())) return aviso('El lienzo está en blanco'); guardarVersion('Versión ' + (versiones().length + 1)); verHistorial(); },
  async restaurar(d) { const v = S.ver[d.id]; if (!await preguntar(`¿Volver a «${v.nombre}»? Lo que tienes ahora queda guardado como otra versión.`, 'Restaurar')) return; guardarVersion('Antes de restaurar'); foto(''); fotoDe = ''; Object.assign(M(), clone(v.datos)); guardar('mod', M()); cerrar(); pintar(); },
  dim(d) { dimSel = d.id; pintar(); if (innerWidth < 900) $('dim').scrollIntoView({ block: 'start' }); else $('main').scrollTop = 0; }, irDim(d) { irA('revision'); dimSel = d.id; pintar(); },
  opcion(d) {
    const v = leer(AMBITO[d.s](), d.p) === d.v ? '' : d.v; if (d.s === 'm' && vista === 'revision') dimSel = d.p.split('.')[1]; cambiar(d.s, d.p, v); fotoDe = '';
    if (d.s !== 'x') pintar(); else document.querySelectorAll(`[data-p="${d.p}"][data-v]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); document.querySelector(`[data-p="${d.p}"][data-v="${d.v}"]`)?.focus({ preventScroll: true });
  },
  nuevaEnt: () => formEnt(), editarEnt: () => formEnt(entSel), modoEnt(d) { modoEnt = d.id; editando = false; elegido = ''; pintar(); $('main').scrollTop = 0; },
  aEscena: d => aEscena(d.id), alLienzo: d => alLienzo(d.id), editarTexto() { editando = true; pintar(); $('f-e-texto').focus(); }, listoTexto() { editando = false; pintar(); },
  async bajarHistoria() { const e = S.ent[entSel]; entregar(await dibujarHistoria(e), archivo('historia', e.quien), 'La historia en una imagen'); },
  guardarEnt() {
    const b = borrador, n = b.nuevo; if (!b.quien?.trim()) { aviso('Escribe con quién hablaste'); return $('f-x-quien').focus(); } delete b.nuevo; const act = S.ent[b.id];
    guardar('ent', { ...act, ...b, at: b.at || new Date().toISOString() }); cerrar(); if (!n) return pintar(); if (b.texto?.trim()) { entSel = b.id; modoEnt = 'texto'; editando = false; elegido = ''; } irA('entrevista/' + encodeURIComponent(b.id));
  },
  async borrarEnt(d) { if (!await preguntar('¿Eliminar esta entrevista con su historia?', 'Eliminar')) return; borrar('ent', d.id); cerrar(); irA('entrevistas'); },
  async hoja(d, e, b) { b.disabled = true; aviso('Leyendo el registro'); await traerHoja(); if (b.isConnected) b.disabled = false; },
  nuevoExp: d => formExp('', d.id), verExp: d => formExp(d.id),
  guardarExp() { const b = borrador; if (!b.accion.trim() || !b.criterio.trim()) return aviso('Escribe qué vas a hacer y qué resultado cuenta como éxito'); if (b.dec && b.dec !== S.exp[b.id]?.dec) guardarVersion(`${DECISION[b.dec]}: ${b.accion.slice(0, 50)}`); guardar('exp', { ...b, at: b.at || new Date().toISOString() }); cerrar(); vista === 'experimentos' ? pintar() : irA('experimentos'); },
  async borrarExp(d) { if (!await preguntar('¿Eliminar este experimento?', 'Eliminar')) return; borrar('exp', d.id); cerrar(); pintar(); },
  cicloNuevo() { guardar('cic', { id: uid('c'), modelo: actual, ini: hoy(), at: new Date().toISOString() }); pintar(); },
  cicloCierra(d) { guardarVersion(`Fin del ciclo: ${DECISION[d.id].toLowerCase()}`); const c = ciclo(M()); borrar('cic', c.id); if (d.id === 'pausar') { M().pausa = true; guardar('mod', M()); } pintar(); aviso('La decisión quedó en las versiones del lienzo'); },
  variante(d) { const o = S.mod[d.id]; const m = nuevoModelo((o.nombre || 'Mi modelo') + ' (variante)', { c: o.c, via: o.via, omit: o.omit }); guardar('mod', m); cerrar(); elegir(m.id, 'lienzo'); aviso('Variante creada. Cambia lo que quieras comparar.'); },
  opcionesM: d => verOpciones(d.id), pausar(d) { const m = S.mod[d.id]; m.pausa = !m.pausa; guardar('mod', m); verModelos(); },
  async borrarM(d) { const m = S.mod[d.id]; if (!await preguntar(`¿Eliminar «${m.nombre || 'Sin nombre'}» con sus entrevistas y versiones?`, 'Eliminar')) return; for (const k of ['exp', 'ent', 'ver', 'cic']) for (const x of Object.values(S[k])) if (x.modelo === d.id) borrar(k, x.id); borrar('mod', d.id); if (!modelos().length) { const n = nuevoModelo(''); S.mod[n.id] = n; } cerrar(); elegir(S.mod[actual] ? actual : recientes(modelos())[0].id); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACC[b.dataset.act]?.(b.dataset, e, b); });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'nacer') crear($('nombre').value.trim()); });
document.addEventListener('input', e => {
  const t = e.target, { s, p, n, i } = t.dataset; if (t.tagName === 'TEXTAREA') crecer(t);
  if (t.id === 'traido') { traido = t.value; vTraer.viva(); return; }
  if (n) { const x = M().c[n]?.find(y => y.id === i); if (!x) return; foto(i); x.t = t.value; guardar('mod', M()); const c = $('cuantas'); if (c) c.textContent = llenas(M()) + ' de 12 casillas'; VISTAS[vista][0].viva?.(); pintarMenu(); return; }
  if (!p || !AMBITO[s]?.()) return; cambiar(s, p, 'num' in t.dataset ? leerNum(t.value) : t.value);
  if (p === 'nombre') pintarMenu(); if (s === 'm') VISTAS[vista][0].viva?.();
});
document.addEventListener('focusin', e => { const t = e.target; if (t.dataset && 'num' in t.dataset) { t.value = String(leer(AMBITO[t.dataset.s](), t.dataset.p) ?? '').replace('.', ','); t.select(); } });
document.addEventListener('focusout', e => {
  const t = e.target; if (!t.dataset) return; if ('num' in t.dataset && AMBITO[t.dataset.s]?.()) t.value = verNum(leer(AMBITO[t.dataset.s](), t.dataset.p)); if (t.dataset.p || t.dataset.n) fotoDe = '';
  if (t.dataset.n && !t.value.trim() && t.isConnected && vista !== 'llenar') { quitarNota(t.dataset.n, t.dataset.i); t.closest('.nota')?.remove(); }
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key === 'Escape') { if (!$('preg').hidden) responder(false); else if (!$('capa').hidden) cerrar(); else if (t.dataset?.n) t.blur(); }
  if (e.key === 'Enter' && vista === 'llenar' && t.dataset?.n && (e.metaKey || e.ctrlKey)) { e.preventDefault(); return seguir(); }
  if (e.key === 'Enter' && t.dataset?.n && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (t.value.trim()) { const { n, i } = t.dataset; escribir = agregar(n, '', i); pintar(); } }
  if (e.key === 'Backspace' && t.dataset?.n && !t.value) { e.preventDefault(); const { n, i } = t.dataset, L = M().c[n], j = L.findIndex(x => x.id === i); escribir = L[j - 1]?.id || ''; quitarNota(n, i); pintar(); }
  if (e.key === 'Tab') { const c = !$('preg').hidden ? $('preg') : !$('capa').hidden ? $('panel') : null; if (c) { const f = [...c.querySelectorAll('button:not(:disabled),input,select,textarea,a')], a = f[0], z = f.at(-1); if (e.shiftKey && (document.activeElement === a || document.activeElement === c)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
});
document.addEventListener('change', async e => {
  const t = e.target; if ('suelto' in t.dataset) { const l = interpretar(traido).suelto[t.dataset.suelto]; destino[l] = t.value; return; }
  const p = t.dataset.archivo, f = t.files?.[0]; if (!p || !f) return; const x = await leerArchivo(f); t.value = ''; if (x == null) return;
  if (p === 'lienzo') { traido = x; pintar(); } else if (p === 'entrevista') formEnt('', x); else if (p === 'borrador' && borrador) { borrador.texto = x; const c = $('f-x-texto'); c.value = x; crecer(c); } else if (p === 'texto') { const n = S.ent[entSel]; n.texto = x; guardar('ent', n); editando = false; pintar(); }
});
/* Marcar una frase: se suelta la selección o se toca un párrafo */
document.addEventListener('pointerup', e => { const z = e.target.closest?.('#texto'); if (!z) return; setTimeout(() => { const s = seleccion(), p = e.target.closest('p'); s ? marcarFrase(s) : p && marcarFrase(textoDe(p), p); }, 0); });
$('preg-si').onclick = () => responder(true); $('preg-no').onclick = () => responder(false); $('velo').onclick = cerrar;
addEventListener('hashchange', () => { if (location.hash !== pintado) ir(); }); ancha.addEventListener('change', () => { if (vista === 'lienzo') pintar(); });
let an = innerWidth; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; crecerTodo(document); } });
document.fonts?.ready.then(() => crecerTodo(document));
(async () => {
  $('baja').innerHTML = ICO.baja; const a = await cargar(); cargado = true; if (a) { $('alerta').textContent = a; $('alerta').hidden = false; } ir();
})();
