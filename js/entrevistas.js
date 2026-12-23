/* Entrevistas: registro, transcripción y la historia en seis escenas */
let modoEnt = 'historia', elegido = '', editando = false;
const hechas = e => ESCENAS.filter(s => e.esc?.[s.k]?.trim()).length;
const puntos = e => `<span class="puntos" aria-label="${hechas(e)} de 6 escenas">${ESCENAS.map(s => `<i class="${e.esc?.[s.k]?.trim() ? 'si' : ''}"></i>`).join('')}</span>`;
const guion = () => `<ol class="guion">${ESCENAS.map((s, i) => `<li><b>${s.t}</b><span>${s.q}</span></li>`).join('')}</ol>`;
const vEntrevistas = {
  html() {
    const m = M(), E = ent(m), c = confirman(m);
    if (!E.length) return `<header class="cab"><div><h1>Entrevistas</h1><p>Sube lo que te contó un cliente y conviértelo en una historia de seis escenas. Con ${META_ENT} que confirmen el problema, el paso queda listo.</p></div></header>
      <div class="dos iguales"><section><h2>Registra la primera</h2><div class="vias">
        <label class="via">${ICO.sube}<span><b>Subir la transcripción</b>Word, texto o subtítulos de Meet, Zoom o Teams</span><input type="file" accept=".docx,.txt,.md,.vtt,.srt" data-archivo="entrevista"></label>
        <button type="button" class="via" data-act="nuevaEnt">${ICO.pega}<span><b>Pegar el texto o tus notas</b>También sirve lo que anotaste a mano</span></button>
        ${hojas ? `<button type="button" class="via" data-act="hoja">${ICO.hoja}<span><b>Traer del registro de la firma</b>La hoja «4_Registro_Entrevistas» de Google Sheets</span></button>` : ''}</div></section>
      <section><h2>Qué preguntar</h2>${guion()}</section></div>`;
    return `<header class="cab"><div><h1>Entrevistas</h1><p>${c >= META_ENT ? `${c} confirman el problema. Este paso está listo.` : `${c} de ${META_ENT} confirman el problema.`}</p></div><div class="acc">${hojas ? boton('Traer del registro', 'hoja', '', 'suave') : ''}${boton(ICO.mas + 'Nueva entrevista', 'nuevaEnt')}</div></header>
      <ul class="filas">${E.map(e => `<li><a class="fila ent" href="#entrevista/${encodeURIComponent(e.id)}"><b>${esc(e.quien || 'Sin nombre')}</b><p>${esc(e.aprendi || e.esc?.e1 || 'Falta armar la historia')}</p><span>${fecha(e.fecha, 1)}</span><span class="cf ${e.conf || ''}">${CONF[e.conf] || 'Sin conclusión'}</span>${puntos(e)}</a></li>`).join('')}</ul>
      <details class="plega"><summary>Qué preguntar en la próxima</summary>${guion()}</details>`;
  }
};
const sinComillas = l => l.replace(/^[«"“\s]+|[»"”\s]+$/g, '');
function lineasHtml(e) {
  const F = ESCENAS.flatMap((s, i) => (e.esc?.[s.k] || '').split('\n').map(sinComillas).filter(x => x.length > 5).map(x => ({ x, n: i + 1 }))).sort((a, b) => b.x.length - a.x.length);
  return e.texto.split('\n').filter(l => l.trim()).map(l => {
    const f = F.find(z => l.includes(z.x)); if (!f) return `<p>${esc(l)}</p>`;
    const i = l.indexOf(f.x); return `<p>${esc(l.slice(0, i))}<mark>${esc(f.x)}<sup>${f.n}</sup></mark>${esc(l.slice(i + f.x.length))}</p>`;
  }).join('');
}
const vEntrevista = {
  html() {
    const e = S.ent[entSel]; if (!e) return `<p class="espera">Esta entrevista ya no existe. <a href="#entrevistas">Ver todas</a></p>`;
    e.esc ||= {}; const hay = !!e.texto?.trim(), h = hechas(e);
    return `<header class="cab"><div><a class="volver" href="#entrevistas">${ICO.izq}Entrevistas</a><h1>${esc(e.quien || 'Sin nombre')}</h1><p>${fecha(e.fecha)}, ${h} de 6 escenas</p></div>
      <div class="acc">${boton('Editar datos', 'editarEnt', '', 'texto')}<div class="modos" role="group" aria-label="Qué ver"><button type="button" data-act="modoEnt" data-id="historia"${modoEnt === 'historia' ? ' aria-current="true"' : ''}>Historia</button><button type="button" data-act="modoEnt" data-id="texto"${modoEnt === 'texto' ? ' aria-current="true"' : ''}>Transcripción</button></div>${h ? icono('descarga', 'bajarHistoria', 'Descargar la historia') : ''}</div></header>
      ${modoEnt === 'historia' ? historiaHtml(e, hay) : textoHtml(e, hay)}`;
  }
};
function historiaHtml(e, hay) {
  return `${hay && !hechas(e) ? `<p class="nota-guia">Abre la transcripción, marca una frase y elige a qué escena va. ${boton('Marcar frases', 'modoEnt', 'texto', 'suave')}</p>` : ''}
    <ol class="historia">${ESCENAS.map((s, i) => { const v = e.esc[s.k]?.trim(); return `<li class="escena${v ? '' : ' vacia'}"><div class="dib">${dibujo(s.k)}<i>${s.f}</i></div><h2>${i + 1}. ${s.t}</h2>
      <textarea rows="2" data-s="e" data-p="esc.${s.k}" aria-label="${s.t}" placeholder="${esc(s.q)}">${esc(e.esc[s.k])}</textarea><div>${v ? `<button type="button" class="enl" data-act="alLienzo" data-id="${s.k}">Pasar a ${CI[s.cj].t}</button>` : hay ? `<button type="button" class="enl" data-act="modoEnt" data-id="texto">Buscar en la transcripción</button>` : ''}</div></li>`; }).join('')}</ol>
    <section class="cierre"><h2>Conclusión</h2><div class="dos iguales">${campo('e', 'aprendi', 'Lo que aprendiste', 'En una frase', { f: 2 })}<div class="campo"><span>¿Confirma el problema de tu lienzo?</span>${opciones('e', 'conf', [['si', 'Sí'], ['parte', 'En parte'], ['no', 'No']], 'Confirma el problema')}<small>${textos(M(), 'pro').length ? esc(textos(M(), 'pro').join('. ')) : 'Todavía no has escrito el problema en el lienzo.'}</small></div></div></section>`;
}
function textoHtml(e, hay) {
  if (!hay || editando) return `<section class="pegar"><textarea id="f-e-texto" data-s="e" data-p="texto" aria-label="Transcripción" placeholder="Pega aquí la transcripción o tus notas">${esc(e.texto)}</textarea><div class="acc">${boton('Listo', 'listoTexto')}${subir('.docx,.txt,.md,.vtt,.srt', 'texto')}</div></section>`;
  return `<div class="marcar"><article id="texto" class="texto" tabindex="0" aria-label="Transcripción">${lineasHtml(e)}</article>
    <aside><h2 id="que">Marca una frase</h2><p id="cita">Toca un párrafo o selecciona solo una parte. Después elige la escena.</p><div class="destinos">${ESCENAS.map((s, i) => `<button type="button" data-act="aEscena" data-id="${s.k}" disabled><i>${i + 1}</i><span>${s.t}</span>${e.esc[s.k]?.trim() ? ICO.ok : ''}</button>`).join('')}</div>${boton('Editar el texto', 'editarTexto', '', 'texto')}</aside></div>`;
}
/* La frase elegida: lo seleccionado o el párrafo tocado */
function marcarFrase(t, p) {
  document.querySelectorAll('#texto .sel').forEach(x => x.classList.remove('sel')); p?.classList.add('sel'); elegido = t;
  $('que').textContent = t ? '¿A qué escena va?' : 'Marca una frase'; $('cita').textContent = t ? '«' + (t.length > 140 ? t.slice(0, 140) + '…' : t) + '»' : 'Toca un párrafo o selecciona solo una parte. Después elige la escena.';
  document.querySelectorAll('.destinos button').forEach(b => { b.disabled = !t; });
}
const textoDe = p => { const c = p.cloneNode(true); c.querySelectorAll('sup').forEach(x => x.remove()); return c.textContent.trim().replace(/^[^:.?!]{1,40}:\s+(?=\S)/, ''); };
function seleccion() {
  const s = getSelection(), z = $('texto'); if (!z || !s.rangeCount || s.isCollapsed || !z.contains(s.anchorNode) || !z.contains(s.focusNode)) return '';
  const d = document.createElement('div'); d.append(s.getRangeAt(0).cloneContents()); d.querySelectorAll('sup').forEach(x => x.remove()); return [...(d.querySelector('p') ? d.querySelectorAll('p') : [d])].map(x => x.textContent.trim()).filter(Boolean).join('\n');
}
function aEscena(k) {
  const e = S.ent[entSel]; if (!elegido) return; const L = (e.esc[k] || '').split('\n').filter(x => x.trim()), n = elegido.split('\n').map(x => '«' + x + '»').filter(x => !L.includes(x));
  e.esc[k] = L.concat(n).join('\n'); guardar('ent', e); const i = ESCENAS.findIndex(s => s.k === k), y = $('main').scrollTop; elegido = ''; getSelection().removeAllRanges(); pintar(); $('main').scrollTop = y;
  aviso(hechas(e) === 6 ? 'Las seis escenas están listas. Mira la historia.' : `Agregada a la escena ${i + 1}, ${ESCENAS[i].t.toLowerCase()}`);
}
function alLienzo(k) {
  const s = ESCENAS.find(x => x.k === k), m = M(), t = S.ent[entSel].esc[k].split('\n').map(sinComillas).filter(Boolean).join('. '); if (textos(m, s.cj).includes(t)) return aviso('Ya está en el lienzo');
  foto(''); fotoDe = ''; (m.c[s.cj] ||= []).push(nota(t)); guardar('mod', m); aviso(`Agregada a ${CI[s.cj].t}`);
}

/* ---------- alta y edición ---------- */
function formEnt(id, texto) {
  borrador = id ? clone(S.ent[id]) : { id: uid('e'), modelo: actual, fecha: hoy(), quien: '', texto: texto || '', esc: {}, nuevo: 1 };
  abrir(id ? 'Datos de la entrevista' : 'Nueva entrevista', `<div class="par">${campo('x', 'quien', 'Con quién hablaste', 'Cargo y tipo de empresa')}${campo('x', 'fecha', 'Fecha', '', { tipo: 'date' })}</div>
    ${id ? '' : `${campo('x', 'texto', 'Transcripción o notas', 'Pega aquí lo que hablaron. También puedes dejarlo para después.', { f: 7 })}<div class="acc">${subir('.docx,.txt,.md,.vtt,.srt', 'borrador')}</div>`}
    <div class="acc pie">${boton(id ? 'Guardar' : 'Crear entrevista', 'guardarEnt')}${id ? boton('Eliminar', 'borrarEnt', id, 'texto mal') : ''}</div>`);
}
/* La hoja solo se lee. Cada entrevista entra una vez, unida por su ID. */
const HOJA = '1UWKXq-9M-KuHV7uzkeG6bnOLvP107gEqHGCRfD1UEW4';
async function traerHoja() {
  try {
    const r = await hojas.callTool('Google Sheets', 'get_values', { spreadsheetId: HOJA, range: '4_Registro_Entrevistas!A1:V300' });
    let p = r?.payload; if (typeof p === 'string') try { p = JSON.parse(p); } catch (e) { /* sigue */ }
    if (!p?.values) for (const c of r?.content || []) if (c.type === 'text') try { const j = JSON.parse(c.text); if (j.values) { p = j; break; } } catch (e) { /* sigue */ }
    const V = p?.values || [], H = (V[0] || []).map(x => String(x).toLowerCase()), g = (f, n) => { const i = H.findIndex(h => h.startsWith(n)); return i < 0 ? '' : String(f[i] ?? '').trim(); }, u = (...l) => l.filter(Boolean).join('\n');
    let n = 0; for (const f of V.slice(1)) {
      const cod = g(f, 'id_entrevista'); if (!cod || ent(M()).some(e => e.cod === cod)) continue; const d = g(f, 'fecha');
      guardar('ent', { id: uid('e'), cod, modelo: actual, fecha: /^\d{4}-\d\d-\d\d/.test(d) ? d.slice(0, 10) : '', quien: [cod, g(f, 'sector')].filter(Boolean).join(', '), texto: u(...V[0].map((h, i) => f[i] && i > 4 ? String(h).replace(/_/g, ' ') + ': ' + f[i] : '')), aprendi: sinComillas(g(f, 'cita')),
        esc: { e1: u(g(f, 'push_evento'), g(f, 'push_que')), e2: g(f, 'pull'), e3: g(f, 'alternativa'), e4: g(f, 'friccion_ans'), e5: g(f, 'inercia'), e6: g(f, 'resultado_real') }, at: new Date().toISOString() }); n++;
    }
    pintar(); aviso(n ? plural(n, 'entrevista traída', 'entrevistas traídas') + '. Abre cada una y escribe la conclusión.' : 'No hay entrevistas nuevas en el registro');
  } catch (e) { aviso(e?.code === 'server_not_connected' ? 'Google Sheets no está conectado en tu cuenta.' : 'No se pudo leer el registro. Intenta de nuevo.'); }
}
/* ---------- la historia en una imagen ---------- */
async function dibujarHistoria(e) {
  await document.fonts?.ready;
  const W = 2100, mg = 60, gap = 36, cw = (W - mg * 2 - gap * 2) / 3, ah = cw * 160 / 280, cv = document.createElement('canvas'), g = cv.getContext('2d'), P = { t: '#1D2147', a: '#FF5722', s: '#EDEFFB', f: '#FFFFFF' };
  g.font = '400 25px Inter,sans-serif'; const T = ESCENAS.map(s => (e.esc[s.k] || '').split('\n').filter(Boolean).flatMap(l => partir(g, l, cw - 8))), alto = i => Math.max(...T.slice(i, i + 3).map(l => l.length)) * 35, f = [0, 3].map(i => ah + 74 + Math.max(alto(i), 70) + 40);
  cv.width = W; cv.height = 150 + f[0] + f[1] + (e.aprendi ? 110 : 30); g.fillStyle = '#fff'; g.fillRect(0, 0, W, cv.height);
  g.fillStyle = P.t; g.font = '600 42px Sora,sans-serif'; g.fillText(e.quien || 'Entrevista', mg, 84, W - 700); g.font = '400 24px Inter,sans-serif'; g.textAlign = 'right'; g.fillStyle = '#5B6491'; g.fillText(fecha(e.fecha), W - mg, 82); g.textAlign = 'left';
  for (const [i, s] of ESCENAS.entries()) {
    const x = mg + (i % 3) * (cw + gap), y = 130 + (i > 2 ? f[0] : 0), im = new Image(), v = T[i].length; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(dibujo(s.k, P).replace('<svg ', '<svg width="1120" height="640" ')); await im.decode();
    g.fillStyle = '#F5F5F9'; g.beginPath(); g.roundRect(x, y, cw, ah, 16); g.fill(); g.globalAlpha = v ? 1 : .3; g.drawImage(im, x, y, cw, ah); g.globalAlpha = 1;
    g.fillStyle = P.t; g.font = '600 28px Sora,sans-serif'; g.fillText(`${i + 1}. ${s.t}`, x, y + ah + 46); g.font = '500 21px Inter,sans-serif'; g.textAlign = 'right'; g.fillStyle = '#C43D0E'; g.fillText(s.f, x + cw - 4, y + ah + 45); g.textAlign = 'left';
    g.font = '400 25px Inter,sans-serif'; g.fillStyle = v ? '#3B4168' : '#8A90B0'; (v ? T[i] : ['Todavía no se sabe']).forEach((l, j) => g.fillText(l, x, y + ah + 90 + j * 35));
  }
  if (e.aprendi) { g.fillStyle = P.t; g.font = '600 28px Sora,sans-serif'; g.fillText(e.aprendi, mg, cv.height - 54, W - mg * 2); }
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
