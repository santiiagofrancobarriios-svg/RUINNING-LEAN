/* La plantilla. En pantallas angostas funciona como mapa: tocas una casilla y la llenas. */
const ancha = matchMedia('(min-width:1080px)');
let cajaSel = 'seg', escribir = '';
const notaHtml = (k, x) => `<li class="nota"><textarea rows="1" data-n="${k}" data-i="${x.id}" aria-label="Nota de ${CI[k].t}">${esc(x.t)}</textarea><button type="button" data-act="quitar" data-k="${k}" data-id="${x.id}" aria-label="Quitar nota">${ICO.x}</button></li>`;
const falla = (m, k) => revisar(m, k).some(x => x.ok === false);
function caja(c, m) {
  return `<section class="caja${c.fino ? ' fino' : ''}" style="grid-area:${c.a}" id="caja-${c.k}" data-act="escribirEn" data-k="${c.k}" aria-labelledby="t-${c.k}">
    <header><h3 id="t-${c.k}">${c.t}</h3><button type="button" class="ajusta" data-act="ayuda" data-id="${c.k}"${falla(m, c.k) ? '' : ' hidden'}>Ajustar</button>${icono('duda', 'ayuda', 'Cómo llenar ' + c.t, 'mini', c.k)}</header>
    <ul>${(m.c[c.k] || []).map(x => notaHtml(c.k, x)).join('')}</ul><button type="button" class="mas" data-act="agregar" data-id="${c.k}" aria-label="Agregar nota a ${c.t}">${ICO.mas}Agregar</button></section>`;
}
/* La plantilla en pequeño: una barra por nota. on = las casillas se pueden tocar */
const mini = (m, on) => `<div class="plantilla mapa">${CAJAS.map(c => { const n = notas(m, c.k).length; return `<${on ? `button type="button" data-act="${on}" data-id="${c.k}" aria-pressed="${c.k === cajaSel}" aria-label="${c.t}, ${n ? plural(n, 'nota', 'notas') : 'vacía'}"` : 'i'} class="caja${c.fino ? ' fino' : ''}" style="grid-area:${c.a}">${on ? `<b>${c.c}</b>` : ''}<span>${'<u></u>'.repeat(Math.min(n, 3))}</span></${on ? 'button' : 'i'}>`; }).join('')}</div>`;
const modos = v => `<div class="modos" role="group" aria-label="Cómo ver el lienzo"><a href="#llenar"${v === 'llenar' ? ' aria-current="true"' : ''}>Paso a paso</a><a href="#lienzo"${v === 'lienzo' ? ' aria-current="true"' : ''}>Lienzo completo</a></div>`;
const vLienzo = {
  html() {
    const m = M(), n = llenas(m), c = CI[cajaSel], i = ORDEN.indexOf(cajaSel), fin = avance(m)[0].ok;
    return `<div class="lz"><header class="cab"><div class="nom"><input id="f-m-nombre" data-s="m" data-p="nombre" value="${esc(m.nombre)}" aria-label="Nombre del modelo" placeholder="Nombre del modelo"><span id="cuantas">${n} de 12 casillas</span></div>
      ${modos('lienzo')}<div class="acc"><button type="button" class="ic" id="deshacer" data-act="deshacer" aria-label="Deshacer" title="Deshacer"${hayPasado() ? '' : ' disabled'}>${ICO.atras}</button>${icono('menu', 'masLienzo', 'Más opciones')}${fin ? boton('Seguir a la revisión', 'aRevision') : boton(n ? 'Continuar' : 'Empezar', 'llenar')}</div></header>
      ${ancha.matches ? `<div class="plantilla grande">${CAJAS.map(c => caja(c, m)).join('')}</div>`
      : `${mini(m, 'caja')}<div class="una">${caja({ ...c, a: 'auto', fino: 0 }, m)}<p class="guia">${c.g}</p><div class="pasos">${icono('izq', 'caja', 'Casilla anterior', '', ORDEN[(i + 11) % 12])}<span>${i + 1} de 12</span>${icono('der', 'caja', 'Casilla siguiente', '', ORDEN[(i + 1) % 12])}</div></div>`}</div>`;
  },
  viva() { const m = M(); document.querySelectorAll('.ajusta').forEach(b => { b.hidden = !falla(m, b.dataset.id); }); },
  listo: enfocar
};
function enfocar() { if (!escribir) return; const t = document.querySelector(`[data-i="${escribir}"]`); escribir = ''; if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
const cumpleHtml = (m, k) => `<ul class="cumple">${revisar(m, k).map(x => `<li class="${x.ok === null ? '' : x.ok ? 'si' : 'no'}">${x.ok === null ? ICO.nada : x.ok ? ICO.verde : ICO.rojo}<span>${x.t}${x.ok === false ? '<b class="oculto">, falta</b>' : ''}</span></li>`).join('')}</ul>`;
function agregar(k, t = '', tras) { const m = M(); foto(''); fotoDe = ''; const L = m.c[k] ||= [], x = nota(t), i = tras ? L.findIndex(y => y.id === tras) + 1 : L.length; L.splice(i || L.length, 0, x); if (t) guardar('mod', m); return x.id; }
function quitarNota(k, id) { const m = M(), x = m.c[k]?.find(y => y.id === id); if (!x) return; if (x.t.trim()) { foto(''); fotoDe = ''; } m.c[k] = m.c[k].filter(y => y.id !== id); guardar('mod', m); }
/* Las notas que quedan vacías se quitan al salir */
function barrer() { const m = M(); let n = 0; for (const k in m.c) { const L = m.c[k].filter(x => x.t.trim()); n += m.c[k].length - L.length; m.c[k] = L; } return n; }
function verAyuda(k) {
  const c = CI[k];
  abrir(c.t, `<p class="q">${c.q}</p><p>${c.g}</p><div><h3>Queda bien si</h3>${cumpleHtml(M(), k)}</div><div class="acc">${boton('Escribir una nota', 'agregarDesde', k)}${boton('Ver paso a paso', 'llenar', k, 'suave')}</div>`);
}
/* ---------- versiones ---------- */
const versiones = () => recientes(Object.values(S.ver).filter(v => v.modelo === actual));
function guardarVersion(nombre) { guardar('ver', { id: uid('v'), modelo: actual, nombre, at: new Date().toISOString(), datos: clone({ c: M().c, dim: M().dim }) }); }
function verHistorial() {
  const V = versiones();
  abrir('Historial', `<p>Guarda una versión antes de un cambio grande. Siempre puedes volver a ella.</p><div class="acc">${boton('Guardar versión', 'version')}</div>${V.length ? `<ul class="filas">${V.map(v => `<li><div><b>${esc(v.nombre)}</b><span>${fecha(iso(new Date(v.at)))}, ${CAJAS.filter(c => v.datos?.c?.[c.k]?.length).length} de 12 casillas</span></div>${boton('Restaurar', 'restaurar', v.id, 'suave')}</li>`).join('')}</ul>` : ''}`);
}
/* ---------- imagen ---------- */
function partir(g, t, w) { const L = []; let l = ''; for (const p of t.split(/\s+/)) if (l && g.measureText(l + ' ' + p).width > w) { L.push(l); l = p; } else l = l ? l + ' ' + p : p; if (l) L.push(l); return L; }
async function dibujarHoja(m) {
  await document.fonts?.ready;
  const W = 2400, H = 1500, mg = 50, top = 130, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), cw = (W - mg * 2) / 10, r = [0, 500, 950, H - top - mg], tinta = '#1D2147';
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = tinta; g.font = '600 42px Sora,sans-serif'; g.fillText(m.nombre, mg, 84, W - 620);
  g.font = '400 24px Inter,sans-serif'; g.textAlign = 'right'; g.fillStyle = '#5B6491'; g.fillText('Lean Canvas, ' + fecha(hoy()), W - mg, 82); g.textAlign = 'left';
  const linea = (t, w) => partir(g, t, w);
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
const archivo = (p, n) => p + '-' + (String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40) || 'datalum') + '.png';
async function entregar(blob, filename, titulo) {
  if (descargas) { try { await descargas.save({ filename, data: blob }); } catch (e) { aviso('No se descargó la imagen.'); } return; }
  abrir(titulo, `<p>Mantén presionada la imagen, o usa clic derecho, para guardarla.</p><img src="${URL.createObjectURL(blob)}" alt="${esc(titulo)}">`);
}
const bajarImagen = async () => entregar(await dibujarHoja(M()), archivo('lean-canvas', M().nombre), 'Tu lienzo en imagen');
