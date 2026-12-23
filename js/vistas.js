/* Inicio, prueba, evidencia y recorrido */
let dimSel = null, ideaTxt = '';
const riel = m => { const e = etapa(m); return `<ol class="riel">${ETAPAS.map((x, i) => `<li class="${i < e ? 'hecha' : i === e ? 'aqui' : ''}"${i === e ? ' aria-current="step"' : ''}><b>${x.t}</b><span>${x.p}</span></li>`).join('')}</ol>`; };
const vInicio = {
  html() {
    const m = M();
    if (enBlanco(m) && !vista0) return `<div class="nacer"><h1>¿Qué idea quieres poner a prueba?</h1>
      <p>${claudeIA ? 'Cuéntala con tus palabras. Claude arma el lienzo y te pregunta lo que falte.' : 'Cuéntala con tus palabras y luego llena el lienzo, una pregunta a la vez.'}</p>
      <form id="nacer"><textarea id="idea" rows="4" aria-label="Tu idea" placeholder="¿Para quién es y qué problema le resuelve?">${esc(ideaTxt || m.desc)}</textarea><div><button class="btn" type="submit">Crear mi lienzo</button></div></form>
      <div class="otras">${boton('Prefiero llenarlo yo', 'aLienzo', '', 'texto')}${boton('Ver un ejemplo', 'ejemplo', '', 'texto')}</div></div>`;
    const p = paso(m), n = ent(m).length, x = exps(m).length, ev = evaluadas(m);
    return `<div class="hoy"><header class="cab"><div><h1>${esc(m.nombre || 'Sin nombre')}</h1><p>${esc(notas(m, 'pvu')[0]?.t || m.desc || 'Todavía sin propuesta de valor')}</p></div></header>
      <section class="ahora"><div><span>Lo siguiente</span><h2>${esc(p.t)}</h2><p>${esc(p.p)}</p>${p.h ? `<a class="btn" href="#${p.h}">${p.b}</a>` : boton(p.b, p.a, p.id)}</div><a class="vistazo" href="#lienzo" aria-label="Abrir el lienzo, ${llenas(m)} de 12 casillas">${mini(m)}<span>${llenas(m)} de 12 casillas</span></a></section>
      <section><h2>Dónde estás</h2>${riel(m)}</section>
      <section><h2>Las siete pruebas</h2><ul class="siete">${DIMS.map(d => `<li><button type="button" data-act="irDim" data-id="${d.k}"><b>${d.t}</b>${estado(m.dim[d.k]?.e)}</button></li>`).join('')}</ul></section>
      ${n || x ? `<section><h2>Evidencia</h2><p class="suma"><a href="#evidencia">${plural(n, 'conversación', 'conversaciones')} y ${plural(x, 'experimento', 'experimentos')}</a></p></section>` : ''}</div>`;
  }
};

function cuentas(m) {
  const f = fermi(m), C = (k, l, ph, o) => campo('m', 'via.' + k, l, ph, { num: 1, ...o });
  return `<section class="cuentas"><h3>Haz la cuenta</h3><p id="fermi" class="fr"></p><div class="rejilla">${C('precio', 'Precio', '80')}${campo('m', 'via.mon', 'Moneda', '', { op: [['COP', 'COP'], ['USD', 'USD']] })}${C('cobros', 'Cobros al año', '12')}${C('meta', 'Ingresos al año en tres años', '1.000.000')}${C('vida', 'Meses que se queda un cliente', '48')}${C('conv', 'De cada 100 prospectos, compran', '1')}${C('rec', 'De cada 100, llegan recomendados', '20')}${C('capac', 'Prospectos que puedes conseguir al mes', '600')}</div></section>`;
}
function fermiHtml(m) {
  const f = fermi(m), n = x => nf.format(Math.ceil(x - 1e-9)); if (!f.listo) return 'Escribe el precio, la meta y cuánto se queda un cliente.';
  const a = `Necesitas <b>${n(f.activos)} clientes</b> a la vez, <b>${n(f.nuevos)} nuevos</b> y <b>${n(f.prospectos)} prospectos</b> al mes.`;
  return a + (f.capac ? f.capac >= f.prospectos ? ' <strong class="si">Alcanza con los que puedes conseguir.</strong>' : ` <strong class="no">Son ${nf1.format(f.prospectos / f.capac)} veces los que puedes conseguir. Mueve primero el precio.</strong>` : '');
}
const extraDim = (m, k) => {
  if (k === 'via') return cuentas(m);
  if (k === 'fac' && fermi(m).listo) { const r = ruta(m); return `<section class="cuentas"><h3>Clientes para ir por buen camino</h3><ol class="anos">${r.map((x, i) => `<li><span>Año ${i + 1}</span><i style="width:${Math.max(1.5, x / r[2] * 100)}%"></i><b>${nf.format(x)}</b></li>`).join('')}</ol><small>Diez veces más cada año hasta llegar a tu meta.</small></section>`; }
  if (k === 'des') return `<section class="cuentas"><h3>Conversaciones que lo confirman</h3><p class="fr"><b>${confirman(m)} de ${META_ENT}</b></p><div class="acc">${boton('Registrar conversación', 'nuevaEnt', '', 'suave')}</div></section>`;
  return '';
};
const vPrueba = {
  html() {
    const m = M(), n = evaluadas(m), pe = peor(m), k = dimSel || pe || 'cla', d = DI[k], x = m.dim[k] || {}, cj = x.cj?.length ? x.cj : d.cj;
    return `<header class="cab"><div><h1>${n === 7 ? pe ? `Empieza por ${DI[pe].t.toLowerCase()}` : 'Pasa las siete pruebas' : 'Prueba de estrés'}</h1><p>${n === 7 ? pe ? esc(m.dim[pe].p || DI[pe].q) : 'Mantén la evidencia al día cuando cambie el lienzo.' : 'Riesgo significa que falta comprobarlo, no que la idea sea mala.'}</p></div>
      <div class="acc">${claudeIA ? boton(ICO.chispa + (n ? 'Probar de nuevo' : 'Probar con Claude'), 'probar', '', n === 7 ? 'suave' : '') : ''}</div></header>
      <div class="dos"><ul class="dims">${DIMS.map(z => `<li><button type="button" data-act="dim" data-id="${z.k}" aria-pressed="${z.k === k}"><b>${z.t}</b>${estado(m.dim[z.k]?.e)}</button></li>`).join('')}</ul>
      <article class="dim" id="dim"><h2>${d.t}</h2><p class="q">${d.q}</p>
        <ul class="mira">${d.v.map(v => `<li>${v}</li>`).join('')}</ul>
        ${opciones('m', `dim.${k}.e`, Object.entries(EST).map(([a, t]) => [a, ICO[a] + t]), 'Resultado')}
        ${campo('m', `dim.${k}.p`, 'Por qué', 'Qué lo respalda o qué falta')}${campo('m', `dim.${k}.s`, 'Qué hacer ahora', 'La acción más pequeña para comprobarlo')}
        <p class="van">Casillas que toca: ${cj.map(c => `<button type="button" data-act="irCaja" data-id="${c}">${CI[c].t}</button>`).join('')}</p>${extraDim(m, k)}</article></div>`;
  },
  viva() { const e = $('fermi'); if (e) e.innerHTML = fermiHtml(M()); }
};

/* ---------- evidencia ---------- */
const CONF = { si: 'Confirma el problema', parte: 'Lo confirma en parte', no: 'No lo confirma' };
function cicloHtml(m) {
  const c = ciclo(m); if (!c) return `<p class="ciclo0">Trabaja en ciclos de 90 días: seis tramos de dos semanas y una decisión al final. ${boton('Empezar hoy', 'cicloNuevo', '', 'texto')}</p>`;
  const d = dias(c.ini, hoy()) + 1, s = Math.min(6, Math.ceil(d / 14)), fin = d > 90;
  return `<div class="ciclo"><p><b>${fin ? 'El ciclo terminó' : `Día ${d} de 90`}</b> ${fin ? 'Es momento de decidir.' : d > 84 ? 'Cierra con una decisión.' : `Tramo ${s} de 6, hasta el ${fecha(masDias(c.ini, s * 14 - 1), 1)}.`}</p><div class="tramos" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<i><u style="width:${Math.max(0, Math.min(100, (d - i * 14) / 14 * 100))}%"></u></i>`).join('')}</div>${d > 84 ? `<div class="acc">${Object.entries(DECISION).map(([k, t]) => boton(t, 'cicloCierra', k, 'suave')).join('')}</div>` : ''}</div>`;
}
const vEvidencia = {
  html() {
    const m = M(), E = ent(m), X = exps(m), c = confirman(m);
    return `<header class="cab"><div><h1>Evidencia</h1><p>Lo que la gente hizo pesa más que lo que dice que haría.</p></div></header>${cicloHtml(m)}
      <section class="blq"><header><div><h2>Conversaciones</h2><p>${E.length ? `${c} de ${META_ENT} confirman el problema` : `Habla con ${META_ENT} primeros adoptantes sobre lo que ya les pasó.`}</p></div><div class="acc">${hojas ? boton('Traer de la hoja', 'hoja', '', 'suave') : ''}${boton('Agregar', 'nuevaEnt')}</div></header>
      ${E.length ? `<ul class="filas">${E.map(e => `<li><button type="button" class="fila" data-act="verEnt" data-id="${esc(e.id)}"><b>${esc(e.quien || 'Sin nombre')}</b><p>${esc(e.aprendi || e.empuje || 'Sin resumen')}</p><span>${fecha(e.fecha, 1)}${CONF[e.conf] ? ', ' + CONF[e.conf].toLowerCase() : ''}</span></button></li>`).join('')}</ul>` : `<ol class="guion">${GUION.map(q => `<li>${q}</li>`).join('')}</ol>`}</section>
      <section class="blq"><header><div><h2>Experimentos</h2><p>${X.length ? 'Decide con el resultado, no con la intuición.' : 'Primero una oferta, después el producto.'}</p></div><div class="acc">${boton('Agregar', 'nuevoExp')}</div></header>
      ${X.length ? `<ul class="filas">${X.map(e => `<li><button type="button" class="fila" data-act="verExp" data-id="${esc(e.id)}"><b>${esc(e.accion)}</b><p>Funciona si ${esc(minus(e.criterio))}</p><span>${esc(e.estado)}${e.fin ? ', hasta el ' + fecha(e.fin, 1) : ''}${DECISION[e.dec] ? ', ' + DECISION[e.dec].toLowerCase() : ''}</span></button></li>`).join('')}</ul>` : ''}</section>`;
  }
};
const minus = s => { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); };
function formEnt(id) {
  borrador = id ? clone(S.ent[id]) : { id: uid('e'), modelo: actual, fecha: hoy(), quien: '', notas: '' };
  pintarEnt(id);
}
function pintarEnt(id) {
  abrir(id ? 'Conversación' : 'Nueva conversación', `${campo('x', 'notas', 'Notas o transcripción', 'Pega aquí lo que hablaron', { f: 5 })}
    ${claudeIA ? `<div class="acc">${boton(ICO.chispa + 'Resumir con Claude', 'resumir', '', 'suave')}</div>` : ''}
    <div class="par">${campo('x', 'quien', 'Con quién', 'Rol y contexto, sin nombre propio')}${campo('x', 'fecha', 'Fecha', '', { tipo: 'date' })}</div>
    ${campo('x', 'aprendi', 'Lo que aprendiste', 'En una frase')}
    <div class="campo"><span>¿Confirma el problema?</span>${opciones('x', 'conf', [['si', 'Sí'], ['parte', 'En parte'], ['no', 'No']], 'Confirma el problema')}</div>
    <div class="par">${FUERZAS.map(([k, t, p]) => campo('x', k, t, p)).join('')}</div>
    <div class="acc pie">${boton('Guardar', 'guardarEnt')}${id ? boton('Eliminar', 'borrarEnt', id, 'texto mal') : ''}</div>`);
}
function formExp(id, tipo) {
  const v = id && S.exp[id];
  borrador = v ? clone(v) : { id: uid('x'), modelo: actual, tipo: tipo || 'oferta', estado: 'En curso', fin: masDias(hoy(), 14), accion: '', criterio: '' };
  abrir(v ? 'Experimento' : 'Nuevo experimento', `<div class="campo"><span>Qué prueba</span>${opciones('x', 'tipo', Object.entries(EXP_TIPOS), 'Tipo')}</div>
    ${campo('x', 'accion', 'Qué vas a hacer', 'Presentar la oferta a diez estudios')}${campo('x', 'criterio', 'Funciona si…', 'Tres pagan un anticipo')}
    <div class="par">${campo('x', 'fin', 'Hasta cuándo', '', { tipo: 'date', nota: 'Dos semanas suele bastar.' })}${campo('x', 'estado', 'Estado', '', { op: EXP_EST.map(e => [e, e]) })}</div>
    ${v ? `${campo('x', 'obs', 'Qué pasó', 'Con hechos y números')}<div class="campo"><span>Decisión</span>${opciones('x', 'dec', Object.entries(DECISION), 'Decisión')}</div>` : ''}
    <div class="acc pie">${boton('Guardar', 'guardarExp')}${v ? boton('Eliminar', 'borrarExp', id, 'texto mal') : ''}</div>`);
}
/* La hoja solo se lee. Cada entrevista entra una vez, unida por su ID. */
const HOJA = '1UWKXq-9M-KuHV7uzkeG6bnOLvP107gEqHGCRfD1UEW4';
async function traerHoja() {
  try {
    const r = await hojas.callTool('Google Sheets', 'get_values', { spreadsheetId: HOJA, range: '4_Registro_Entrevistas!A1:V300' });
    let p = r?.payload; if (typeof p === 'string') try { p = JSON.parse(p); } catch (e) { /* sigue */ }
    if (!p?.values) for (const c of r?.content || []) if (c.type === 'text') try { const j = JSON.parse(c.text); if (j.values) { p = j; break; } } catch (e) { /* sigue */ }
    const V = p?.values || [], H = (V[0] || []).map(x => String(x).toLowerCase()), g = (f, n) => { const i = H.findIndex(h => h.startsWith(n)); return i < 0 ? '' : String(f[i] ?? '').trim(); };
    let n = 0; for (const f of V.slice(1)) {
      const cod = g(f, 'id_entrevista'); if (!cod || ent(M()).some(e => e.cod === cod)) continue; const d = g(f, 'fecha');
      guardar('ent', { id: uid('e'), cod, modelo: actual, fecha: /^\d{4}-\d\d-\d\d/.test(d) ? d.slice(0, 10) : '', quien: [g(f, 'rol'), g(f, 'sector')].filter(Boolean).join(', '), notas: g(f, 'cita'), empuje: [g(f, 'push_evento'), g(f, 'push_que')].filter(Boolean).join('. '), tiron: g(f, 'pull'), inercia: g(f, 'inercia'), friccion: g(f, 'friccion_ans'), aprendi: g(f, 'resultado_real'), at: new Date().toISOString() }); n++;
    }
    pintar(); aviso(n ? plural(n, 'conversación agregada', 'conversaciones agregadas') : 'No hay conversaciones nuevas en la hoja');
  } catch (e) { aviso(e?.code === 'server_not_connected' ? 'Google Sheets no está conectado en tu cuenta.' : 'No se pudo leer la hoja. Intenta de nuevo.'); }
}

/* ---------- recorrido ---------- */
const vRecorrido = {
  html() {
    const L = modelos().filter(m => !enBlanco(m) || m.id === actual), av = Math.max(...L.map(etapa));
    return `<header class="cab"><div><h1>Recorrido</h1><p>Cada idea avanza cuando gana evidencia. Crea variantes para comparar segmentos o precios.</p></div><div class="acc">${boton('Crear variante', 'variante')}</div></header>
      <div class="scroll"><div class="carril">${ETAPAS.map((e, i) => `<section class="${i < av ? 'hecha' : i === av ? 'aqui' : ''}"><header><b>${e.t}</b><span>${e.p}</span></header>${L.filter(m => etapa(m) === i).map(m => `<article class="${m.pausa ? 'pausa' : ''}${m.id === actual ? ' esta' : ''}"><button type="button" data-act="elegir" data-id="${m.id}"><b>${esc(m.nombre || 'Sin nombre')}</b><span>${m.pausa ? 'En pausa' : esc(notas(m, 'seg')[0]?.t || 'Sin cliente definido')}</span><small>${llenas(m)} de 12 casillas, ${plural(ent(m).length, 'conversación', 'conversaciones')}</small></button><button type="button" class="opm" data-act="opcionesM" data-id="${m.id}">Opciones</button></article>`).join('')}</section>`).join('')}</div></div>`;
  }
};
function verOpciones(id) { const m = S.mod[id]; abrir(esc(m.nombre || 'Sin nombre'), `<div class="menu">${boton('Crear una variante', 'variante', id, 'suave')}${boton(m.pausa ? 'Reanudar' : 'Poner en pausa', 'pausar', id, 'suave')}${boton('Eliminar', 'borrarM', id, 'texto mal')}</div>`); }
