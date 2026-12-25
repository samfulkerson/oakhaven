// every wall design, every lower wall, then every colour set: python3 studio/interiors/build.py _walls --look, then open /tmp/interiors/_walls/s0.png
globalThis.BUILDING = {
  id: '_walls', W: 624, H: 440, floors: ['s0', 's1'], from: { s0: [14, 430], s1: [14, 430] }, say: { s0: {}, s1: {} }, wear: [0, 1],      // s0 as new, s1 a year on
  draw(fl) {
/*KIT*/
  const L = Object.keys(WALLS), Q = Object.keys(LOWERS); R(0, 0, MW, MH, '#1a1814'); floor('concrete', 'grey', 8, MH - 14, MW - 16, 8);
  const at2 = (k, name, x, y, w) => { floor('planks', 'walnut', x, y + 22, w, 8); face(x, y, w, 22, k); TC(name.toUpperCase(), x + (w >> 1), y + 32, '#e8dcc0'); };
  L.forEach((d, i) => at2(wall(d, ['mint', 'rose', 'sky', 'hotel', 'bone', 'nursery', 'racing', 'cinema', 'white', 'sky', 'teal', 'rust', 'grey', 'ash', 'slate', 'sand', 'oak', 'white', 'walnut', 'steel', 'olive', 'wine', 'mint'][i], ['wainscot', 'boards', 'beadboard', 'wainscot', 'skirting', 'band', 'boards', 'wainscot', 'tile', 'steel', 'skirting', 'skirting', 'band', 'stone', 'hazard', 'wainscot', 'skirting', 'beadboard', 'skirting', 'steel', 'band', 'boards', 'tile'][i], ['white', 'walnut', 'white', 'walnut', 'oak', 'coral', 'walnut', 'cherry', 'denim', 'steel', 'ink', 'walnut', 'rust', 'slate', 'charcoal', 'cherry', 'walnut', 'mint', 'walnut', 'slate', 'toxic', 'walnut', 'jade'][i]), d, 8 + i % 6 * 101, 8 + (i / 6 | 0) * 42, 97));
  Q.forEach((d, i) => at2(wall('paint', 'bone', d, ['walnut', 'cherry', 'white', 'teal', 'rust', 'grey', 'steel', 'denim', 'charcoal', 'oak'][i]), d, 8 + i % 6 * 101, 188 + (i / 6 | 0) * 42, 97));
  Object.keys(COLOURS).forEach((k, i) => at2(wall('paint', k, 'band', k), k, 8 + i % 12 * 51, 286 + (i / 12 | 0) * 42, 47));
  return done(); } };
