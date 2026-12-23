/* La plantilla. En pantallas angostas funciona como mapa: tocas una casilla y la llenas. */
const ancha = matchMedia('(min-width:1080px)');
let cajaSel = 'seg', vista0 = null, escribir = '', vistas0 = new Set();
const pregunta = m => { const p = (m.preg || [])[0]; if (p) return { ...p, ia: 1 }; const k = pendientes(m)[0]; return k ? { caja: k, q: CI[k].q } : null; };
const marcadas = m => { const d = peor(m); return d ? m.dim[d].cj?.length ? m.dim[d].cj : DI[d].cj : []; };
const notaHtml = (k, x) => `<li class="nota"><textarea rows="1" data-n="${k}" data-i="${x.id}" aria-label="Nota de ${CI[k].t}">${esc(x.t)}</textarea><button type="button" data-act="quitar" data-k="${k}" data-id="${x.id}" aria-label="Quitar nota">${ICO.x}</button></li>`;
function caja(c, m) {
  const N = m.c[c.k] || [], q = pregunta(m)?.caja === c.k, w = marcadas(m).includes(c.k);
  return `<section class="caja${c.fino ? ' fino' : ''}${q && !vista0 ? ' toca' : ''}" style="grid-area:${c.a}" id="caja-${c.k}" data-act="escribirEn" data-k="${c.k}" aria-labelledby="t-${c.k}">
    <header><h3 id="t-${c.k}">${c.t}</h3>${w ? `<a class="revisa" href="#prueba" title="La prueba señaló esta casilla">Revisar</a>` : ''}${icono('duda', 'ayuda', 'Cómo llenar ' + c.t, 'mini', c.k)}</header>
    <ul>${vista0 ? (vista0[c.k] || []).map(t => `<li class="nota${vistas0.has(t) ? '' : ' nueva'}"><p>${esc(t)}</p></li>`).join('') : N.map(x => notaHtml(c.k, x)).join('')}</ul>${vista0 ? '' : `<button type="button" class="mas" data-act="agregar" data-id="${c.k}" aria-label="Agregar nota a ${c.t}">${ICO.mas}Agregar</button>`}</section>`;
}
const mini = (m, on) => `<div class="plantilla mapa">${CAJAS.map(c => `<${on ? `button type="button" data-act="caja" data-id="${c.k}" aria-pressed="${c.k === cajaSel}"` : 'i'} class="caja${c.fino ? ' fino' : ''}${notas(m, c.k).length ? ' llena' : ''}" style="grid-area:${c.a}">${on ? `<b>${c.c}</b>` : ''}<span></span></${on ? 'button' : 'i'}>`).join('')}</div>`;
const vLienzo = {
  html() {
    const m = M(), p = vista0 ? null : pregunta(m), n = llenas(m), c = CI[cajaSel], i = ORDEN.indexOf(cajaSel);
    return `<div class="lz"><header class="cab"><div class="nom"><input id="f-m-nombre" data-s="m" data-p="nombre" value="${esc(m.nombre)}" aria-label="Nombre de la idea" placeholder="Nombre de la idea"><span id="cuantas">${n} de 12 casillas</span></div>
      <div class="acc"><button type="button" class="ic" id="deshacer" data-act="deshacer" aria-label="Deshacer" title="Deshacer"${hayPasado() ? '' : ' disabled'}>${ICO.atras}</button>${icono('reloj', 'historial', 'Historial')}${icono('descarga', 'imagen', 'Descargar como imagen')}${boton('Poner a prueba', 'aPrueba', '', n > 5 && !p ? '' : 'suave')}</div></header>
      ${p ? `<form class="guiada" id="guiada" data-caja="${p.caja}"><label for="resp"><small>${CI[p.caja].t}${p.ia ? ', pregunta de Claude' : ''}</small>${esc(p.q)}</label><div><input id="resp" autocomplete="off" placeholder="${p.ia ? 'Tu respuesta' : esc('Por ejemplo: ' + CI[p.caja].ej)}"><button class="btn" type="submit">Agregar</button>${boton('Omitir', 'omitir', '', 'texto')}</div></form>` : ''}
      ${ancha.matches ? `<div class="plantilla grande">${CAJAS.map(c => caja(c, m)).join('')}</div>`
      : `${mini(m, 1)}<div class="una">${caja({ ...c, a: 'auto', fino: 0 }, m)}<p class="guia">${c.g}</p><div class="pasos">${icono('izq', 'caja', 'Casilla anterior', '', ORDEN[(i + 11) % 12])}<span>${i + 1} de 12</span>${icono('der', 'caja', 'Casilla siguiente', '', ORDEN[(i + 1) % 12])}</div></div>`}</div>`;
  },
  listo() { if (!escribir) return; const t = document.querySelector(`[data-i="${escribir}"]`); escribir = ''; if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
};
/* Solo se anima lo que acaba de llegar */
function previa(c) { const n = o => Object.values(o || {}).flat(); if (vista0 && n(c).length === n(vista0).length) return; vistas0 = new Set(n(vista0)); vista0 = c; if (vista === 'lienzo') pintar(); }
function agregar(k, t = '', tras) { const m = M(); foto(''); fotoDe = ''; const L = m.c[k] ||= [], x = nota(t), i = tras ? L.findIndex(y => y.id === tras) + 1 : L.length; L.splice(i || L.length, 0, x); if (t) guardar('mod', m); return x.id; }
function quitarNota(k, id) { const m = M(), x = m.c[k]?.find(y => y.id === id); if (!x) return; if (x.t.trim()) { foto(''); fotoDe = ''; } m.c[k] = m.c[k].filter(y => y.id !== id); guardar('mod', m); }
/* Las notas que quedan vacías se quitan al salir */
function barrer() { const m = M(); let n = 0; for (const k in m.c) { const L = m.c[k].filter(x => x.t.trim()); n += m.c[k].length - L.length; m.c[k] = L; } return n; }
function verAyuda(k, sug) {
  const c = CI[k];
  abrir(c.t, `<p class="q">${c.q}</p><p>${c.g}</p><p class="ejm"><span>Ejemplo</span>${c.ej}</p>${sug ? `<h3>Elige las que te sirvan</h3><div class="sug">${sug.map(t => `<button type="button" data-act="tomar" data-id="${k}">${ICO.mas}<span>${esc(t)}</span></button>`).join('')}</div>` : ''}
    <div class="acc">${claudeIA ? boton(ICO.chispa + (sug ? 'Pedir otras' : 'Sugerir con Claude'), 'sugerir', k, sug ? 'suave' : '') : ''}${boton('Escribir una nota', 'agregarDesde', k, claudeIA ? 'suave' : '')}</div>`);
}
/* ---------- versiones ---------- */
const versiones = () => recientes(Object.values(S.ver).filter(v => v.modelo === actual));
function guardarVersion(nombre) { guardar('ver', { id: uid('v'), modelo: actual, nombre, at: new Date().toISOString(), datos: clone({ c: M().c, dim: M().dim, peor: M().peor }) }); }
function verHistorial() {
  const V = versiones();
  abrir('Historial', `<p>Guarda una foto del lienzo antes de un cambio grande. También se guarda sola antes de que Claude lo modifique.</p><div class="acc">${boton('Guardar versión', 'version')}</div>${V.length ? `<ul class="filas">${V.map(v => `<li><div><b>${esc(v.nombre)}</b><span>${fecha(iso(new Date(v.at)))}, ${CAJAS.filter(c => v.datos?.c?.[c.k]?.length).length} de 12 casillas</span></div>${boton('Restaurar', 'restaurar', v.id, 'suave')}</li>`).join('')}</ul>` : ''}`);
}
/* ---------- imagen ---------- */
async function dibujarHoja(m) {
  await document.fonts?.ready;
  const W = 2400, H = 1500, mg = 50, top = 130, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), cw = (W - mg * 2) / 10, r = [0, 500, 950, H - top - mg], tinta = '#1D2147';
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = tinta; g.font = '600 42px Sora,sans-serif'; g.fillText(m.nombre, mg, 84, W - 620);
  g.font = '400 24px Inter,sans-serif'; g.textAlign = 'right'; g.fillStyle = '#5B6491'; g.fillText('Lean Canvas, ' + fecha(hoy()), W - mg, 82); g.textAlign = 'left';
  const linea = (t, w) => { const L = []; let l = ''; for (const p of t.split(/\s+/)) if (l && g.measureText(l + ' ' + p).width > w) { L.push(l); l = p; } else l = l ? l + ' ' + p : p; if (l) L.push(l); return L; };
  for (const c of CAJAS) {
    const [f0, c0, f1, c1] = c.a.split('/').map(Number), x = mg + (c0 - 1) * cw, y = top + r[f0 - 1], w = (c1 - c0) * cw, h = r[f1 - 1] - r[f0 - 1];
    g.strokeStyle = tinta; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w, y + h); if (!c.fino) g.lineTo(x, y + h); g.stroke();
    if (c.fino) { g.strokeStyle = '#D5D8E8'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 24, y + h); g.lineTo(x + w - 24, y + h); g.stroke(); }
    g.fillStyle = tinta; g.font = '600 25px Sora,sans-serif'; g.fillText(c.t, x + 26, y + 46, w - 50);
    let z = 24, B; for (; z > 11; z--) { g.font = `400 ${z}px Inter,sans-serif`; B = notas(m, c.k).map(n => linea(n.t, w - 84)); if (B.reduce((a, l) => a + l.length * z * 1.35 + 40, 0) < h - 74) break; }
    let yy = y + 68; for (const l of B) { const al = l.length * z * 1.35 + 28; g.fillStyle = '#EDEFFB'; g.beginPath(); g.roundRect(x + 20, yy, w - 40, al, 8); g.fill(); g.fillStyle = tinta; l.forEach((t, i) => g.fillText(t, x + 40, yy + 14 + z + i * z * 1.35, w - 80)); yy += al + 12; }
  }
  g.strokeStyle = tinta; g.lineWidth = 6; g.strokeRect(mg, top, W - mg * 2, r[3]);
  return new Promise(s => cv.toBlob(s, 'image/png'));
}
async function bajarImagen() {
  const m = M(), blob = await dibujarHoja(m), n = 'lean-canvas-' + (m.nombre.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase().slice(0, 40) || 'idea') + '.png';
  if (descargas) { try { await descargas.save({ filename: n, data: blob }); } catch (e) { aviso('No se descargó la imagen.'); } return; }
  abrir('Tu lienzo en imagen', `<p>Mantén presionada la imagen, o usa clic derecho, para guardarla.</p><img src="${URL.createObjectURL(blob)}" alt="Lienzo ${esc(m.nombre)}">`);
}
