// Rooktest: opent de app (laptop en telefoon), loopt alle schermen in beide vakken langs en faalt bij een scriptfout.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const URL = 'file://' + path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.html');
const b = await chromium.launch(); let fout = 0;
async function test(naam, opts, fn) {
  const p = await (await b.newContext(opts)).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL + (opts.volledig ? '?volledig=1' : '')); await p.waitForTimeout(2500);
  const r = await p.evaluate(fn).catch((e) => 'FOUT: ' + e.message);
  const ok = !errs.length && !String(r).startsWith('FOUT');
  console.log((ok ? 'OK   ' : 'FOUT ') + naam + ' · ' + JSON.stringify(r) + (errs.length ? ' · ' + errs.join(' | ') : ''));
  if (!ok) fout++;
}
const alleSchermen = async () => { try { tourClose() } catch (e) {}
  const w = (ms) => new Promise((r) => setTimeout(r, ms)); let n = 0;
  for (const vak of ['mc', 'ant']) { setVak(vak); for (const v of Object.values(GROUPS).flat()) { if (v === 'ins') continue; go(v); await w(60); n++ } }
  AGV.view = 'maand'; renderAgenda(); AGV.view = '4w'; renderAgenda(); return n + ' schermen' };
await test('laptop: alle schermen', { viewport: { width: 1440, height: 900 } }, alleSchermen);
await test('tablet: alle schermen', { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true }, alleSchermen);
await test('telefoon: Zakmodus', { viewport: { width: 384, height: 832 }, screen: { width: 384, height: 832 }, hasTouch: true, isMobile: true }, async () => {
  if (!window.ISZAK) return 'FOUT: geen Zakmodus'; for (const t of ['overzicht', 'vastleggen', 'opnemen', 'nikita', 'groep']) { ZT = t; zRender(); await new Promise((r) => setTimeout(r, 150)) } return '5 tabbladen' });
await b.close();
console.log(fout ? `${fout} test(s) mislukt` : 'Alle rooktests geslaagd');
process.exit(fout ? 1 : 0);
