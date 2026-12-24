"""Render an Oakhaven episode (EPISODES.<key> in index.html) frame by frame, plus its cold-open (hook) frames, from ONE simulation.

  python3 studio/render_reel.py EPISODE OUTDIR [--hook SECONDS] [--url URL] [--stills t1,t2,...] [--inject file.js]

  OUTDIR/main/f00000.jpg ...  every frame of the episode at 30 fps (1080x1920)
  OUTDIR/hook/h00000.jpg ...  SECONDS*30 frames of the cold open: the episode's footage from hook.from, with the hook overlay

  --stills 4,12.5,30   test mode: only save these moments (as OUTDIR/still_004.00.jpg ...) and stop after the last one.
                       The world still runs from t=0, so the stills look exactly like the full render will.
  --inject file.js     run extra JS in the page before preparing (used for one-off spotlight scenes, see README).
  --url                default http://localhost:8768/index.html (start it with: cd <repo> && python3 -m http.server 8768)

Needs Python playwright (pre-installed) and the Chakra Petch fonts in studio/fonts/. A 2-minute episode takes about 11 minutes.
"""
import argparse, asyncio, base64, os, shutil, sys, time
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
ap = argparse.ArgumentParser()
ap.add_argument('episode'); ap.add_argument('outdir')
ap.add_argument('--hook', type=float, default=0.0); ap.add_argument('--url', default='http://localhost:8768/index.html')
ap.add_argument('--stills', default=''); ap.add_argument('--inject', default='')
a = ap.parse_args()
STILLS = sorted(float(x) for x in a.stills.split(',') if x.strip())


async def main():
    os.makedirs(a.outdir, exist_ok=True)
    if not STILLS:
        for d in ('main', 'hook'):
            shutil.rmtree(os.path.join(a.outdir, d), ignore_errors=True); os.makedirs(os.path.join(a.outdir, d))
    args = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
    async with async_playwright() as p:
        kw = {'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {}
        b = await p.chromium.launch(args=args, **kw)
        pg = await b.new_page(viewport={'width': 1080, 'height': 1920}, device_scale_factor=1)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(a.url)
        css = ''.join("@font-face{font-family:'Chakra Petch';font-weight:%d;src:url(data:font/woff2;base64,%s) format('woff2')}"
                      % (w, base64.b64encode(open(f'{HERE}/fonts/chakra-petch-latin-{w}-normal.woff2', 'rb').read()).decode()) for w in (600, 700))
        await pg.add_style_tag(content=css); await pg.wait_for_timeout(3000)
        await pg.evaluate("Promise.all([document.fonts.load('700 60px \"Chakra Petch\"'), document.fonts.load('600 60px \"Chakra Petch\"')])")
        if a.inject:
            await pg.evaluate(open(a.inject).read())
        dur = await pg.evaluate(f"""(() => {{
          const sc = document.querySelector('.screen'); sc.classList.add('studio', 'export'); document.getElementById('studioBar').hidden = true;
          window.__vt = performance.now(); performance.now = () => window.__vt;   // the page's clock only moves when we step it
          fit(); return oakEpisode.prepare('{a.episode}'); }})()""")
        # Buildings keep their walls in the Reels too: nobody may walk over a roof. Every walk path is checked against
        # the same solid boxes the game uses; only the first and last few steps may touch a wall (walking out of or into a door).
        walls = await pg.evaluate("""(() => {
          const bad = [], ev = (EPI.ep.events || []).filter(e => e[1] === 'walk');
          for (const [t, , who, path] of ev) {
            const a = path[0], z = path[path.length - 1], near = (x, y, p) => Math.hypot(x - p[0], y - p[1]) < 7;
            for (let i = 1; i < path.length; i++) {
              const [x0, y0] = path[i - 1], [x1, y1] = path[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
              let hit = null;
              for (let k = 0; k <= n && !hit; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
                const yard = x >= FENCE.x0 - 2 && x <= FENCE.x1 + 2 && y >= FENCE.y0 - 2 && y <= FENCE.y1 + 2;   // inside the camp fence is walkable
                if (inSolid(x, y) && !yard && !near(x, y, a) && !near(x, y, z)) hit = [Math.round(x), Math.round(y)]; }
              if (hit) { const poi = Object.values(POIS).find(p => p.box && inRect(hit[0], hit[1], p.box, 0)); bad.push(`walk at ${t}: ${[].concat(who).join(', ')} crosses ${poi ? poi.name : 'a building'} at ${hit}`); break; }
            }
          }
          // the dead keep off the roofs too (Sam, Day 48): every leg of a 'mob' path and every spot they stop at. Only a last step through a door may touch a wall
          const roof = (x, y) => { const yard = x >= FENCE.x0 - 2 && x <= FENCE.x1 + 2 && y >= FENCE.y0 - 2 && y <= FENCE.y1 + 2; return !yard && inSolid(x, y); };
          for (const ev of (EPI.ep.events || []).filter(e => e[1] === 'mob')) for (const [, path] of ev[2]) {
            const z = path[path.length - 1], door = z[4] && POIS[z[4]] ? z : null; let hit = null;
            for (let i = 0; i < path.length && !hit; i++) { const [x0, y0] = path[Math.max(0, i - 1)], [x1, y1] = path[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
              for (let k = 0; k <= n && !hit; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; if (roof(x, y) && !(door && Math.hypot(x - door[0], y - door[1]) < 9)) hit = [Math.round(x), Math.round(y)]; } }
            if (hit) { const poi = Object.values(POIS).find(p => p.box && inRect(hit[0], hit[1], p.box, 0)); bad.push(`mob at ${ev[0]}: a zombie is on ${poi ? poi.name : 'a building'} at ${hit}`); }
          }
          // and in the laundromat: nobody stands in, or walks through, a wall, a washer or a table
          const rows = (EPI.ep.events || []).filter(e => e[1] === 'inside' || e[1] === 'insideWalk');
          if (rows.length) { roomBuild([], true);
            for (const ev of rows) if (ev[1] === 'inside') { for (const [n, x, y] of ev[2] || []) if (roomHit(x, y) && !(Math.abs(x - 323) < 3 && Math.abs(y - 52) < 3)) bad.push(`inside at ${ev[0]}: ${n} is standing in the furniture at ${x},${y}`); }
              else for (let i = 1, hit = null; i < ev[3].length && !hit; i++) { const [x0, y0] = ev[3][i - 1], [x1, y1] = ev[3][i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
                for (let k = 0; k <= n && !hit; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; if (roomHit(x, y)) { hit = [Math.round(x), Math.round(y)]; bad.push(`insideWalk at ${ev[0]}: ${ev[2]} walks into something at ${hit}`); } } } }
          return bad; })()""")
        if walls:
            for w in walls: print('FAIL ', w, flush=True)
            sys.exit('paths go over buildings: route them along the streets (buildings keep their walls in the Reels too, for the living and the dead)')
        hk = await pg.evaluate("oakEpisode.hook()")
        print('episode', a.episode, 'dur', dur, 'hook', hk, 'errors', errs, flush=True)
        if errs: sys.exit('page errors: fix index.html first')
        hframes, hn, t0 = int(round(a.hook * FPS)), 0, time.time()
        todo = list(STILLS)
        roofs = {}
        for n in range(int(round(dur * FPS))):
            t = n / FPS
            main, hookimg = await pg.evaluate(f"(() => {{ window.__vt += {1000 / FPS}; return oakEpisode.frames2({t}, {a.hook if hk else 0}); }})()")
            if n % 15 == 0:                      # and whatever they were told to do, nobody on screen may be standing on a roof
                for name, x, y in await pg.evaluate("""(() => { if (EPI.room) return []; const w = vw(), h = w * view.height / view.width, cx = camX + w / 2, cy = camY + h / 2, out = [];
                    for (const z of [...zombies, ...people]) { if (z.hidden || z.dying || z.vanish || z.inside || z.emerge > 0 || z.goIn) continue;
                      if (Math.abs(z.x - cx) > w / 2 + 6 || Math.abs(z.y - cy) > h / 2 + 12 || !inSolid(z.x, z.y)) continue;
                      if (z.x >= FENCE.x0 - 2 && z.x <= FENCE.x1 + 2 && z.y >= FENCE.y0 - 2 && z.y <= FENCE.y1 + 2) continue;
                      if (Object.values(POIS).some(p => p.door && Math.hypot(z.x - p.door[0], z.y - p.door[1]) < 9)) continue;
                      out.push([z.d ? z.d.name : 'a zombie', Math.round(z.x), Math.round(z.y)]); } return out; })()"""):
                    if (name, x // 8, y // 8) not in roofs: roofs[(name, x // 8, y // 8)] = 1; print(f'FAIL  roof at {t:.1f}s: {name} is on a building at {x},{y}', flush=True)
            if STILLS:
                if todo and t + 1e-6 >= todo[0]:
                    open(os.path.join(a.outdir, f'still_{todo[0]:06.2f}.jpg'), 'wb').write(base64.b64decode(main.split(',')[1])); todo.pop(0)
                if not todo: break
                continue
            open(os.path.join(a.outdir, 'main', f'f{n:05d}.jpg'), 'wb').write(base64.b64decode(main.split(',')[1]))
            if hookimg and hn < hframes:
                open(os.path.join(a.outdir, 'hook', f'h{hn:05d}.jpg'), 'wb').write(base64.b64decode(hookimg.split(',')[1])); hn += 1
            if n % 300 == 0: print(f'frame {n} / {int(dur * FPS)}  {time.time() - t0:.0f}s', flush=True)
        print('done. hook frames', hn, 'of', hframes, '| page errors', errs, flush=True)
        await b.close()

asyncio.run(main())
