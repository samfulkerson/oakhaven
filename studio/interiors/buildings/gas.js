// Gas station: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'gas', W: 448, H: 320, floors: ['sg0'], from: { sg0: [224, 296] },
  say: { sg0: {"Office": "A receipt roll with the times written on it.", "Restroom": "The key is on a hubcap. Nobody locked it.", "Supply cage": "The good stock, behind wire.", "Way out": "NO GAS, on every pump."} },
  draw(fl) {
/*KIT*/
  const W = ['#d8d4c4', '#b8302a'], C = ['#b8b4a8', '#aaa69a'];
  const shelf = (X, Y, w, n, cols = ['#c03a2e', '#d9b02a', '#2a7a4a', '#2a52a8', '#e8e4d4']) => cab(X, Y, w, 30, '#8a8e92', () => { for (let r = 0; r < 3; r++) { R(X + 1, Y + 10 + r * 9, w - 2, 1, '#c8ced2'); for (let a = X + 3; a < X + w - 6; a += 6) if (H2(a, r, n) > .42) R(a, Y + 4 + r * 9, 4, 6, cols[H2(a, r, n + 1) * cols.length | 0]); } });
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  tile(8, 28, 140, 104, '#7a7268', '#6e665c', 10); tile(154, 28, 138, 104, '#c8d4d8', '#b4c4c8', 8); tile(298, 28, 142, 104, '#6a6e72', '#606468', 10); tile(8, 158, 432, 154, '#c8c4b4', '#b8b4a4', 14);
  shell(); face(8, 6, 140, 22, ...W); face(154, 6, 138, 22, ...W); face(298, 6, 142, 22, ...W);
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], ...W); gapV(66, 34, 132, ...C); gapV(212, 34, 132, ...C); gapV(358, 34, 132, ...C); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); win2(60); win2(130); win2(290); win2(360);
  pr(358, 133, 34, 25, 0, () => { R(358, 133, 34, 25, '#5a6066'); R(358, 133, 34, 1, '#aab4bc'); R(362, 137, 26, 2, '#3a4046'); R(362, 151, 26, 2, '#3a4046'); R(382, 144, 4, 4, '#d9b02a'); }); cars[cars.length - 1].tag = 'vdoor';
  strip(70, 29, 0); strip(360, 29, 0);
  counter(30, 72, 60, '#5a5a62', '#c8ccd0', () => { pc(38, 71, 0); R(58, 68, 22, 4, '#e8e4d4'); }); site('card', 'Cash drawer', 60, 96, 'the supply key'); paper(20, 90, 110, 30, 22, 31); cab(112, 34, 26, 34, '#8a3a2e', () => { for (let i = 0; i < 3; i++) R(115, 41 + i * 9, 20, 2, '#38141a'); });
  for (const X of [172, 214]) { R(X, 30, 22, 14, '#8ab8c8'); pr(X + 4, 40, 14, 20, 10, () => { R(X + 4, 40, 14, 8, '#e8ecec'); R(X + 6, 48, 10, 12, '#f8faf8'); }); } meds(256, 40, 28, 32, 33); site('rest', 'Restroom cabinet', 270, 90, 'medicine');
  shelf(306, 34, 40, 35); shelf(394, 34, 40, 37); site('lk1', 'Caged shelves', 324, 82, 'the best of the stock', 1); site('lk2', 'Caged shelves', 414, 82, 'the best of the stock', 1); crate(360, 40); crate(372, 48); sgn('CAGE', 366, 12, '#10141a');
  for (const [X, Y, n] of [[40, 190, 41], [40, 250, 43], [130, 190, 47], [130, 250, 53]]) shelf(X, Y, 60, n); site('snack1', 'Snack aisle', 70, 232, 'food'); site('snack2', 'Snack aisle', 160, 292, 'food'); meds(398, 176, 36, 44, 55); meds(398, 236, 36, 44, 57); site('cooler', 'Drink coolers', 380, 214, 'water'); site('cooler2', 'Drink coolers', 380, 274, 'water');
  counter(262, 232, 70, '#b8302a', '#e8e4d4', () => { pc(270, 231, 0); R(300, 227, 6, 7, '#d9b02a'); R(312, 227, 6, 7, '#c03a2e'); }); site('till', 'Front counter', 296, 262, 'odds and ends'); sgn('GAS & GO', 296, 180, '#b8302a'); crate(268, 284, 12, 10, '#a8302a'); crate(282, 288, 12, 10, '#a8302a');
  places.push(['Office', 8, 28, 140, 104], ['Restroom', 154, 28, 138, 104], ['Supply cage', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
