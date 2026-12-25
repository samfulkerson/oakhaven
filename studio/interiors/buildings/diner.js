// Rosie’s Diner: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'diner', W: 448, H: 320, floors: ['sd0'], from: { sd0: [224, 296] },
  say: { sd0: {"Office": "Order pads, filled in until nobody came.", "Kitchen": "The grill is cold. The spatula is where she left it.", "Walk-in freezer": "Rosie labelled everything.", "Way out": "The bell over the door still works."} },
  draw(fl) {
/*KIT*/
  const W = ['#c8d0d2', '#a83a32'], C = ['#c8c8c0', '#b8b8b0'];
  const shelf = (X, Y, w, n, cols = ['#c03a2e', '#d9b02a', '#2a7a4a', '#2a52a8', '#e8e4d4']) => cab(X, Y, w, 30, '#8a8e92', () => { for (let r = 0; r < 3; r++) { R(X + 1, Y + 10 + r * 9, w - 2, 1, '#c8ced2'); for (let a = X + 3; a < X + w - 6; a += 6) if (H2(a, r, n) > .42) R(a, Y + 4 + r * 9, 4, 6, cols[H2(a, r, n + 1) * cols.length | 0]); } });
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  tile(8, 28, 140, 104, '#8a6a4a', '#7e6042', 10); tile(154, 28, 138, 104, '#b8bcbe', '#a8acae', 8); tile(298, 28, 142, 104, '#a8c8d4', '#98bac8', 10); tile(8, 158, 432, 154, '#e8e4da', '#3a3a3e', 12);
  shell(); face(8, 6, 140, 22, ...W); face(154, 6, 138, 22, ...W); face(298, 6, 142, 22, ...W);
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], ...W); gapV(66, 34, 132, ...C); gapV(212, 34, 132, ...C); gapV(358, 34, 132, ...C); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); win2(60); win2(130); win2(290); win2(360);
  pr(358, 133, 34, 25, 0, () => { R(358, 133, 34, 25, '#5a6066'); R(358, 133, 34, 1, '#aab4bc'); R(362, 137, 26, 2, '#3a4046'); R(362, 151, 26, 2, '#3a4046'); R(382, 144, 4, 4, '#d9b02a'); }); cars[cars.length - 1].tag = 'vdoor';
  strip(70, 29, 0); strip(360, 29, 0);
  counter(30, 72, 60, '#6e4c2e', '#8a6a4a', () => { R(40, 67, 14, 5, '#e8e4d4'); R(66, 66, 8, 6, '#c03a2e'); }); site('card', 'Desk drawer', 60, 96, 'the freezer key'); cab(110, 34, 28, 34, '#7a5a3a', () => { for (let i = 0; i < 3; i++) R(113, 41 + i * 9, 22, 2, '#38241a'); });
  pr(162, 34, 56, 30, 10, () => { R(162, 40, 56, 24, '#8a9298'); R(162, 40, 56, 3, '#2a2a2e'); for (let i = 0; i < 4; i++) R(167 + i * 13, 34, 9, 6, '#4a4e52'); }); meds(250, 34, 34, 36, 21); site('pantry', 'Pantry shelf', 266, 84, 'food'); counter(170, 98, 60, '#8a9298', '#e8ecec', () => { R(180, 92, 16, 6, '#e8e4d4'); R(208, 93, 8, 5, '#c89a5a'); });
  meds(306, 34, 34, 40, 23); meds(398, 34, 34, 40, 25); R(306, 34, 34, 3, '#f0f8fa'); R(398, 34, 34, 3, '#f0f8fa'); site('lk1', 'Freezer racks', 324, 88, 'the best food', 1); site('lk2', 'Freezer racks', 414, 88, 'the best food', 1); crate(362, 40); sgn('COLD', 366, 12, '#2a5a7a');
  counter(36, 192, 170, '#a83a32', '#e8ecec', () => { R(48, 186, 12, 5, '#c89a5a'); R(48, 183, 12, 4, '#d9a860'); R(100, 187, 6, 5, '#e8e4d4'); R(150, 185, 14, 7, '#8a9298'); }); for (let i = 0; i < 6; i++) pr(46 + i * 27, 212, 10, 12, 4, () => { R(46 + i * 27, 212, 10, 4, '#c03a2e'); R(50 + i * 27, 216, 2, 8, '#9aa0a4'); }); site('bar', 'Under the counter', 120, 236, 'food and drink'); sgn('ROSIE\'S', 120, 162, '#a83a32');
  for (const [i, X, Y] of [[1, 270, 186], [2, 360, 186], [3, 40, 260], [4, 120, 260], [5, 270, 252], [6, 360, 252]]) { R(X, Y, 16, 26, '#a83a32'); box(X, Y + 8, 16, 18); R(X + 52, Y, 16, 26, '#a83a32'); box(X + 52, Y + 8, 16, 18); pr(X + 20, Y + 4, 28, 18, 8, () => { R(X + 20, Y + 4, 28, 12, '#e8ecec'); R(X + 32, Y + 16, 4, 6, '#8a9298'); R(X + 25, Y + 8, 6, 3, '#c89a5a'); }); }
  site('booth1', 'Booth', 304, 230, 'what people left'); site('booth2', 'Booth', 154, 302, 'what people left'); vend(412, 164, '#2a52a8'); site('cool', 'Drinks fridge', 419, 196, 'water');
  places.push(['Office', 8, 28, 140, 104], ['Kitchen', 154, 28, 138, 104], ['Walk-in freezer', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
