#!/usr/bin/env python3
"""Put a building's settings into the page and the server.  python3 studio/interiors/add.py FOLDER [--site=DIR]
FOLDER holds: floors.txt (new floor names), page.js (the INDOOR entry), server.js (the INSIDE entry), note.html (the notebook entry, optional).
Every edit is checked to land exactly once."""
import os, sys, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
site = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--site=')), ROOT); D = sys.argv[1]
rd = lambda f: open(os.path.join(D, f)).read().rstrip('\n')
def once(s, a, b):
    assert s.count(a) == 1, f'{a[:60]!r} is there {s.count(a)} times'
    return s.replace(a, b)
page = open(site + '/index.html').read(); w = open(site + '/server/scavenge-worker.js').read()
have = re.search(r'const INDOOR_SLOTS = \[([^\]]*)\];', page); old = re.findall(r"'(\w+)'", have[1]); new = [f for f in rd('floors.txt').split() if f not in old]
assert len(old) + len(new) <= 130, 'over the floor limit'
page = once(page, have[0], 'const INDOOR_SLOTS = [' + ', '.join(f"'{f}'" for f in old + new) + '];')
page = once(page, '\nconst INDOOR = {\n', '\nconst INDOOR = {\n' + rd('page.js') + '\n')
w = once(w, '\nconst INSIDE = {\n', '\nconst INSIDE = {\n' + rd('server.js') + '\n')
if os.path.exists(os.path.join(D, 'note.html')):
    at = re.search(r'\n[ \t]*<h4>Day \d+ · ', page); assert at
    page = page[:at.start()] + '\n' + rd('note.html') + page[at.start():]
open(site + '/index.html', 'w').write(page); open(site + '/server/scavenge-worker.js', 'w').write(w); print('added', new)
