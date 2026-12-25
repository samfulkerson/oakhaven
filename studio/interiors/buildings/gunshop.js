// Gun & Pawn: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'gunshop', W: 448, H: 320, floors: ['sk0'], from: { sk0: [224, 296] },
  say: { sk0: {"Office": "An index card. Are you the patient kind?", "Pawn storage": "Wedding rings, tagged and dated.", "Gun room": "The black rifles are gone. The old ones stayed.", "Way out": "Bars on every window. Glass all over."} },
  draw(fl) {
/*KIT*/
  const W = ['#c8b890', '#6a2a22'], C = ['#8a7a62', '#7e6e58'];
  const shelf = (X, Y, w, n, cols = ['#c03a2e', '#d9b02a', '#2a7a4a', '#2a52a8', '#e8e4d4']) => cab(X, Y, w, 30, '#8a8e92', () => { for (let r = 0; r < 3; r++) { R(X + 1, Y + 10 + r * 9, w - 2, 1, '#c8ced2'); for (let a = X + 3; a < X + w - 6; a += 6) if (H2(a, r, n) > .42) R(a, Y + 4 + r * 9, 4, 6, cols[H2(a, r, n + 1) * cols.length | 0]); } });
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  tile(8, 28, 140, 104, '#6a4a3a', '#5e4032', 10); tile(154, 28, 138, 104, '#7a6a5a', '#6e5e50', 10); tile(298, 28, 142, 104, '#4a4e46', '#42463e', 10); tile(8, 158, 432, 154, '#8a7458', '#7e684e', 12);
  shell(); face(8, 6, 140, 22, ...W); face(154, 6, 138, 22, ...W); face(298, 6, 142, 22, ...W);
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], ...W); gapV(66, 34, 132, ...C); gapV(212, 34, 132, ...C); gapV(358, 34, 132, ...C); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); win2(60); win2(130); win2(290); win2(360);
  pr(358, 133, 34, 25, 0, () => { R(358, 133, 34, 25, '#5a6066'); R(358, 133, 34, 1, '#aab4bc'); R(362, 137, 26, 2, '#3a4046'); R(362, 151, 26, 2, '#3a4046'); R(382, 144, 4, 4, '#d9b02a'); }); cars[cars.length - 1].tag = 'vdoor';
  strip(70, 29, 0); strip(360, 29, 0);
  counter(30, 72, 60, '#4a3a2a', '#8a6a4a', () => { R(40, 68, 14, 4, '#e8e4d4'); R(70, 67, 10, 5, '#2a2a2e'); }); site('card', 'Office safe', 60, 96, 'the gun room key'); cab(108, 40, 30, 30, '#3a3e42', () => { R(114, 46, 18, 18, '#2a2e32'); R(121, 53, 5, 5, '#c9a24a'); });
  shelf(160, 34, 52, 111, ['#c9a24a', '#8a9298', '#8a3a2e', '#2a2a2e']); shelf(232, 34, 52, 113, ['#c9a24a', '#8a9298', '#2a52a8', '#2a2a2e']); site('pawn1', 'Pawn shelves', 186, 82, 'what people pawned'); site('pawn2', 'Pawn shelves', 258, 82, 'what people pawned');
  for (const X of [306, 396]) cab(X, 34, 36, 40, '#4a3a2a', () => { for (let i = 0; i < 5; i++) { R(X + 4 + i * 7, 40, 2, 30, '#2a2a2e'); R(X + 3 + i * 7, 58, 4, 12, '#7a5030'); } }); site('lk1', 'Rifle racks', 324, 88, 'the best ammo', 1); site('lk2', 'Rifle racks', 414, 88, 'the best ammo', 1); crate(362, 40, 14, 10, '#4d5a34'); sgn('GUNS', 366, 12, '#6a2a22');
  for (const [i, X] of [[1, 40], [2, 130]]) { caseG(X, 210, 70, 24, () => { for (let a = 0; a < 5; a++) R(X + 6 + a * 12, 218, 9, 4, '#2a2a2e'); }); site('case' + i, 'Display case', X + 35, 246, 'ammo'); }
  cab(262, 176, 80, 32, '#5a4a3a', () => { for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) if (H2(i, r, 117) > .5) R(266 + i * 9, 181 + r * 9, 7, 6, '#4d5a34'); }); site('ammo', 'Ammo shelf', 302, 222, 'ammo'); caseG(360, 210, 70, 24, () => { for (let a = 0; a < 6; a++) R(366 + a * 10, 218 + (a % 2) * 3, 3, 3, '#f0d070'); }); site('jewel', 'Pawn case', 395, 246, 'odds and ends');
  shelf(36, 266, 60, 119, ['#8a9298', '#6a4a32', '#2a2a2e']); site('stuff', 'Junk shelf', 108, 296, 'odds and ends'); counter(262, 272, 70, '#6a2a22', '#c8b890', () => pc(270, 271, 0)); site('till', 'Front counter', 297, 300, 'odds and ends'); sgn('GUN & PAWN', 160, 172, '#6a2a22'); paper(150, 250, 100, 50, 24, 121);
  places.push(['Office', 8, 28, 140, 104], ['Pawn storage', 154, 28, 138, 104], ['Gun room', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
