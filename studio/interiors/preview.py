#!/usr/bin/env python3
"""Make a page Sam can play in: the real game, starting inside one building, with a stand-in for the server (nothing is saved).

  python3 studio/interiors/preview.py hospital "Mercy Hospital walk-through"

Writes /tmp/interiors/<id>/preview/ (index.html, data.json, inside/, sfx/). Look at it with test.js, then make it an artifact from those files.
--site=DIR uses another copy of the site; --worker=FILE another copy of the server."""
import re,shutil,json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); opt=lambda k,d:next((a.split('=',1)[1] for a in sys.argv if a.startswith(f'--{k}=')),d); pos=[a for a in sys.argv[1:] if not a.startswith('--')]
if not pos: sys.exit(__doc__)
IDS=pos[0].split(','); B=IDS[0]; TITLE=pos[1] if len(pos)>1 else B.title()+' walk-through'; S=opt('site',ROOT)+'/'; O=f'/tmp/interiors/{B}/preview/'
s=open(S+'index.html').read(); w=open(opt('worker',S+'server/scavenge-worker.js')).read()
def cut(a,b): i=w.index(a); return w[i:w.index(b,i)]
loot=cut('const LOOT = {','\n};')+'\n};'; inside=cut('const INSIDE = {','\nconst PICK_INSIDE')
s=s.replace('location.search',"'?live=0'")
s=re.sub(r'<title>.*?</title>',f'<title>{TITLE}</title>\n<meta name="claude:search" content="A playable preview of {TITLE.replace(" walk-through","")} in the pixel zombie game Oakhaven. Walk through the rooms, search the cabinets and fight what is in there. Buttons switch between day and night or start again.">',s,count=1,flags=re.S)
head='''<script>
// preview only: a stand-in for the game's server, so searches roll the real tables but nothing is saved
{ '''+loot+'\n'+inside+'''
  window.INSIDE_TABLE = INSIDE; const real = window.fetch.bind(window), keys = new Set();
  const roll = t => { let x = Math.random() * t.reduce((a, q) => a + q[3], 0); for (const q of t) if ((x -= q[3]) < 0) return q; return t[0]; };
  window.fetch = async (u, o) => { u = String(u && u.url || u); if (!/oakhaven-scav/.test(u)) return real(u, o);
    const p = new URL(u).pathname, b = o && o.body ? JSON.parse(o.body) : {}, J = r => new Response(JSON.stringify(r), { headers: { 'Content-Type': 'application/json' } });
    if (p === '/start') return J({ counted: true, token: 'preview', runsLeft: 3, keys: [...keys] });
    if (p === '/putdown') return J({ ok: true, token: 'preview' });
    if (p === '/search') { await new Promise(z => setTimeout(z, 250)); const m = /^i:(\\w+):(\\w+)$/.exec(b.spot || ''), k = m && INSIDE[m[1]] && INSIDE[m[1]][m[2]]; const [it, lo, hi] = roll(LOOT[k ? k[0] : 'crate']); if (m && m[2] === 'card') keys.add(m[1]); const amt = it === 'none' ? 0 : lo + Math.floor(Math.random() * (hi - lo + 1)); return J({ item: amt ? it : null, amt, card: m && m[2] === 'card' ? 1 : 0, picked: 0, token: 'preview' }); }
    if (p === '/finish') return J({ counted: true, credited: {}, cached: {}, camp: {}, cache: {}, runsLeft: 3 });
    return J({ error: 'preview' }); };
}
</script>
'''
s=re.sub(r'^\s*<!doctype html>','',s,flags=re.I); i=s.index('<title>'); s='<!DOCTYPE html>\n'+s[:i]+head+s[i:]
NAMES={i:(re.search(r"\n  "+i+r": \{\s*name: [\"']([^\"']*)[\"']",s) or [0,i])[1] for i in IDS}
NAMES={k:re.sub(r'\\u([0-9a-fA-F]{4})',lambda m:chr(int(m[1],16)),v) for k,v in NAMES.items()}
tail='''<style>#pvB{position:fixed;z-index:90;left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;gap:6px;white-space:nowrap}#pvB button{min-height:40px;padding:0 14px;border:1px solid #6a5a34;border-radius:6px;background:rgba(16,14,10,.88);color:#f0e4c4;font:600 13px/1 system-ui,sans-serif;cursor:pointer}#pvB button[aria-pressed=true]{background:#e0b44a;color:#1a140a}@media(max-width:600px){#pvB{top:auto;bottom:calc(6px + env(safe-area-inset-bottom,0px))}#pvB button{min-height:36px;padding:0 8px;font-size:11px}}.site-header,#pvHide{display:none}#pv{position:fixed;z-index:90;left:50%;bottom:calc(8px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;gap:6px}#pv button{min-height:40px;padding:0 14px;border:1px solid #6a5a34;border-radius:6px;background:rgba(16,14,10,.88);color:#f0e4c4;font:600 13px/1 system-ui,sans-serif;cursor:pointer}#pv button[aria-pressed=true]{background:#e0b44a;color:#1a140a}#pv button:focus-visible{outline:2px solid #ffd86a;outline-offset:2px}@media(max-width:600px){#pv{bottom:auto;top:calc(118px + env(safe-area-inset-top,0px));left:8px;transform:none;flex-direction:column}#pv button{min-height:36px;padding:0 10px;font-size:12px}}.playui .hint{display:none!important}@media(max-width:600px){#pvB{top:calc(100px + env(safe-area-inset-top,0px));left:8px;right:8px;flex-direction:row;overflow-x:auto}#pvB button{flex:none}#pv{top:calc(146px + env(safe-area-inset-top,0px))}}</style>
<style>@media(max-width:600px){body #pvB{top:calc(100px + env(safe-area-inset-top,0px))!important;bottom:auto!important;left:8px!important;right:8px!important;transform:none!important;flex-direction:row!important;overflow-x:auto}body #pvB button{flex:none}body #pv{top:calc(146px + env(safe-area-inset-top,0px))!important}}</style><div id="pvB">'''+(''.join(f'<button type="button" data-b="{i}">{NAMES[i]}</button>' for i in IDS) if len(IDS)>1 else '')+'''</div>
<div id="pvL" role="group" aria-label="Floor"></div>
<style>#pvB,#pvL{position:fixed;z-index:90;left:8px;top:calc(170px + env(safe-area-inset-top,0px));bottom:auto;transform:none;display:flex;flex-direction:column;align-items:stretch;gap:6px;white-space:nowrap}#pvL{top:calc(400px + env(safe-area-inset-top,0px))}#pvB button,#pvL button{min-height:36px;padding:0 12px;border:1px solid #6a5a34;border-radius:6px;background:rgba(16,14,10,.88);color:#f0e4c4;font:600 12px/1 system-ui,sans-serif;cursor:pointer}#pvB button[aria-pressed=true],#pvL button[aria-pressed=true]{background:#e0b44a;color:#1a140a}@media(max-width:600px){#pvB{top:calc(296px + env(safe-area-inset-top,0px));bottom:auto}#pvL{top:calc(512px + env(safe-area-inset-top,0px))}}</style>
<script>
// floor buttons: the same fade the stairs use
{ const names = { p0: 'Ground floor', p1: 'Basement', t0: 'Ground floor', t1: 'Departures', hb0: 'Ground floor', hb1: 'Watch room' }; let shown = '';
  setInterval(() => { if (typeof MB === 'undefined' || typeof INDOOR === 'undefined') return; const el = document.getElementById('pvL'), B = MB.on && INDOOR[MB.oak], key = B && B.floors.length > 1 ? MB.oak : '';
    if (key !== shown) { shown = key; el.textContent = ''; if (key) B.floors.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.f = f; b.textContent = names[f] || 'Floor ' + (i + 1); b.addEventListener('click', () => { b.blur(); if (MB.map === f || MB.next || PLAY.down) return; const at = INDOOR[MB.oak].from[f]; MB.srch = null; PLAY.grace = performance.now() + 2500; MB.next = [f, at[0], at[1], 's']; }); el.appendChild(b); }); }
    el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === MB.map)); }, 200); }
</script>
<div id="pv"><button type="button" id="pvD">Day</button><button type="button" id="pvN">Night</button><button type="button" id="pvF">Fill my pack</button><button type="button" id="pvR">Start again</button></div>
<script>
const pvGo = () => { let B = INDOOR.'''+B+'''; const hour = h => { HOUR_OVR = h; $('pvD').setAttribute('aria-pressed', h === 12); $('pvN').setAttribute('aria-pressed', h === 23); };
  '''+str(IDS)+'''.forEach(i => SEARCHED_PLACES.add(i));
  const pick = id => { B = INDOOR[id]; document.querySelectorAll('#pvB button').forEach(q => q.setAttribute('aria-pressed', q.dataset.b === id)); };
  document.querySelectorAll('#pvB button').forEach(q => q.addEventListener('click', () => { q.blur(); pick(q.dataset.b); go(); })); pick('''+repr(B)+''');
  const go = async () => { if (PLAY.on) stopPlay(); await new Promise(z => setTimeout(z, 120)); document.querySelectorAll('dialog[open]').forEach(d => d.close()); if (!screenEl.classList.contains('full')) screenEl.classList.add('full');
    const me = people.find(q => q.d && q.d.name === 'Sam') || people.find(q => q.d && playable(q)); me.hidden = false; me.inside = false; if (me.mode === 'inside') me.mode = 'wander'; startPlay(me); if (!PLAY.on) return setTimeout(go, 500); SCAV.run = null; if (B.mill) return mill(); PLAY.e.x = B.spot[0]; PLAY.e.y = B.spot[1] + 2; for (let i = 0; i < 40 && !SCAV.run; i++) await new Promise(z => setTimeout(z, 100)); HS.run = null; PLAY.hp = PLAY.max; await hsEnter(); };
  // Millbrook: stand in its streets at the building’s door, the way you’d have walked up, and go in
  const mill = async () => { DATA.millbrook = { ...DATA.millbrook, testers: ['Sam'], cleared: ['clinic', 'sheriff', 'cannery', 'high'] }; mbCanvas(); MB.on = true; screenEl.classList.add('inmill'); await mbLoad(); MB.map = 'town'; MB.ride = MB.next = MB.srch = null; PLAY.e.hidden = true; PLAY.e.x = 930; PLAY.e.y = 848; Object.assign(MB.me, { x: B.out[0], y: B.out[1], v: 'n', mv: 0, sw: 0 }); MB.cam = [...B.out]; mbDead(); PLAY.grace = performance.now() + 4000; PLAY.hp = PLAY.max; scavLeave(); for (let i = 0; i < 40 && !SCAV.run; i++) await new Promise(z => setTimeout(z, 100)); HS.run = null; await mbEnter(B); };
  $('pvD').addEventListener('click', () => hour(12)); $('pvN').addEventListener('click', () => hour(23)); $('pvF').addEventListener('click', ev => { ev.currentTarget.blur(); const run = SCAV.run, l = [['Scrap', 1], ['Food', 1], ['Water', 1], ['Scrap', 2], ['Food', 2], ['Water', 2]]; for (let i = 0; run && !armsFull(); i++) run.finds.push([...l[i % 6]]); scavHud(); });
  $('pvR').addEventListener('click', ev => { ev.currentTarget.blur(); go(); }); hour(12); setTimeout(go, 600);
};
{ const t = setInterval(() => { if (typeof INDOOR === 'undefined' || typeof PLAY === 'undefined' || typeof people === 'undefined' || !people.length || document.documentElement.classList.contains('booting')) return; clearInterval(t); pvGo(); }, 200); }
</script>
'''
s=s.replace('</body>','').replace('</html>','')+tail
os.makedirs(O,exist_ok=True); open(O+'index.html','w').write(s)
os.makedirs(O+'inside',exist_ok=True); os.makedirs(O+'sfx',exist_ok=True)
for f in [n for i in IDS for n in [i+'.json']+[x+k+'.webp' for x in json.load(open(S+f'inside/{i}.json')) for k in ('','_a')]]: shutil.copy(S+'inside/'+f,O+'inside/'+f)
if os.path.exists(S+'millbrook/map.json') and any(i.startswith('mill') for i in IDS): shutil.copytree(S+'millbrook',O+'millbrook',dirs_exist_ok=True)
for f in ('pistol','rifle','shotgun','step_street','step_grass','step_wood','wind','night'): shutil.copy(S+f'sfx/{f}.mp3',O+f'sfx/{f}.mp3')
shutil.copy(S+'data.json',O+'data.json'); print('wrote',O)
