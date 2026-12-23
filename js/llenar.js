/* Llenar el lienzo paso a paso, y traer uno que ya está escrito */
const siguienteCaja = (m, k) => { const i = ORDEN.indexOf(k); return ORDEN.slice(i + 1).concat(ORDEN.slice(0, i)).find(x => !notas(m, x).length && !m.omit.includes(x)); };
const vLlenar = {
  html() {
    const m = M(), c = CI[cajaSel], i = ORDEN.indexOf(cajaSel), N = m.c[c.k] ||= [];
    if (!N.length) N.push(nota(''));
    return `<header class="cab fina">${modos('llenar')}<div class="acc">${boton('Traer un lienzo ya escrito', 'traer', '', 'texto')}</div></header>
      <ol class="doce" aria-label="Casillas">${ORDEN.map((k, j) => `<li><button type="button" data-act="llenar" data-id="${k}" class="${notas(m, k).length ? 'hecha' : m.omit.includes(k) ? 'luego' : ''}"${k === c.k ? ' aria-current="step"' : ''} aria-label="${j + 1}, ${CI[k].t}${notas(m, k).length ? ', llena' : ''}" title="${CI[k].t}"></button></li>`).join('')}</ol>
      <div class="llenar"><section><p class="donde">${i + 1} de 12, ${c.t}</p><h1>${c.q}</h1><p class="guia">${c.g}</p>
        <ul class="hojas" id="hojas">${N.map(x => notaHtml(c.k, x)).join('')}</ul>
        <div class="acc ini">${boton(ICO.mas + 'Otra nota', 'agregar', c.k, 'texto')}${c.ini.filter(t => !N.some(x => x.t.startsWith(t.trim()))).map(t => `<button type="button" class="chip" data-act="iniciar" data-id="${c.k}" data-t="${esc(t)}">${t.trim().replace(/:$/, '')}</button>`).join('')}</div>
        <div id="cumple">${cumpleHtml(m, c.k)}</div>
        <footer>${i ? boton('Anterior', 'llenar', ORDEN[i - 1], 'suave') : ''}<span></span>${boton('Lo dejo para después', 'luego', '', 'texto')}${boton('Guardar y seguir', 'seguir')}</footer></section>
      <aside><p>Así va tu lienzo</p>${mini(m, 'llenar')}<a href="#lienzo">Abrir el lienzo completo</a></aside></div>`;
  },
  viva() {
    const m = M(), z = $('cumple'); if (!z) return; z.innerHTML = cumpleHtml(m, cajaSel);
    const a = document.querySelector('.llenar aside .plantilla'); if (a) a.outerHTML = mini(m, 'llenar');
  },
  listo() { if (!escribir && !tocando) { const t = document.querySelector('#hojas textarea:last-of-type') && [...document.querySelectorAll('#hojas textarea')].at(-1); if (t && !t.value) t.focus({ preventScroll: true }); } enfocar(); }
};
/* En pantallas táctiles no se abre el teclado solo */
const tocando = matchMedia('(pointer:coarse)').matches;

/* ---------- traer un lienzo escrito en Word, Docs o una hoja ---------- */
const NOMBRES = {
  pro: ['problema', 'problemas', 'problem'], alt: ['alternativas existentes', 'alternativas actuales', 'alternativas', 'alternativa existente', 'existing alternatives'], sol: ['solucion', 'soluciones', 'solution'],
  pvu: ['propuesta de valor unica', 'propuesta unica de valor', 'propuesta de valor', 'uvp', 'pvu', 'unique value proposition', 'titular', 'titular principal', 'subtitulo'], hlc: ['concepto en una frase', 'concepto de alto nivel', 'high-concept pitch', 'high concept pitch', 'discurso de alto concepto', 'concepto'],
  ven: ['ventaja injusta', 'ventaja competitiva', 'ventaja diferencial', 'unfair advantage'], seg: ['segmentos de clientes', 'segmento de clientes', 'segmentos de cliente', 'segmento de cliente', 'segmentos', 'segmento', 'clientes', 'customer segments', 'mercado total direccionable'],
  ea: ['primeros adoptantes', 'adoptantes tempranos', 'adoptante temprano', 'early adopters', 'early adopter', 'perfil de early adopter', 'primeros clientes'], can: ['canales', 'canal', 'channels'], met: ['metricas clave', 'metricas', 'indicadores clave', 'key metrics'],
  cos: ['estructura de costos', 'estructura de costes', 'costos', 'costes', 'cost structure'], ing: ['fuentes de ingresos', 'fuente de ingresos', 'flujos de ingresos', 'flujo de ingresos', 'ingresos', 'revenue streams']
};
const POR_NOMBRE = new Map(Object.entries(NOMBRES).flatMap(([k, L]) => L.map(n => [n, k])));
const plano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
/* «BLOQUE 2: PROBLEMA (PROBLEM)», «Problema: texto» o «## Problema» */
function titulo(l) {
  const t = l.replace(/[*#_|]/g, '').replace(/^\s*(bloque|casilla|caja|subsecci[oó]n)\s*\d*\s*[:.\-–]?\s*/i, '').replace(/^\s*\d+\s*[.)\-–]\s*/, ''), i = t.indexOf(':');
  const k = POR_NOMBRE.get(plano((i < 0 ? t : t.slice(0, i)).replace(/\([^)]*\)/g, '').replace(/\s\d+\s*$/, ''))); if (k) return { k, r: i < 0 ? '' : t.slice(i + 1) };
}
const limpiar = l => l.replace(/_{2,}/g, '').replace(/\*\*/g, '').replace(/\[\s*\]|\[\s*\/?\w*\s*\]/g, '').replace(/^\s*(?:[-–•*●○▪]|\d+\s*[.)])\s+/, '').replace(/^\s*\[[^\]]*\]\s*:/, '').replace(/^[\s“”"]+|[\s“”"]+$/g, '').trim();
/* Lo que es instrucción de la plantilla y no respuesta: rótulos sin texto y preguntas guía */
const esGuia = l => !l || /[:?]\)?$/.test(l) || !/[\p{L}\d]/u.test(l);
function celdas(t) {
  const F = [[]]; let c = '', q = 0;
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (x === '"') q = 0; else c += x; } else if (x === '"' && !c && /"[^"]*\n?[^"]*"(\t|\n|$)/.test(t.slice(i))) q = 1; else if (x === '\t') { F.at(-1).push(c); c = ''; } else if (x === '\n') { F.at(-1).push(c); c = ''; F.push([]); } else c += x; }
  F.at(-1).push(c); return F;
}
function interpretar(t) {
  const c = {}, suelto = []; let act = null, col = {};
  const pon = (k, l) => { l = limpiar(l); if (esGuia(l)) return; if (!k) return suelto.push(l); const L = c[k] ||= []; if (!L.includes(l)) L.push(l); };
  for (const f of celdas(t.replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' '))) {
    /* «1.<tab>Texto» es una lista, no una tabla */
    if (f.length === 2 && /^\s*(\d+[.)]|[-•*●])?\s*$/.test(f[0])) f.splice(0, 1);
    const tabla = f.length > 1; if (!tabla) col = {}; else if (f.filter(x => titulo(x.split('\n')[0])).length > 1) col = {};
    f.forEach((x, i) => { let k = tabla ? col[i] : act; for (const l of x.split('\n')) { if (/^\W*(metadatos|reglas de oro|control de calidad|tablero lean)/i.test(l)) { k = act = '-'; continue; } const h = titulo(l); if (h) { k = h.k; if (tabla) col[i] = k; else act = k; pon(k, h.r); } else if (k !== '-') pon(k, l); } });
  }
  return { c, suelto };
}
let traido = '', destino = {};
const vTraer = {
  html: () => `<header class="cab"><div><h1>Trae el lienzo que ya tienes</h1><p>Pega el texto completo o sube el archivo. Cada parte se acomoda en su casilla según el título que tenga.</p></div></header>
    <div class="dos iguales"><section class="pegar"><textarea id="traido" aria-label="Texto del lienzo" placeholder="Pega aquí todo tu lienzo, con los títulos de las casillas">${esc(traido)}</textarea><div class="acc">${subir('.docx,.txt,.md,.csv,.tsv', 'lienzo')}</div><small>Sirve un documento de Word, un texto o celdas copiadas de una hoja de cálculo. En Google Docs usa Archivo, Descargar, Word.</small></section>
    <section id="hallado"></section></div>`,
  viva() {
    const { c, suelto } = interpretar(traido), ks = ORDEN.filter(k => c[k]?.length), ya = llenas(M());
    $('hallado').innerHTML = !traido.trim() ? `<h2>Lo que se encontró</h2><p>Aquí aparece cada casilla antes de pasarla al lienzo.</p>` : `<h2>${ks.length ? `${plural(ks.length, 'casilla encontrada', 'casillas encontradas')} de 12` : 'No se reconocieron títulos'}</h2>
      ${ks.length ? `<dl class="hallado">${ks.map(k => `<dt>${CI[k].t}</dt>${c[k].map(t => `<dd>${esc(t)}</dd>`).join('')}`).join('')}</dl>` : '<p>Escribe el nombre de la casilla antes de su texto, por ejemplo «Problema», o elige abajo a dónde va cada línea.</p>'}
      ${suelto.length ? `<h3>Líneas sin casilla</h3><ul class="sueltas">${suelto.slice(0, 40).map((t, i) => `<li><span>${esc(t)}</span><select data-suelto="${i}" aria-label="Casilla para esta línea"><option value="">No traer</option>${ORDEN.map(k => `<option value="${k}"${destino[t] === k ? ' selected' : ''}>${CI[k].t}</option>`).join('')}</select></li>`).join('')}</ul>` : ''}
      <div class="acc">${boton('Pasar al lienzo', 'pasar')}</div>${ya ? '<small>Se suma a lo que ya escribiste. Antes se guarda una versión.</small>' : ''}`;
  }
};
function pasar() {
  const { c, suelto } = interpretar(traido); suelto.forEach(t => { if (destino[t]) (c[destino[t]] ||= []).push(t); });
  const m = M(), ks = Object.keys(c).filter(k => c[k].length); if (!ks.length) return aviso('Todavía no hay nada para pasar');
  if (!enBlanco(m)) guardarVersion('Antes de traer un lienzo'); foto(''); fotoDe = ''; let n = 0;
  for (const k of ks) { const L = m.c[k] = notas(m, k); for (const t of c[k]) if (!L.some(x => x.t.trim() === t)) { L.push(nota(t)); n++; } m.omit = m.omit.filter(x => x !== k); }
  m.nombre ||= 'Mi modelo'; guardar('mod', m); traido = ''; destino = {}; irA('lienzo'); aviso(`${plural(n, 'nota agregada', 'notas agregadas')} al lienzo`);
}

/* ---------- archivos ---------- */
const subir = (ext, para, t = 'Subir archivo', c = 'suave') => `<label class="btn ${c}">${ICO.sube}${t}<input type="file" accept="${ext}" data-archivo="${para}"></label>`;
async function zipLeer(buf, nombre) {
  const v = new DataView(buf), u = new Uint8Array(buf), txtDe = (a, n) => new TextDecoder().decode(u.subarray(a, a + n)); let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('zip');
  for (let n = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true); n--;) {
    const l = v.getUint16(p + 28, true); if (txtDe(p + 46, l) === nombre) {
      const o = v.getUint32(p + 42, true), d = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), b = u.subarray(d, d + v.getUint32(p + 20, true));
      return v.getUint16(p + 10, true) ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(b);
    }
    p += 46 + l + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  throw Error('sin texto');
}
function docxTexto(xml) {
  const d = new DOMParser().parseFromString(xml, 'application/xml'), hijos = (n, t) => [...n.children].filter(x => x.localName === t);
  const par = p => [...p.getElementsByTagName('*')].map(x => x.localName === 't' ? x.textContent : x.localName === 'tab' && x.parentNode.localName === 'r' ? ' ' : x.localName === 'br' ? '\n' : '').join('');
  const cont = (z, c) => [...z.children].flatMap(x => x.localName === 'p' ? [par(x)] : x.localName === 'tbl' ? hijos(x, 'tr').map(f => { const C = hijos(f, 'tc').map(y => cont(y, 1)); return c || C.length < 2 ? C.join('\n') : C.map(y => '"' + y.replace(/"/g, '""') + '"').join('\t'); }) : x.localName === 'sdt' ? hijos(x, 'sdtContent').map(y => cont(y, c)) : []).join('\n');
  return cont(d.getElementsByTagNameNS('*', 'body')[0]);
}
const sinTiempos = t => t.replace(/^\uFEFF/, '').replace(/^WEBVTT[^\n]*\n/, '').split(/\r?\n/).filter(l => !/^\s*\d+\s*$/.test(l) && !/-->/.test(l) && !/^(NOTE|Kind:|Language:)/.test(l)).map(l => l.replace(/<v ([^>]+)>/g, '$1: ').replace(/<[^>]+>/g, '').trim()).filter(Boolean).join('\n');
/* Devuelve el texto o explica por qué no se puede leer */
async function leerArchivo(f) {
  if (/^(audio|video)\//.test(f.type) || /\.(mp3|m4a|wav|mp4|mov|ogg|webm)$/i.test(f.name)) { aviso('El audio no se puede pasar a texto aquí. Sube la transcripción que entrega Meet, Zoom o Teams.'); return; }
  if (/\.(pdf|doc|xlsx?|pptx?)$/i.test(f.name)) { aviso('Ese formato no se puede leer. Guárdalo como Word (.docx) o copia y pega el texto.'); return; }
  try {
    const t = /\.docx$/i.test(f.name) ? docxTexto(await zipLeer(await f.arrayBuffer(), 'word/document.xml')) : await f.text();
    const r = /\.(vtt|srt)$/i.test(f.name) ? sinTiempos(t) : /\.csv$/i.test(f.name) ? t.replace(/("(?:[^"]|"")*"|[^,;\n]*)[,;]/g, '$1\t') : t;
    if (!r.trim()) { aviso('El archivo no tiene texto.'); return; } return r.slice(0, 200000);
  } catch (e) { aviso('No se pudo leer el archivo. Copia y pega el texto.'); }
}
