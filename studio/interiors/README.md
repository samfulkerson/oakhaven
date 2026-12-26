# Building interiors

How the inside of a building in Oakhaven is made. Mercy Hospital (`buildings/hospital.js`) is the worked example: copy how it does things.

| File | What it does |
| --- | --- |
| `kit.js` | the drawing kit: walls, floors, lights, furniture |
| `buildings/<id>.js` | one building: its floors drawn with the kit, and the lines people read |
| `build.py <id>` | draws it, checks it, writes `inside/<id>.json` and the pictures. `--look` only draws and checks |
| `preview.py <id> "Title"` | makes a page Sam can play in, starting inside the doors. Nothing is saved |
| `test.js <id>` | plays that page: tables, searches, keycard, zombies reaching you, way out, phone |

Everything takes `--site=DIR` (a working copy of the site) and `preview.py` takes `--worker=FILE`. Pictures and the preview land in `/tmp/interiors/<id>/`.
Needs `npm root -g` to have playwright, and Pillow. Before you draw, run `build.py _sheet --look` and open `/tmp/interiors/_sheet/s0.png`: every piece in the kit with its name.

## 1. The building file

```js
globalThis.BUILDING = {
  id: 'police', W: 448, H: 320, floors: ['p0', 'p1'],          // W and H divide by 4. Floor names are used nowhere else in the game
  from: { p0: [224, 296], p1: [301, 72] },                    // where people come in on each floor
  say: { p0: { 'Front desk': 'One line, dry and plain.' } },  // one for every name in places
  draw(fl) {
/*KIT*/
  if (fl === 0) { … } else { … }
  return done(); } };
```

### Size and layout
- A person is about 15 px wide and 30 tall in here (drawn at 1.5). A 448 x 320 floor is about nine screens on a phone. Corridors 40 px tall, doorways 28 to 34 wide, free floor between furniture at least 14.
- Order: floors (`floor`, or the plain `tile` and `wood`) → lines and rugs → `shell()` → back walls (`face(X, 6, w, 22, …)`) → inside walls (`hwall`, `gapV`, `vwall`) → furniture → signs, paper, grime.
- `hwall(y, [[x, w], …], paint, panel)` draws a wall 26 px tall in pieces; every gap between pieces needs a `gapV(x, w, y, tileA, tileB)`. `vwall(x, y, h)` is 6 wide.
- Every room needs its own floor colour or wall colour, one thing you'd recognise it by from across the map, a `sgn` or a clear prop, and something small that says who was there.

### Floors and walls to choose from
In `surfaces.js`, on two sheets to look at: `build.py _floors --look` and `build.py _walls --look` (`s0.png` as new, `s1.png` a year on). Any design goes with any colour set.
- Floor: `floor('hex', 'mint', x, y, w, h)`. In a doorway: `gapV(x, w, y, 'hex', 'mint')`.
- Wall: `wall('subway', 'white', 'tile', 'denim')` goes where the paint goes, in `hwall(y, segs, wall(…))` and `face(x, 6, w, 22, wall(…))`. The last two are the part under the rail; leave them out for a plain skirting board.
- Floors. Tile: check bigcheck square slab offset diamond octagon hex penny mosaic star marble lino. Wood: planks parquet herringbone basket. Hard: terrazzo concrete asphalt flagstone cobble plate grate. Soft: carpet carpettile stripe plaid damask confetti turf rubber dirt.
- Walls. Paper and paint: paint stripe pinstripe damask floral dots plaid diamond plaster. Tile: subway tile mosaic glassblock. Masonry: brick block stone concrete. Wood: panel shiplap log. Other: corrugated metal padded.
- Under the rail: boards wainscot beadboard tile brick stone steel band hazard skirting.
- Colour sets: bone sand oak walnut ash cherry grey slate charcoal white steel ink rust wine rose coral mustard olive moss mint jade teal sky denim plum lilac. Two-colour: domino diner racing seaside harvest arcade cinema hotel nursery toxic.
- They age by what they're made of: tiles break, boards go missing, carpet wears bald, paper peels, metal rusts, brick gets damp.
- A new design is one line in `FLOORS`, `WALLS` or `COLOURS`; it shows up on the sheets by itself.

### The kit
Numbers are the top left corner. Pieces marked * stand in the room: people walk behind them and can't walk through their feet.

| Piece | Call |
| --- | --- |
| block of colour, text | `R(x, y, w, h, colour)`, `TC('WORD', centreX, y, colour)`, `T('WORD', x, y, colour)` |
| your own standing piece * | `pr(x, y, w, h, feet, () => { … }, base)`. `feet` is how many px at the bottom you can't walk through (0 = none). `base` is the floor line if the picture hangs above it (lamps, a candle on a table) |
| sign, picture, brass plate | `sgn('WARD', centreX, y, back, text)`, `pict(x, y, w, h, sea or hills)`, `plaq(x, y)` |
| light | `lamp(x, y, radius, strength, 'r,g,b')`, `strip(x, y, on)`, `sconce(x, y)`, `lantern(x, y)`, `glow.push([x, y, w, h, colour])` for what stays bright in the dark |
| furniture * | `cab(x, y, w, h, colour, draw)`, `meds(x, y, w, h, seed)`, `counter(x, y, w, side, top, draw)`, `books(x, y, w, h, seed)`, `caseG(x, y, w, h, draw)`, `vend(x, y, colour)`, `seats(x, y, n)`, `chair(x, y, colour)`, `bed(x, y, blanket)`, `hb(x, y, blanket, { iv, mon, bare, note })`, `gurney(x, y, sheet)`, `wheelch(x, y)`, `curtain(x, y, w)`, `curtV(x, y, h)`, `plant(x, y, dead)`, `col(x, y)` |
| loose things | `crate`, `sack`, `pc(x, y, on)`, `rope(x1, x2, y)`, `rug(x, y, w, h, colour, trim)`, `paper(x, y, w, h, n, seed)`, `grime(…)`, `drag(x1, y1, x2, y2)` |
| stairs | `stairs(x, down, w)` against the back wall, with `TC('DOWN', …)` under it |

A piece two buildings will want goes in the kit and on the sheet. A one-off stays in the building's file.

### Run down and dirty
You draw the building clean. `done()` then ages all of it by itself (`weather` in the kit): dirt worn into the floors and thick along the walls, cracks, broken tiles and boards, old puddles, damp, peeling paint with the flakes under it, mould and cobwebs in the corners, grime and rust on the furniture. It's different for every building, never blocks anything, and leaves signs and lit screens readable.
- `wear: 1` on `BUILDING` is standard. `.5` is tired, `1.4` wrecked, `0` none. `wear: [1, 1.3]` sets each floor.
- `tidy.push([x, y, w, h])` keeps a spot clean: a place somebody still looks after, like Elder's bench.
- Don't draw general dirt by hand. Use `paper`, `grime` and `drag` only where they tell you what happened there.

### What makes it a game map
- `site(id, 'Name', x, y, 'medicine')`: something to search. x, y is where you stand, right in front of it. The id is letters and numbers only. 5 to 11 a floor, spread out, best ones furthest from the way in. End with `1` if it's behind the locked door.
- `doors.push(['dn', x, y, w, h])`: stairs and the way out (`out`, `up`, `dn`). Only for the check: the game's own list is `INDOOR`.
- `places.push(['Room', x, y, w, h])`: shows its `say` line when you're by it.
- A locked door is a `pr` with 0 feet whose last thing gets a tag: `cars[cars.length - 1].tag = 'vdoor'`. It vanishes when it's unlocked.

## 2. The page (`index.html`)
Add the building to `INDOOR` and its floors to the **end** of `INDOOR_SLOTS` (never reorder: it's how players see which floor others are on; 130 at most). The key must be the building's name in `POIS` and it must be in `SEARCHED_PLACES`: then its door says ENTER by itself and the quick search goes away. Each field is explained in the hospital's entry.
- `spot` is where the old quick search stood (the door's y + 5), `out` a couple of px below it.
- A door lands clear of every other door: 20 px or so below the stairs.
- `dead`: 10 to 12 on the way-in floor, up to 19 deeper. `wear` uses the outfits in `ZOUT`.
- `rats`: how many run across the floor now and then. 1 if you leave it out, 0 for none.
- `dark`: `[by day, extra at night, reach of your light]`. Has it got power? .4. No power .75 or more, cellars .9.
- Update the notebook's Info entry for the building.

## 3. The server (`server/scavenge-worker.js`)
Add the same ids to `INSIDE`: `id: ['kind']`, or `['kind', 1]` behind the locked door. Kinds are in `LOOT`; new ones start with `in_` so a page can't ask for them. The keycard spot must be called `card`. A key found today works until the nightly on every trip, and a full pack can still search (you pick what stays behind); the engine does both. Keep the building's old odds overall: what the camp can bring home in a day doesn't change, and the good room is about one better roll. Bump `SERVER_V`.

## 4. Check it
`build.py`, then look at every floor's picture. `preview.py`, then `test.js`, then look at `play-*.png`. Watch for:
- a light, sign or picture hanging in a doorway instead of on a wall
- furniture right in front of a doorway, or a gap people can't fit through
- a sign over another sign, a word cut off by a wall
- pieces that float: a picture drawn outside its `pr` box is cut off

To give Sam the preview, copy the `preview` folder out of /tmp to somewhere under /home/claude and make a private artifact from its files (update the same artifact when you change something).

Then Sam plays the preview. It goes live only when he says so: server first, then `inside/`, then the page.
