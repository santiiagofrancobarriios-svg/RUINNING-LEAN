/* Inicio, revisión, experimentos y modelos */
let dimSel = null;
const vInicio = {
  html() {
    const m = M(); if (enBlanco(m) && !m.nombre) return bienvenida();
    const L = avance(m), s = siguiente(m);
    return `<header class="cab"><div><h1>${esc(m.nombre || 'Sin nombre')}</h1><p>${esc(textos(m, 'pvu')[0] || 'Cuatro pasos, uno detrás de otro. Puedes volver a cualquiera cuando quieras.')}</p></div></header>
      <ol class="camino">${L.map((o, i) => { const va = i === L.actual || L.actual < 0 && i === 3; return `<li class="${o.ok ? 'hecho' : ''}${va ? ' va' : ''}"${va ? ' aria-current="step"' : ''}><i class="num">${o.ok ? ICO.ok : i + 1}</i>
        ${va ? `<div class="ahora"><div><span>${o.t}. ${o.s}</span><h2>${esc(s.t)}</h2><p>${esc(s.p)}</p>${boton(s.b, s.a, s.id)}</div>${i === 0 ? `<a class="vistazo" href="#lienzo" aria-label="Abrir el lienzo completo">${mini(m)}</a>` : ''}</div>`
        : `<a href="#${o.k}"><b>${o.t}</b><span>${o.ok || o.n ? o.s : o.p}</span>${ICO.der}</a>`}</li>`; }).join('')}</ol>`;
  }
};
const bienvenida = () => `<div class="nacer"><h1>Empieza por tu Lean Canvas</h1><p>Son 12 preguntas cortas. Con lo que sabes hoy es suficiente: todo se puede cambiar después.</p>
  <form id="nacer"><label for="nombre">¿Qué negocio o línea vas a registrar?</label><div><input id="nombre" autocomplete="off" placeholder="Nombre"><button class="btn" type="submit">Empezar</button></div></form>
  <button type="button" class="enl" data-act="traer">Ya lo tengo escrito en otro documento</button>
  <section><h2>Los cuatro pasos</h2><ol class="plan">${PASOS.map((p, i) => `<li><i class="num">${i + 1}</i><b>${p.t}</b><span>${p.p}</span></li>`).join('')}</ol></section></div>`;

/* ---------- revisión ---------- */
function cuentas() {
  const C = (k, l, ph) => campo('m', 'via.' + k, l, ph, { num: 1 });
  return `<section class="cuentas"><h3>Haz la cuenta</h3><p id="fermi" class="fr"></p><div class="rejilla">${C('precio', 'Precio')}${campo('m', 'via.mon', 'Moneda', '', { op: [['COP', 'COP'], ['USD', 'USD']] })}${C('cobros', 'Cobros al año', '12')}${C('meta', 'Ingresos al año, meta a tres años')}${C('vida', 'Meses que se queda un cliente')}${C('conv', 'De cada 100 prospectos, compran', '1')}${C('rec', 'De cada 100, llegan recomendados', '0')}${C('capac', 'Prospectos que consigues al mes')}</div></section>`;
}
function fermiHtml(m) {
  const f = fermi(m), n = x => nf.format(Math.ceil(x - 1e-9)); if (!f.listo) return 'Escribe el precio, la meta y cuántos meses se queda un cliente.';
  const a = `Necesitas <b>${n(f.activos)} ${n(f.activos) === '1' ? 'cliente' : 'clientes'}</b> a la vez, <b>${n(f.nuevos)} nuevos</b> y <b>${n(f.prospectos)} prospectos</b> al mes.`;
  return a + (f.capac ? f.capac >= f.prospectos ? ' <strong class="si">Alcanza con los que consigues.</strong>' : ` <strong class="no">Son ${nf1.format(f.prospectos / f.capac)} veces los que consigues. Mueve primero el precio.</strong>` : '');
}
const extraDim = (m, k) => {
  if (k === 'via') return cuentas();
  if (k === 'fac' && fermi(m).listo) { const r = ruta(m); return `<section class="cuentas"><h3>Clientes por año para llegar a tu meta</h3><ol class="anos">${r.map((x, i) => `<li><span>Año ${i + 1}</span><i style="width:${Math.max(1.5, x / r[2] * 100)}%"></i><b>${nf.format(x)}</b></li>`).join('')}</ol><small>La cuenta supone crecer diez veces cada año.</small></section>`; }
  return '';
};
const vRevision = {
  html() {
    const m = M(), n = evaluadas(m), pe = peor(m), k = dimSel || DIMS.find(d => !est7(m, d.k))?.k || pe || 'cla', d = DI[k], e = est7(m, k), A = acciones(m, k), sig = DIMS.slice(DIMS.indexOf(d) + 1).concat(DIMS).find(z => !est7(m, z.k));
    return `<header class="cab"><div><h1>${n === 7 ? pe ? `Empieza por ${DI[pe].t.toLowerCase()}` : 'Pasa las siete pruebas' : 'Revisión'}</h1><p>${n === 7 ? pe ? esc(acciones(m, pe)[0]) : 'Vuelve a responderlas cuando cambie el lienzo.' : 'Responde con lo que sabes hoy. «No sé» también es una buena respuesta: muestra qué hay que averiguar.'}</p></div></header>
      <div class="dos"><ul class="dims">${DIMS.map(z => `<li><button type="button" data-act="dim" data-id="${z.k}" aria-pressed="${z.k === k}"><b>${z.t}</b>${estado(est7(m, z.k))}</button></li>`).join('')}</ul>
      <article class="dim" id="dim"><div><h2>${d.t}</h2><p class="q">${d.q}</p></div>
        <ul class="afirma">${d.v.map(([t], i) => `<li><span>${t}</span>${opciones('m', `dim.${k}.r.${i}`, RESP, t)}</li>`).join('')}</ul>
        ${e ? `<div class="fallo">${estado(e)}${A.length ? `<ul>${A.map(a => `<li>${a}</li>`).join('')}</ul>` : '<p>Las tres afirmaciones se cumplen.</p>'}</div>` : ''}
        ${campo('m', `dim.${k}.p`, 'Tus notas', 'Qué lo respalda o qué falta averiguar')}
        <p class="van">Se apoya en: ${d.cj.map(c => `<button type="button" data-act="irCaja" data-id="${c}">${CI[c].t}</button>`).join('')}</p>${extraDim(m, k)}
        ${e && sig ? `<div class="acc">${boton('Siguiente: ' + sig.t.toLowerCase(), 'dim', sig.k)}</div>` : n === 7 ? `<div class="acc"><a class="btn${avance(m)[1].ok ? '' : ' suave'}" href="#entrevistas">Seguir a las entrevistas</a></div>` : ''}</article></div>`;
  },
  viva() { const e = $('fermi'); if (e) e.innerHTML = fermiHtml(M()); }
};

/* ---------- experimentos ---------- */
const minus = s => { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); };
function cicloHtml(m) {
  const c = ciclo(m); if (!c) return `<p class="ciclo0">También puedes trabajar en ciclos de 90 días: seis tramos de dos semanas y una decisión al final. ${boton('Empezar un ciclo hoy', 'cicloNuevo', '', 'texto')}</p>`;
  const d = dias(c.ini, hoy()) + 1, s = Math.min(6, Math.ceil(d / 14)), fin = d > 90;
  return `<div class="ciclo"><p><b>${fin ? 'El ciclo terminó' : `Día ${d} de 90`}</b> ${fin ? 'Es momento de decidir.' : d > 84 ? 'Cierra con una decisión.' : `Tramo ${s} de 6, hasta el ${fecha(masDias(c.ini, s * 14 - 1), 1)}.`}</p><div class="tramos" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<i><u style="width:${Math.max(0, Math.min(100, (d - i * 14) / 14 * 100))}%"></u></i>`).join('')}</div>${d > 84 ? `<div class="acc">${Object.entries(DECISION).map(([k, t]) => boton(t, 'cicloCierra', k, 'suave')).join('')}</div>` : ''}</div>`;
}
const vExperimentos = {
  html() {
    const m = M(), X = exps(m), P = [['oferta', '¿Pagan?', 'Presenta la oferta uno a uno y pide un compromiso real: un pago, un anticipo o una firma.', 'Preparar la oferta'], ['uso', '¿Se quedan?', 'Entrega la primera versión y mira si la vuelven a usar sin que se lo pidas.', 'Preparar la prueba de uso']];
    return `<header class="cab"><div><h1>Experimentos</h1><p>Antes de empezar, escribe qué resultado contaría como éxito. Así decides con hechos.</p></div><div class="acc">${boton(ICO.mas + 'Otra prueba', 'nuevoExp', 'otro', 'suave')}</div></header>
      <div class="dos iguales">${P.map(([k, t, p, b], i) => { const L = X.filter(x => x.tipo === k), ok = funciono(m, k), v = L[0]; return `<section class="puerta${ok ? ' ok' : ''}"><h2>${t}</h2><p>${p}</p>${v ? `<p class="est ${ok ? 'verde' : v.estado === 'No funcionó' ? 'rojo' : 'amarillo'}">${ICO[ok ? 'verde' : v.estado === 'No funcionó' ? 'rojo' : 'amarillo']}<span>${ok ? 'Funcionó' : v.estado}</span></p>` : ''}${boton(v ? 'Nuevo intento' : b, 'nuevoExp', k, v || i && !funciono(m, 'oferta') ? 'suave' : '')}</section>`; }).join('')}</div>
      ${X.length ? `<section class="blq"><h2>Lo que has probado</h2><ul class="filas">${X.map(e => `<li><button type="button" class="fila" data-act="verExp" data-id="${esc(e.id)}"><b>${esc(e.accion)}</b><p>Funciona si ${esc(minus(e.criterio))}</p><span>${EXP_TIPOS[e.tipo] || ''}, ${esc(minus(e.estado))}${e.fin ? ', hasta el ' + fecha(e.fin, 1) : ''}${DECISION[e.dec] ? ', ' + DECISION[e.dec].toLowerCase() : ''}</span></button></li>`).join('')}</ul></section>` : ''}
      <section class="blq">${cicloHtml(m)}</section>`;
  }
};
function formExp(id, tipo) {
  const v = id && S.exp[id];
  borrador = v ? clone(v) : { id: uid('x'), modelo: actual, tipo: tipo || 'oferta', estado: 'En curso', fin: masDias(hoy(), 14), accion: '', criterio: '' };
  abrir(v ? 'Experimento' : 'Nuevo experimento', `<div class="campo"><span>Qué prueba</span>${opciones('x', 'tipo', Object.entries(EXP_TIPOS), 'Tipo')}</div>
    ${campo('x', 'accion', 'Qué vas a hacer', 'Qué haces, con quién y cuántos')}${campo('x', 'criterio', 'Funciona si…', 'Un número que se pueda contar')}
    <div class="par">${campo('x', 'fin', 'Hasta cuándo', '', { tipo: 'date', nota: 'Dos semanas suele bastar.' })}${campo('x', 'estado', 'Estado', '', { op: EXP_EST.map(e => [e, e]) })}</div>
    ${v ? `${campo('x', 'obs', 'Qué pasó', 'Con hechos y números')}<div class="campo"><span>Decisión</span>${opciones('x', 'dec', Object.entries(DECISION), 'Decisión')}</div>` : ''}
    <div class="acc pie">${boton('Guardar', 'guardarExp')}${v ? boton('Eliminar', 'borrarExp', id, 'texto mal') : ''}</div>`);
}

/* ---------- modelos ---------- */
function verModelos() {
  const L = recientes(modelos().filter(m => m.nombre || !enBlanco(m)));
  abrir('Tus modelos', `${L.length ? `<ul class="modelos">${L.map(m => { const a = avance(m), i = a.actual < 0 ? 3 : a.actual; return `<li class="${m.id === actual ? 'este' : ''}"><button type="button" data-act="elegir" data-id="${m.id}"${m.id === actual ? ' aria-current="true"' : ''}><b>${esc(m.nombre || 'Sin nombre')}</b><span>${m.pausa ? 'En pausa' : `Paso ${i + 1}, ${a[i].t}`}. ${a[0].s}</span></button>${icono('menu', 'opcionesM', 'Opciones de ' + (m.nombre || 'este modelo'), '', m.id)}</li>`; }).join('')}</ul>` : ''}
    <div class="acc">${boton(ICO.mas + 'Nuevo modelo', 'nueva', '', L.length ? 'suave' : '')}</div><small>Para comparar dos clientes o dos precios, crea una variante desde las opciones del modelo.</small>`);
}
function verOpciones(id) { const m = S.mod[id]; abrir(esc(m.nombre || 'Sin nombre'), `<div class="menu">${boton('Crear una variante', 'variante', id, 'suave')}${boton(m.pausa ? 'Reanudar' : 'Poner en pausa', 'pausar', id, 'suave')}${boton('Eliminar', 'borrarM', id, 'texto mal')}</div>`); }
