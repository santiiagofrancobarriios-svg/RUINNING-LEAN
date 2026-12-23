/* Recorre la aplicación como una persona: desde cero hasta los experimentos, en cuatro pantallas. Uso: node pruebas/humo.js [carpeta de capturas] */
const { chromium } = require('playwright'), path = require('path'), assert = require('assert'), fs = require('fs'), zlib = require('zlib');
const url = 'file://' + path.resolve(__dirname, '../index.html'), dir = process.argv[2];
const PANT = [[1440, 900, 'light'], [1440, 900, 'dark'], [820, 1000, 'light'], [375, 800, 'light']];
const R12 = { seg: ['Paga: gerente de una firma mediana', 'Usa: jefe de operaciones'], pro: ['Nadie sabe en qué va cada proyecto', 'Todo depende de una persona'], alt: ['WhatsApp, correo y Excel'], ea: ['Firmas de 15 a 50 personas que perdieron un contrato'], pvu: ['Saber en qué va cada proyecto sin preguntarle a nadie'], hlc: ['Es como un tablero de vuelos, para proyectos'], sol: ['Un tablero por proyecto', 'Responsables con respaldo'], can: ['Para empezar: referidos', 'Para crecer: gremios'], ing: ['Precio: COP 2.000.000 al mes'], cos: ['Lanzar cuesta COP 12.000.000', 'Al mes gastamos COP 6.000.000'], met: ['Llegan: 20', 'Prueban: 8', 'Pagan: 3'], ven: ['La vamos a construir con datos de cada proyecto'] };
const CHARLA = 'Entrevistador: Cuénteme qué pasó.\nCliente: Llegamos a instalar y el equipo no era el pedido. Casi perdemos el contrato.\nCliente: Queríamos saber en qué iba cada compra.\nCliente: Miramos un programa y al final seguimos con Excel.\nCliente: Las primeras semanas nadie lo llenaba.\nCliente: Cada viernes alguien limpia la base a mano.\nCliente: Si perdemos otro contrato, cambiamos.';
/* Un .docx mínimo, comprimido como lo hace Word */
function docx(cuerpo) {
  const x = Buffer.from(`<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${cuerpo}</w:body></w:document>`), z = zlib.deflateRawSync(x), n = Buffer.from('word/document.xml'), l = Buffer.alloc(30), c = Buffer.alloc(46), e = Buffer.alloc(22);
  l.writeUInt32LE(0x04034b50); l.writeUInt16LE(8, 8); l.writeUInt32LE(z.length, 18); l.writeUInt32LE(x.length, 22); l.writeUInt16LE(n.length, 26);
  c.writeUInt32LE(0x02014b50); c.writeUInt16LE(8, 10); c.writeUInt32LE(z.length, 20); c.writeUInt32LE(x.length, 24); c.writeUInt16LE(n.length, 28);
  e.writeUInt32LE(0x06054b50); e.writeUInt16LE(1, 8); e.writeUInt16LE(1, 10); e.writeUInt32LE(46 + n.length, 12); e.writeUInt32LE(30 + n.length + z.length, 16); return Buffer.concat([l, n, z, c, n, e]);
}
const wp = t => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`, tc = (...l) => `<w:tc>${l.map(wp).join('')}</w:tc>`;
/* Imita lo que ofrece Claude al artefacto: base de datos y Google Sheets. Sin inteligencia artificial. */
const simulado = () => {
  const D = self.__db = {}, col = c => D[c] ||= {}; self.__pedidas = [];
  const db = { doc: p => { const [c, i] = p.split('/'); return { set: async d => { col(c)[i] = structuredClone(d); }, delete: async () => { delete col(c)[i]; } }; }, collection: c => ({ get: async () => ({ docs: Object.entries(col(c)).map(([id, d]) => ({ id, data: () => d })) }) }) };
  const mcp = { callTool: async () => ({ content: [{ type: 'text', text: JSON.stringify({ values: [['ID_Entrevista', 'Fecha', 'Sprint', 'Ciudad', 'Empresa_o_Alias', 'Sector', 'Alternativa_Existente_90d', 'PUSH_Evento_y_Disparador_Cambio', 'PUSH_Que_Esta_En_Juego', 'PULL_Resultado', 'INERCIA_Que', 'FRICCION_Ansiedades', 'Resultado_Real', 'Cita_Literal_Clave'], ['E-001', '2026-12-09', '1', 'Bogotá', 'X', 'Ingeniería', 'WhatsApp', 'Falló un pedido', 'Una sanción', 'Trazabilidad', 'No hay tiempo', 'Mal ambiente', 'Seguir con pilotos', '"No hay procesos"']] }) }] }) };
  self.claude = { use: async n => { self.__pedidas.push(n); return n === 'db' ? db : n === 'mcp' ? mcp : null; } };
};

(async () => {
  const b = await chromium.launch(), errores = [];
  const abrir = async (w, h, tema, ini) => { const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema }), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errores.push(w + ' ' + e.message)); if (ini) await p.addInitScript(ini); await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#nacer'); return p; };
  const revisar = async (p, n) => { const x = await p.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, document.getElementById('main').scrollWidth - document.getElementById('main').clientWidth)); if (x > 0) errores.push(`${n}: se sale ${x}px`); };
  const toma = (p, n) => dir && p.screenshot({ path: `${dir}/${n}.png` });
  const acto = p => (a, x = '') => p.locator(`[data-act=${a}]${x}`).first().click();
  const poblar = p => p.evaluate(([r, t]) => { const m = M(); m.nombre = 'Línea de procesos'; for (const k in r) m.c[k] = r[k].map(nota); m.via = { precio: 2000000, mon: 'COP', cobros: 12, meta: 2400000000, vida: 24, conv: 5, capac: 60 }; for (const [i, d] of DIMS.entries()) if (i < 6) m.dim[d.k] = { r: { 0: 'si', 1: i === 2 ? 'no' : 'ns', 2: 'si' } }; guardar('mod', m); guardar('ent', { id: 'e1', modelo: m.id, fecha: '2026-12-09', quien: 'Gerente, ingeniería', texto: t, conf: 'si', aprendi: 'Pierde el control entre la compra y la instalación', esc: { e1: '«Llegamos a instalar y el equipo no era el pedido.»', e2: '«Queríamos saber en qué iba cada compra.»', e3: '«Miramos un programa y al final seguimos con Excel.»' } }); }, [R12, CHARLA]);

  const pantallas = PANT.map(async ([w, h, tema]) => {
    const p = await abrir(w, h, tema), n = `${w}-${tema}`, act = acto(p); await revisar(p, n + ' bienvenida'); await toma(p, n + '-0bienvenida');
    await p.fill('#nombre', 'Línea de procesos'); await p.click('#nacer .btn'); await p.waitForSelector('#hojas'); await p.fill('#hojas textarea', 'Paga: gerente de una firma mediana'); await revisar(p, n + ' llenar'); await toma(p, n + '-1llenar');
    await p.goto(url + '#inicio'); await toma(p, n + '-1inicio'); await poblar(p);
    for (const v of ['inicio', 'lienzo', 'traer', 'revision', 'entrevistas', 'entrevista/e1', 'experimentos']) { await p.goto(url + '#' + v); await p.waitForTimeout(150); await revisar(p, n + ' ' + v); await toma(p, `${n}-2${v.split('/')[0]}`); }
    await p.goto(url + '#entrevista/e1'); await act('modoEnt', '[data-id=texto]'); await p.locator('#texto p').nth(5).click(); await p.waitForTimeout(80); await revisar(p, n + ' texto'); await toma(p, n + '-3texto');
    await p.goto(url + '#lienzo'); await act('modelos'); await p.waitForTimeout(260); await toma(p, n + '-3modelos'); await act('nueva'); assert.equal(await p.locator('#nacer').count(), 1);
  });

  const completo = async () => {
    const p = await abrir(1440, 900, 'light', simulado), act = acto(p);
    /* Paso 1: nombre y doce preguntas */
    assert.match(await p.textContent('h1'), /Empieza por tu Lean Canvas/); await p.fill('#nombre', 'DataLum'); await p.keyboard.press('Enter'); await p.waitForSelector('#hojas');
    const orden = await p.evaluate(() => ORDEN); assert.match(await p.textContent('.donde'), /1 de 12, Segmentos/);
    await act('seguir'); assert.match(await p.textContent('.donde'), /1 de 12/);
    for (const k of orden) { for (const [i, t] of R12[k].entries()) { if (i) await p.keyboard.press('Enter'); await p.locator('#hojas textarea').nth(i).fill(t); } if (k === 'pro') await toma(p, 'recorrido-problema'); await act('seguir'); }
    await p.waitForSelector('.grande'); assert.equal(await p.evaluate(() => llenas(M())), 12); assert.deepEqual(await p.evaluate(() => porAjustar(M())), []); await p.waitForTimeout(200); await toma(p, 'recorrido-lienzo');
    /* Las reglas de cada casilla avisan */
    await p.locator('#caja-seg textarea').first().fill('Todos'); assert.equal(await p.locator('#caja-seg .ajusta').isVisible(), true); await p.locator('#caja-seg textarea').first().fill('Paga: todos los sectores de obra'); assert.equal(await p.locator('#caja-seg .ajusta').isVisible(), false);
    await p.click('#caja-alt textarea'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Nada'); await p.click('#caja-pro h3'); assert.equal(await p.locator('#caja-alt .nota').count(), 2); await act('deshacer'); assert.equal(await p.locator('#caja-alt .nota').count(), 1);
    /* Paso 2: revisión */
    await act('aRevision'); for (const k of ['cla', 'des', 'via', 'fac', 'def', 'mom', 'mis']) { assert.match(await p.locator('.dims [aria-pressed=true]').getAttribute('data-id'), RegExp(k)); for (const i of [0, 1, 2]) await act('opcion', `[data-p="dim.${k}.r.${i}"][data-v=${k === 'via' && i === 1 ? 'no' : k === 'des' ? 'ns' : 'si'}]`); if (k !== 'mis') await act('dim', '.btn'); }
    assert.match(await p.textContent('h1'), /Empieza por viabilidad/); assert.equal(await p.evaluate(() => avance(M()).actual), 1);
    await act('dim', '[data-id=via]'); await p.selectOption('#f-m-via-mon', 'USD'); for (const [k, v] of Object.entries({ precio: '500', cobros: '12', meta: '10.000.000', vida: '48', conv: '1', rec: '20', capac: '600' })) await p.fill('#f-m-via-' + k, v);
    const t = await p.textContent('#fermi'); assert.match(t, /1\.667 clientes/); assert.match(t, /35 nuevos/); assert.match(t, /2\.778 prospectos/); assert.match(t, /4,6 veces/); assert.deepEqual(await p.evaluate(() => ruta(M())), [17, 167, 1667]);
    await act('opcion', '[data-p="dim.via.r.1"][data-v=si]'); assert.equal(await p.evaluate(() => avance(M()).actual), 2);
    /* Paso 3: subir una transcripción de Word, marcar frases y ver la historia */
    await p.goto(url + '#entrevistas'); await toma(p, 'recorrido-entrevistas-vacio');
    await p.setInputFiles('[data-archivo=entrevista]', { name: 'charla.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: docx(CHARLA.split('\n').map(wp).join('')) });
    await p.waitForSelector('#f-x-quien'); assert.equal(await p.inputValue('#f-x-texto'), CHARLA); await p.fill('#f-x-quien', 'Gerente, ingeniería'); await act('guardarEnt'); await p.waitForSelector('#texto');
    for (const [i, k] of ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'].entries()) { await p.locator('#texto p').nth(i + 1).click(); await p.waitForSelector(`.destinos [data-id=${k}]:enabled`); await act('aEscena', `[data-id=${k}]`); }
    assert.equal(await p.locator('mark').count(), 6);
    /* También se puede marcar solo una parte */
    await p.evaluate(() => { const n = document.querySelectorAll('#texto p')[0].firstChild, r = document.createRange(); r.setStart(n, 15); r.setEnd(n, 32); getSelection().removeAllRanges(); getSelection().addRange(r); marcarFrase(seleccion()); }); assert.match(await p.textContent('#cita'), /«Cuénteme qué pasó»/);
    await act('modoEnt', '[data-id=historia]'); assert.equal(await p.locator('.escena.vacia').count(), 0); await p.fill('#f-e-aprendi', 'Pierde el control entre la compra y la instalación'); await act('opcion', '[data-p=conf][data-v=si]'); await p.waitForTimeout(150); await toma(p, 'recorrido-historia');
    await act('alLienzo', '[data-id=e6]'); assert.equal(await p.evaluate(() => textos(M(), 'ea').length), 2);
    const png = f => p.evaluate(async f => Array.from(new Uint8Array(await (await (f ? dibujarHoja(M()) : dibujarHistoria(S.ent[entSel]))).arrayBuffer())), f); if (dir) { fs.writeFileSync(dir + '/hoja.png', Buffer.from(await png(1))); fs.writeFileSync(dir + '/historia.png', Buffer.from(await png(0))); } else await png(0);
    /* El registro de la firma entra una sola vez */
    await p.goto(url + '#entrevistas'); await act('hoja'); await p.waitForFunction(() => ent(M()).length === 2); await act('hoja'); await p.waitForTimeout(150); assert.equal(await p.evaluate(() => ent(M()).length), 2); assert.equal(await p.evaluate(() => hechas(ent(M()).find(e => e.cod))), 6);
    for (let i = 0; i < 4; i++) { await p.goto(url + '#entrevistas'); await act('nuevaEnt'); await p.fill('#f-x-quien', 'Cliente ' + i); await act('guardarEnt'); await p.waitForSelector('.historia'); await act('opcion', '[data-p=conf][data-v=si]'); }
    assert.equal(await p.evaluate(() => avance(M()).actual), 3); await p.goto(url + '#entrevistas'); await toma(p, 'recorrido-entrevistas');
    /* Paso 4 */
    await p.goto(url + '#experimentos'); for (const k of ['oferta', 'uso']) { await act('nuevoExp', `[data-id=${k}]`); await p.fill('#f-x-accion', 'Mostrar a diez firmas'); await p.fill('#f-x-criterio', 'Tres pagan'); await p.selectOption('#f-x-estado', 'Funcionó'); await act('guardarExp'); }
    await act('cicloNuevo'); assert.match(await p.textContent('.ciclo'), /Día 1 de 90/); await toma(p, 'recorrido-experimentos'); assert.equal(await p.evaluate(() => avance(M()).actual), -1); await p.goto(url + '#inicio'); await toma(p, 'recorrido-fin');
    /* Todo quedó guardado y nunca se pidió inteligencia artificial */
    await p.waitForTimeout(800); const d = await p.evaluate(() => [Object.values(__db.modelos).map(m => m.nombre), Object.keys(__db.entrevistas).length, Object.keys(__db.experimentos).length, __pedidas.includes('sample')]); assert.deepEqual(d, [['DataLum'], 6, 2, false]);
    /* Variante y borrado */
    await act('modelos'); await act('opcionesM'); await act('variante'); await p.waitForSelector('.grande'); assert.equal(await p.evaluate(() => modelos().length), 2); await act('modelos'); await act('opcionesM', '[aria-label*=variante]'); await act('borrarM'); await p.click('#preg-si'); assert.equal(await p.evaluate(() => modelos().length), 1);
  };

  const traer = async () => {
    const p = await abrir(1440, 900, 'light'), act = acto(p); await act('traer');
    /* La plantilla PL-RL-01 de la firma, con sus rótulos y casillas sin llenar */
    await p.fill('#traido', 'METADATOS DE CONTROL\nNombre: [____]\nBLOQUE 2: PROBLEMA\nEnumera de 1 a 3 problemas (máximo 3):\n1. [Problema 1]: Pierden trazabilidad____\n2. [Problema 2]: ______\nSubsección: Alternativas Existentes (Existing Alternatives)\n- Alternativa A: WhatsApp\n- Alternativa B: ____\nBLOQUE 3: PROPUESTA DE VALOR ÚNICA (UVP)\n¿Por qué tu producto es diferente?\nTitular Principal (Máximo 120 caracteres):\n“Orden sin preguntar”\nBLOQUE 5: CANALES (CHANNELS)\nCanal Directo Inicial (Para aprender):\nReferidos\nCONTROL DE CALIDAD DE LA INSTANTÁNEA\nCompletado en 20 minutos.');
    const c = await p.evaluate(() => interpretar(traido)); assert.deepEqual(c, { c: { pro: ['Pierden trazabilidad'], alt: ['Alternativa A: WhatsApp'], pvu: ['Orden sin preguntar'], can: ['Referidos'] }, suelto: [] });
    /* Una tabla copiada de una hoja y un Word con tabla */
    assert.deepEqual(await p.evaluate(() => interpretar('Problema\tSolución\tCanales\n"Uno\nDos"\tTablero\tFerias\nTres\t\t\nCostos: 5 millones\nSuelta').c), { pro: ['Uno', 'Dos', 'Tres'], sol: ['Tablero'], can: ['Ferias'], cos: ['5 millones', 'Suelta'] });
    await p.setInputFiles('[data-archivo=lienzo]', { name: 'lienzo.docx', mimeType: '', buffer: docx(wp('Idea sin título') + `<w:tbl><w:tr>${tc('Problema', 'Uno')}${tc('Solución', 'Tablero')}</w:tr></w:tbl>`) }); await p.waitForFunction(() => /Tablero/.test(document.getElementById('hallado').textContent));
    await p.selectOption('[data-suelto="0"]', 'hlc'); await toma(p, 'traer-lleno'); await act('pasar'); await p.waitForSelector('.grande'); assert.deepEqual(await p.evaluate(() => [textos(M(), 'pro'), textos(M(), 'sol'), textos(M(), 'hlc')]), [['Uno'], ['Tablero'], ['Idea sin título']]);
    await p.waitForTimeout(800); await p.reload(); await p.waitForSelector('.grande'); assert.equal(await p.evaluate(() => llenas(M())), 3);
    /* Dejar para después también termina el paso; el audio se explica */
    await act('llenar', '.btn'); while (await p.locator('#hojas').count()) await act('luego'); assert.equal(await p.evaluate(() => avance(M())[0].ok), true);
    assert.equal(await p.evaluate(() => sinTiempos('WEBVTT\n\n1\n00:00:01.000 --> 00:00:02.000\n<v Ana>Hola</v>')), 'Ana: Hola');
    await p.goto(url + '#entrevistas'); await p.setInputFiles('[data-archivo=entrevista]', { name: 'a.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('x') }); await p.waitForFunction(() => /audio no se puede/.test(document.getElementById('aviso').textContent));
  };

  const R = await Promise.allSettled([...pantallas, completo(), traer()]);
  R.forEach((r, i) => r.status === 'rejected' && errores.push(`tramo ${i}: ${String(r.reason.stack).slice(0, 700)}`));
  await b.close(); console.log(errores.length ? errores.join('\n') : 'Todo bien'); process.exit(errores.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
