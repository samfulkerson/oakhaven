// Fresh Market: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'market', W: 448, H: 320, floors: ['sm0'], from: { sm0: [224, 296] },
  say: { sm0: {"Office": "A schedule with every shift crossed out.", "Loading room": "Pallets still wrapped, then slashed open.", "Cold room": "Cold enough once. Some of it kept.", "Way out": "Carts left in a tangle."} },
  draw(fl) {
/*KIT*/
  const W = ['#dcd8c8', '#2f6a3a'], C = ['#c4c4b4', '#b6b6a6'];
  const shelf = (X, Y, w, n, cols = ['#c03a2e', '#d9b02a', '#2a7a4a', '#2a52a8', '#e8e4d4']) => cab(X, Y, w, 30, '#8a8e92', () => { for (let r = 0; r < 3; r++) { R(X + 1, Y + 10 + r * 9, w - 2, 1, '#c8ced2'); for (let a = X + 3; a < X + w - 6; a += 6) if (H2(a, r, n) > .42) R(a, Y + 4 + r * 9, 4, 6, cols[H2(a, r, n + 1) * cols.length | 0]); } });
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  tile(8, 28, 140, 104, '#8a7a5a', '#7e6e50', 10); tile(154, 28, 138, 104, '#8a8e8a', '#7e827e', 12); tile(298, 28, 142, 104, '#b0ccd4', '#a0bec8', 10); tile(8, 158, 432, 154, '#e4e0d0', '#d0ccba', 14);
  shell(); face(8, 6, 140, 22, ...W); face(154, 6, 138, 22, ...W); face(298, 6, 142, 22, ...W);
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], ...W); gapV(66, 34, 132, ...C); gapV(212, 34, 132, ...C); gapV(358, 34, 132, ...C); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); win2(60); win2(130); win2(290); win2(360);
  pr(358, 133, 34, 25, 0, () => { R(358, 133, 34, 25, '#5a6066'); R(358, 133, 34, 1, '#aab4bc'); R(362, 137, 26, 2, '#3a4046'); R(362, 151, 26, 2, '#3a4046'); R(382, 144, 4, 4, '#d9b02a'); }); cars[cars.length - 1].tag = 'vdoor';
  strip(70, 29, 0); strip(360, 29, 0);
  counter(30, 72, 60, '#6e4c2e', '#8a6a4a', () => { pc(38, 71, 0); R(58, 68, 20, 4, '#e8e4d4'); }); site('card', 'Manager\'s desk', 60, 96, 'the cold room key'); cab(112, 34, 26, 34, '#8a9298', () => { for (let i = 0; i < 3; i++) R(115, 41 + i * 9, 20, 2, '#4a5258'); });
  for (const [X, Y] of [[164, 36], [178, 36], [164, 46], [260, 40], [272, 48], [170, 100], [184, 104], [266, 100]]) crate(X, Y, 12, 10); site('pallet', 'Pallets', 188, 70, 'food');
  meds(306, 34, 34, 40, 61); meds(398, 34, 34, 40, 63); site('lk1', 'Cold shelves', 324, 88, 'the best food', 1); site('lk2', 'Cold shelves', 414, 88, 'the best food', 1); crate(362, 40); sgn('COLD', 366, 12, '#2a5a7a');
  for (const [X, Y, n] of [[30, 184, 71], [30, 236, 73], [112, 184, 77], [112, 236, 79], [262, 184, 83], [262, 236, 89]]) shelf(X, Y, 62, n); site('aisle1', 'Aisle shelves', 60, 224, 'food'); site('aisle2', 'Aisle shelves', 142, 276, 'food'); site('aisle3', 'Aisle shelves', 292, 224, 'food'); site('aisle4', 'Aisle shelves', 292, 276, 'food');
  for (const [i, X] of [[1, 356], [2, 400]]) { counter(X, 270, 32, '#2f6a3a', '#c8ccd0', () => pc(X + 4, 269, 0)); sgn(String(i + 2), X + 16, 248, '#10141a'); } site('reg', 'Register 3', 372, 298, 'odds and ends'); meds(398, 174, 36, 44, 91); site('drinks', 'Drink fridge', 382, 214, 'water'); sgn('FRESH MARKET', 160, 164, '#2f6a3a');
  places.push(['Office', 8, 28, 140, 104], ['Loading room', 154, 28, 138, 104], ['Cold room', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
