"""Check a daily Reel before it costs a render, and the finished video before it goes to Sam.

  python3 studio/check_reel.py episode work/dayN.js work/script.txt     # after episode.py, before the test stills
  python3 studio/check_reel.py video work/oakhaven-dayN.mp4 work/dayN_segments.json    # after assemble_reel.py

Every check here is a mistake that has already reached Sam at least once. FAIL = fix it before going on.
WARN = look at it in the stills and decide. It exits 1 if anything FAILed.
Run from the repo root (it reads data.json and index.html for names, doors and the vote).
"""
import json, os, re, subprocess, sys

FAILS, WARNS = [], []
fail = lambda m: FAILS.append(m)
warn = lambda m: WARNS.append(m)
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split()


def words(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10 - 2] + ('' if n % 10 == 0 else '-' + ONES[n % 10])
    return words(n // 100) + ' hundred' + ('' if n % 100 == 0 else ' and ' + words(n % 100))


def load_episode(path):
    body = open(path).read().strip().rstrip(',')
    out = subprocess.run(['node', '-e', f'process.stdout.write(JSON.stringify(({{{body}}})))'], capture_output=True, text=True)
    if out.returncode: sys.exit('could not read the episode file: ' + out.stderr[-400:])
    (key, ep), = json.loads(out.stdout).items()
    return key, ep


def indoors(cam, t):
    """the laundromat camera at time t: [x, y, w] in room pixels, or None when the shot is out on the map. Keys look like [t, 'in', x, y, w]"""
    i = max((n for n, k in enumerate(cam) if k[0] <= t + 1e-6), default=0)
    if not cam or cam[i][1] != 'in': return None
    a, b = cam[i], cam[i + 1] if i + 1 < len(cam) and cam[i + 1][1] == 'in' else cam[i]
    f = min(1, max(0, (t - a[0]) / max(1e-6, b[0] - a[0])))
    return [a[n] + (b[n] - a[n]) * f for n in (2, 3, 4)]


def cam_at(cam, t):
    """camera centre and width at time t on the map (the renderer eases between keys; linear is close enough for a frame check). None while it's indoors"""
    if indoors(cam, t): return None
    keys = [k for k in cam if not isinstance(k[1], str)]
    if not keys: return None
    if t <= keys[0][0]: return keys[0][1:4]
    for a, b in zip(keys, keys[1:]):
        if a[0] <= t <= b[0]:
            f = (t - a[0]) / max(1e-6, b[0] - a[0])
            return [a[i] + (b[i] - a[i]) * f for i in (1, 2, 3)]
    return keys[-1][1:4]


def check_episode(js, script_path):
    data = json.load(open('data.json'))
    key, ep = load_episode(js)
    day = data['day'] if f"day{data['day']}" == key else int(re.sub(r'\D', '', key) or 0)
    text = open(script_path).read()
    dur = ep.get('dur', 0)
    names = {s['name'] for s in data.get('survivors', [])} | {n.get('name') for n in data.get('npcs', []) if isinstance(n, dict)}
    away = {s['name'] for s in data.get('survivors', []) if s.get('status') == 'away'}

    # --- the narration
    if not re.search(rf'Oakhaven\.\s+Day {re.escape(words(day))}\.', text, re.I):
        fail(f'the script never says "Oakhaven. Day {words(day)}." (with the number written out)')
    joined = [s['name'] for s in data.get('survivors', []) if s.get('joined') == day]
    for n in joined:
        if n.split()[0].lower() not in text.lower():
            fail(f'{n} joined today but the narration never says their name (every new arrival is named, with their job)')
    if re.search(r'\d', text):
        warn('the script has digits in it: write numbers as words for the voice ("thirty rounds")')
    seg = js.replace('.js', '_segments.json')
    if os.path.exists(seg):
        S = [g for g in json.load(open(seg))['segments'] if not g.get('hook')]
        for i, (a, b) in enumerate(zip(S, S[1:])):
            end, gap = a['at'] + a['to'] - a['from'], (1.0 if i == 0 else 0.5)
            if b['at'] < end + gap - 1e-6:
                fail(f"segment {b['name']} starts {b['at']} but {a['name']} ends {end:.2f}: the lines will run together (needs {gap} s)")

    # --- captions
    caps = ep.get('captions', [])
    kinds = {}
    for c in caps:
        t0, t1, kind = c[0], c[1], c[2]
        kinds.setdefault(kind, []).append((t0, t1))
        if t1 > dur + .01: fail(f'caption {c[3]!r} runs past the end of the episode ({t1} > {dur})')
        if kind in ('cap', 'capTop'):
            s = c[3]
            if s != s.upper(): fail(f'caption not in capitals: {s!r}')
            for line in s.split('\n'):
                if len(line) > 26: fail(f'caption too long for one line ({len(line)} chars, max about 24): {line!r}')
                elif len(line) > 24: warn(f'caption is {len(line)} chars, check it stays on one line in the stills: {line!r}')
    for kind, spans in kinds.items():
        spans.sort()
        for (a0, a1), (b0, b1) in zip(spans, spans[1:]):
            if b0 < a1 - .1: fail(f'two {kind} captions overlap at {b0}')
    titles = [c for c in caps if c[2] == 'title']
    if not titles: fail('no title caption (OAKHAVEN / DAY N)')
    elif abs(titles[0][0] - 1.0) > .3: warn(f'title caption starts at {titles[0][0]}, it belongs at 1.0 with "Oakhaven. Day N."')
    if not caps or caps[-1][2] != 'card': fail('the episode must end on the end card ("COMMENT YOUR NAME + JOB TO MOVE IN")')
    votes = [c for c in caps if c[2] == 'vote']
    opts = [o[0] if isinstance(o, list) else o for o in ((data.get('vote') or {}).get('opts') or [])]
    if votes and opts:
        shown = [x.upper() for x in votes[-1][4]]
        bare = [re.sub(r'\s*·\s*(HARD|DEADLY)$', '', x) for x in shown]
        want = [str(o).upper() for o in opts]
        if sorted(bare) != sorted(want): fail(f'vote card shows {shown} but tonight\'s vote is {want} (data.json vote.opts)')
        # a HARD or DEADLY mission on the ballot is called that: in the narration and on the vote card (Sam, Day 39)
        full = [o for o in ((data.get('vote') or {}).get('opts') or []) if isinstance(o, list)]
        mis = {str(m.get('poi') or m.get('key') or m.get('id')): m for m in data.get('missions', [])}
        for o in full:
            detail, key = str(o[2] if len(o) > 2 else ''), str(o[3] if len(o) > 3 else '')
            m = mis.get(key) or next((m for m in data.get('missions', []) if str(m.get('name', '')).upper() == str(o[0]).upper()), None)
            lvl = next((w for w in ('deadly', 'hard') if re.search(rf'\b{w}\b', detail, re.I) or (m and str(m.get('difficulty', '')).lower() == w)), None)
            if not lvl: continue
            if not re.search(rf'\b{lvl}\b', text, re.I): fail(f'{o[0]} is a {lvl.upper()} mission: the narration has to say so ("Or the {str(o[0]).lower()}: a {lvl} mission.")')
            lab = next((x for x in shown if re.sub(r'\s*·.*$', '', x) == str(o[0]).upper()), '')
            if lvl.upper() not in lab: fail(f'vote card: show {o[0]} as "{str(o[0]).upper()} · {lvl.upper()}"')
    elif opts and not votes: warn('there is a vote tonight but no vote card')

    # --- the world: people walking into frame, names, darkness, weather
    if 'weather' not in ep: fail('no weather set: the episode would use tonight\'s real sky in every scene')
    cam = ep.get('cam', [])
    doors = [(424, 492)]
    html = open('index.html').read()
    doors += [(int(a), int(b)) for a, b in re.findall(r"door:\s*\[(\d+),\s*(\d+)\]", html)]
    last_at = {}                                   # where each person's previous walk ended: picking up from there isn't a pop-in
    for ev in sorted(ep.get('events', []), key=lambda x: x[0]):
        t, kind = ev[0], ev[1]
        who = ev[2] if len(ev) > 2 else None
        if not isinstance(who, (str, list)): who = None          # horde counts, twins paths, etc.
        for n in ([who] if isinstance(who, str) else who or []):
            if isinstance(n, list): n = n[0]
            if isinstance(n, str) and kind not in ('power', 'interior', 'horde', 'clearHorde', 'preview', 'brute', 'twins') and n not in names:
                fail(f'event at {t}: "{n}" is not a survivor in data.json (typo?)')
            if kind in ('walk', 'stand', 'defend', 'run') and n in away and kind != 'away':
                warn(f'event at {t}: {n} is away (Millbrook crew etc.) but is put on screen')
        if kind == 'walk' and len(ev) > 3 and ev[3]:
            x, y = ev[3][0]
            c = cam_at(cam, t)
            if c:
                cx, cy, w = c; h = w * 16 / 9
                inside = abs(x - cx) < w / 2 - 4 and abs(y - cy) < h / 2 - 4
                prev = last_at.get(ev[2])
                if prev and abs(prev[0] - x) <= 3 and abs(prev[1] - y) <= 3: inside = False
                at_door = any(abs(x - dx) <= 8 and abs(y - dy) <= 10 for dx, dy in doors)
                if inside and not at_door:
                    fail(f'walk at {t}: {ev[2]} appears at {x},{y} inside the shot (camera {cx:.0f},{cy:.0f} w{w:.0f}). Start off screen or at a door, so they walk in')
        if kind == 'walk' and len(ev) > 3 and ev[3]: last_at[ev[2]] = ev[3][-1]
        if kind == 'defend' and isinstance(ev[2], list):            # standing at a post: a walk from there isn't a pop-in
            for d in ev[2]:
                if isinstance(d, list) and len(d) >= 3: last_at[d[0]] = [d[1], d[2]]
        if kind == 'defend' and not any(e[1] == 'horde' for e in ep.get('events', [])):
            warn(f'defend (a pin) at {t} on a day with no horde: pinned people with flashlights wash out windows at night; a short walk that stops is safer')
    placed = {}                                    # inside the laundromat: who has been put where, in room pixels
    for ev in sorted(ep.get('events', []), key=lambda x: x[0]):
        t, kind = ev[0], ev[1]
        if kind == 'inside': placed = {q[0]: (q[1], q[2]) for q in ev[2] or []}
        if kind != 'insideWalk': continue
        x, y = ev[3][0][:2]; c = indoors(cam, t + .05); p = placed.get(ev[2])
        if c and not (p and abs(p[0] - x) <= 3 and abs(p[1] - y) <= 3) and not (abs(x - 184) < 14 and y > 250):
            if abs(x - c[0]) < c[2] / 2 - 4 and abs(y - c[1]) < c[2] * 8 / 9 - 4:
                fail(f'insideWalk at {t}: {ev[2]} appears at {x},{y} inside the shot. Start where an "inside" event put them, out of frame, or at the front door (184, 256)')
        placed[ev[2]] = tuple(ev[3][-1][:2])
    for k in cam:
        if k[1] == 'in' and (len(k) != 5 or not (0 <= k[2] <= 368 and 0 <= k[3] <= 272 and 60 <= k[4] <= 158)):
            fail(f"camera key {k}: indoors it is [t, 'in', x, y, w], x 0-368, y 0-272, w 60-158 (153 shows the room top to bottom)")
    for k in ep.get('hour', []):
        hr = k[1] % 24
        if indoors(cam, k[0]): continue               # the lamps are lit in there: any hour reads
        if 20.5 <= hr or hr < 5.5:
            warn(f'hour {k[1]} at {k[0]} is full dark; readable night is 19.0 to 19.4')
    for k in cam:
        if isinstance(k[1], str) and k[1] == 'follow' and k[2] not in names:
            fail(f'camera follows "{k[2]}" at {k[0]}, not a survivor in data.json')
    return key


def check_video(mp4, seg):
    probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', mp4], capture_output=True, text=True).stdout)
    v = [s for s in probe['streams'] if s['codec_type'] == 'video']
    a = [s for s in probe['streams'] if s['codec_type'] == 'audio']
    if not v: return fail('no video stream')
    v = v[0]
    if (v['width'], v['height']) != (1080, 1920): fail(f"size is {v['width']}x{v['height']}, Reels are 1080x1920")
    num, den = map(int, v['r_frame_rate'].split('/'))
    if abs(num / den - 30) > .1: fail(f'{num / den:.2f} fps, should be 30')
    if not a: fail('no sound: the narration is missing')
    dur, size = float(probe['format']['duration']), int(probe['format']['size'])
    S = json.load(open(seg))
    want = S['main_dur'] + S['hook_seconds']
    if abs(dur - want) > 1.0: fail(f'video is {dur:.1f} s but the episode + cold open is {want:.1f} s: frames or audio got cut')
    if size > 200e6: fail(f'{size / 1e6:.0f} MB: re-encode with -crf 23 (Instagram limit, slow upload)')
    elif size > 150e6: warn(f'{size / 1e6:.0f} MB: consider -crf 22')
    lufs = subprocess.run(['ffmpeg', '-i', mp4, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', lufs)
    if m and not (-19.5 <= float(m[-1]) <= -15.5): warn(f'loudness {m[-1]} LUFS, aim for about -17.5')
    for t, what in ((0.3, 'the cold open'), (S['hook_seconds'] + 1.4, 'the title card'), (dur - 1.5, 'the end card')):
        img = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', mp4, '-frames:v', '1', '-vf', 'scale=54:96,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
        if img and sum(img) / len(img) < 6: fail(f'{what} (at {t:.1f} s) is black')


if __name__ == '__main__':
    if len(sys.argv) < 4 or sys.argv[1] not in ('episode', 'video'):
        sys.exit(__doc__)
    if sys.argv[1] == 'episode': check_episode(sys.argv[2], sys.argv[3])
    else: check_video(sys.argv[2], sys.argv[3])
    for m in FAILS: print('FAIL ', m)
    for m in WARNS: print('WARN ', m)
    print('OK: nothing to fix' if not FAILS else f'{len(FAILS)} thing(s) to fix before going on')
    sys.exit(1 if FAILS else 0)
