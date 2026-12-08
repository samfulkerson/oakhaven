// Oakhaven scavenging server (a Cloudflare Worker with one KV namespace bound as SCAV).
//
// Followers playing as a survivor on surviveoakhaven.com can search spots around town and carry what they find back to
// the laundromat. This worker decides what each search turns up, and keeps the day's tally so it can't unbalance the game:
//   - each survivor gets RUNS_PER_SURVIVOR counted runs per game day
//   - the whole camp can bring in at most CAMP_CAP of each item per game day; past that, finds stop counting
// The nightly script reads GET /totals?day=N when it closes day N and adds it to the stockpile.
//
// A run in progress lives in a signed token the browser holds (nothing is written until the haul is dropped off), so the
// free KV write allowance only gets one write per finished run. The signing key is made by the worker itself on first use
// and kept in KV: nobody ever has to copy or paste it.

// ---- the knobs: change these numbers to rebalance (then Save and deploy in the Cloudflare dashboard)
const RUNS_PER_SURVIVOR = 3;
const CAMP_CAP = { Food: 15, Water: 10, Ammo: 20, Medicine: 3, Scrap: 10 };
const SEARCHES_PER_RUN = 8;           // buildings one trip can search (the game also sends you home once you're carrying 3 finds)
const SEARCH_GAP_MS = 2500;           // a search takes a couple of seconds; faster than this isn't a person playing
const MIN_RUN_MS = 20000;             // out the gate, somewhere, and back
const RUN_TTL_MS = 45 * 60 * 1000;    // an abandoned run expires
// what a search turns up, by kind of spot: [item, min, max, weight]; 'none' = nothing there
const LOOT = {
  crate: [['none', 0, 0, 20], ['Food', 1, 2, 25], ['Water', 1, 2, 20], ['Scrap', 1, 2, 20], ['Ammo', 2, 4, 15]],
  shelf: [['none', 0, 0, 15], ['Food', 1, 3, 40], ['Water', 1, 2, 30], ['Medicine', 1, 1, 10], ['Scrap', 1, 1, 5]],
  med:   [['none', 0, 0, 25], ['Medicine', 1, 1, 35], ['Water', 1, 1, 25], ['Food', 1, 1, 15]],
};
// rare finds: a real piece of gear that goes on the finder's card at the nightly (a couple a day across the whole camp)
const RARE_P = 0.025, RARE_PER_DAY = 2;
const GEAR = [
  [{ kind: 'weapon', name: 'Crowbar', icon: 'club' }, 30], [{ kind: 'weapon', name: 'Machete', icon: 'blade' }, 20],
  [{ kind: 'weapon', name: 'Fire axe', icon: 'axe' }, 15], [{ kind: 'weapon', name: 'Boat hook', icon: 'hook' }, 10],
  [{ kind: 'armor', name: 'Kevlar vest', icon: 'vest' }, 10], [{ kind: 'weapon', name: 'Revolver', icon: 'pistol' }, 10],
  [{ kind: 'weapon', name: 'Hunting rifle', icon: 'rifle' }, 5],
];
// the townspeople's notes in the places only scavengers search (data.json notes with scav: true): one a day, camp-wide
const NOTE_P = 0.35, NOTES_PER_DAY = 1;
const SITE = 'https://surviveoakhaven.com';
const ORIGINS = [SITE, 'https://www.surviveoakhaven.com', 'https://samfulkerson.github.io'];

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin) ? origin : SITE,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    try {
      const url = new URL(req.url), path = url.pathname.replace(/\/+$/, '') || '/';
      const game = await gameData(env);
      if (req.method === 'GET' && path === '/totals') {          // for the nightly script
        const day = +url.searchParams.get('day') || game.day;
        const t = await tally(env, day);
        return json({ day, totals: t.camp, cap: capOf(game), runs: t.log });
      }
      if (req.method === 'GET' && path === '/status') {
        const who = url.searchParams.get('s') || '', t = await tally(env, game.day);
        return json({ day: game.day, runsLeft: Math.max(0, RUNS_PER_SURVIVOR - (t.per[who] || 0)), runsPerDay: RUNS_PER_SURVIVOR, camp: t.camp, cap: capOf(game), full: campFull(t.camp, capOf(game)) });
      }
      if (req.method !== 'POST') return json({ error: 'not found' }, 404);
      const body = await req.json().catch(() => ({})), key = await signingKey(env);
      if (path === '/start') {
        const who = String(body.survivor || '');
        if (!game.names.has(who)) return json({ error: 'unknown survivor' }, 400);
        const t = await tally(env, game.day);
        if ((t.per[who] || 0) >= RUNS_PER_SURVIVOR) return json({ counted: false, why: 'runs', runsLeft: 0 });
        if (campFull(t.camp, capOf(game))) return json({ counted: false, why: 'full' });
        const run = { w: who, d: game.day, t0: Date.now(), last: 0, s: [], f: [], id: crypto.randomUUID().slice(0, 8) };
        return json({ counted: true, token: await sign(key, run), runsLeft: RUNS_PER_SURVIVOR - (t.per[who] || 0) });
      }
      const run = await verify(key, body.token);
      if (!run || Date.now() - run.t0 > RUN_TTL_MS) return json({ error: 'run expired' }, 400);
      if (path === '/search') {
        const spot = String(body.spot || '').slice(0, 40), kind = LOOT[body.kind] ? body.kind : 'crate';
        if (run.s.includes(spot)) return json({ error: 'already searched' }, 400);
        if (run.s.length >= SEARCHES_PER_RUN) return json({ full: true, token: body.token });
        if (Date.now() - run.last < SEARCH_GAP_MS) return json({ error: 'too fast' }, 429);
        run.s.push(spot); run.last = Date.now(); run.g = run.g || []; const t = await tally(env, game.day);
        const [item, lo, hi] = roll(LOOT[kind]), amt = item === 'none' ? 0 : lo + Math.floor(Math.random() * (hi - lo + 1));
        if (amt) run.f.push([item, amt]);
        let gear = null, note = null;
        if (!run.g.length && (t.gear || 0) < RARE_PER_DAY && Math.random() < RARE_P) { gear = { ...roll(GEAR.map(([g, w]) => [g, 0, 0, w]))[0], at: spot.replace(/^p:/, '') }; run.g.push(gear); }
        const dest = spot.replace(/^p:/, ''), nid = game.notes[dest];
        if (nid && !run.n && !(t.notes || []).includes(nid) && (t.notes || []).length < NOTES_PER_DAY && Math.random() < NOTE_P) { run.n = nid; note = { what: game.noteWhat[dest] }; }
        return json({ item: amt ? item : null, amt, gear, note, token: await sign(key, run), left: SEARCHES_PER_RUN - run.s.length });
      }
      if (path === '/finish') {
        if (Date.now() - run.t0 < MIN_RUN_MS) return json({ error: 'too quick' }, 400);
        const day = game.day, t = await tally(env, day);
        if (t.done.includes(run.id)) return json({ error: 'already counted' }, 400);
        if ((t.per[run.w] || 0) >= RUNS_PER_SURVIVOR) return json({ counted: false, why: 'runs', credited: {} });
        const credited = {}, cap = capOf(game);
        for (const [item, amt] of run.f) {                    // whatever still fits under the camp's daily cap
          const room = (cap[item] || 0) - (t.camp[item] || 0), got = Math.max(0, Math.min(room, amt));
          if (got) { t.camp[item] = (t.camp[item] || 0) + got; credited[item] = (credited[item] || 0) + got; }
        }
        t.per[run.w] = (t.per[run.w] || 0) + 1; t.done.push(run.id); if (t.done.length > 400) t.done.splice(0, 200);
        const gear = (run.g || []).filter(() => (t.gear || 0) < RARE_PER_DAY + 1);
        if (gear.length) t.gear = (t.gear || 0) + gear.length;
        const note = run.n && !(t.notes || []).includes(run.n) ? run.n : null;
        if (note) (t.notes = t.notes || []).push(note);
        t.log.push({ who: run.w, got: credited, at: Date.now(), ...(gear.length ? { gear } : {}), ...(note ? { note } : {}) }); if (t.log.length > 300) t.log.shift();
        await env.SCAV.put('day:' + day, JSON.stringify(t), { expirationTtl: 60 * 60 * 24 * 21 });
        return json({ counted: true, credited, gear, note, camp: t.camp, cap, full: campFull(t.camp, cap), runsLeft: Math.max(0, RUNS_PER_SURVIVOR - t.per[run.w]) });
      }
      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: 'server', detail: String(e && e.message || e).slice(0, 200) }, 500);
    }
  },
};

const campFull = (camp, cap) => Object.keys(cap).every(k => (camp[k] || 0) >= cap[k]);
// the scavengers' board (150-follower milestone) lets the camp take in half as much again each day
const capOf = game => game.board ? Object.fromEntries(Object.entries(CAMP_CAP).map(([k, v]) => [k, Math.round(v * 1.5)])) : CAMP_CAP;
function roll(table) {
  let r = Math.random() * table.reduce((s, x) => s + x[3], 0);
  for (const row of table) if ((r -= row[3]) < 0) return row;
  return table[0];
}
async function tally(env, day) {
  const t = await env.SCAV.get('day:' + day, 'json');
  return { camp: {}, per: {}, done: [], log: [], ...(t || {}) };
}
// the current game day and who's alive, read from the site itself (cached for a minute)
let GAME = null;
async function gameData(env) {
  if (GAME && Date.now() - GAME.at < 60000) return GAME;
  const r = await fetch(SITE + '/data.json', { cf: { cacheTtl: 60 } });
  const d = await r.json();
  const names = new Set((d.survivors || []).filter(s => s.status !== 'dead' && s.status !== 'away' && (s.joined || 1) <= d.day).map(s => s.name));
  const notes = {}, noteWhat = {};
  for (const n of d.notes || []) if (n.scav && !n.found_day && n.dest) { notes[n.dest] = n.id; noteWhat[n.dest] = n.what; }
  GAME = { day: d.day, names, notes, noteWhat, board: (d.features || []).some(f => f.id === 'board'), at: Date.now() };
  return GAME;
}
// ---- signed run tokens (HMAC-SHA256); the key is generated once and kept in KV
let KEY = null;
async function signingKey(env) {
  if (KEY) return KEY;
  let raw = await env.SCAV.get('signing-key');
  if (!raw) { raw = b64(crypto.getRandomValues(new Uint8Array(32))); await env.SCAV.put('signing-key', raw); }
  KEY = await crypto.subtle.importKey('raw', unb64(raw), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  return KEY;
}
async function sign(key, obj) {
  const body = b64(new TextEncoder().encode(JSON.stringify(obj)));
  const mac = b64(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body))));
  return body + '.' + mac;
}
async function verify(key, token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [body, mac] = token.split('.');
  const ok = await crypto.subtle.verify('HMAC', key, unb64(mac), new TextEncoder().encode(body)).catch(() => false);
  return ok ? JSON.parse(new TextDecoder().decode(unb64(body))) : null;
}
function b64(bytes) { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
