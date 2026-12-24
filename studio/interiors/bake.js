// draws a building on the game's own page and writes each floor's picture, atlas and grid. Run by build.py: node bake.js <building.js with the kit in it> <page url> <out folder>
const { chromium } = require('playwright'), fs = require('fs'), [, , SRC, URL_, OUT] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await p.goto(URL_ + '/index.html?live=0&season=winter'); await p.waitForFunction(() => typeof mk === 'function' && typeof hash2 === 'function' && typeof shadeHex === 'function', null, { timeout: 60000 });
  await p.evaluate(fs.readFileSync(SRC, 'utf8') + ';0');
  const B = await p.evaluate(() => ({ id: BUILDING.id, W: BUILDING.W, H: BUILDING.H, floors: BUILDING.floors, from: BUILDING.from, say: BUILDING.say })); fs.writeFileSync(OUT + '/building.json', JSON.stringify(B));
  for (let i = 0; i < B.floors.length; i++) {
    const r = await p.evaluate(i => {
      const M = BUILDING.draw(i), im = M.cars.map(q => q.c), pos = [], W = 1024; let X = 0, Y = 0, rh = 0;
      for (const k of im.map((_, k) => k).sort((a, b) => im[b].height - im[a].height)) { const c = im[k]; if (X + c.width > W) { X = 0; Y += rh + 1; rh = 0; } pos[k] = [X, Y, c.width, c.height, 0, c.height]; X += c.width + 1; rh = Math.max(rh, c.height); }
      const [ac, ag] = mk(W, Y + rh + 1); im.forEach((c, k) => ag.drawImage(c, pos[k][0], pos[k][1])); const objs = M.cars.map((q, k) => [k, q.x, q.by, ...(q.tag ? [1, q.tag] : [])]);
      const cw = M.W / 4, ch = M.H / 4, g = new Uint8Array(cw * ch), hit = (x, y) => { if (x < 5 || y < 12 || x > M.W - 5 || y > M.H - 3) return 1; for (const q of M.sol) if (x > q[0] - 2.5 && x < q[0] + q[2] + 2.5 && y > q[1] - 1 && y < q[1] + q[3] + 2) return 1; for (const c of M.cols) if ((x - c[0]) ** 2 + ((y - c[1]) * 1.25) ** 2 < (c[2] + 1.6) ** 2) return 1; return 0; };
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) g[y * cw + x] = hit(x * 4 + 2, y * 4 + 2); let bits = ''; for (let k = 0; k < g.length; k += 8) { let v = 0; for (let n = 0; n < 8; n++) v |= g[k + n] << n; bits += String.fromCharCode(v); }
      return { base: M.c.toDataURL(), atlas: ac.toDataURL(), J: { W: M.W, H: M.H, pos, objs, lights: M.lights, glow: M.glow, smoke: M.smoke, places: M.places, sites: M.sites, walls: M.walls, doors: M.doors, grid: btoa(bits) } };
    }, i);
    for (const k of ['base', 'atlas']) fs.writeFileSync(`${OUT}/${B.floors[i]}_${k}.png`, Buffer.from(r[k].split(',')[1], 'base64')); fs.writeFileSync(`${OUT}/${B.floors[i]}.json`, JSON.stringify(r.J));
  }
  await b.close();
})().catch(e => { console.log('BAKE FAILED', e.message.split('\n')[0]); process.exit(1); });
