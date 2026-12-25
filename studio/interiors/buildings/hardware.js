// Hardware store: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'hardware', W: 448, H: 320, floors: ['sh0'], from: { sh0: [224, 296] },
  say: { sh0: {"Office": "A bag of rock salt by the door, slumped over.", "Cutting room": "Sawdust, and one chain cut short.", "Stockroom": "Old habits. It was locked.", "Way out": "SOLD OUT OF PLYWOOD, in marker."} },
  draw(fl) {
/*KIT*/
  const W = ['#d0bc94', '#8a5a2a'], C = ['#a89a80', '#9c8e74'];
  const shelf = (X, Y, w, n, cols = ['#c03a2e', '#d9b02a', '#2a7a4a', '#2a52a8', '#e8e4d4']) => cab(X, Y, w, 30, '#8a8e92', () => { for (let r = 0; r < 3; r++) { R(X + 1, Y + 10 + r * 9, w - 2, 1, '#c8ced2'); for (let a = X + 3; a < X + w - 6; a += 6) if (H2(a, r, n) > .42) R(a, Y + 4 + r * 9, 4, 6, cols[H2(a, r, n + 1) * cols.length | 0]); } });
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  tile(8, 28, 140, 104, '#8a6a4a', '#7e6042', 10); tile(154, 28, 138, 104, '#9a8a6a', '#8c7c5e', 8); tile(298, 28, 142, 104, '#6a6a66', '#60605c', 10); tile(8, 158, 432, 154, '#b0a890', '#a49c84', 14);
  shell(); face(8, 6, 140, 22, ...W); face(154, 6, 138, 22, ...W); face(298, 6, 142, 22, ...W);
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], ...W); gapV(66, 34, 132, ...C); gapV(212, 34, 132, ...C); gapV(358, 34, 132, ...C); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); win2(60); win2(130); win2(290); win2(360);
  pr(358, 133, 34, 25, 0, () => { R(358, 133, 34, 25, '#5a6066'); R(358, 133, 34, 1, '#aab4bc'); R(362, 137, 26, 2, '#3a4046'); R(362, 151, 26, 2, '#3a4046'); R(382, 144, 4, 4, '#d9b02a'); }); cars[cars.length - 1].tag = 'vdoor';
  strip(70, 29, 0); strip(360, 29, 0);
  counter(30, 72, 60, '#6e4c2e', '#8a6a4a', () => { R(40, 68, 18, 4, '#e8e4d4'); R(70, 66, 8, 6, '#c03a2e'); }); site('card', 'Rock salt bag', 120, 96, 'the back door key'); sack(108, 68); sack(118, 70); sack(112, 62);
  pr(176, 52, 70, 30, 12, () => { R(176, 62, 70, 12, '#a87838'); R(176, 62, 70, 2, '#c8a060'); R(180, 74, 4, 8, '#5a3a22'); R(238, 74, 4, 8, '#5a3a22'); R(208, 52, 2, 20, '#9aa0a4'); R(204, 58, 10, 8, '#8a9298'); }); site('bench', 'Workbench', 210, 104, 'batteries and scrap');
  shelf(306, 34, 40, 95, ['#8a9298', '#c8a060', '#5a6066']); shelf(394, 34, 40, 97, ['#8a9298', '#c8a060', '#5a6066']); site('lk1', 'Stock shelves', 324, 82, 'the best scrap', 1); site('lk2', 'Stock shelves', 414, 82, 'the best scrap', 1); crate(360, 40); crate(372, 48); sgn('STOCK', 366, 12, '#10141a');
  for (const [X, Y, n] of [[30, 186, 101], [30, 246, 103], [116, 186, 107], [116, 246, 109]]) shelf(X, Y, 64, n, ['#8a9298', '#d9b02a', '#c03a2e', '#5a6066']); site('nails', 'Parts bins', 60, 228, 'batteries and scrap'); site('paint', 'Paint shelf', 148, 288, 'scrap');
  cab(262, 180, 70, 34, '#5a4a3a', () => { for (let i = 0; i < 8; i++) { R(267 + i * 8, 184, 2, 26, '#c8a060'); R(265 + i * 8, 184, 6, 5, '#7a8288'); } }); site('tools', 'Tool wall', 296, 228, 'scrap');
  for (let i = 0; i < 4; i++) pr(360, 190 + i * 24, 70, 10, 6, () => { R(360, 190 + i * 24, 70, 8, '#c8a060'); R(360, 193 + i * 24, 70, 1, '#8a6a3a'); }); site('lumber', 'Lumber stack', 346, 262, 'odds and ends'); counter(262, 274, 60, '#8a5a2a', '#c8ccd0', () => pc(270, 273, 0)); site('till', 'Paint counter', 292, 302, 'odds and ends'); sgn('HARDWARE', 186, 164, '#8a5a2a');
  places.push(['Office', 8, 28, 140, 104], ['Cutting room', 154, 28, 138, 104], ['Stockroom', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
