#!/usr/bin/env python3
"""Draw a building's inside, check it, and write the game's files.

  python3 studio/interiors/build.py hospital            draws, checks, writes inside/hospital.json + pictures
  python3 studio/interiors/build.py hospital --look     only draws and checks (nothing in inside/ changes)

Big pictures to look at land in /tmp/interiors/<id>/<floor>.png. Needs node + playwright and Pillow."""
import sys, os, json, base64, subprocess, socket, time
from collections import deque
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
args = [a for a in sys.argv[1:] if not a.startswith('--')]; look = '--look' in sys.argv
site = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--site=')), ROOT)      # the page to draw on (any copy of the site)
if not args: sys.exit(__doc__)
bid = args[0]; TMP = f'/tmp/interiors/{bid}'; os.makedirs(TMP, exist_ok=True)
src = open(f'{HERE}/buildings/{bid}.js').read(); assert src.count('/*KIT*/') == 1, 'draw(fl) must start with /*KIT*/'
open(TMP + '/src.js', 'w').write(src.replace('/*KIT*/', open(HERE + '/kit.js').read() + open(HERE + '/surfaces.js').read()))
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=site, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    time.sleep(1); env = {**os.environ, 'NODE_PATH': subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()}
    if subprocess.run(['node', HERE + '/bake.js', TMP + '/src.js', f'http://127.0.0.1:{port}', TMP], env=env, timeout=180).returncode: sys.exit(1)
finally: srv.terminate()
B = json.load(open(TMP + '/building.json')); out = {}; bad = 0
def fail(m):
    global bad
    bad += 1
    if bid[0] != '_': print('  FAIL', m)
seen_ids = set()
for f in B['floors']:
    J = json.load(open(f'{TMP}/{f}.json')); q = {k: J[k] for k in ('W', 'H', 'pos', 'objs', 'lights', 'glow', 'smoke', 'places', 'sites', 'walls', 'grid')}; q['say'] = B['say'].get(f, {}); q['folk'] = []; out[f] = q
    base = Image.open(f'{TMP}/{f}_base.png').convert('RGB'); atlas = Image.open(f'{TMP}/{f}_atlas.png').convert('RGBA')
    pic = base.convert('RGBA')
    for o in sorted(J['objs'], key=lambda o: o[2]):
        p = J['pos'][o[0]]; x, y = o[1] - p[4], o[2] - p[5]; im = atlas.crop((p[0], p[1], p[0] + p[2], p[1] + p[3])); pic.alpha_composite(im.crop((max(0, -x), max(0, -y), p[2], p[3])), (max(0, x), max(0, y)))
    pic.convert('RGB').resize((J['W'] * 3, J['H'] * 3), 0).save(f'{TMP}/{f}.png')
    raw = base64.b64decode(J['grid']); cw, ch = J['W'] // 4, J['H'] // 4; g = [raw[z >> 3] >> (z & 7) & 1 for z in range(cw * ch)]
    sx, sy = B['from'][f]; st = (sy >> 2) * cw + (sx >> 2); print(f"{f}: {len(J['objs'])} things, {len(J['sites'])} to search")
    if g[st]: fail(f'the way in {sx},{sy} is blocked'); continue
    seen = {st}; D = deque([st])
    while D:
        c = D.popleft()
        for d in (1, -1, cw, -cw):
            n = c + d
            if 0 <= n < len(g) and not g[n] and n not in seen: seen.add(n); D.append(n)
    at = [(c % cw * 4 + 2, c // cw * 4 + 2) for c in seen]
    for S in J['sites']:
        if S[0] in seen_ids: fail(f'two sites called {S[0]}')
        seen_ids.add(S[0]); d = min((x - S[2]) ** 2 + (y - S[3]) ** 2 for x, y in at) ** .5
        if d > 8: fail(f'{S[0]} ({S[2]},{S[3]}) is {d:.0f} px from anywhere you can stand')
    for q in J['doors']:
        if not any(q[1] < x < q[1] + q[3] and q[2] < y < q[2] + q[4] for x, y in at): fail(f'nobody can reach the {q[0]} door {q[1:]}')
    cut = [c for c in range(len(g)) if not g[c] and c not in seen]
    if cut: fail(f'{len(cut)} cells are cut off, near {cut[0] % cw * 4},{cut[0] // cw * 4}')
    names = {p[0] for p in J['places']}
    if names != set(q2 for q2 in B['say'].get(f, {})): fail(f"places and say don't match: {sorted(names ^ set(B['say'].get(f, {})))}")
print('pictures:', TMP); 
if bad and bid[0] != '_': sys.exit(f'{bad} to fix')      # the _ ones are sheets to look at, not places
if not look and bid[0] != '_':
    O = ROOT + '/inside'; os.makedirs(O, exist_ok=True)
    for f in B['floors']:
        Image.open(f'{TMP}/{f}_base.png').convert('RGB').save(f'{O}/{f}.webp', lossless=True, quality=100, method=6); Image.open(f'{TMP}/{f}_atlas.png').convert('RGBA').save(f'{O}/{f}_a.webp', lossless=True, quality=100, method=6)
    json.dump(out, open(f'{O}/{bid}.json', 'w'), separators=(',', ':'), ensure_ascii=False); print('wrote', O)
print('OK')
