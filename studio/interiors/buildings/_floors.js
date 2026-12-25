// every floor design, then every colour set: python3 studio/interiors/build.py _floors --look, then open /tmp/interiors/_floors/s0.png
globalThis.BUILDING = {
  id: '_floors', W: 624, H: 440, floors: ['s0', 's1'], from: { s0: [14, 430], s1: [14, 430] }, say: { s0: {}, s1: {} }, wear: [0, 1],      // s0 as new, s1 a year on
  draw(fl) {
/*KIT*/
  const L = Object.keys(FLOORS), K = Object.keys(COLOURS); R(0, 0, MW, MH, '#1a1814'); R(8, MH - 14, MW - 16, 8, '#4a4a44'); mark(8, MH - 14, MW - 16, 8, 1);
  L.forEach((d, i) => { const x = 8 + i % 8 * 76, y = 8 + (i / 8 | 0) * 58, k = ['domino', 'seaside', 'bone', 'white', 'steel', 'racing', 'nursery', 'mint', 'white', 'teal', 'sand', 'bone', 'white', 'grey', 'charcoal', 'moss', 'sand', 'slate', 'oak', 'cherry', 'walnut', 'ash', 'denim', 'slate', 'hotel', 'wine', 'cinema', 'arcade', 'moss', 'steel', 'slate', 'charcoal', 'sand'][i % 33]; floor(d, k, x, y, 72, 44); TC(d.toUpperCase(), x + 36, y + 46, '#e8dcc0'); });
  K.forEach((k, i) => { const x = 8 + i % 12 * 51, y = 304 + (i / 12 | 0) * 38; floor('bigcheck', k, x, y, 24, 24); floor('carpet', k, x + 24, y, 23, 24); R(x, y + 24, 47, 3, `rgb(${COLOURS[k][2].join()})`); TC(k.toUpperCase(), x + 23, y + 29, '#e8dcc0'); });
  return done(); } };
