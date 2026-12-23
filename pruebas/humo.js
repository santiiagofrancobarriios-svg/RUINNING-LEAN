/* Recorre la aplicación en cuatro pantallas, a mano y con Claude simulado. Uso: node pruebas/humo.js [carpeta de capturas] */
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const url = 'file://' + path.resolve(__dirname, '../index.html'), dir = process.argv[2];
const PANT = [[1440, 900, 'light'], [1440, 900, 'dark'], [720, 900, 'light'], [375, 800, 'light']];

/* Imita lo que ofrece Claude: base de datos en memoria y respuestas fijas por tipo de petición */
const simulado = () => {
  const D = self.__db = {}, col = c => D[c] ||= {};
  const db = { doc: p => { const [c, i] = p.split('/'); return { set: async d => { col(c)[i] = structuredClone(d); }, delete: async () => { delete col(c)[i]; } }; }, collection: c => ({ get: async () => ({ docs: Object.entries(col(c)).map(([id, d]) => ({ id, data: () => d })) }) }) };
  const json = async (p, o) => {
    if (/llena el lienzo/.test(p)) {
      const r = { nombre: 'Citas para barberías', seg: ['Barberías de barrio'], pro: ['Pierden citas por WhatsApp <b>x</b>', 'No recuerdan a los clientes'], alt: ['Cuaderno y WhatsApp'], ea: ['Barberías con tres sillas'], pvu: ['Llena tu agenda sin contestar mensajes'], hlc: [], sol: ['Agenda por enlace'], can: ['Visitas en persona'], ing: [], cos: [], met: ['Citas por semana'], ven: [], preguntas: [{ caja: 'ing', q: '¿Cuánto pierden por cada cita que falla?' }, { caja: 'nada', q: 'x' }] }, t = JSON.stringify(r);
      for (const n of [.3, .6, 1]) { await new Promise(s => setTimeout(s, 250)); if (o.signal.aborted) throw { code: 'cancelled' }; o.onText({ text: t.slice(0, t.length * n) }); }
      await new Promise(s => setTimeout(s, 150)); return r;
    }
    if (/siete dimensiones/.test(p)) return { dimensiones: Object.fromEntries(['cla', 'des', 'via', 'fac', 'def', 'mom', 'mis'].map((k, i) => [k, { estado: i === 2 ? 'rojo' : 'amarillo', porque: 'Falta comprobarlo.', sigue: 'Pregunta a cinco barberías.', cajas: ['ing'] }])), primero: 'via' };
    if (/Propón 3 notas/.test(p)) return ['Uno', 'Dos', 'Tres'];
    return { quien: 'Dueño de barbería', empuje: 'Perdió diez citas', tiron: 'Agenda llena', inercia: '', friccion: '', aprendi: 'Pierde citas los sábados', confirma: 'si' };
  };
  self.claude = { use: async n => n === 'db' ? db : n === 'sample' ? Object.assign(async () => ({ text: '' }), { json }) : null };
};

(async () => {
  const b = await chromium.launch(), errores = [];
  const abrir = async (w, h, tema, ini) => { const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema }), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errores.push(w + ' ' + e.message)); if (ini) await p.addInitScript(ini); await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#nacer'); return p; };
  const revisar = async (p, n) => { const x = await p.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, document.getElementById('main').scrollWidth - document.getElementById('main').clientWidth)); if (x > 0) errores.push(`${n}: se sale ${x}px`); };
  const toma = (p, n) => dir && p.screenshot({ path: `${dir}/${n}.png` });

  const pantallas = PANT.map(async ([w, h, tema]) => {
    const p = await abrir(w, h, tema), n = `${w}-${tema}`, act = (a, x = '') => p.locator(`[data-act=${a}]${x}`).first().click();
    await toma(p, n + '-0nacer'); await act('aLienzo'); await p.waitForSelector('#guiada'); await toma(p, n + '-1guiada'); await revisar(p, n + ' guiada');
    await p.goto(url + '#inicio'); await act('ejemplo'); await p.waitForSelector('.nota');
    for (const v of ['inicio', 'lienzo', 'prueba', 'evidencia', 'recorrido']) { await p.goto(url + '#' + v); await p.waitForTimeout(120); await revisar(p, n + ' ' + v); await toma(p, `${n}-2${v}`); }
    await p.goto(url + '#lienzo'); await act('ayuda'); await toma(p, n + '-3ayuda'); await p.keyboard.press('Escape');
    await p.goto(url + '#evidencia'); await act('nuevaEnt'); await toma(p, n + '-3conversacion');
  });

  const aMano = async () => {
    const p = await abrir(1440, 900, 'light'), act = (a, x = '') => p.locator(`[data-act=${a}]${x}`).first().click();
    /* Doce respuestas seguidas llenan el lienzo sin Claude */
    await p.fill('#idea', 'Agenda para barberías de barrio'); await p.click('#nacer .btn');
    for (let i = 0; i < 12; i++) { await p.fill('#resp', 'Respuesta ' + i); await p.keyboard.press('Enter'); }
    assert.equal(await p.locator('#guiada').count(), 0); assert.equal(await p.evaluate(() => llenas(M())), 12);
    /* Enter crea otra nota, vaciarla la quita, deshacer la devuelve */
    await p.click('#caja-pro textarea'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Segunda'); await p.click('#cuantas');
    assert.equal(await p.locator('#caja-pro .nota').count(), 2);
    await p.locator('#caja-pro textarea').nth(1).fill(''); await p.click('#cuantas'); assert.equal(await p.locator('#caja-pro .nota').count(), 1);
    await act('deshacer'); assert.equal(await p.locator('#caja-pro .nota').count(), 2);
    await p.waitForTimeout(800); await p.reload(); await p.waitForSelector('.nota'); assert.equal(await p.evaluate(() => llenas(M())), 12);
    /* Etapas: siete pruebas sin riesgo alto, cinco conversaciones, oferta y uso */
    await p.goto(url + '#prueba'); for (const k of ['cla', 'des', 'via', 'fac', 'def', 'mom', 'mis']) { await act('dim', `[data-id=${k}]`); await act('opcion', `[data-v=${k === 'via' ? 'rojo' : 'amarillo'}]`); }
    assert.equal(await p.evaluate(() => etapa(M())), 0); assert.match(await p.textContent('h1'), /viabilidad/);
    await act('dim', '[data-id=via]'); await p.selectOption('#f-m-via-mon', 'USD'); for (const [k, v] of Object.entries({ precio: '500', cobros: '12', meta: '10.000.000', vida: '48', conv: '1', rec: '20', capac: '600' })) await p.fill('#f-m-via-' + k, v);
    const t = await p.textContent('#fermi'); assert.match(t, /1\.667 clientes/); assert.match(t, /35 nuevos/); assert.match(t, /2\.778 prospectos/); assert.match(t, /4,6 veces/);
    assert.deepEqual(await p.evaluate(() => ruta(M())), [17, 167, 1667]);
    await act('opcion', '[data-v=amarillo]'); assert.equal(await p.evaluate(() => etapa(M())), 1);
    await p.goto(url + '#evidencia');
    for (let i = 0; i < 5; i++) { await act('nuevaEnt'); await p.fill('#f-x-quien', 'Dueño ' + i); await act('opcion', '[data-p=conf][data-v=si]'); await act('guardarEnt'); }
    assert.equal(await p.evaluate(() => etapa(M())), 2);
    for (const k of ['oferta', 'uso']) { await act('nuevoExp'); if (k === 'uso') await act('opcion', '[data-p=tipo][data-v=uso]'); await p.fill('#f-x-accion', 'Mostrar ' + k); await p.fill('#f-x-criterio', 'Tres pagan'); await p.selectOption('#f-x-estado', 'Funcionó'); await act('guardarExp'); }
    assert.equal(await p.evaluate(() => etapa(M())), 4); await act('cicloNuevo'); assert.match(await p.textContent('.ciclo'), /Día 1 de 90/); await toma(p, 'mano-evidencia');
    await p.goto(url + '#recorrido'); await act('variante'); await p.goto(url + '#recorrido'); assert.equal(await p.locator('.carril article').count(), 2); await toma(p, 'mano-recorrido');
    await act('opcionesM'); await act('borrarM'); await p.click('#preg-si'); assert.equal(await p.locator('.carril article').count(), 1);
    /* El formato anterior se convierte sin perder texto */
    const c = await p.evaluate(() => { const m = { b: { b2: { p1: 'Uno', alt: 'Excel' }, b6: { pre: 80, mon: 'USD', uni: 'por mes' }, b9: { txt: 'V' } } }; convertir(m); return [m.c.pro[0].t, m.c.alt[0].t, m.c.ing[0].t, m.via.precio, m.b === undefined]; });
    assert.deepEqual(c, ['Uno', 'Excel', 'USD 80 por mes', 80, true]);
    const png = await p.evaluate(async () => Array.from(new Uint8Array(await (await dibujarHoja(nuevoModelo('', EJEMPLO))).arrayBuffer()))); if (dir) require('fs').writeFileSync(dir + '/hoja.png', Buffer.from(png));
  };

  const conClaude = async () => {
    const p = await abrir(1440, 900, 'light', simulado), act = (a, x = '') => p.locator(`[data-act=${a}]${x}`).first().click();
    await p.waitForFunction(() => document.body.classList.contains('con-ia')); await p.fill('#idea', 'Agenda por enlace para barberías de barrio'); await p.click('#nacer .btn');
    await p.waitForSelector('.nota.nueva'); await toma(p, 'claude-llenando'); await p.waitForFunction(() => !enCurso && llenas(M()) === 8);
    assert.equal(await p.inputValue('#caja-pro textarea >> nth=0'), 'Pierden citas por WhatsApp <b>x</b>'); assert.match(await p.textContent('#guiada'), /cada cita que falla/); await toma(p, 'claude-lienzo');
    await act('aPrueba'); await p.waitForFunction(() => evaluadas(M()) === 7); await p.waitForFunction(() => /viabilidad/.test(document.querySelector('h1').textContent)); await toma(p, 'claude-prueba');
    await p.goto(url + '#lienzo'); await act('ayuda', '[data-id=ven]'); await act('sugerir'); await p.click('.sug button'); await p.keyboard.press('Escape'); assert.equal(await p.inputValue('#caja-ven textarea'), 'Uno');
    await p.goto(url + '#evidencia'); await act('nuevaEnt'); await p.fill('#f-x-notas', 'Hablamos de cómo maneja las citas. '.repeat(5)); await act('resumir'); await p.waitForFunction(() => borrador?.conf === 'si'); await act('guardarEnt');
    await p.waitForTimeout(800); const d = await p.evaluate(() => [Object.values(__db.modelos)[0].nombre, Object.values(__db.entrevistas).length]); assert.deepEqual(d, ['Citas para barberías', 1]);
  };

  /* Quien ya tenía guardado el ejemplo del formato anterior */
  const anterior = async () => {
    const p = await abrir(1440, 900, 'light', `(${simulado})(); __db.modelos = { mv: { id: 'mv', nombre: 'Ejemplo: viejo', b: { b2: { p1: 'Uno' } } } };`);
    assert.equal(await p.locator('#nacer').count(), 1); await p.click('[data-act=ideas]'); await p.click('[data-act=elegir][data-id=mv]'); await p.goto(url + '#lienzo'); assert.equal(await p.inputValue('#caja-pro textarea'), 'Uno');
  };

  const R = await Promise.allSettled([...pantallas, aMano(), conClaude(), anterior()]);
  R.forEach((r, i) => r.status === 'rejected' && errores.push(`tramo ${i}: ${String(r.reason.stack).slice(0, 700)}`));
  await b.close(); console.log(errores.length ? errores.join('\n') : 'Todo bien'); process.exit(errores.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
