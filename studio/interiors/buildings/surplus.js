// Army surplus store: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'surplus', W: 448, H: 320, floors: ['su0'], from: { su0: [224, 296] },
  say: { su0: {"Office": "A guest book by the till. Sign on the way out.", "Changing room": "Old clothes folded on the bench.", "Stockroom": "What Ryan left is gone. There is still more.", "Way out": "A crate of boots that don't match."} },
  draw(fl) {
/*KIT*/
  const W = ['#a8a47c', '#4a4a32'], C = ['#8a866a', '#7e7a60'];
  const shelf = (X, Y, w, n, cols = ['#c03a2e', '#d9b02a', '#2a7a4a', '#2a52a8', '#e8e4d4']) => cab(X, Y, w, 30, '#8a8e92', () => { for (let r = 0; r < 3; r++) { R(X + 1, Y + 10 + r * 9, w - 2, 1, '#c8ced2'); for (let a = X + 3; a < X + w - 6; a += 6) if (H2(a, r, n) > .42) R(a, Y + 4 + r * 9, 4, 6, cols[H2(a, r, n + 1) * cols.length | 0]); } });
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  tile(8, 28, 140, 104, '#7a6a4a', '#6e5e40', 10); tile(154, 28, 138, 104, '#8a8468', '#7e785e', 10); tile(298, 28, 142, 104, '#56584a', '#4c4e42', 10); tile(8, 158, 432, 154, '#9a9478', '#8e886e', 14);
  shell(); face(8, 6, 140, 22, ...W); face(154, 6, 138, 22, ...W); face(298, 6, 142, 22, ...W);
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], ...W); gapV(66, 34, 132, ...C); gapV(212, 34, 132, ...C); gapV(358, 34, 132, ...C); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); win2(60); win2(130); win2(290); win2(360);
  pr(358, 133, 34, 25, 0, () => { R(358, 133, 34, 25, '#5a6066'); R(358, 133, 34, 1, '#aab4bc'); R(362, 137, 26, 2, '#3a4046'); R(362, 151, 26, 2, '#3a4046'); R(382, 144, 4, 4, '#d9b02a'); }); cars[cars.length - 1].tag = 'vdoor';
  strip(70, 29, 0); strip(360, 29, 0);
  counter(30, 72, 60, '#4a4a32', '#8a866a', () => { R(40, 68, 20, 4, '#e8e4d4'); }); site('card', 'Guest book desk', 60, 96, 'the stockroom key'); cab(112, 34, 26, 34, '#4d5a34', () => { for (let i = 0; i < 3; i++) R(115, 41 + i * 9, 20, 2, '#2a321c'); });
  for (const X of [164, 200, 236]) { R(X, 30, 26, 40, '#5a6a44'); for (let a = 2; a < 26; a += 6) R(X + a, 30, 2, 40, '#4a5a36'); } seats(188, 98, 4); site('bench', 'Folded clothes', 212, 82, 'what people left');
  shelf(306, 34, 40, 131, ['#4d5a34', '#6a6a4a', '#8a7a4a']); shelf(394, 34, 40, 133, ['#4d5a34', '#6a6a4a', '#8a7a4a']); site('lk1', 'Stock shelves', 324, 82, 'the best gear', 1); site('lk2', 'Stock shelves', 414, 82, 'the best gear', 1); crate(360, 40, 14, 10, '#4d5a34'); crate(372, 50, 14, 10, '#4d5a34'); sgn('STOCK', 366, 12, '#10141a');
  for (const [X, Y, n] of [[30, 186, 137], [116, 186, 139]]) shelf(X, Y, 64, n, ['#4d5a34', '#6a6a4a', '#8a9298']); site('canteen', 'Canteen shelf', 62, 228, 'water'); site('mre', 'Ration shelf', 148, 228, 'food');
  for (const X of [262, 348]) pr(X, 186, 70, 30, 10, () => { R(X, 188, 70, 2, '#c8ced2'); R(X + 3, 188, 2, 28, '#8a9298'); R(X + 65, 188, 2, 28, '#8a9298'); for (let i = 0; i < 9; i++) R(X + 7 + i * 6, 190, 5, 18, ['#4d5a34', '#6a6a4a', '#3c4728'][i % 3]); }); site('coats', 'Coat racks', 297, 232, 'pockets'); site('coats2', 'Coat racks', 383, 232, 'pockets');
  for (const [X, Y] of [[40, 262], [58, 270], [44, 282], [112, 266], [132, 280]]) crate(X, Y, 16, 12, '#4d5a34'); site('foot', 'Footlockers', 88, 290, 'ammo'); counter(280, 272, 70, '#4a4a32', '#8a866a', () => { pc(288, 271, 0); R(320, 268, 14, 4, '#e8e4d4'); }); site('till', 'Front counter', 315, 300, 'odds and ends'); sgn('SURPLUS', 186, 164, '#4a4a32');
  places.push(['Office', 8, 28, 140, 104], ['Changing room', 154, 28, 138, 104], ['Stockroom', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
