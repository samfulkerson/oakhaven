// Cold Storage: the packing room down the left with the export store behind it, and three working rooms stacked on the right: salt fish, the hanging hall, the compressor plant.
globalThis.BUILDING = {
  id: 'cold', W: 448, H: 320, floors: ['cs0'], from: { cs0: [96, 292] }, wear: 1.05,
  say: { cs0: { 'Packing room': 'Gloves on the table, fingers still curled.', 'Salt room': 'Salt keeps. That was the whole idea.', 'Hanging hall': 'The cold gave out first.', 'Compressor plant': 'Quiet. It was never meant to be.', 'Export store': 'Canned coffee, labelled for somewhere else.', 'Way out': 'The door seal sighs behind you.' } },
  draw(fl) {
/*KIT*/
  const OR = '#c8682a', IC = '#8ab4c8', ST = '#8a949c';
  floor('hex', 'grey', 8, 150, 206, 162); floor('square', 'sky', 8, 28, 206, 96); floor('flagstone', 'ash', 220, 28, 220, 90); floor('mosaic', 'sky', 220, 144, 220, 78); floor('grate', 'steel', 220, 248, 220, 64);
  shell(); face(8, 6, 206, 22, wall('subway', 'sky', 'steel', 'steel')); face(220, 6, 220, 22, wall('log', 'ash'));
  hwall(124, [[8, 56], [98, 116]], wall('metal', 'white', 'band', 'coral')); gapV(64, 34, 124, 'square', 'sky');
  vwall(214, 6, 64); vwall(214, 106, 66); vwall(214, 208, 54); vwall(214, 298, 14); gapH(214, 70, 36, 'flagstone', 'ash'); gapH(214, 172, 36, 'mosaic', 'sky'); gapH(214, 262, 36, 'grate', 'steel');
  hwall(118, [[220, 220]], wall('tile', 'white', 'tile', 'sky')); hwall(222, [[220, 220]], wall('brick', 'charcoal', 'hazard', 'charcoal'));
  cap(8, 312, 68, 8); cap(116, 312, 324, 8); R(76, 308, 40, 12, '#39424a'); R(78, 310, 17, 10, IC); R(97, 310, 17, 10, '#2a3840'); R(95, 308, 2, 12, '#c8ced2'); lamp(96, 300, 70, .85, '225,235,240'); doors.push(['out', 76, 304, 40, 12]);
  winF(30, 30); winF(150, 30); winF(380, 24);
  lockDoor(64, 125, OR);
  strip(40, 29, 0); strip(150, 29, 0); strip(160, 153, 0); lamp(120, 210, 90, .5, '235,240,250'); lamp(300, 70, 62, .5, '255,190,100'); lantern(264, 72); lamp(360, 180, 56, .4, '215,232,240'); lamp(410, 270, 38, .5, '255,160,80');

  // ---- goods
  const tote = (X, Y, k = '#3a7a9a', full) => { R(X + 1, Y + 9, 18, 1, 'rgba(0,0,0,.3)'); R(X, Y + 2, 18, 7, k); R(X - 1, Y, 20, 3, lit(k, 1.2)); R(X - 1, Y, 20, 1, lit(k, 1.55)); R(X + 17, Y + 3, 1, 6, lit(k, .62)); R(X, Y + 3, 1, 6, lit(k, 1.3)); for (let a = 3; a < 16; a += 4) R(X + a, Y + 4, 2, 4, lit(k, .72)); if (full) for (let i = 0; i < 3; i++) { R(X + 1 + i * 5, Y - 1 + i % 2, 6, 2, '#a8bcc4'); R(X + 1 + i * 5, Y - 1 + i % 2, 1, 1, '#1a1a1e'); R(X + 3 + i * 5, Y - 1 + i % 2, 3, 1, '#d8e8ec'); } };
  const saltsack = (X, Y) => { sack(X, Y); R(X + 2, Y + 3, 4, 2, '#e8e4d4'); R(X + 3, Y + 4, 2, 1, '#8a2a1e'); };
  const scale = (X, Y) => { R(X, Y + 6, 16, 4, ST); R(X, Y + 6, 16, 1, '#c8ced2'); R(X + 7, Y - 4, 2, 10, '#6a7278'); R(X + 2, Y - 10, 12, 8, '#e8e4d4'); R(X + 2, Y - 10, 12, 1, '#fff'); R(X + 7, Y - 8, 1, 5, '#a8261c'); for (let a = 4; a < 13; a += 3) R(X + a, Y - 9, 1, 1, '#2a2a2e'); };
  const coffee = (a, y, n) => { const k = ['#6a3a22', '#a8382a', '#2e4a66'][n % 3]; can(a, y, k); R(a + 1, y - 4, 2, 2, '#e8d8a8'); return 4; }, fishtin = (a, y, n) => { const k = ['#4a86a0', '#c8a22a', '#8a9298'][n % 3]; R(a, y - 4, 7, 4, k); R(a, y - 4, 7, 1, lit(k, 1.5)); R(a + 1, y - 3, 4, 1, '#e8e4d4'); R(a, y - 8, 7, 4, lit(k, .9)); R(a, y - 8, 7, 1, lit(k, 1.4)); return 7; };
  const gloves = (X, Y) => { R(X, Y, 6, 5, OR); R(X, Y, 6, 1, lit(OR, 1.45)); for (let a = 0; a < 6; a += 2) R(X + a, Y - 2, 1, 2, OR); R(X + 8, Y + 1, 5, 4, lit(OR, .85)); R(X + 8, Y - 1, 1, 2, lit(OR, .85)); };
  // ---- packing room: two gutting tables, a scale, crates of the catch
  const table = (X, Y, w) => pr(X, Y, w, 24, 9, () => { R(X, Y + 6, w, 7, '#b8c2c8'); R(X, Y + 6, w, 1, '#eef4f4'); R(X, Y + 12, w, 2, '#6a747a'); R(X + 2, Y + 14, 2, 10, '#8a9298'); R(X + w - 4, Y + 14, 2, 10, '#6a7278'); R(X + 4, Y + 19, w - 8, 2, '#98a2a8'); for (let a = 6; a < w - 14; a += 15) { R(X + a, Y + 7, 11, 4, '#8aa0a8'); R(X + a, Y + 8, 2, 2, '#1a1a1e'); R(X + a + 3, Y + 8, 7, 1, '#d8e8ec'); R(X + a + 11, Y + 8, 2, 3, '#6a8088'); } R(X + w - 12, Y + 3, 8, 2, '#c8ced2'); R(X + w - 5, Y + 3, 4, 3, '#6e4c2e'); });
  table(28, 196, 70); table(120, 196, 70); gloves(60, 193); gloves(150, 194);
  pr(170, 160, 18, 24, 8, () => scale(171, 172)); site('scale', 'Weigh station', 178, 190, 'odds and ends'); kTable(128, 164, 36, () => { paper(132, 160, 26, 6, 6, 81); R(150, 160, 10, 8, '#e8e4d4'); R(151, 162, 7, 1, '#6a6458'); });
  shelfUnit(10, 164, 46, 34, 221, [fishtin, fishtin, coffee]); site('crates', 'Packing shelves', 33, 206, 'food');
  kLocker(10, 252, 3, '#8a949c', 2); site('lockers', 'Oilskin lockers', 28, 296, 'pockets');
  kBarrel(150, 244, '#6a4a30', 1); kBarrel(166, 252, '#6a4a30', 1); kBarrel(186, 246, '#7a5230'); site('barrels', 'Brine barrels', 172, 276, 'food');
  for (const [X, Y, k, f] of [[60, 236, '#3a7a9a', 1], [82, 242, OR, 0], [66, 254, '#3a7a9a', 1], [140, 292, OR, 1], [164, 298, '#3a7a9a', 0]]) tote(X, Y, k, f);
  for (let i = 0; i < 16; i++) { const X = 40 + (H2(i, 1, 411) * 150 | 0), Y = 228 + (H2(i, 2, 411) * 40 | 0); R(X, Y, 7, 3, '#8aa0a8'); R(X, Y, 7, 1, '#c8dce0'); R(X + 7, Y, 2, 3, '#6a8088'); R(X + 1, Y + 1, 1, 1, '#1a1a1e'); }
  kBoard(106, 130, 44, 15, 'DOCK 1', '#22282e'); kClock(156, 131); kRail(172, 133, 38); for (let i = 0; i < 3; i++) { const X = 176 + i * 11; R(X + 2, 135, 1, 2, '#c8ced2'); R(X, 137, 8, 10, i === 1 ? '#c8a22a' : OR); R(X, 137, 8, 1, '#f8e0a0'); R(X + 3, 137, 1, 10, '#7a3a14'); }
  kNote(12, 131, 11, 15, '#2e4a66'); kExt(32, 129); kFrame(44, 133, 17, 13, ST); R(46, 135, 13, 9, '#e8e4d4'); R(48, 137, 9, 4, IC);
  kMat(72, 280, 48, 16, '#2e4a66'); paper(30, 220, 160, 80, 9, 83); kLitter(60, 270, 120, 30, 6, 413, [OR, '#3a7a9a', ST]);
  // ---- export store: coffee and tins behind the lock
  shelfUnit(12, 34, 50, 34, 223, [coffee, coffee, fishtin]); shelfUnit(150, 34, 58, 34, 227, [fishtin, coffee, coffee]); site('lk1', 'Coffee shelves', 37, 82, 'the good stuff', 1); site('lk2', 'Tinned fish', 179, 82, 'the good stuff', 1);
  for (const [X, Y, n] of [[80, 36, 1], [106, 34, 2], [124, 40, 3]]) kStack(X, Y, n * 7); crate(96, 84, 18, 13, '#7a5a32'); crate(116, 90, 18, 13, '#8a6a3a'); saltsack(20, 96); saltsack(30, 102); saltsack(42, 98);
  sgn('EXPORT', 76, 12, '#10141a', '#e8c85a'); kNote(16, 9, 11, 15, OR); kFrame(116, 9, 36, 15, '#8a623c'); R(118, 11, 32, 11, '#e8e4d4'); TC('LOT 7', 134, 14, '#6a3a22');
  pr(132, 62, 40, 30, 11, () => { for (let a = 0; a < 40; a += 9) R(132 + a, 84, 8, 3, '#c8a46a'); R(132, 87, 40, 3, '#6e4c2e'); R(134, 90, 4, 2, '#3a2a18'); R(166, 90, 4, 2, '#3a2a18'); for (let r = 0; r < 3; r++) for (let c = 0; c < 6 - r; c++) coffee(135 + c * 6 + r * 3, 84 - r * 7, c + r); });
  kTable(44, 66, 34, () => { R(48, 62, 12, 8, '#e8e4d4'); R(49, 64, 9, 1, '#6a6458'); R(49, 66, 7, 1, '#6a6458'); R(64, 63, 6, 7, '#6a3a22'); R(64, 63, 6, 1, '#c8ced2'); }); kSheets(20, 56, 170, 60, 7, 419); kLitter(70, 100, 110, 16, 5, 421, ['#6a3a22', '#a8382a', ST]);
  // ---- salt room: stacked cod, barrels, sacks
  const cod = (X, Y) => pr(X, Y, 40, 28, 10, () => { R(X, Y + 22, 40, 4, '#6e4c2e'); R(X, Y + 22, 40, 1, '#b08a58'); R(X + 2, Y + 26, 4, 2, '#3a2a18'); R(X + 34, Y + 26, 4, 2, '#3a2a18'); for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) { const a = X + 2 + c * 12 + (r % 2) * 2, b = Y + 18 - r * 3, k = (r + c) % 3 ? '#d8c8a8' : '#c8b490'; if (r > 3 && c === 2) continue; R(a, b, 11, 3, k); R(a, b, 11, 1, '#f0e8d0'); R(a + 10, b + 1, 2, 2, '#8a7a5a'); R(a + 3, b + 1, 4, 1, '#a89470'); } });
  cod(262, 34); cod(310, 34); site('salt', 'Salt fish stacks', 306, 70, 'food');
  kBarrel(390, 38, '#6a4a30', 1); kBarrel(406, 42, '#7a5230'); kBarrel(422, 36, '#6a4a30'); for (const [X, Y] of [[398, 86], [410, 82], [422, 90], [414, 96], [234, 40], [244, 46], [232, 54]]) saltsack(X, Y);
  kTable(236, 92, 40, () => { R(240, 88, 18, 8, '#e8f0f0'); R(242, 87, 12, 2, '#fff'); R(262, 90, 10, 3, '#8a9298'); R(270, 88, 3, 6, '#6e4c2e'); }); for (let i = 0; i < 40; i++) R(286 + (H2(i, 3, 415) * 70 | 0), 82 + (H2(i, 4, 415) * 26 | 0), 2, 1, '#eef4f4');
  tote(348, 86, '#3a7a9a', 1); tote(362, 98, OR, 0);
  kHang(226, 9, 60, 'fish', 5); kHang(292, 9, 60, 'fish', 9); sgn('SALT', 376, 12, '#22282e'); kKeys(400, 10, 2); kClock(426, 9);
  pr(286, 74, 36, 26, 9, () => { R(286, 82, 36, 14, '#7a5a34'); for (let a = 288; a < 320; a += 6) R(a, 83, 1, 12, '#4a3018'); R(286, 82, 36, 2, '#b08a58'); R(288, 78, 32, 5, '#eef4f4'); for (let i = 0; i < 10; i++) R(290 + i * 3, 77 + i % 2, 2, 2, '#fff'); R(314, 70, 3, 12, '#8a623c'); R(310, 68, 9, 4, '#98a2a8'); R(289, 96, 4, 4, '#17171a'); R(315, 96, 4, 4, '#17171a'); });
  // ---- hanging hall
  const rack = (X, Y, seed) => pr(X, Y, 62, 34, 9, () => { R(X, Y, 2, 34, '#8a9298'); R(X + 60, Y, 2, 34, '#5a6268'); R(X, Y, 1, 34, '#c8ced2'); kHang(X, Y + 1, 62, 'fish', seed); R(X, Y + 31, 62, 2, '#6a7278'); R(X, Y + 31, 62, 1, '#aab2b6'); });
  rack(244, 144, 11); rack(318, 144, 13); site('hooks', 'Drying racks', 275, 184, 'food');
  pr(396, 148, 36, 30, 10, () => { R(396, 156, 36, 20, '#d8e0e4'); R(396, 156, 36, 3, '#eef4f4'); R(396, 156, 36, 1, '#fff'); R(396, 174, 36, 2, '#7a868c'); R(431, 157, 1, 18, '#98a4aa'); R(404, 163, 20, 7, '#2e6a8a'); TC('ICE', 414, 164, '#eef4f4'); R(410, 156, 8, 2, '#5a6066'); R(399, 176, 4, 2, '#17171a'); R(425, 176, 4, 2, '#17171a'); }); site('ice', 'Ice chest', 414, 186, 'water');
  for (const [X, Y, k, f] of [[232, 196, OR, 1], [252, 202, '#3a7a9a', 0], [360, 196, '#3a7a9a', 1], [380, 204, OR, 1]]) tote(X, Y, k, f); R(290, 204, 44, 2, 'rgba(60,90,100,.35)'); pr(314, 188, 30, 24, 8, () => { R(316, 200, 26, 7, '#c8682a'); R(316, 200, 26, 1, '#f0a060'); R(342, 188, 2, 18, '#8a9298'); R(338, 188, 6, 2, '#c8ced2'); R(318, 207, 5, 5, '#17171a'); R(336, 207, 5, 5, '#17171a'); for (let i = 0; i < 3; i++) { R(318 + i * 7, 196 + i % 2, 9, 4, '#8aa0a8'); R(318 + i * 7, 196 + i % 2, 9, 1, '#d8e8ec'); R(319 + i * 7, 197 + i % 2, 1, 1, '#1a1a1e'); } }); drag(300, 214, 392, 190);
  // the plain freezer door: shut, and nothing written on it
  R(358, 122, 30, 24, '#39424a'); R(360, 124, 26, 22, '#c8d0d4'); R(360, 124, 26, 1, '#fff'); R(360, 125, 1, 21, '#e8eef0'); R(385, 125, 1, 21, '#7a868c'); R(364, 128, 18, 14, '#b4bec4'); R(364, 128, 18, 1, '#7a868c'); R(380, 132, 4, 9, '#5a6066'); R(380, 132, 4, 1, '#c8ced2'); R(361, 127, 3, 4, '#6a7278'); R(361, 139, 3, 4, '#6a7278'); R(368, 143, 6, 1, '#8a5028');
  kFrame(228, 125, 34, 15, ST); R(230, 127, 30, 11, '#e8e4d4'); TC('-18 C', 245, 130, '#2e4a66'); kNote(270, 125, 11, 15, OR); kRail(290, 127, 58); for (const X of [296, 318, 336]) { R(X, 129, 1, 3, '#c8ced2'); R(X - 1, 132, 3, 2, '#c8ced2'); R(X - 1, 134, 1, 3, '#8a9298'); } kExt(400, 124); kBoard(412, 126, 26, 13, 'B', '#22282e');
  // ---- compressor plant
  const comp = (X, Y) => pr(X, Y, 46, 36, 14, () => { R(X, Y + 28, 46, 5, '#3a4044'); R(X, Y + 28, 46, 1, '#8a9298'); R(X + 2, Y + 8, 26, 21, '#4a6a5a'); R(X + 2, Y + 8, 26, 2, '#8aaa98'); R(X + 2, Y + 10, 1, 19, '#6a8a7a'); R(X + 27, Y + 10, 1, 19, '#2a3a32'); for (let a = 5; a < 26; a += 4) R(X + a, Y + 12, 2, 15, '#34483e'); R(X + 30, Y + 14, 14, 14, '#5a6066'); R(X + 32, Y + 16, 10, 10, '#2a2e32'); R(X + 36, Y + 17, 2, 8, '#aab2b6'); R(X + 33, Y + 20, 8, 2, '#aab2b6'); R(X + 8, Y + 2, 6, 6, '#e8e4d4'); R(X + 10, Y + 3, 1, 4, '#a8261c'); R(X + 14, Y + 4, 20, 3, '#b86a3a'); R(X + 14, Y + 4, 20, 1, '#e89a68'); R(X + 33, Y + 4, 3, 11, '#b86a3a'); R(X + 4, Y + 30, 3, 2, '#c8a22a'); });
  comp(232, 250); comp(284, 250);
  kTable(344, 262, 38, () => { R(348, 256, 14, 7, '#a8261c'); R(348, 256, 14, 1, '#e86a5a'); R(353, 254, 4, 2, '#3a3e42'); R(365, 262, 12, 2, '#aab2b6'); R(365, 261, 3, 4, '#8a9298'); }); site('tools', 'Tool bench', 362, 290, 'scrap');
  kLocker(412, 250, 2, '#5a626a', 0); site('card', 'Engineer’s locker', 420, 294, 'the store key');
  kDrum(236, 290, '#7a3a2a'); crate(336, 298, 14, 11, '#6a5a32'); kTyres(392, 290, 1); for (let X = 230; X < 420; X += 1) { R(X, 248, 1, 2, X % 24 < 2 ? '#c8ced2' : '#b86a3a'); } kLitter(260, 294, 110, 14, 5, 417, [ST, '#b86a3a', '#c8a22a']);
  places.push(['Packing room', 8, 150, 206, 130], ['Salt room', 220, 28, 220, 90], ['Hanging hall', 220, 144, 220, 78], ['Compressor plant', 220, 248, 220, 64], ['Export store', 8, 28, 206, 96], ['Way out', 72, 284, 48, 30]);
  return done(); } };
