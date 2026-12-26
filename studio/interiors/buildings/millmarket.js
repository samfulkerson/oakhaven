// Millbrook, Valley Market: deli, stockroom and walk-in cooler across the back, the shop floor in front. Green and cream. Hardly anyone's been.
globalThis.BUILDING = {
  id: 'millmarket', W: 448, H: 320, floors: ['mm0'], from: { mm0: [224, 296] }, wear: .65,
  say: { mm0: { 'Deli': 'Number 41 is still showing.', 'Stockroom': 'Delivery, unopened. It was due on a Friday.', 'Walk-in cooler': 'Still cold. The dam never stopped.', 'Checkouts': 'CASH ONLY. Some people left the cash.', 'Way out': 'One cart, half full, pointed at the door.' } },
  draw(fl) {
/*KIT*/
  floor('penny', 'mint', 8, 28, 140, 104); floor('slab', 'sand', 154, 28, 138, 104); floor('plate', 'white', 298, 28, 142, 104); floor('lino', 'bone', 8, 158, 432, 154);
  shell(); face(8, 6, 140, 22, wall('tile', 'mint', 'tile', 'moss')); face(154, 6, 138, 22, wall('block', 'sand', 'hazard', 'mustard')); face(298, 6, 142, 22, wall('metal', 'mint', 'steel', 'steel'));
  hwall(132, [[8, 58], [100, 112], [246, 106], [386, 54]], wall('stripe', 'jade', 'boards', 'moss')); gapV(66, 34, 132, 'lino', 'bone'); gapV(212, 34, 132, 'lino', 'bone'); gapV(352, 34, 132, 'lino', 'bone'); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); shopDoor(204, 308); lamp(224, 300, 70, .8, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); for (const X of [50, 130, 290, 380]) winF(X, 30);
  rug(200, 289, 48, 14, '#2f5a3c', '#d8d0b0');
  for (const X of [50, 200, 330]) strip(X, 160, 1); strip(66, 29, 1); strip(212, 29, 0); strip(358, 29, 1);
  lockDoor(352, 133, '#5a9a5a');

  // ---- the deli: the case, the block, and the apron on its hook
  const apron = (X, Y) => { R(X + 3, Y, 1, 2, '#c8ced2'); R(X + 1, Y + 2, 5, 3, '#e4e0d2'); R(X, Y + 5, 7, 11, '#d8d4c4'); R(X, Y + 5, 1, 11, '#f0ece0'); R(X + 6, Y + 6, 1, 10, '#a8a492'); R(X + 1, Y + 15, 5, 1, '#8a8676'); R(X + 3, Y + 6, 1, 8, '#b8b4a2'); R(X + 1, Y + 9, 5, 4, '#c8c4b2'); R(X + 1, Y + 9, 5, 1, '#8a8676'); R(X + 4, Y + 7, 1, 3, '#c0c8cc'); R(X + 4, Y + 7, 2, 1, '#d9b84a'); R(X + 2, Y + 3, 3, 1, '#2f5a3c'); };
  kFrame(14, 9, 34, 16, '#8a9298'); R(16, 11, 30, 12, '#24303a'); TC('NOW 41', 31, 14, '#ff6a50');
  apron(122, 8); kRail(56, 11, 50); for (let i = 0; i < 4; i++) { const X = 60 + i * 12; R(X + 2, 13, 1, 3, '#c8ced2'); R(X, 16, 5, 7 - i % 2, '#9a4a38'); R(X, 16, 1, 7 - i % 2, '#c87860'); R(X + 1, 18, 3, 1, '#e8c8b0'); }
  site('card', 'Butcher’s apron', 126, 40, 'the cooler key');
  caseG(20, 62, 66, 22, () => { for (let i = 0; i < 7; i++) { const X = 24 + i * 9; R(X, 68, 8, 6, '#c8ccd0'); R(X, 68, 8, 1, '#eef2f4'); if (i % 3 === 1) continue; const k = ['#a8503e', '#d8b850', '#c87860', '#e8d8a0'][i % 4]; R(X + 1, 69, 5 + i % 2, 3, k); R(X + 1, 69, 5, 1, lit(k, 1.35)); R(X + 3, 70, 1, 1, '#f0e8d0'); R(X + 6, 66, 1, 3, '#2a2a2e'); R(X + 5, 65, 4, 2, '#e8e4d4'); } });
  site('case', 'Deli case', 52, 96, 'the best food out here');
  kTable(104, 80, 34, () => { R(108, 72, 14, 7, '#c89a6a'); R(108, 72, 14, 1, '#e8c090'); R(110, 74, 9, 1, '#a87a4e'); R(124, 73, 6, 4, '#c0c8cc'); R(130, 74, 5, 2, '#5a3c26'); R(112, 76, 3, 1, '#a87a4e'); });
  kBin(14, 108, '#7a8a80'); kSheets(30, 100, 60, 20, 4, 5);

  // ---- the stockroom: Friday's delivery, still wrapped
  const pallet = (X, Y, s) => pr(X, Y, 40, 34, 10, () => { for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) kBox(X + 1 + i * 13, Y + r * 9, 12, 10, ['#a8844e', '#b89460', '#98744a'][(i + r + s) % 3]); R(X, Y + 29, 40, 3, '#8a6a42'); R(X, Y + 29, 40, 1, '#c09a60'); for (const a of [2, 18, 34]) R(X + a, Y + 32, 4, 2, '#4a3520'); for (let a = 2; a < 38; a += 3) R(X + a, Y + 4 + a % 7, 1, 6, 'rgba(230,245,250,.28)'); R(X + 14, Y + 12, 12, 7, '#e8e4d4'); TC('FRI', X + 20, Y + 13, '#a83a32'); });
  pallet(162, 36, 0); pallet(248, 36, 1); site('stock', 'Delivery pallet', 182, 78, 'the best food out here');
  kShelfW(204, 8, 40, 11); kBoard(250, 9, 36, 14, 'DOCK', '#24303a');
  pr(236, 82, 22, 22, 7, () => { R(248, 82, 2, 16, '#c03a2e'); R(254, 82, 2, 16, '#c03a2e'); R(248, 82, 8, 2, '#e8786a'); R(236, 98, 20, 3, '#8a9298'); R(236, 98, 20, 1, '#c8ced2'); for (const a of [246, 252]) { R(a, 100, 5, 4, '#17171a'); R(a + 2, 101, 1, 2, '#8a9298'); } });
  kMop(160, 90); kStack(262, 92, 3);

  // ---- the walk-in cooler: everything still cold
  const cold = [(a, y, n) => jar(a, y, ['#d8d4c4', '#c8982a'][n % 2]), (a, y, n) => bottle(a, y, ['#4a8ab0', '#6aa8d0', '#3a7a5a'][n % 3]), (a, y, n) => carton(a, y, ['#e8e4da', '#3a6a9a'][n % 2], 5, 8), (a, y) => { R(a, y - 6, 8, 6, '#d8b850'); R(a, y - 6, 8, 1, '#f4dc80'); R(a + 2, y - 4, 2, 2, '#a8883a'); R(a + 6, y - 3, 1, 1, '#a8883a'); return 8; }];
  shelfUnit(306, 36, 44, 32, 211, cold, '#a8b8c0'); shelfUnit(390, 36, 44, 32, 223, cold, '#a8b8c0'); site('lk1', 'Cold shelves', 328, 78, 'lots of food', 1); site('lk2', 'Cold shelves', 412, 78, 'lots of food', 1);
  for (let i = 0; i < 2; i++) { crate(356 + i * 14, 40); } for (const [X, Y] of [[316, 100], [330, 108], [318, 112]]) sack(X, Y); sgn('COOLER', 368, 12, '#1a3a4a');

  // ---- the shop floor
  const tin = (a, y, n) => { const k = ['#c03a2e', '#e8e4da', '#2a6a9a', '#5a9a5a', '#d9b02a'][n % 5]; R(a, y - 6, 6, 6, '#aab2b8'); R(a, y - 6, 6, 1, '#f0f4f4'); R(a + 5, y - 5, 1, 5, '#6a7278'); R(a, y - 4, 6, 3, k); R(a, y - 4, 1, 3, lit(k, 1.35)); R(a + 2, y - 3, 2, 1, '#f0ece0'); return 6; };
  const cereal = (a, y, n) => carton(a, y, ['#c8702e', '#d9b02a', '#2a52a8', '#a8382e'][n % 4], 6, 7 + n % 2);
  const pasta = (a, y, n) => { R(a, y - 7, 5, 7, '#e8c870'); R(a, y - 7, 5, 2, ['#c03a2e', '#2a6a4a'][n % 2]); R(a, y - 5, 1, 5, '#f8e4a0'); R(a + 1, y - 4, 1, 3, '#c8a850'); R(a + 3, y - 4, 1, 3, '#c8a850'); R(a + 4, y - 5, 1, 5, '#b09040'); return 5; };
  shelfUnit(26, 184, 64, 30, 131, [tin, tin, tin, (a, y, n) => can(a, y, '#c03a2e')], '#5a7a62'); site('cans', 'Soup and tins', 58, 224, 'food');
  shelfUnit(110, 184, 64, 30, 137, [cereal, cereal, pasta], '#5a7a62'); site('dry', 'Dry goods', 142, 224, 'food');
  shelfUnit(26, 240, 64, 30, 139, [(a, y, n) => jar(a, y, ['#c8982a', '#a8382e', '#5a9a5a', '#7a4a6a'][n % 4]), (a, y, n) => bottle(a, y, ['#8a3a22', '#3a7a5a'][n % 2]), tin], '#5a7a62'); site('jars', 'Jars and sauces', 58, 280, 'food');
  shelfUnit(110, 240, 64, 30, 149, [pasta, (a, y, n) => { R(a, y - 8, 7, 8, '#e8e4da'); R(a, y - 8, 7, 1, '#ffffff'); R(a + 1, y - 6, 5, 3, ['#3a6a9a', '#c8702e'][n % 2]); R(a + 6, y - 7, 1, 7, '#b0aca0'); return 7; }], '#5a7a62');
  for (const [s, X] of [['1', 58], ['2', 142]]) { sgn('AISLE ' + s, X, 170, '#2f5a3c'); }
  kCooler(192, 172, 46, 36, 57); site('soda', 'Drinks fridge', 215, 218, 'water and odds and ends');
  // produce: slanted bins, the soft fruit gone and the hard stuff fine
  const bin = (X, Y, kind, word) => pr(X, Y, 44, 24, 10, () => { R(X, Y, 44, 14, '#8a623c'); R(X, Y, 44, 1, '#c89a6a'); R(X + 2, Y + 2, 40, 11, '#4a3520'); for (let i = 0; i < 30; i++) { const a = X + 3 + (i % 10) * 4 - (i / 10 & 1) , b = Y + 2 + (i / 10 | 0) * 3; if (H2(i, X, 61) < .2) continue; const k = [['#c03a2e', '#d8603a', '#a8c04a'], ['#d9882a', '#c8702e', '#e0a03a'], ['#b89a5a', '#a8884a', '#c8aa6a']][kind][i % 3]; R(a, b, 4, 4, lit(k, .7)); R(a, b, 3, 3, k); R(a, b, 1, 1, lit(k, 1.45)); if (kind === 1) R(a + 1, b - 1, 1, 1, '#4a6a2a'); } R(X, Y + 14, 44, 8, '#765334'); R(X, Y + 14, 44, 1, '#b08a58'); for (let a = 8; a < 40; a += 11) R(X + a, Y + 15, 1, 7, '#4a3520'); R(X + 14, Y + 16, 16, 5, '#24303a'); TC(['APPLES', 'SQUASH', 'SPUDS', 'GOURDS'][word ?? kind], X + 22, Y + 16, '#e8e4d4'); R(X + 1, Y + 22, 4, 2, '#2a1c10'); R(X + 39, Y + 22, 4, 2, '#2a1c10'); });
  bin(312, 176, 0); bin(382, 176, 1); bin(312, 224, 2); bin(382, 224, 1, 3); site('produce', 'Produce bins', 356, 252, 'odds and ends');
  // carts
  const cart = (X, Y, full) => pr(X, Y, 18, 18, 6, () => { R(X + 2, Y + 3, 15, 1, '#e0e4e6'); R(X + 3, Y + 4, 13, 7, 'rgba(120,130,138,.35)'); for (let a = 3; a < 17; a += 3) R(X + a, Y + 4, 1, 8, '#98a2a8'); R(X + 3, Y + 11, 13, 1, '#8a9298'); R(X, Y + 1, 3, 2, '#c03a2e'); R(X + 2, Y + 3, 1, 10, '#aab4ba'); R(X + 3, Y + 13, 12, 1, '#6a7278'); for (const a of [3, 13]) { R(X + a, Y + 14, 3, 3, '#17171a'); R(X + a + 1, Y + 15, 1, 1, '#8a9298'); } if (full) { can(X + 4, Y + 10, '#2a6a9a'); carton(X + 9, Y + 10, '#c8702e', 5, 9); R(X + 13, Y + 3, 3, 4, '#d8d4c4'); } });
  cart(254, 290, 1); cart(408, 290, 0); cart(392, 290, 0); cart(376, 290, 0);
  // checkouts: belt, register, the drawer left open
  const lane = (X, Y, n) => counter(X, Y, 58, '#3f6a4c', '#d8d4c4', () => { R(X + 4, Y - 1, 32, 5, '#1c1c1f'); R(X + 4, Y - 1, 32, 1, '#4a4a50'); for (let a = 7; a < 34; a += 5) R(X + a, Y, 1, 3, '#33333a'); R(X + 40, Y - 8, 13, 8, '#3a4248'); R(X + 40, Y - 8, 13, 1, '#8a969c'); R(X + 42, Y - 6, 7, 3, '#123a2a'); R(X + 43, Y - 5, 4, 1, '#7af0a0'); R(X + 39, Y, 15, 3, '#c8ced2'); R(X + 41, Y + 1, 3, 1, '#5a9a5a'); R(X + 46, Y + 1, 3, 1, '#5a9a5a'); if (n) { can(X + 10, Y + 3, '#c03a2e'); bottle(X + 20, Y + 3, '#3a7a5a'); carton(X + 27, Y + 3, '#d9b02a', 5, 6); } R(X + 2, Y - 13, 1, 13, '#8a9298'); R(X, Y - 18, 6, 6, '#e8e4d4'); T(String(n + 1), X + 1, Y - 17, '#a83a32'); });
  lane(262, 280, 1); lane(322, 280, 0); site('till', 'Checkout drawer', 310, 302, 'odds and ends');
  kBoard(392, 139, 34, 17, 'CASH', '#7a2420'); kPoster(110, 137, 34, 19, 'FRESH', '#2f5a3c'); kClock(178, 141); kExt(430, 139); kCork(300, 141, 42, 15);
  kLitter(190, 230, 90, 40, 8, 71); kSheets(240, 260, 60, 24, 4, 9); kSpill(380, 196, 40, 20, 63, ['#c03a2e', '#d9882a']);
  places.push(['Deli', 8, 28, 140, 104], ['Stockroom', 154, 28, 138, 104], ['Walk-in cooler', 298, 28, 142, 104], ['Checkouts', 256, 268, 140, 44], ['Way out', 200, 288, 48, 30]);
  return done(); } };
