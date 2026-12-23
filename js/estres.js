/* Las tres pruebas de estrés */
const FUENTE = { empuje: m => val(m, 'b1', 'dis') || val(m, 'b2', 'p1'), tiron: m => val(m, 'b3', 'tit'), inercia: m => val(m, 'b2', 'alt'), friccion: () => '' };
const PROMESA = [['q1', '¿Es entre 3 y 10 veces mejor que la alternativa?'], ['q2', '¿Está claro si la mejora es funcional, emocional o ambas?'], ['q3', '¿Habla del resultado que desea, más allá de características y beneficios?'], ['q4', '¿Hay una razón para que siga usándola después de contratarla?']];
const vDeseabilidad = {
  html() {
    const m = M(), caja = f => `<div class="fuerza ${f.k}"><h2>${f.t}</h2><p>${f.q}</p>${area('m', 'des.' + f.k, FUENTE[f.k](m) ? 'Del lienzo: ' + FUENTE[f.k](m) : 'Escribe lo que sabes hoy', f.t)}<div class="intens"><span>Intensidad</span>${escala('m', 'des.f' + f.k, 'Intensidad de ' + f.t.toLowerCase())}</div></div>`;
    return cab('Deseabilidad', '¿El cliente quiere esto lo suficiente como para dejar lo que usa hoy? Hay cambio cuando el empuje y el tirón superan a la inercia y la fricción.')
      + `<section class="fuerzas"><div class="lado a favor">${caja(FUERZAS[0])}${caja(FUERZAS[1])}</div><div class="cambia"><div class="polo"><span>Forma actual</span><b>${esc(val(m, 'b2', 'alt') || 'Alternativa existente sin definir')}</b></div><div id="balanza"></div><div class="polo fin"><span>Forma nueva</span><b>${esc(val(m, 'b3', 'tit') || 'Propuesta de valor sin definir')}</b></div></div><div class="lado contra">${caja(FUERZAS[2])}${caja(FUERZAS[3])}</div></section>
      <section class="bl"><div class="fila"><h2>Historia de cambio</h2>${boton('Copiar historia', 'copiarHistoria', '', 'suave')}</div><p>Se arma con el lienzo. Lo que aparezca subrayado en naranja es tu supuesto más débil.</p>
      <div class="dos chico">${campo('Trabajo por hacer', area('m', 'des.trabajo', 'Lo que necesita o quiere lograr', 'Trabajo por hacer'))}${campo('Qué está en juego', area('m', 'des.juego', 'Lo que pierde si no hace nada', 'Qué está en juego'))}</div><div class="historia" id="historia"></div></section>
      <section class="bl"><h2>Control de la promesa</h2>${PROMESA.map(([k, t]) => `<div class="preg"><span>${t}</span>${sino('m', 'des.' + k, t)}</div>`).join('')}</section>`;
  },
  viva() {
    const d = M().des, g = k => +d['f' + k] || 0, fa = g('empuje') + g('tiron'), co = g('inercia') + g('friccion'), all = FUERZAS.every(f => g(f.k));
    sale('balanza', `<div class="vigas"><i class="fa" style="width:${fa * 10}%"></i></div><div class="vigas"><i class="co" style="width:${co * 10}%"></i></div><p>${!all ? 'Califica las cuatro fuerzas para ver hacia dónde se inclina.' : fa > co ? `<b>Hay cambio.</b> ${fa} a favor contra ${co} en contra.` : `<b>No alcanza para cambiar.</b> ${fa} a favor contra ${co} en contra.`}</p>`);
    sale('historia', historia(true));
  }
};
const minus = t => t.replace(/[.\s]+$/, '').replace(/^(\p{Lu})(?=\p{Ll}|\s)/u, x => x.toLowerCase());
function historia(html) {
  const m = M(), d = m.des, h = (t, f) => { const x = minus(String(t || '')); return html ? (x ? `<b>${esc(x)}</b>` : `<mark>${f}</mark>`) : x || '[' + f + ']'; };
  const alt = h(val(m, 'b2', 'alt'), 'la alternativa existente'), pr = ['p1', 'p2', 'p3'].map(k => minus(val(m, 'b2', k))).filter(Boolean).join('; ');
  const P = [
    `Nuestro cliente: ${h(val(m, 'b1', 'ea'), 'el primer adoptante')}. Necesita: ${h(d.trabajo, 'el trabajo por hacer')}.`,
    `Hoy lo resuelve así: ${alt}.`,
    `Pero ocurre esto: ${h(val(m, 'b1', 'dis') || d.empuje, 'el disparador de cambio')}. Entonces la forma de siempre deja de funcionar por estos problemas: ${h(pr, 'los problemas')}.`,
    `Si no hace nada: ${h(d.juego, 'qué está en juego')}.`,
    `Por eso le ofrecemos: ${h(val(m, 'b3', 'tit'), 'la propuesta de valor')}. Lo logramos con: ${h(val(m, 'b4', 's1'), 'la solución')}.`];
  return html ? P.map(x => `<p>${x}</p>`).join('') : P.join('\n\n');
}

/* ---------- viabilidad ---------- */
let palanca = 1;
const vViabilidad = {
  html() {
    const m = M(), f = fermi(m), c = moneda(m), N = (k, l, ph, a) => campo(l, numero('m', 'via.' + k, ph, l), a);
    return cab('Viabilidad', '¿El modelo puede dar el resultado que necesitas? Es un cálculo aproximado: basta con acertar el orden de magnitud.')
      + `<section class="fabrica" aria-live="polite" id="fabrica"></section>
      <div class="barra pal"><span>Prueba una palanca de precio</span>${[1, 2, 5, 10].map(x => `<button type="button" class="btn suave${palanca === x ? ' on' : ''}" data-act="palanca" data-v="${x}" aria-pressed="${palanca === x}">${x === 1 ? 'Precio actual' : '×' + x}</button>`).join('')}<small>No cambia el lienzo</small></div>
      <div class="dos"><section class="bl"><h2>Tu meta</h2><p>El resultado más pequeño que en tres años considerarías un éxito. Defínelo antes de mirar la idea.</p>
        ${N('meta', `Ingresos al año (${c})`, '0', 'Si tu meta es de utilidad, divídela entre el margen esperado.')}
        ${numV(m, 'b6', 'pre') ? `<p class="nota">Precio del lienzo: <b>${esc(precioTxt(m))}</b></p>` : '<p class="nota va">Falta el precio. <a href="#lienzo">Escríbelo en el lienzo</a>.</p>'}
        ${N('cobros', 'Cobros al año por cliente', String(f.cobros), 'Doce si cobras cada mes, uno si es pago único.')}
        ${N('vida', 'Vida útil del cliente, en meses', '0', 'Hasta 60. Si es más, sustenta el dato.')}</section>
      <section class="bl"><h2>Tus supuestos</h2><p>Usa datos de negocios parecidos y cámbialos por los tuyos cuando los tengas.</p>
        ${N('conv', 'De prospecto a cliente, en %', '1', 'Entre 0,5 y 3. Ventas entre empresas, 0,78. Software por suscripción, de 0,6 a 1,2.')}
        ${N('rec', 'Prospectos que llegan recomendados, en %', '0', 'De 15 a 25 es bueno. 40 es muy bueno.')}
        ${N('capac', 'Prospectos que puedes conseguir al mes', '0', 'Con los canales del lienzo.')}
        ${N('seg', 'Clientes posibles en el segmento', '0', 'Cerca del 16 % son primeros adoptantes.')}</section></div>
      <div class="dos"><section class="bl"><h2>Combinaciones de precio</h2><p>La misma meta, con distinta cantidad de clientes. ¿Qué problema vale ese precio al año?</p><div id="combi"></div></section>
      <section class="bl"><h2>Precio justo</h2><p>Va entre lo que ya gasta en la alternativa y el valor que le da a tu promesa. Tu costo no lo define.</p><div class="dos chico">${N('piso', `Piso: gasto actual (${c})`, '0')}${N('techo', `Techo: valor para el cliente (${c})`, '0')}</div><p class="ayuda">En la misma unidad del precio.</p><div id="justo"></div></section></div>`;
  },
  viva() {
    const m = M(), f = fermi(m, palanca), v = veredicto(f), n = x => x ? (x < 10 ? nf1 : nf).format(x) : '—';
    const pasos = [['Prospectos al mes', n(f.conRec), f.rec ? `${n(f.prospectos)} sin recomendación` : 'Adquisición', 100], ['Clientes nuevos al mes', n(f.nuevos), nf2.format(f.conv * 100) + ' % se vuelve cliente', 62], ['Clientes activos', n(Math.ceil(f.activos - 1e-9)), f.abandono ? nf2.format(f.abandono * 100) + ' % se va cada mes' : 'Retención', 78], ['Ingresos al año', m.via.meta ? dinero(m, m.via.meta) : '—', f.anual ? dinero(m, f.anual) + ' por cliente' : 'Tu meta', 100]];
    const dic = v === true ? ['ok', 'Alcanza sobre el papel', 'Con estos supuestos llegas a la meta. El menos seguro es el primero que debes comprobar.']
      : v === false ? ['mal', 'No alcanza', f.adoptantes && f.adoptantes < f.activos ? `El segmento tiene cerca de ${n(f.adoptantes)} primeros adoptantes y necesitas ${n(f.activos)} clientes. Sube el precio, elige un problema mayor o cambia de segmento.` : `Necesitas ${nf1.format(f.conRec / (f.capac || 1))} veces los prospectos que puedes conseguir. Revisa primero el precio, luego el problema, luego el segmento. La meta es lo último.`]
      : ['', 'Completa los datos', f.listo ? 'Falta cuántos prospectos puedes conseguir al mes.' : 'Escribe la meta, el precio y la vida útil del cliente.'];
    sale('fabrica', `<div class="dic ${dic[0]}"><h2>${dic[1]}</h2><p>${dic[2]}</p></div><div class="tubos">${pasos.map(([t, x, s, h]) => `<div style="--h:${h}%"><div class="tubo"></div><span>${t}</span><b>${x}</b><small>${s}</small></div>`).join('')}</div>`);
    const meta = +m.via.meta || 0, cerca = f.activos ? Math.round(Math.log10(f.activos)) : 0;
    sale('combi', meta ? `<ul class="combi">${[1, 2, 3, 4, 5].map(e => `<li class="${e === cerca ? 'on' : ''}"><span>${nf.format(10 ** e)} clientes</span><i><u style="width:${(6 - e) * 20}%"></u></i><b>${dinero(m, meta / 10 ** e)}</b></li>`).join('')}</ul>${cerca ? '<p class="ayuda">Resaltada, la más cercana a tu precio de hoy.</p>' : ''}` : '<p class="nota">Escribe tu meta para ver las combinaciones.</p>');
    const a = +m.via.piso || 0, b = +m.via.techo || 0, p = f.precio;
    if (a && b > a && p) { const lo = Math.min(a, p) * .8, hi = Math.max(b, p) * 1.05, q = x => (x - lo) / (hi - lo) * 100; sale('justo', `<div class="regla"><i style="left:${q(a)}%;width:${q(b) - q(a)}%"></i><u style="left:${q(p)}%"></u></div><p class="nota ${p < a ? 'va' : p > b ? 'mal' : 'ok'}">${p < a ? 'Cobras menos de lo que ya gasta. Hay espacio para subir.' : p > b ? 'Cobras más de lo que vale para el cliente.' : `El precio, ${dinero(m, p)}, está dentro del rango justo.`}</p>`); }
    else sale('justo', b && b <= a ? '<p class="nota va">El techo debe ser mayor que el piso.</p>' : '');
  }
};

/* ---------- factibilidad ---------- */
const PREMATURA = [['o1', 'Optimizar para miles de usuarios antes de tener usuarios'], ['o2', 'Contratar un líder de ventas antes de tener clientes'], ['o3', 'Buscar inversión antes de tener tracción']];
const vFactibilidad = {
  html() {
    const m = M(), r = ruta(m), H = [['ahora', 'Ahora', 'Ajuste problema/solución', '3 a 6 meses', 'Demostrar demanda antes de construir'], ['sig', 'Siguiente', 'Ajuste producto/mercado', '18 a 24 meses', 'Construir el producto mínimo y lograr que el modelo se repita'], ['desp', 'Después', 'Escala', 'Según el modelo', 'Acelerar con un solo motor a la vez']];
    if (!r.a3) return cab('Factibilidad', '¿Se puede construir y llevar a cabo? Se responde con una hoja de ruta de tracción, no con una lista de funciones.') + vacio('La hoja de ruta sale de tu meta de clientes.', '<a class="btn" href="#viabilidad">Completar la viabilidad</a>');
    return cab('Factibilidad', '¿Se puede construir y llevar a cabo? La tracción empieza casi plana y crece cerca de 10 veces por año.')
      + `<section class="ruta"><div class="scroll"><svg id="curva" role="img" aria-label="Hoja de ruta: ${r.a1} clientes el año 1, ${r.a2} el año 2 y ${r.a3} el año 3"></svg></div></section>
      <section class="horiz">${H.map(([k, t, e, d, p]) => `<div class="${k}"><h2>${t}</h2><p><b>${e}</b>, ${d.toLowerCase()}</p>${area('m', 'fac.' + k, p, t)}</div>`).join('')}</section>
      <div class="dos"><section class="bl"><h2>Primeros tres meses</h2><p>Lo que hace falta cada mes para ir por buen camino. Elige una sola cifra como señal de ajuste.</p>
        <div class="dos chico">${campo('De contacto a prueba, en %', numero('m', 'fac.ccontacto', '10', 'De contacto a prueba'))}${campo('De prueba a pago, en %', numero('m', 'fac.cprueba', '10', 'De prueba a pago'))}</div><div id="tresmeses"></div></section>
      <section class="bl"><h2>Lo más riesgoso hoy</h2><p>Primero los riesgos de demanda, después los de construcción.</p><div id="riesgos"></div><a class="btn suave" href="#supuestos">Calificar supuestos</a>
        <h3>¿Estás optimizando antes de tiempo?</h3>${PREMATURA.map(([k, t]) => `<div class="preg"><span>${t}</span>${sino('m', 'fac.' + k, t)}</div>`).join('')}</section></div>`;
  },
  viva() {
    const m = M(), r = ruta(m); if (!r.a3) return;
    const T = [['contactos', 'Contactos', r.contactos], ['pruebas', 'Pruebas o pilotos', r.pruebas], ['clientes', 'Clientes que pagan', r.clientes]], el = m.fac.senal || 'clientes';
    sale('tresmeses', `<div class="embudo">${T.map(([k, t, n], i) => `<button type="button" data-act="senal" data-v="${k}" class="${el === k ? 'on' : ''}" aria-pressed="${el === k}" style="--w:${100 - i * 18}%"><b>${nf.format(n)}</b><span>${t} al mes</span></button>`).join('')}</div>`);
    const L = supuestos(m).slice(0, 4); sale('riesgos', L.length ? `<ol class="riesgos">${L.map(s => `<li><b class="r ${nivel(s.r)}">${s.r || '—'}</b><span>${esc(s.t)}</span></li>`).join('')}</ol>` : '<p class="nota">Los supuestos salen del lienzo.</p>');
    curva(r);
  }
};
function curva(r) {
  const s = $('curva'); if (!s) return; const W = Math.max(s.parentElement.clientWidth, 520), H = 300, bx = 24, by = 46, w = W - bx * 2, h = H - by * 2;
  const X = t => bx + t / 3 * w, Y = v => H - by - v / r.a3 * h, f = t => r.a3 * 10 ** (t - 3);
  let d = ''; for (let i = 0; i <= 90; i++) { const t = i / 30; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(f(t)).toFixed(1); }
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('width', W); s.setAttribute('height', H);
  const et = [['Ahora', 0, .5], ['Siguiente', .5, 2.5], ['Después', 2.5, 3]];
  s.innerHTML = et.map(([t, a, b], i) => `<rect x="${X(a)}" y="0" width="${X(b) - X(a)}" height="${H - by}" class="z${i}"/><text x="${X(a) + 10}" y="24" class="ze">${t}</text>`).join('')
    + `<path d="${d}L${X(3)} ${H - by}L${X(0)} ${H - by}Z" class="rel"/><path d="${d}" class="cur"/><line x1="${bx}" x2="${W - bx}" y1="${H - by}" y2="${H - by}" class="eje"/>`
    + [[1, r.a1], [2, r.a2], [3, r.a3]].map(([t, v]) => `<circle cx="${X(t)}" cy="${Y(f(t))}" r="6"/><text x="${X(t) - (t === 3 ? 14 : 0)}" y="${Y(f(t)) - (t === 3 ? -4 : 16)}" text-anchor="${t === 3 ? 'end' : 'middle'}" class="val">${nf.format(v)}</text><text x="${X(t)}" y="${H - 18}" text-anchor="${t === 3 ? 'end' : 'middle'}">Año ${t}</text>`).join('');
}
