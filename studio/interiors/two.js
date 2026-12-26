// two players in one building together, through the server's own live-position code: node studio/interiors/two.js <id> [floors to pad]   (after preview.py)
// needs the ws package (NODE_PATH). The pad puts dummy floors ahead of this building's in INDOOR_SLOTS, to try high slot numbers.
const { chromium } = require('playwright'), { WebSocketServer } = require('ws'), http = require('http'), fs = require('fs'), path = require('path');
const id = process.argv[2], PAD = +(process.argv[3] || 0), DIR = `/tmp/interiors/${id}/preview`, ROOT = path.resolve(__dirname, '../..'), sl = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? '  ok  ' : '  FAIL', m); };
(async () => {
  const mjs = `/tmp/interiors/${id}/worker.mjs`; fs.copyFileSync(ROOT + '/server/scavenge-worker.js', mjs); const { Room } = await import('file://' + mjs);
  const socks = new Set(), room = new Room({ getWebSockets: tag => [...socks].filter(w => !tag || w.tag === tag) }, {});
  let html = fs.readFileSync(DIR + '/index.html', 'utf8');
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/index.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(html); } const f = path.join(DIR, u); if (!f.startsWith(DIR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.json': 'application/json', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); }).listen(0, '127.0.0.1');
  const wss = new WebSocketServer({ server: srv }); await sl(100); const port = srv.address().port;
  wss.on('connection', (ws, req) => { const who = new URL(req.url, 'http://x').searchParams.get('s') || ''; let att = { n: who, st: 'look', x: 0, y: 0, h: 0 };
    const s = { tag: who, readyState: 1, send: m => ws.send(m), close: c => ws.close(c), serializeAttachment: a => { att = JSON.parse(JSON.stringify(a)); }, deserializeAttachment: () => att }; for (const w of [...socks]) if (who && w.tag === who) { socks.delete(w); w.close(4000); }      // one device per survivor, as the server does
    socks.add(s);
    ws.on('message', m => room.webSocketMessage(s, m.toString())); ws.on('close', () => { socks.delete(s); room.webSocketClose(s, 1000); }); s.send(JSON.stringify({ t: 'all', me: who, ...room.roster() })); });
  const swap = (a, b) => { if (!html.includes(a)) throw new Error('preview changed: ' + a); html = html.split(a).join(b); };
  swap("'?live=0'", `'?liveapi=ws://127.0.0.1:${port}'`); swap("q.d.name === 'Sam'", 'q.d.name === window.PVNAME');
  const floors = html.match(/const INDOOR_SLOTS = \[([^\]]*)\];/); const list = floors[1].split(',').map(s => s.trim().slice(1, -1));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader'] }); let mine;
  const open = async name => { const c = await b.newContext({ viewport: { width: 800, height: 600 } }), p = await c.newPage(); await p.addInitScript(n => { window.PVNAME = n; }, name); p.on('pageerror', e => ok(false, 'page error: ' + e.message)); await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForFunction(() => typeof MB !== 'undefined' && MB.on && MB.oak && MB.fade < .1, null, { timeout: 90000 });
    await p.evaluate(n => { setInterval(() => { if (!PLAY.down) PLAY.hp = PLAY.max; PLAY.grace = performance.now() + 1e5; }, 16); ACCT.me = n; ACCT.key = 'test'; liveDrop(); liveConnect(); }, name); return p; };
  if (PAD) { const own = await (async () => { const m = html.slice(html.indexOf('\nconst INDOOR = {')).match(new RegExp(`\\n  ${id}: \\{[\\s\\S]*?floors: \\[([^\\]]*)\\]`)); return m[1].split(',').map(s => s.trim().slice(1, -1)); })(); const rest = list.filter(f => !own.includes(f)); swap(floors[0], 'const INDOOR_SLOTS = [' + [...rest, ...Array.from({ length: PAD }, (_, i) => 'pad' + i), ...own].map(f => `'${f}'`).join(', ') + '];'); }
  const A = await open('Sam'), B = await open('Mateen');
  mine = await A.evaluate(id => ({ floors: INDOOR[id].floors, slots: INDOOR[id].floors.map(f => INDOOR_SLOTS.indexOf(f)) }), id); console.log('floors', mine.floors.join(' '), 'in slots', mine.slots.join(' '));
  const go = (p, f, dx) => p.evaluate(([id, f, dx]) => { if (MB.map !== f) { HS.floors[MB.map] = MB.dead; MB.map = HS.map = f; MB.dead = HS.floors[f]; HS.f = null; } const [x, y] = INDOOR[id].from[f]; Object.assign(MB.me, { x: x + dx, y }); MB.cam = [x, y]; }, [id, f, dx]);
  const sees = (p, who) => p.evaluate(n => { const o = NET.others.get(n), q = o && mbRel(o); return q ? { x: q.x, y: q.y } : null; }, who);
  const at = p => p.evaluate(() => ({ x: MB.me.x, y: MB.me.y }));
  for (const f of mine.floors) {
    await go(A, f, -6); await go(B, f, 6); await sl(5000);
    for (const [p, q, n] of [[A, B, 'Mateen'], [B, A, 'Sam']]) { const s = await sees(p, n), t = await at(q); ok(s && Math.hypot(s.x - t.x, s.y - t.y) < 4, `${f}: ${n} is seen where they are ${JSON.stringify([s, t])}`); }
    const read = p => p.evaluate(() => ({ mode: SHARE.mode, dead: (SHARE.mode === 'guest' ? [...SHARE.ghosts.values()] : MB.dead).filter(z => !z.dying).map(z => [SHARE.mode === 'guest' ? z.rid : z.id, z.x, z.y]) }));
    const [a, c] = await Promise.all([read(A), read(B)]); const h = a.mode === 'host' ? a : c, g = a.mode === 'host' ? c : a, H = new Map(h.dead.map(z => [z[0], z]));
    const far = g.dead.filter(z => !H.has(z[0]) || Math.hypot(H.get(z[0])[1] - z[1], H.get(z[0])[2] - z[2]) > 14);
    ok(h.mode === 'host' && g.mode === 'guest' && g.dead.length >= Math.min(8, h.dead.length) && !far.length, `${f}: both see the same dead (${a.mode}/${c.mode}, ${h.dead.length} run, ${g.dead.length} seen, ${far.length} out of place)`);
  }
  if (mine.floors.length > 1) { await go(A, mine.floors[0], 0); await go(B, mine.floors[1], 0); await sl(1500); ok(!(await sees(A, 'Mateen')) && !(await sees(B, 'Sam')), 'on different floors neither is drawn'); }
  await b.close(); wss.close(); srv.close(); console.log(bad ? `${bad} to fix` : 'ALL OK'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.split('\n')[0]); process.exit(1); });
