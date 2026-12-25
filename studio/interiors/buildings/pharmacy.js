// Pharmacy: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'pharmacy', W: 448, H: 320, floors: ['sp0'], from: { sp0: [224, 296] },
  say: { sp0: {"Office": "A note is still taped to the register roll.", "Break room": "Two mugs. One says Ruth.", "Back stockroom": "Gauze and saline, like the note said.", "Way out": "The sign still says 24 HRS."} },
  draw(fl) {
/*KIT*/
  const W = ['#d8e0dc', '#2a7a5a'], C = ['#c8d4ce', '#bccac2'];
  const shelf = (X, Y, w, n, cols = ['#c03a2e', '#d9b02a', '#2a7a4a', '#2a52a8', '#e8e4d4']) => cab(X, Y, w, 30, '#8a8e92', () => { for (let r = 0; r < 3; r++) { R(X + 1, Y + 10 + r * 9, w - 2, 1, '#c8ced2'); for (let a = X + 3; a < X + w - 6; a += 6) if (H2(a, r, n) > .42) R(a, Y + 4 + r * 9, 4, 6, cols[H2(a, r, n + 1) * cols.length | 0]); } });
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  tile(8, 28, 140, 104, '#9a8a6a', '#8e7e60', 10); tile(154, 28, 138, 104, '#b8b0a0', '#aca494', 10); tile(298, 28, 142, 104, '#8a9296', '#80888c', 10); tile(8, 158, 432, 154, '#e0e8e4', '#c8d8d0', 12);
  shell(); face(8, 6, 140, 22, ...W); face(154, 6, 138, 22, ...W); face(298, 6, 142, 22, ...W);
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], ...W); gapV(66, 34, 132, ...C); gapV(212, 34, 132, ...C); gapV(358, 34, 132, ...C); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); win2(60); win2(130); win2(290); win2(360);
  pr(358, 133, 34, 25, 0, () => { R(358, 133, 34, 25, '#5a6066'); R(358, 133, 34, 1, '#aab4bc'); R(362, 137, 26, 2, '#3a4046'); R(362, 151, 26, 2, '#3a4046'); R(382, 144, 4, 4, '#d9b02a'); }); cars[cars.length - 1].tag = 'vdoor';
  strip(70, 29, 0); strip(360, 29, 0);
  counter(40, 70, 64, '#3a7a6a', '#e8ecec', () => { pc(46, 69, 0); R(70, 66, 20, 5, '#e8e4d4'); }); site('card', 'Office desk', 72, 94, 'the stockroom key'); cab(14, 34, 24, 30, '#8a9298', () => { for (let i = 0; i < 3; i++) R(17, 40 + i * 8, 18, 2, '#4a5258'); });
  vend(166, 34, '#2a52a8'); site('vend', 'Vending machine', 173, 66, 'food'); counter(206, 92, 50, '#8a7a5a', '#d8d4c4', () => { R(214, 87, 5, 5, '#e8e4d4'); R(232, 87, 5, 5, '#c03a2e'); }); chair(216, 108); chair(236, 108);
  meds(306, 34, 34, 40, 3); meds(398, 34, 34, 40, 5); site('lk1', 'Stock shelves', 324, 88, 'the best medicine', 1); site('lk2', 'Stock shelves', 414, 88, 'the best medicine', 1); crate(362, 40); crate(374, 46); sgn('STOCK', 366, 12, '#10141a');
  for (const [X, Y, n] of [[30, 188, 11], [30, 244, 13], [110, 188, 17], [110, 244, 19]]) shelf(X, Y, 56, n); site('aisle1', 'Shelves', 58, 230, 'odds and ends'); site('aisle2', 'Shelves', 138, 286, 'odds and ends');
  counter(286, 214, 120, '#2a7a5a', '#e8ecec', () => { pc(296, 213, 0); R(330, 209, 8, 7, '#e8e4d4'); R(372, 211, 6, 4, '#c03a2e'); }); site('rx1', 'Dispensary counter', 320, 240, 'medicine'); meds(400, 250, 34, 36, 7); site('rx2', 'Medicine cabinet', 416, 298, 'medicine'); sgn('PHARMACY', 346, 176, '#2a7a5a'); plant(186, 282, 1); paper(180, 180, 100, 100, 30, 9);
  places.push(['Office', 8, 28, 140, 104], ['Break room', 154, 28, 138, 104], ['Back stockroom', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
