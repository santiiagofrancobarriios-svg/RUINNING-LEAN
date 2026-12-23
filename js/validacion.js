/* Supuestos, ciclo de 90 días, experimentos, entrevistas y presentación */
const vSupuestos = {
  html() {
    return cab('Supuestos', 'Cada respuesta del lienzo es un supuesto. Califica cuánto daño hace si es falso y cuánto dudas de él. Prueba primero lo que quede arriba a la derecha.')
      + (supuestos(M()).length ? '<div class="supu"><div class="matriz" id="matriz"></div><ol class="lsup" id="lsup"></ol></div>' : vacio('Aparecen solos cuando escribes en el lienzo.', '<a class="btn" href="#lienzo">Ir al lienzo</a>'));
  },
  viva() {
    const L = supuestos(M()); if (!L.length) return;
    const con = L.filter(s => s.r);
    sale('matriz', `<span class="ejey">Impacto si es falso</span><div class="cuad">${[5, 4, 3, 2, 1].flatMap(y => [1, 2, 3, 4, 5].map(x => `<div class="${nivel(x * y)}">${con.filter(s => s.im === y && s.inc === x).map(s => `<a href="#supuestos" data-act="irSup" data-id="${s.id}" title="${esc(s.t)}">${L.indexOf(s) + 1}</a>`).join('')}</div>`)).join('')}</div><span class="ejex">Incertidumbre</span>${con.length < L.length ? `<p class="ayuda">Faltan ${L.length - con.length} por calificar.</p>` : ''}`);
    sale('lsup', L.map((s, i) => { const [e, c] = estadoSup(actual, s.id); return `<li id="s-${s.id}"><b class="r ${nivel(s.r)}">${i + 1}</b><div><p class="tenue">${s.b.t}, ${esc(s.lab.toLowerCase())}</p><p class="tx">${esc(s.t)}</p><div class="cal">${campo('Impacto', escala('m', `sup.${s.id}.im`, 'Impacto'))}${campo('Incertidumbre', escala('m', `sup.${s.id}.inc`, 'Incertidumbre'))}${campo('Tipo', lista('m', `sup.${s.id}.tp`, Object.entries(TIPOS), 'Tipo').replace(`value="${s.tp}"`, `value="${s.tp}" selected`))}</div></div><div class="der">${chip(e, c)}${boton('Probar', 'probar', `data-id="${s.id}"`, 'suave')}</div></li>`; }).join(''));
  }
};

/* ---------- ciclo de 90 días ---------- */
const vCiclo = {
  html() {
    const c = cicloActual(), X = delModelo('exp');
    const head = cab('Ciclo de 90 días', 'Un objetivo, una sola restricción y cinco sprints de dos semanas para pasar de supuestos a evidencia.', c ? boton('Nuevo experimento', 'experimento') : '');
    if (!c) return head + vacio('Elige cuándo empiezas. Las dos primeras semanas son para modelar y priorizar.', boton('Abrir ciclo hoy', 'abrirCiclo')) + tarjetas(X);
    const dia = dias(c.ini, hoy()), ult = delModelo('cic').length;
    return head + `<section class="crono"><div class="fila"><h2>Ciclo ${ult}</h2><p class="tenue">${dia < 0 ? 'Empieza en ' + -dia + ' días' : dia > 90 ? 'Terminó el ' + fecha(masDias(c.ini, 90)) : 'Día ' + (dia + 1) + ' de 90'}</p><span class="aire"></span><label class="fini">Inicio ${texto('c', 'ini', '', 'Fecha de inicio', 'date')}</label></div>
      <div class="scroll"><div class="pista90">${SPRINTS.map(([t, d], i) => { const a = masDias(c.ini, i * 14), b = masDias(a, 13), on = dia >= i * 14 && dia < i * 14 + 14; return `<div class="sp${on ? ' on' : ''}"><b>${t}</b><small>${fecha(a, 1)} a ${fecha(b, 1)}</small><p>${d}</p>${X.filter(x => x.ini >= a && x.ini <= b).map(x => `<button type="button" class="exp ${CE[x.estado] || ''}" data-act="editarExp" data-id="${esc(x.id)}">${esc(x.acc || x.tipo)}</button>`).join('')}</div>`; }).join('')}<div class="sp rev"><b>Revisión</b><small>${fecha(masDias(c.ini, 84), 1)} a ${fecha(masDias(c.ini, 89), 1)}</small><p>Pivotar, perseverar o pausar</p></div></div></div></section>
      <div class="dos"><section class="bl"><h2>Objetivo y campaña</h2>${campo('Objetivo de tracción', area('c', 'obj', 'Ejemplo: ' + metaTxt(), 'Objetivo'))}${campo('Causas posibles de la restricción', area('c', 'causas', 'Lo que crees que la frena', 'Causas'))}${campo('Problema de fondo y su evidencia', area('c', 'evid', 'Sin evidencia no hay campaña', 'Evidencia'))}${campo('Campaña', area('c', 'camp', 'La más formativa para empezar: una oferta difícil de rechazar', 'Campaña'))}${campo('Decisión al cerrar', lista('c', 'dec', ['Perseverar', 'Pivotar', 'Pausar'], 'Decisión', 'Todavía abierta'))}${campo('Qué aprendimos', area('c', 'apr', 'Con hechos y números', 'Qué aprendimos'))}${dia >= 84 || c.dec ? boton('Abrir el siguiente ciclo', 'abrirCiclo', '', 'suave') : ''}</section>
      <section class="bl"><h2>Fábrica de clientes</h2><p>Escribe cuántas personas hay en cada paso. Elige el más débil y dale el 80 % de la atención.</p><div id="fabcic"></div></section></div>` + tarjetas(X);
  },
  viva() {
    const c = cicloActual(); if (!c || !$('fabcic')) return;
    const h = $('fabcic'); if (!h.children.length) h.innerHTML = `<ul class="fab">${ETAPAS.map((e, i) => `<li id="fc${i}"><button type="button" data-act="restric" data-v="${i}">${e}</button>${numero('c', 'fab.' + i, '0', e)}<div class="vig"><i></i></div><small></small></li>`).join('')}</ul><p class="nota" id="sugr"></p>`;
    const F = ETAPAS.map((_, i) => +c.fab?.[i] || 0), mx = Math.max(...F, 1); let peor = -1, mn = 2;
    ETAPAS.forEach((e, i) => { const li = $('fc' + i), t = i && F[i - 1] && ![undefined, null, ''].includes(c.fab?.[i]) ? F[i] / F[i - 1] : null; li.classList.toggle('on', +c.res === i && c.res != null); li.querySelector('button').setAttribute('aria-pressed', +c.res === i && c.res != null); li.querySelector('i').style.width = F[i] / mx * 100 + '%'; li.querySelector('small').textContent = t != null ? nf1.format(t * 100) + ' % del paso anterior' : ''; if (t != null && i < 4 && t < mn) { mn = t; peor = i; } });
    sale('sugr', peor < 0 ? 'Al comienzo la restricción suele ser la adquisición.' : `El paso con mayor pérdida es <b>${ETAPAS[peor].toLowerCase()}</b>.`);
  }
};
function metaTxt() { const r = ruta(M()); return r.a3 ? nf.format(r.clientes * 3) + ' clientes que pagan en 90 días' : 'diez pilotos pagados en 90 días'; }
const CE = { 'En curso': 'va', Validado: 'ok', Invalidado: 'mal' };
const hip = x => x.acc && x.res ? `${x.acc.replace(/[.\s]+$/, '')} impulsará ${minus(x.res)} antes del ${fecha(x.fin)}.` : '';
const tarjetas = X => `<section class="bl"><div class="fila"><h2>Experimentos</h2></div>${X.length ? `<div class="cartas">${EXP_ESTADOS.flatMap(e => X.filter(x => (x.estado || 'Planeado') === e)).map(x => { const s = supuestos(M()).find(z => z.id === x.sup); return `<button type="button" class="carta" data-act="editarExp" data-id="${esc(x.id)}">${chip(x.estado, CE[x.estado])}<b>${esc(hip(x) || 'Hipótesis sin completar')}</b><span>${s ? 'Prueba: ' + esc(s.t) : 'Supuesto que ya no está en el lienzo'}</span>${x.obs ? `<span>Resultado: ${esc(x.obs)}</span>` : ''}<span>${(x.ivs || []).length ? x.ivs.length + ' entrevistas de evidencia' : 'Sin evidencia enlazada'}</span></button>`; }).join('')}</div>` : vacio('Empieza por el supuesto más riesgoso.', boton('Nuevo experimento', 'experimento', '', 'suave'))}</section>`;

function formExp(id, sup) {
  const L = supuestos(M());
  borrador = id ? clone(S.exp[id]) : { id: uid('x'), modelo: actual, sup: sup || L[0]?.id || '', tipo: EXP_TIPOS[0], preg: EXP_PREGUNTAS[0], clase: 'Generativo', estado: 'Planeado', ini: hoy(), fin: masDias(hoy(), 14), ivs: [] };
  const A = (k, l, ph, a) => campo(l, area('x', k, ph, l), a);
  abrir(`<h2>${id ? 'Experimento' : 'Nuevo experimento'}</h2>${campo('Supuesto que prueba', lista('x', 'sup', L.map(s => [s.id, (s.lab + ': ' + s.t).slice(0, 100)]), 'Supuesto', 'Elegir'))}
    <div class="dos chico">${campo('Tipo', lista('x', 'tipo', EXP_TIPOS, 'Tipo'))}${campo('Pregunta que responde', lista('x', 'preg', EXP_PREGUNTAS, 'Pregunta'))}${campo('Propósito', lista('x', 'clase', [['Generativo', 'Descubrir algo nuevo'], ['Evaluativo', 'Comprobar un resultado']], 'Propósito'))}${campo('Estado', lista('x', 'estado', EXP_ESTADOS, 'Estado'))}</div>
    ${A('acc', 'Acción', 'Una sola acción, específica y comprobable')}${A('res', 'Resultado esperado', 'Un número ligado a lo que hace el cliente')}
    <div class="dos chico">${campo('Inicio', texto('x', 'ini', '', 'Inicio', 'date'))}${campo('Fin', texto('x', 'fin', '', 'Fin', 'date'), 'La misma caja de dos semanas para todos')}</div>
    <p class="cita" id="hip"></p>
    <div class="dos chico">${A('val', 'Se valida si', 'Umbral de éxito')}${A('ref', 'Se refuta si', 'Umbral que tumba el supuesto')}</div>
    <div class="dos chico">${A('base', 'Línea base', 'Contra qué se compara')}${A('est', 'De dónde sale la estimación', 'Caso similar, hoja de ruta o rango')}</div>
    ${campo('Evidencia', `<div id="evid"></div><div class="fila"><input type="text" id="ivn" placeholder="ID de entrevista" aria-label="ID de entrevista">${boton('Enlazar', 'enlazar', '', 'suave')}</div>`)}
    ${A('obs', 'Resultado observado', 'Lo que la gente hizo, con números')}${campo('Decisión', lista('x', 'dec', ['Perseverar', 'Pivotar', 'Pausar'], 'Decisión', 'Sin decidir'))}
    <div class="acc fin">${id ? boton('Eliminar', 'borrarExp', `data-id="${esc(id)}"`, 'peligro') : ''}<span class="aire"></span>${boton('Guardar experimento', 'guardarExp')}</div>`);
  vivaPanel();
}
function vivaPanel() {
  if (!borrador) return;
  sale('hip', esc(hip(borrador) || 'La hipótesis se arma con la acción y el resultado.'));
  if ($('evid')) { const ids = [...new Set([...entrevistas().map(e => e.id), ...(borrador.ivs || [])])]; sale('evid', ids.length ? `<div class="fichas">${ids.map(i => `<button type="button" class="${borrador.ivs.includes(i) ? 'on' : ''}" data-act="evid" data-id="${esc(i)}" aria-pressed="${borrador.ivs.includes(i)}">${esc(i)}</button>`).join('')}</div>` : '<p class="ayuda">Escribe el ID, o carga el registro en Entrevistas.</p>'); }
}

/* ---------- entrevistas ---------- */
const HOJA = '1UWKXq-9M-KuHV7uzkeG6bnOLvP107gEqHGCRfD1UEW4';
let registro = null, errHoja = '', guionSel = 1;
/* Las de la hoja solo se leen. Aquí se guarda la captura detallada, unida por el mismo ID. */
function entrevistas() {
  const R = Object.fromEntries((registro || []).map(r => [r.id, { ...r, hoja: r }]));
  for (const e of Object.values(S.ent)) { const cod = e.cod || e.id; R[cod] = { ...R[cod], ...e, id: cod, doc: e.id, hoja: R[cod]?.hoja }; }
  return Object.values(R).sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
}
async function leerHoja() {
  errHoja = '';
  if (!hojas) { errHoja = 'Esta vista no puede leer la hoja de cálculo. Puedes registrar entrevistas aquí.'; return; }
  try {
    const r = await hojas.callTool('Google Sheets', 'get_values', { spreadsheetId: HOJA, range: '4_Registro_Entrevistas!A1:V300' });
    let p = r?.payload; if (typeof p === 'string') try { p = JSON.parse(p); } catch (e) { /* sigue */ }
    if (!p?.values) for (const c of r?.content || []) if (c.type === 'text') try { const j = JSON.parse(c.text); if (j.values) { p = j; break; } } catch (e) { /* sigue */ }
    const V = p?.values || [], H = (V[0] || []).map(x => String(x).toLowerCase()), ix = n => H.findIndex(h => h.startsWith(n)), g = (f, n) => { const i = ix(n); return i < 0 ? '' : String(f[i] ?? '').trim(); };
    registro = V.slice(1).filter(f => g(f, 'id_entrevista')).map(f => ({ id: g(f, 'id_entrevista'), fecha: g(f, 'fecha'), quien: [g(f, 'sector'), g(f, 'rol')].filter(Boolean).join(', '), alt: g(f, 'alternativa'), grupo: g(f, 'cluster'), cita: g(f, 'cita'), gasta: g(f, 'gasto'), cambia: g(f, 'friccion_suf'), res: { empuje: [g(f, 'push_evento'), g(f, 'push_que')].filter(Boolean).join('. '), tiron: g(f, 'pull'), inercia: g(f, 'inercia'), friccion: g(f, 'friccion_ans'), sigue: g(f, 'resultado_real') } }));
    if (!registro.length) errHoja = 'La hoja todavía no tiene entrevistas.';
  } catch (e) { errHoja = e?.code === 'server_not_connected' ? 'Google Sheets no está conectado en tu cuenta.' : 'No se pudo leer la hoja. Intenta de nuevo.'; }
}
const CIERRE = [['predice', '¿Ya puedes predecir lo que dirá la próxima persona?', 'Programa otra tanda de entrevistas.'], ['grande', '¿Hay un problema lo bastante grande como para provocar un cambio?', 'Amplía el contexto o revisa otro grupo de historias.'], ['gasta', '¿Gasta suficiente tiempo, dinero y esfuerzo en la alternativa?', 'Revisa el problema, el segmento o el precio.']];
const vEntrevistas = {
  html() {
    const E = entrevistas(), G = {}; E.forEach(e => (G[e.grupo || 'Sin agrupar'] ||= []).push(e));
    return cab('Entrevistas', 'Descubre cómo la gente eligió y usa lo que tiene hoy. Pregunta por lo que ocurrió, no por lo que haría.', boton(registro ? 'Actualizar desde la hoja' : 'Traer de la hoja', 'hoja', '', 'suave') + boton('Nueva entrevista', 'entrevista'))
      + (errHoja ? `<p class="nota va">${errHoja}</p>` : '')
      + `<section class="guion"><h2>Guion de 35 minutos</h2><div class="scroll"><div class="minutos">${GUION.map(([t, n], i) => `<button type="button" style="flex:${n} 0 ${n * 18}px" data-act="guion" data-v="${i}" class="${i === guionSel ? 'on' : ''}" aria-pressed="${i === guionSel}"><b>${t}</b><small>${n} min</small></button>`).join('')}</div></div><div class="momento"><p>${GUION[guionSel][2]}</p><ul>${GUION[guionSel][3].map(q => `<li>${q}</li>`).join('')}</ul></div></section>`
      + (E.length ? `<section class="bl"><h2>${E.length} ${E.length === 1 ? 'entrevista' : 'entrevistas'}</h2><p>Agrupa las que comparten disparador, resultado deseado y alternativa. Nombra cada grupo por el trabajo, no por datos demográficos.</p>${Object.entries(G).map(([g, l]) => `<h3>${esc(g)}</h3><div class="cartas">${l.map(e => `<button type="button" class="carta" data-act="verEnt" data-id="${esc(e.id)}"><span class="cod">${esc(e.id)}</span><b>${esc(e.quien || 'Sin alias')}</b><span>${fecha(e.fecha)}</span><span>${esc(e.f?.empuje?.dis || e.res?.empuje || 'Sin disparador registrado')}</span></button>`).join('')}</div>`).join('')}</section>` : vacio('Captura cada conversación en los 15 minutos siguientes. Lo que no se mencionó queda en blanco.'))
      + `<section class="bl"><h2>¿Ya puedes cerrar el descubrimiento?</h2>${CIERRE.map(([k, t, n]) => `<div class="preg"><span>${t}${M().des['c' + k] === 'no' ? `<em>${n}</em>` : ''}</span>${sino('m', 'des.c' + k, t)}</div>`).join('')}${CIERRE.every(([k]) => M().des['c' + k] === 'si') ? '<p class="nota ok">Puedes pasar al diseño de la solución.</p>' : ''}</section>`;
  }
};
function formEnt(id) {
  const e = entrevistas().find(x => x.id === id), n = Math.max(0, ...entrevistas().map(x => +(/(\d+)$/.exec(x.id)?.[1] || 0))) + 1;
  borrador = e?.doc ? clone(S.ent[e.doc]) : { id: uid('e'), cod: id || 'E-' + String(n).padStart(3, '0'), fecha: e?.fecha && /^\d{4}-\d\d-\d\d/.test(e.fecha) ? e.fecha.slice(0, 10) : hoy(), quien: e?.quien || '', grupo: e?.grupo || '', f: {} };
  const col = (k, t) => `<div class="fuerza ${k}"><h3>${t}</h3>${e?.hoja?.res[k] ? `<p class="cita">${esc(e.hoja.res[k])}</p>` : ''}${CAPTURA[k].map(([c, l, ph]) => campo(l, area('x', `f.${k}.${c}`, ph, l))).join('')}</div>`;
  abrir(`<h2>Lienzo de fuerzas, ${esc(borrador.cod)}</h2><p>Escribe lo que contó la persona, en orden. Usa un alias en vez del nombre.${e?.hoja ? ' Lo que aparece citado viene de tu hoja.' : ''}</p>
    <div class="cuatro">${campo('ID', texto('x', 'cod', 'E-001', 'ID'))}${campo('Fecha', texto('x', 'fecha', '', 'Fecha', 'date'))}${campo('Alias y rol', texto('x', 'quien', 'Gerente, sector', 'Alias'))}${campo('Grupo de historia', texto('x', 'grupo', 'El trabajo que comparten', 'Grupo'))}</div>
    <div class="fz">${FUERZAS.map(f => col(f.k, f.t)).join('')}</div>${col('sigue', 'Qué sigue')}
    <div class="acc fin">${e?.doc ? boton('Eliminar captura', 'borrarEnt', `data-id="${esc(e.doc)}"`, 'peligro') : ''}<span class="aire"></span>${boton('Guardar entrevista', 'guardarEnt')}</div>`, 1);
}

/* ---------- presentación en diez partes ---------- */
function laminas() {
  const m = M(), d = m.des, r = ruta(m), v = (b, k) => val(m, b, k), L = ids => ids.map(([b, k]) => v(b, k)).filter(Boolean), c = cicloActual(), eq = m.eq || {};
  return [
    ['Por qué ahora', [v('b1', 'dis') || d.empuje], '#lienzo'], ['Qué está en juego', [d.juego], '#deseabilidad'],
    ['Qué está roto', [...L([['b2', 'p1'], ['b2', 'p2'], ['b2', 'p3']]), v('b2', 'alt') && 'Hoy lo resuelven con: ' + v('b2', 'alt')], '#lienzo'], ['La solución', [v('b3', 'tit'), ...L([['b4', 's1'], ['b4', 's2'], ['b4', 's3']])], '#lienzo'],
    ['Lo que nos protege', [v('b9', 'txt') || (v('b9', 'modo') === VENTAJAS[0] ? 'Todavía no tenemos una ventaja injusta. La estamos buscando.' : '')], '#lienzo'], ['Cómo ganamos dinero', [precioTxt(m), v('b1', 'paga') && 'Paga: ' + v('b1', 'paga')], '#lienzo'],
    ['Hitos clave', r.a3 ? [`Año 1: ${nf.format(r.a1)} clientes`, `Año 2: ${nf.format(r.a2)} clientes`, `Año 3: ${nf.format(r.a3)} clientes`] : [], '#viabilidad'], ['Dónde vamos', [m.fac.ahora && 'Ahora: ' + m.fac.ahora, m.fac.sig && 'Siguiente: ' + m.fac.sig, m.fac.desp && 'Después: ' + m.fac.desp, c?.obj && 'Este ciclo: ' + c.obj], '#factibilidad'],
    ['El equipo', [eq.equipo], ''], ['Lo que pedimos', [eq.pide], '']
  ].map(([t, x, h]) => [t, x.filter(Boolean), h]);
}
const vPresentacion = {
  html() {
    return cab('Presentación', 'Tu modelo contado en diez partes, en el orden en que lo pusiste a prueba. Se llena con lo que ya escribiste.', boton('Copiar texto', 'copiarPres'))
      + `<div class="dos chico">${campo('El equipo', area('m', 'eq.equipo', 'Quiénes son y qué capacidades cubren: construir, diseñar y vender', 'El equipo'))}${campo('Lo que pides', area('m', 'eq.pide', 'Consejo, un piloto, una inversión', 'Lo que pides'))}</div><div class="laminas" id="laminas" tabindex="0" aria-label="Láminas"></div><div class="acc">${boton(ICO.izq + 'Anterior', 'lamina', 'data-v="-1"', 'suave')}${boton('Siguiente' + ICO.der, 'lamina', 'data-v="1"', 'suave')}</div>`;
  },
  viva() { sale('laminas', laminas().map(([t, x, h], i) => `<article class="${x.length ? '' : 'falta'}"><span>${i + 1} de 10</span><h2>${t}</h2>${x.length ? `<div>${x.map(p => `<p>${esc(p)}</p>`).join('')}</div>` : `<p>Falta por escribir. ${h ? `<a href="${h}">Completar</a>` : 'Usa el campo de arriba.'}</p>`}</article>`).join('')); }
};
