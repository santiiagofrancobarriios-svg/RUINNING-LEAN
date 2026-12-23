/* Portafolio de variantes, versiones y auditoría */
const total = m => ['a', 'b', 'c'].reduce((s, k) => s + (+m.sc[k] || 0), 0);
const AMPLIO = [['g1', '¿Abarca grupos de clientes que no se relacionan entre sí?'], ['g2', '¿Tuviste que apretar el texto para que cupiera en una página?'], ['g3', '¿La propuesta usa frases genéricas, como «fácil de usar» o «solución integral»?'], ['g4', '¿El segmento dice «todos» o algo igual de general?']];
const ESTRECHO = [['g5', '¿El nicho es tan pequeño que ni con todos los clientes sostiene el negocio?'], ['g6', '¿Estás evitando mirar segmentos vecinos más grandes?']];
const sino = (s, p, lab) => { const v = leer(AMBITO[s](), p); return `<div class="sino" role="group" aria-label="${esc(lab)}">${['si', 'no'].map(k => `<button type="button" data-act="sino" data-s="${s}" data-p="${p}" data-v="${k}" class="${k}${v === k ? ' on' : ''}" aria-pressed="${v === k}">${k === 'si' ? 'Sí' : 'No'}</button>`).join('')}</div>`; };

const vModelos = {
  html() {
    const L = modelos().sort((a, b) => !!b.primaria - !!a.primaria || total(b) - total(a)), dec = recientes(Object.values(S.dec));
    return cab('Modelos', 'Un lienzo cuenta una sola historia. Si tu idea sirve para varios segmentos, abre una variante para cada uno y concéntrate en la primaria.', boton('Nuevo modelo', 'nuevo'))
      + `<div class="galeria">${L.map(m => `<article class="modelo${m.id === actual ? ' on' : ''}">
        <button type="button" class="abre" data-act="abrirModelo" data-id="${esc(m.id)}" aria-label="Abrir ${esc(m.nombre)}">${mapa(m)}</button>
        <div class="fila"><h2>${esc(m.nombre || 'Sin nombre')}</h2>${m.primaria ? chip('Primaria', 'fuerte') : ''}</div>
        <p class="tenue">${codigo(m)}, ${ARQ[m.arq].toLowerCase()}, ${esc(String(m.estado).toLowerCase())}</p>
        <dl><dt>Primer adoptante</dt><dd>${esc(val(m, 'b1', 'ea') || 'En blanco')}</dd><dt>Problema principal</dt><dd>${esc(val(m, 'b2', 'p1') || 'En blanco')}</dd><dt>Precio</dt><dd>${esc(precioTxt(m) || 'En blanco')}</dd><dt>Enfoque</dt><dd>${total(m) ? total(m) + ' de 15' : 'Sin calificar'}</dd></dl>
        <div class="acc">${boton('Duplicar', 'duplicar', `data-id="${esc(m.id)}"`, 'suave')}${m.primaria ? '' : boton('Hacer primaria', 'primaria', `data-id="${esc(m.id)}"`, 'suave')}${L.length > 1 ? boton('Eliminar', 'borrarModelo', `data-id="${esc(m.id)}"`, 'peligro') : ''}</div></article>`).join('')}</div>
      <div class="dos"><section class="bl"><h2>Enfoque de «${esc(M().nombre)}»</h2><p>Califica el modelo abierto de 1 a 5. El de mayor puntaje es el mejor candidato a primario.</p>
        ${campo('Urgencia del dolor', escala('m', 'sc.a', 'Urgencia del dolor'))}${campo('Facilidad para contactar primeros adoptantes', escala('m', 'sc.b', 'Facilidad de contacto'))}${campo('Sencillez del producto mínimo', escala('m', 'sc.c', 'Sencillez del producto mínimo'))}
        ${campo('Estado', lista('m', 'estado', ESTADOS_MODELO, 'Estado'))}<p class="grande" id="sctotal"></p></section>
      <section class="bl"><h2>¿Muy amplio o muy estrecho?</h2><p>Revisa el modelo abierto antes de seguir.</p>${[...AMPLIO, ...ESTRECHO].map(([k, t]) => `<div class="preg"><span>${t}</span>${sino('m', 'sc.' + k, t)}</div>`).join('')}<div id="ricitos"></div></section></div>
      <section class="bl"><div class="fila"><h2>Decisiones</h2>${boton('Registrar decisión', 'decision', '', 'suave')}</div>
        ${dec.length ? `<ul class="linea">${dec.map(d => `<li><time>${fecha(d.fecha)}</time><div><b>${esc(d.tipo)}: ${esc(d.nombre)}</b><p>${esc(d.motivo)}</p></div></li>`).join('')}</ul>` : vacio('Aquí quedan los pivotes, activaciones y descartes, con los hechos que los respaldan.')}</section>`;
  },
  viva() {
    const s = M().sc, am = AMPLIO.filter(([k]) => s[k] === 'si').length, es = ESTRECHO.some(([k]) => s[k] === 'si'), all = [...AMPLIO, ...ESTRECHO].every(([k]) => s[k]);
    sale('sctotal', total(M()) ? total(M()) + '<small> de 15</small>' : '');
    sale('ricitos', am >= 2 ? '<p class="nota mal"><b>Demasiado amplio.</b> Duplica el modelo y deja un segmento en cada variante.</p>' : es ? '<p class="nota va"><b>Puede quedarse corto.</b> Conserva este lienzo y abre variantes para los segmentos vecinos.</p>' : all ? '<p class="nota ok"><b>Tamaño adecuado.</b> Cuenta una historia concreta sin cerrarse a mejores opciones.</p>' : '');
  }
};

function formDecision() {
  borrador = { id: uid('d'), clase: 'dec', tipo: 'Pivote', nombre: M().nombre, modelo: actual, fecha: hoy(), motivo: '' };
  abrir(`<h2>Registrar decisión</h2>${campo('Tipo', lista('x', 'tipo', ['Pivote', 'Activación', 'Descarte', 'Perseverar', 'Pausa'], 'Tipo'))}${campo('Fecha', texto('x', 'fecha', '', 'Fecha', 'date'))}${campo('Hechos que la respaldan', area('x', 'motivo', 'Lo que viste en clientes reales', 'Hechos'))}<div class="acc fin">${boton('Guardar decisión', 'guardarDecision')}</div>`);
}

/* ---------- versiones ---------- */
let cmpA = '', cmpB = '';
const fuentes = () => [...modelos().map(m => ['m:' + m.id, m.nombre + ' (actual)', m.b]), ...recientes(Object.values(S.ver)).map(v => ['v:' + v.id, `${v.nombre}, ${fecha(v.fecha, 1)} (${S.mod[v.modelo]?.nombre || 'modelo eliminado'})`, v.datos || {}])];
function formVersion() {
  const n = delModelo('ver').length;
  borrador = { id: uid('v'), modelo: actual, nombre: n ? 'Versión ' + (n + 1) : 'Plan A', nota: '' };
  abrir(`<h2>Guardar versión</h2><p>Una foto fechada del lienzo. La primera es tu Plan A.</p>${campo('Nombre', texto('x', 'nombre', '', 'Nombre'))}${campo('Qué cambió y por qué', area('x', 'nota', 'El motivo y la evidencia', 'Qué cambió'))}<div class="acc fin">${boton('Guardar versión', 'guardarVersion')}</div>`);
}
const vVersiones = {
  html() {
    const V = recientes(delModelo('ver')), F = fuentes(), ids = F.map(f => f[0]);
    if (!ids.includes(cmpA)) cmpA = V[0] ? 'v:' + V[0].id : ids[1] || ids[0];
    if (!ids.includes(cmpB)) cmpB = 'm:' + actual;
    const op = s => F.map(([k, t]) => `<option value="${esc(k)}"${k === s ? ' selected' : ''}>${esc(t)}</option>`).join('');
    return cab('Versiones', 'Cada foto muestra cómo cambió el modelo con lo que aprendiste.', boton('Guardar versión', 'version'))
      + (V.length ? `<div class="tira">${V.map(v => `<article><button type="button" class="abre" data-act="comparar" data-id="${esc(v.id)}" aria-label="Comparar ${esc(v.nombre)}">${mapa({ ...nuevoModelo(''), b: v.datos || {} })}</button><h2>${esc(v.nombre)}</h2><p class="tenue">${fecha(v.fecha)}</p><p>${esc(v.nota)}</p>${boton('Restaurar', 'restaurar', `data-id="${esc(v.id)}"`, 'suave')}</article>`).join('')}</div>` : vacio('Todavía no hay versiones de este modelo.'))
      + `<section class="bl"><h2>Comparar</h2><p>Sirve para dos versiones, dos variantes o los lienzos individuales de dos personas.</p><div class="dos chico">${campo('De', `<select id="cmpA" aria-label="De">${op(cmpA)}</select>`)}${campo('A', `<select id="cmpB" aria-label="A">${op(cmpB)}</select>`)}</div><div id="dif"></div></section>`;
  },
  viva() {
    const F = fuentes(), A = F.find(f => f[0] === cmpA)?.[2] || {}, B = F.find(f => f[0] === cmpB)?.[2] || {}, L = [];
    for (const b of BLOQUES) for (const f of b.f) for (const k of f.type === 'met' ? [f.k, 'e' + f.k.slice(1)] : [f.k]) {
      const x = String(A[b.id]?.[k] ?? '').trim(), y = String(B[b.id]?.[k] ?? '').trim();
      if (x !== y) L.push(`<li><b>${b.t}, ${(k[0] === 'e' && f.type === 'met' ? 'etapa de la ' + f.l : f.nom || f.l).toLowerCase()}</b><div class="cambio"><del>${esc(x) || 'En blanco'}</del><ins>${esc(y) || 'En blanco'}</ins></div></li>`);
    }
    sale('dif', L.length ? `<ul class="difs">${L.join('')}</ul>` : '<p class="nota">No hay diferencias.</p>');
  }
};

/* ---------- auditoría ---------- */
const nuevaAud = () => ({ id: uid('a'), modelo: actual, r: {}, o: {}, plan: '', auditor: '' });
const vAuditoria = {
  html() {
    if (borradorAud?.modelo !== actual) borradorAud = nuevaAud();
    const m = M(), H = recientes(delModelo('aud')), T = [['D', 'deseabilidad', 'Respuesta a la propuesta, entrevistas o preventa'], ['V', 'viabilidad', 'Compromiso de pago, carta de intención o preventa'], ['F', 'factibilidad', 'Entrega del producto mínimo en el plazo']];
    return cab('Auditoría', 'Doce puntos antes de salir a hablar con clientes. Se aprueba con los doce en sí. La página sugiere y tú decides.', boton('Usar sugerencias', 'sugerir', '', 'suave'))
      + `<div class="audita"><ol class="doce">${AUDITORIA.map(([n, q, f], i) => { const [s, ev] = f(m); return `<li><div><h2>${n}</h2><p>${q}</p><p class="evid">${marca(s)}${esc(ev)}</p>${area('a', 'o.c' + i, 'Observación', 'Observación de ' + n)}</div>${sino('a', 'r.c' + i, n)}</li>`; }).join('')}</ol>
      <aside class="dictamen"><div id="dict"></div>${campo('Auditor', texto('a', 'auditor', 'Rol o nombre', 'Auditor'))}${campo('Plan de acción', area('a', 'plan', 'Un ajuste por cada criterio en no', 'Plan de acción'))}${boton('Guardar auditoría', 'guardarAud')}
      ${H.length ? `<h3>Anteriores</h3><ul class="hist">${H.map(h => `<li><b>${+h.score || 0}/12</b><span>${fecha(h.fecha)}${h.auditor ? ', ' + esc(h.auditor) : ''}</span>${h.plan ? `<p>${esc(h.plan)}</p>` : ''}</li>`).join('')}</ul>` : ''}</aside></div>
      <section class="bl"><h2>Traspaso a las pruebas de estrés</h2><p>Con la auditoría aprobada, deja claro qué se prueba en cada eje y quién responde.</p><div class="tres">${T.map(([k, n, ph]) => { const s = supuestos(m).find(x => x.tp === k); return `<div><h3>${TIPOS[k]}</h3><p class="cita">${s ? esc(s.t) : 'Sin supuestos de este tipo en el lienzo.'}</p>${campo('Métrica mínima de éxito', area('m', `tras.${k}.met`, ph, 'Métrica mínima'))}${campo('Responsable', texto('m', `tras.${k}.res`, 'Rol o nombre', 'Responsable'))}<a class="btn suave" href="#${n}">Ir a la prueba</a></div>`; }).join('')}</div></section>`;
  },
  viva() {
    const r = Object.values(borradorAud.r), si = r.filter(x => x === 'si').length, f = 12 - r.filter(Boolean).length;
    sale('dict', `<p class="puntaje">${si}<small>/12</small></p>${f ? `<p>Faltan ${f} por calificar</p>` : si === 12 ? chip('Aprobado', 'ok') : chip('No conforme', 'mal')}`);
  }
};
