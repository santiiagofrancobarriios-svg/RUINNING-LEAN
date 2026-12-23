/* La plantilla: una hoja donde se escribe directamente. En pantallas angostas la hoja es el mapa. */
const ancha = matchMedia('(min-width:1000px)');
let bloqueSel = 'b2', finReloj = 0, tic = null;

function etiqueta(b, f) {
  const m = M(), a = ACTORES[m.arq];
  if (!a || !['b2', 'b3', 'b4', 'b5'].includes(b.id) || f.max === undefined && f.k === 'sub') return '';
  const v = m.tag[b.id + '-' + f.k] || 0;
  return `<button type="button" class="actor a${v}" data-act="actor" data-id="${b.id}-${f.k}" aria-label="De quién es: ${v ? a[v - 1] : 'ambos'}. Cambiar">${v ? a[v - 1] : 'Ambos'}</button>`;
}
function rotulo(b, f) {
  const a = ACTORES[M().arq];
  if (b.id === 'b1' && a && f.k === 'paga') return M().arq === 'mercado' ? 'Comprador' : 'Cliente, quien paga';
  if (b.id === 'b1' && a && f.k === 'usa') return M().arq === 'mercado' ? 'Vendedor' : 'Usuario, quien no paga';
  return f.l;
}
function campoHoja(b, f) {
  const p = `b.${b.id}.${f.k}`, lab = b.t + ', ' + (f.nom || f.l);
  if (f.num) return `<div class="ren"><b>${f.l}</b>${area('m', p, f.ph, lab)}${etiqueta(b, f)}</div>`;
  if (f.type === 'met') { const i = f.k.slice(1); return `<div class="ren met">${area('m', p, f.ph, lab)}${lista('m', `b.b8.e${i}`, ETAPAS, 'Etapa de la métrica ' + i, 'Etapa')}</div>`; }
  if (f.type === 'num') return `<label class="cifra"><span>${f.l}</span>${numero('m', p, f.ph, lab)}</label>`;
  if (f.type === 'sel') return lista('m', p, f.o, lab, f.vacio);
  return `<div class="lin${f.big ? ' big' : ''}"><span class="rot">${rotulo(b, f)}${f.max ? '<em id="cuenta"></em>' : ''}${etiqueta(b, f)}</span>${area('m', p, f.ph, lab)}</div>`;
}
function cuerpo(b) {
  const g = k => campoHoja(b, b.f.find(f => f.k === k));
  if (b.id === 'b6') return `<div class="cobro">${g('pre')}${g('mon')}${g('uni')}${g('mod')}</div>${g('pru')}`;
  if (b.id === 'b7') return `<div class="cifras">${g('mvp')}${g('burn')}${g('cap')}<div class="cifra"><span>Pista</span><output id="pista"></output></div></div>${g('cat')}`;
  if (b.id === 'b9') return g('modo') + g('txt').replace(/<span class="rot">.*?<\/span>/, '');
  const sub = b.f.filter(f => f.sub);
  return `<div class="alto">${b.f.filter(f => !f.sub).map(f => campoHoja(b, f)).join('')}</div>${sub.length ? `<div class="subc">${sub.map(f => campoHoja(b, f)).join('')}</div>` : ''}`;
}
const celda = b => `<section class="celda" style="grid-area:${b.a}" id="celda-${b.id}" data-b="${b.id}" aria-labelledby="tit-${b.id}">
  <header><h2 id="tit-${b.id}"><i class="punto" id="pt-${b.id}"></i>${b.t}</h2><button type="button" class="guia" data-act="guia" data-id="${b.id}" aria-label="Guía de ${b.t}">${ICO.info}</button></header>
  <p class="pregunta">${b.q}</p>${cuerpo(b)}</section>`;
const resumen = (m, b) => b.id === 'b6' ? precioTxt(m) : b.id === 'b7' ? (numV(m, 'b7', 'mvp') ? dinero(m, numV(m, 'b7', 'mvp')) : '') : b.id === 'b9' ? val(m, 'b9', 'txt') || val(m, 'b9', 'modo') : b.f.map(f => val(m, b.id, f.k)).find(Boolean) || '';
const mapa = (m, vivo) => `<div class="mapa${vivo ? '' : ' mini'}">${BLOQUES.map(b => vivo
  ? `<button type="button" style="grid-area:${b.a}" class="${estadoBloque(m, b.id)}${b.id === bloqueSel ? ' on' : ''}${b.id === 'b3' ? ' pv' : ''}" data-act="bloque" data-id="${b.id}" aria-label="${b.t}"><b>${b.c}</b><span>${esc(resumen(m, b)) || '&nbsp;'}</span></button>`
  : `<i style="grid-area:${b.a}" class="${estadoBloque(m, b.id)}${b.id === 'b3' ? ' pv' : ''}"></i>`).join('')}</div>`;
const guiaHtml = id => { const b = BI[id]; return `<h3>Cómo llenarlo</h3><ul>${b.g.map(x => `<li>${x}</li>`).join('')}</ul><h3>Se acepta cuando</h3><ul class="crit">${evaluar(M(), id).map(([t, o]) => `<li>${marca(o)}${t}${o === null ? '<em>Lo decides tú</em>' : ''}</li>`).join('')}</ul>`; };

const vLienzo = {
  html() {
    const m = M(), n = BLOQUES.some(b => lleno(m, b.id));
    const barra = `<div class="barra"><h1 class="sr">Lienzo</h1>
      <input class="nombre" ${attr('m', 'nombre')} value="${esc(m.nombre)}" aria-label="Nombre del modelo" placeholder="Nombre del modelo">
      ${lista('m', 'arq', Object.entries(ARQ).map(([k, t]) => [k, 'Modelo ' + t.toLowerCase()]), 'Tipo de modelo')}
      <span class="aire"></span>
      ${boton(ICO.atras + '<span>Deshacer</span>', 'deshacer', `id="deshacer" ${pasado.some(x => x.id === actual) ? '' : 'disabled'}`, 'suave')}
      ${boton(ICO.reloj + '<span id="cuentaatras">20 minutos</span>', 'reloj', '', 'suave')}
      ${boton('Descargar', 'imagen', '', 'suave')}${boton('Guardar versión', 'version')}</div>`;
    const pie = n ? '' : `<p class="arranque">Escribe directo en la hoja. Empieza por la casilla que mejor conozcas y deja en blanco lo que no sepas. ${boton('Ver un ejemplo lleno', 'ejemplo', '', 'enlace')}</p>`;
    if (ancha.matches) return barra + pie + `<div class="hoja">${BLOQUES.map(celda).join('')}</div>`;
    const i = BLOQUES.findIndex(b => b.id === bloqueSel), b = BLOQUES[i];
    return barra + pie + `<div id="mapa">${mapa(m, 1)}</div><div class="foco"><div class="hoja una">${celda(b)}</div>
      <div class="pasos">${boton(ICO.izq + (BLOQUES[i - 1]?.c || ''), 'bloque', i ? `data-id="${BLOQUES[i - 1].id}"` : 'disabled', 'suave')}${boton((BLOQUES[i + 1]?.c || '') + ICO.der, 'bloque', i < 8 ? `data-id="${BLOQUES[i + 1].id}"` : 'disabled', 'suave')}</div>
      <aside class="guiatxt" id="guia">${guiaHtml(b.id)}</aside></div>`;
  },
  viva() {
    const m = M();
    for (const b of BLOQUES) { const e = $('pt-' + b.id); if (e) { const s = estadoBloque(m, b.id); e.className = 'punto ' + s; e.title = { vacio: 'En blanco', falta: 'Le faltan criterios', ok: 'Cumple los criterios' }[s]; } }
    const t = val(m, 'b3', 'tit').length, c = $('cuenta'); if (c) { c.textContent = t ? t + '/120' : ''; c.className = t > 120 ? 'mal' : ''; }
    const p = pista(m); sale('pista', p ? nf1.format(p) + ' meses' : 'Sin calcular');
    for (const i of [1, 2, 3]) { const e = $(`f-m-b-b4-s${i}`), x = val(m, 'b2', 'p' + i); if (e) e.placeholder = x ? 'Para: ' + x : 'Para el problema ' + i; }
    if (!ancha.matches) sale('mapa', mapa(m, 1));
    const g = $('guia'); if (g) sale('guia', guiaHtml(g.dataset.b || bloqueSel));
  }
};

function verGuia(id) {
  const b = BI[id]; abrir(`<h2>${b.t}</h2><p class="entrada">${b.q}</p><div class="guiatxt" id="guia" data-b="${id}">${guiaHtml(id)}</div>`);
  $('celda-' + id)?.classList.add('sel');
}
function alternarReloj() {
  if (tic) { clearInterval(tic); tic = null; sale('cuentaatras', '20 minutos'); return; }
  finReloj = Date.now() + 20 * 6e4;
  const pinta = () => { const s = Math.max(0, Math.round((finReloj - Date.now()) / 1000)); sale('cuentaatras', Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); if (!s) { clearInterval(tic); tic = null; aviso('Terminaron los 20 minutos. Guarda esta foto como versión.'); } };
  tic = setInterval(pinta, 1000); pinta();
}

/* ---------- la hoja como imagen ---------- */
async function dibujarHoja(m) {
  await document.fonts?.ready;
  const W = 2400, H = 1560, mg = 48, top = 130, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), cw = (W - mg * 2) / 10, alto = H - top - mg, r1 = alto * .38, r3 = alto - r1 * 2;
  const caja = { pro: [0, 0, 2, 2], sol: [2, 0, 2, 1], met: [2, 1, 2, 1], pvu: [4, 0, 2, 2], ven: [6, 0, 2, 1], can: [6, 1, 2, 1], seg: [8, 0, 2, 2], cos: [0, 2, 5, 1], ing: [5, 2, 5, 1] };
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#242958'; g.font = '700 44px Sora,sans-serif'; g.fillText(m.nombre, mg, 82, W - 700);
  g.font = '500 24px Inter,sans-serif'; g.textAlign = 'right'; g.fillStyle = '#5B6491'; g.fillText('Lean Canvas, ' + fecha(hoy()), W - mg, 80); g.textAlign = 'left';
  const partir = (t, w) => { const L = []; let l = ''; for (const p of t.split(/\s+/)) { if (l && g.measureText(l + ' ' + p).width > w) { L.push(l); l = p; } else l = l ? l + ' ' + p : p; } if (l) L.push(l); return L; };
  for (const b of BLOQUES) {
    const [c, r, cs, rs] = caja[b.a], x = mg + c * cw, y = top + r * r1, w = cs * cw, h = r === 2 ? r3 : rs * r1, pv = b.id === 'b3', pad = 24;
    if (pv) { g.fillStyle = '#242958'; g.fillRect(x, y, w, h); }
    g.strokeStyle = '#242958'; g.lineWidth = 2.5; g.strokeRect(x, y, w, h);
    g.fillStyle = pv ? '#fff' : '#242958'; g.font = '700 26px Sora,sans-serif'; g.fillText(b.t, x + pad, y + 46);
    const it = b.id === 'b6' ? [['', precioTxt(m)], ['Cómo se prueba', val(m, 'b6', 'pru')]]
      : b.id === 'b7' ? [...['mvp', 'burn', 'cap'].map(k => [b.f.find(f => f.k === k).l, numV(m, 'b7', k) ? dinero(m, numV(m, 'b7', k)) : '']), ['Pista', pista(m) ? nf1.format(pista(m)) + ' meses' : ''], ['En qué se va', val(m, 'b7', 'cat')]]
      : b.id === 'b9' ? [[val(m, 'b9', 'modo'), val(m, 'b9', 'txt')]]
      : b.f.map(f => [f.num ? '' : f.type === 'met' ? val(m, 'b8', 'e' + f.k.slice(1)) : b.id === 'b3' && f.k === 'tit' ? '' : f.l, (f.num && val(m, b.id, f.k) ? f.l + '. ' : '') + val(m, b.id, f.k), f.big]);
    /* La letra baja solo lo necesario para que todo el texto quepa en su casilla */
    /* Los costos van en fila: la casilla es ancha y baja */
    let baja = 0;
    if (b.id === 'b7') {
      const fila = it.splice(0, 4), an = (w - pad * 2) / 4;
      if (fila.some(q => q[1])) { fila.forEach(([l, t], i) => { g.fillStyle = '#5B6491'; g.font = '600 18px Inter,sans-serif'; g.fillText(l, x + pad + i * an, y + 92, an - 16); g.fillStyle = '#1d2147'; g.font = '700 30px Sora,sans-serif'; g.fillText(t || 'En blanco', x + pad + i * an, y + 132, an - 16); }); baja = 84; }
    }
    let ls, tam = 24;
    for (;; tam -= 1) { ls = []; for (const [l, t, big] of it) { if (!t) continue; if (l) ls.push([l, Math.max(tam - 6, 11), 600, 0]); const z = big ? tam + 8 : tam; g.font = `${big ? 600 : 400} ${z}px Inter,sans-serif`; partir(t, w - pad * 2).forEach(q => ls.push([q, z, big ? 600 : 400, 1])); ls.push(['', tam * .45, 400, 1]); } if (tam <= 12 || ls.reduce((a, q) => a + q[1] * 1.36, 0) < h - 74 - baja) break; }
    let yy = y + 66 + baja; for (const [t, z, pe, fu] of ls) { yy += z * 1.36; g.font = `${pe} ${z}px Inter,sans-serif`; g.fillStyle = pv ? (fu ? '#fff' : '#C5CEE6') : fu ? '#1d2147' : '#5B6491'; g.fillText(t, x + pad, yy, w - pad * 2); }
  }
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
async function bajarImagen() {
  const m = M(), blob = await dibujarHoja(m), n = 'lean-canvas-' + (m.nombre.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase().slice(0, 40) || 'modelo') + '.png';
  if (descargas) { try { await descargas.save({ filename: n, data: blob }); } catch (e) { aviso('No se descargó la imagen.'); } return; }
  const u = URL.createObjectURL(blob);
  abrir(`<h2>Tu lienzo en imagen</h2><p>Mantén presionada la imagen o usa clic derecho para guardarla.</p><img src="${u}" alt="Lienzo ${esc(m.nombre)}">`, 1);
}
