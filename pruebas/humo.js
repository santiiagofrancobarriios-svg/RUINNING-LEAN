/* Recorre todas las vistas en tres anchos y dos temas. Uso: node pruebas/humo.js [carpeta de capturas] */
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const url = 'file://' + path.resolve(__dirname, '../index.html'), dir = process.argv[2];
const VISTAS = ['lienzo', 'modelos', 'deseabilidad', 'viabilidad', 'factibilidad', 'supuestos', 'ciclo', 'entrevistas', 'auditoria', 'versiones', 'presentacion'];
(async () => {
  const b = await chromium.launch(), errores = [];
  await Promise.all([[1440, 900, 'light'], [1440, 900, 'dark'], [720, 900, 'light'], [375, 800, 'light']].map(async ([w, h, tema]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema }), p = await c.newPage();
    p.on('pageerror', e => errores.push(w + ' ' + e.message));
    const act = (n, x = '') => p.click(`[data-act=${n}]${x}`), foto = n => dir && p.screenshot({ path: `${dir}/${w}-${tema}-${n}.png`, fullPage: true });
    await p.goto(url); await p.waitForSelector('.arranque'); await foto('vacio');
    await act('ejemplo'); await p.waitForFunction(() => M().nombre.startsWith('Ejemplo'));

    if (w === 1440 && tema === 'light') {
      /* Escribir, deshacer, guardar y recargar */
      await p.fill('#f-m-b-b2-p1', 'Texto <b>nuevo</b>'); await p.keyboard.press('Tab');
      await act('deshacer'); assert.match(await p.inputValue('#f-m-b-b2-p1'), /renders/);
      await p.fill('#f-m-b-b2-p2', 'Se conserva'); await p.fill('#f-m-b-b7-burn', '4.500'); await p.waitForTimeout(900); await p.reload(); await p.waitForSelector('.hoja');
      assert.equal(await p.inputValue('#f-m-b-b2-p2'), 'Se conserva'); assert.equal(await p.evaluate(() => M().b.b7.burn), 4500);
      assert.equal((await p.textContent('#pista')).trim(), '4 meses');
      await act('version'); await act('guardarVersion'); await p.fill('#f-m-b-b2-p2', '<img src=x onerror=alert(1)>');
      const blob = await p.evaluate(async () => { const x = await dibujarHoja(M()); return Array.from(new Uint8Array(await x.arrayBuffer())); });
      if (dir) require('fs').writeFileSync(dir + '/hoja.png', Buffer.from(blob));
      /* Los números de la guía de viabilidad y la de factibilidad */
      const r = await p.evaluate(() => { const m = nuevoModelo('t', { b: { b6: { pre: 500, uni: 'por mes' } }, via: { meta: 1e7, vida: 48, conv: 1, rec: 20 } }); return [fermi(m), ruta(m)]; });
      assert.equal(Math.round(r[0].activos), 1667); assert.equal(Math.round(r[0].nuevos), 35);
      assert.ok(Math.abs(r[0].prospectos - 3500) < 50 && Math.abs(r[0].conRec - 2800) < 50);
      assert.deepEqual([r[1].a1, r[1].a2, r[1].a3, r[1].clientes, r[1].pruebas, r[1].contactos], [17, 167, 1667, 2, 20, 200]);
      assert.deepEqual(await p.evaluate(() => ['1.500.000', '0,5', '0.5', '1.500', '', 'x'].map(leerNum)), [1500000, .5, .5, 1500, '', '']);
    }
    for (const v of VISTAS) {
      await p.goto(url + '#' + v); await p.waitForTimeout(120);
      if (v === 'ciclo') {
        await act('abrirCiclo'); await p.fill('#f-c-fab-0', '200'); await p.fill('#f-c-fab-1', '20'); await p.fill('#f-c-fab-2', '12'); await act('restric', '[data-v="1"]');
        assert.match(await p.textContent('#sugr'), /activación/);
        await p.click('.cab [data-act=experimento]'); await p.fill('#f-x-acc', 'Mostrar el piloto a veinte estudios'); await p.fill('#f-x-res', 'cuatro anticipos pagados'); await foto('panel'); await act('guardarExp');
        assert.equal(await p.locator('.carta').count(), 1);
      }
      if (v === 'entrevistas') { await act('entrevista'); await p.fill('#f-x-quien', 'Socio director, arquitectura'); await p.fill('#f-x-f-empuje-dis', 'Perdió una licitación'); await foto('fuerzas'); await act('guardarEnt'); assert.equal(await p.locator('.carta').count(), 1); }
      if (v === 'auditoria') await act('sugerir');
      const x = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (x > 0) errores.push(`${w} ${v}: se sale ${x}px`);
      await foto(v);
    }
    await c.close();
  }));
  await b.close(); console.log(errores.length ? errores.join('\n') : 'Todo bien'); process.exit(errores.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
