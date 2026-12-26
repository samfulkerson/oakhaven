// Fresh Market: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'market', W: 448, H: 320, floors: ['sm0'], from: { sm0: [224, 296] },
  say: { sm0: {"Office": "A schedule with every shift crossed out.", "Loading room": "Pallets still wrapped, then slashed open.", "Cold room": "Cold enough once. Some of it kept.", "Way out": "Carts left in a tangle."} },
  draw(fl) {
/*KIT*/
  const W = ['#dcd8c8', '#2f6a3a'], C = ['#c4c4b4', '#b6b6a6'];
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  floor('herringbone', 'oak', 8, 28, 140, 104); floor('concrete', 'sand', 154, 28, 138, 104); floor('diamond', 'sky', 298, 28, 142, 104); floor('bigcheck', 'bone', 8, 158, 432, 154);
  shell(); face(8, 6, 140, 22, wall('stripe', 'moss', 'boards', 'oak')); face(154, 6, 138, 22, wall('brick', 'sand', 'hazard', 'charcoal')); face(298, 6, 142, 22, wall('metal', 'steel', 'steel', 'slate'));
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], ...W); gapV(66, 34, 132, 'bigcheck', 'bone'); gapV(212, 34, 132, 'bigcheck', 'bone'); gapV(358, 34, 132, 'bigcheck', 'bone'); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); winF(60, 30); winF(130, 30); winF(290, 30); winF(360, 30);
  lockDoor(358, 133, '#3a8a5a');
  strip(70, 29, 0); strip(360, 29, 0);

  // ---- under everything
  rug(200, 289, 48, 14, '#2f5a3a', '#c8c2a8');
  for (const [X, Y, rx, k] of [[186, 250, 13, '190,140,40'], [372, 236, 10, '200,200,190'], [96, 164, 8, '170,120,30'], [316, 120, 12, '60,110,140'], [345, 96, 8, '60,110,140']]) for (let a = -rx; a <= rx; a++) for (let b = -rx / 2; b <= rx / 2; b++) { const d = Math.hypot(a / rx, b / rx * 2) + H2(X + a, Y + b | 0, 320) * .35; if (d < 1) R(X + a, Y + b | 0, 1, 1, `rgba(${k},${d < .5 ? .45 : .25})`); }
  // produce that rolled
  const fruit = (X, Y, k) => { R(X + 1, Y + 4, 4, 1, 'rgba(0,0,0,.3)'); R(X + 1, Y, 3, 4, k); R(X, Y + 1, 5, 2, k); R(X + 1, Y + 1, 1, 1, lit(k, 1.6)); R(X + 4, Y + 2, 1, 1, lit(k, .6)); R(X + 2, Y - 1, 1, 1, '#4a5a2a'); };
  const FR = ['#c8702a', '#a83a32', '#8aa030', '#d8b83a'];
  // ---- the office: the schedule, the safe, the time clock
  kMat(36, 100, 56, 20, '#3a5a3a'); paper(14, 90, 120, 34, 14, 41);
  counter(30, 72, 60, '#6e4c2e', '#8a6a4a', () => { pc(38, 71, 0); R(58, 67, 18, 7, '#e8e4d4'); for (let r = 0; r < 3; r++) R(59, 68 + r * 2, 16, 1, '#6a7a6a'); for (let i = 0; i < 4; i++) R(61 + i * 4, 67, 1, 7, '#8a9a8a'); for (let i = 0; i < 7; i++) R(60 + i * 2, 68 + i % 3 * 2, 1, 1, '#a8261c'); R(78, 68, 5, 6, '#c8c2a8'); R(83, 70, 2, 2, '#c8c2a8'); R(79, 69, 3, 1, '#5a3a1a'); R(33, 71, 4, 3, '#2a2a2e'); R(34, 68, 1, 4, '#c8982a'); R(36, 69, 1, 3, '#3a5a9a'); R(50, 73, 7, 1, '#a83a32'); });
  site('card', 'Manager\'s desk', 60, 96, 'the cold room key');
  cab(112, 34, 26, 34, '#8a9298', () => { for (let i = 0; i < 3; i++) { const y = 38 + i * 9; R(114, y, 21, 8, '#7a848c'); R(114, y, 21, 1, '#c0c8d0'); R(114, y + 7, 21, 1, '#3a4248'); R(121, y + 3, 8, 2, '#e0e4e6'); R(121, y + 5, 8, 1, '#4a5258'); R(116, y + 2, 4, 3, '#ded8c4'); } });
  pr(12, 34, 34, 30, 9, () => { for (let i = 0; i < 3; i++) { const X = 12 + i * 11; R(X, 34, 11, 28, '#4a6a5a'); R(X, 34, 11, 1, '#8ab09a'); R(X, 35, 1, 27, '#64887a'); R(X + 10, 35, 1, 27, '#2a4038'); for (let a = 0; a < 3; a++) R(X + 3, 38 + a * 2, 5, 1, '#22342c'); R(X + 8, 48, 1, 4, '#c8ced2'); R(X + 3, 46, 4, 3, '#ded8c4'); R(X + 1, 62, 2, 2, '#17171a'); R(X + 8, 62, 2, 2, '#17171a'); } R(24, 52, 7, 9, '#a83a32'); });
  chair(92, 80, '#3a4a5a'); kStack(116, 96, 4); kDrum(14, 100, '#4a5258');
  kBoard(14, 9, 40, 15, 'SHIFTS', '#e8e4d4', '#2a3038'); for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) R(18 + i * 4 + k, 19 + k, 1, 1, '#a8261c');
  kClock(62, 10); kFrame(80, 10, 16, 14, '#6a7278'); R(82, 12, 12, 10, '#24303a'); R(84, 14, 8, 2, '#5aff8a'); R(86, 18, 4, 2, '#c8ced2'); for (let i = 0; i < 4; i++) { R(100 + i * 5, 12, 4, 10, '#d8d4c4'); R(101 + i * 5, 14, 2, 1, '#6a6458'); R(99 + i * 5, 17, 6, 6, '#5a6268'); } kExt(132, 9);
  // ---- the loading room: wrapped pallets, slashed
  R(188, 8, 70, 20, '#6a7278'); for (let y = 9; y < 28; y += 3) { R(188, y, 70, 1, '#b8c0c6'); R(188, y + 2, 70, 1, '#3a4248'); } R(188, 8, 2, 20, '#3a4046'); R(256, 8, 2, 20, '#3a4046'); R(219, 24, 8, 2, '#d9b02a');
  kBoard(158, 10, 26, 13, 'BAY 2', '#3a3a3e'); kExt(266, 9); kNote(276, 10, 12, 14, '#c8982a');
  for (const [X, Y] of [[164, 36], [178, 36], [164, 46], [260, 40], [272, 48], [170, 100], [184, 104], [266, 100]]) crate(X, Y, 12, 10);
  const pallet = (X, Y, w, h, cut) => pr(X, Y, w, h, 10, () => { R(X, Y + h - 5, w, 4, '#8a6a3a'); R(X, Y + h - 5, w, 1, '#c09a60'); for (let a = 2; a < w - 4; a += 10) R(X + a, Y + h - 3, 4, 3, '#3a2a18'); for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) kBox(X + 1 + i * (w - 2) / 3 | 0, Y + 1 + r * (h - 7) / 2 | 0, (w - 2) / 3 | 0, (h - 7) / 2 | 0, ['#a8844e', '#b89460', '#98744a'][(r + i) % 3]); for (let y = 2; y < h - 6; y++) for (let a = 1; a < w - 1; a++) if (!cut || a < w * .55 - y) if ((a + y * 2) % 9 < 2) R(X + a, Y + y, 1, 1, 'rgba(230,245,250,.55)'); if (cut) for (let y = 3; y < h - 7; y++) R(X + w * .55 - y / 2 | 0, Y + y, 2, 1, '#e8f4f8'); });
  pallet(200, 40, 36, 32, 0); pallet(236, 76, 34, 28, 1); site('pallet', 'Pallets', 188, 70, 'food');
  pr(156, 56, 14, 26, 7, () => { R(158, 56, 2, 24, '#a8261c'); R(166, 56, 2, 24, '#a8261c'); R(158, 56, 10, 2, '#d8645a'); R(158, 66, 10, 1, '#c8ced2'); R(158, 74, 10, 1, '#c8ced2'); R(156, 78, 14, 2, '#8a9298'); for (const a of [156, 166]) R(a, 78, 4, 4, '#17171a'); });
  kStack(264, 58, 6);
  for (let i = 0; i < 9; i++) { let X = 194 + H2(i, 1, 321) * 66 | 0, Y = 80 + H2(i, 2, 321) * 36 | 0; for (let k = 0; k < 8 + i % 4 * 3; k++) R(X + k, Y + Math.round(Math.sin((k + i) / 2) * 2), 2, 1, 'rgba(225,240,248,.6)'); }
  kLitter(190, 86, 70, 26, 5, 73);
  // ---- the cold room
  meds(306, 34, 34, 40, 61); meds(398, 34, 34, 40, 63); site('lk1', 'Cold shelves', 324, 88, 'the best food', 1); site('lk2', 'Cold shelves', 414, 88, 'the best food', 1); crate(362, 40); sgn('COLD', 366, 12, '#2a5a7a');
  for (let a = 302; a < 436; a += 3) { const l = 2 + H2(a, 1, 322) * 6 | 0; if (a < 345 || a > 388) { R(a, 28, 2, l, '#d8f0f8'); R(a, 28 + l, 1, 2, '#a8d0e0'); } }
  for (const X of [306, 408]) { R(X, 9, 26, 15, '#8a949c'); R(X, 9, 26, 1, '#e0e6ea'); for (const cx of [X + 3, X + 15]) { R(cx, 12, 8, 10, '#17222a'); R(cx + 1, 11, 6, 12, '#17222a'); R(cx + 3, 13, 2, 8, '#6a7a84'); R(cx + 1, 16, 6, 2, '#6a7a84'); } }
  R(392, 10, 6, 15, '#e8eef0'); R(394, 12, 2, 9, '#c8ced2'); R(394, 17, 2, 5, '#3a6a9a');
  for (let i = 0; i < 3; i++) pr(304 + i * 3 + (i > 1 ? 4 : 0), 92 + i % 2 * 8, 16, 14, 7, () => { const X = 304 + i * 3 + (i > 1 ? 4 : 0) + 0, Y = 92 + i % 2 * 8; R(X, Y + 5, 15, 8, '#3a5a8a'); R(X, Y + 5, 15, 1, '#7a9aca'); for (let a = 2; a < 14; a += 4) R(X + a, Y + 8, 2, 3, '#22344e'); for (let a = 1; a < 13; a += 4) { R(X + a, Y + 1, 3, 5, '#e4e8e0'); R(X + a + 1, Y, 1, 1, '#a83a32'); R(X + a, Y + 3, 3, 1, '#3a7a4a'); } });
  pr(360, 56, 22, 44, 9, () => { R(360, 58, 2, 40, '#c8ced2'); R(380, 58, 2, 40, '#8a9298'); for (let y = 68; y <= 92; y += 12) { R(360, y, 22, 2, '#aab4ba'); for (let i = 0; i < 3; i++) { R(363 + i * 6, y - 5, 5, 5, ['#d8b83a', '#a83a32', '#e4dcc4'][(i + y) % 3]); R(363 + i * 6, y - 5, 5, 1, '#f0e8c8'); } } });
  kCooler(398, 92, 34, 34, 65);
  // ---- the shop floor: six aisles
  const cereal = (a, y, n) => { const k = ['#c8702e', '#3a5a9a', '#c8982a', '#7a3a7a'][n % 4]; R(a, y - 8, 6, 8, k); R(a, y - 8, 6, 1, lit(k, 1.5)); R(a, y - 7, 1, 7, lit(k, 1.25)); R(a + 1, y - 6, 4, 2, '#e8e2cc'); R(a + 2, y - 3, 3, 2, '#d8a858'); return 6; },
    cans = (a, y, n) => can(a, y, ['#a83a32', '#3a7a4a', '#c8982a', '#3a5a9a', '#c8c2a8'][n % 5]), jars = (a, y, n) => jar(a, y, ['#a83a32', '#a86a2a', '#6a8a3a'][n % 3]), bots = (a, y, n) => bottle(a, y, ['#3a7a5a', '#b86a2a', '#8a2a3a', '#6a9ac0'][n % 4]),
    bags = (a, y, n) => { const k = ['#d8cfae', '#c8a060', '#a85a32'][n % 3]; R(a, y - 6, 7, 6, k); R(a + 1, y - 7, 5, 1, lit(k, 1.2)); R(a, y - 6, 1, 6, lit(k, 1.25)); R(a + 6, y - 5, 1, 5, lit(k, .65)); R(a + 1, y - 4, 5, 2, ['#a83a32', '#3a6a9a'][n % 2]); return 7; };
  [[30, 184, 71, [cereal]], [30, 236, 73, [cans, cans, jars]], [112, 184, 77, [bags, bags, jars]], [112, 236, 79, [bots]], [262, 184, 83, [jars, cans]], [262, 236, 89, [cereal, bags, bots]]].forEach(([X, Y, n, g]) => shelfUnit(X, Y, 62, 30, n, g));
  site('aisle1', 'Aisle shelves', 60, 224, 'food'); site('aisle2', 'Aisle shelves', 142, 276, 'food'); site('aisle3', 'Aisle shelves', 292, 224, 'food'); site('aisle4', 'Aisle shelves', 292, 276, 'food');
  for (const [i, X] of [[1, 356], [2, 400]]) { counter(X, 270, 32, '#2f6a3a', '#c8ccd0', () => { pc(X + 4, 269, 0); R(X + 15, 270, 15, 3, '#24262a'); for (let a = 16; a < 30; a += 3) R(X + a, 270, 1, 3, '#4a4e54'); R(X + 20, 267, 4, 3, i > 1 ? '#c8702e' : '#e4dcc4'); R(X + 20, 267, 4, 1, '#d0d6d8'); }); sgn(String(i + 2), X + 16, 248, '#10141a'); }
  site('reg', 'Register 3', 372, 298, 'odds and ends'); kCooler(398, 174, 36, 44, 91); site('drinks', 'Drink fridge', 382, 214, 'water'); sgn('FRESH MARKET', 160, 164, '#2f6a3a');
  // the fruit stands
  const stand = (X, Y, w, seed) => pr(X, Y, w, 30, 10, () => { R(X, Y + 16, w, 11, '#7a5636'); R(X, Y + 16, w, 1, '#b8945a'); for (let a = 4; a < w; a += 7) R(X + a, Y + 17, 1, 10, '#4a3020'); R(X + 2, Y + 27, 3, 3, '#3a2414'); R(X + w - 5, Y + 27, 3, 3, '#3a2414'); const n = (w - 2) / 15 | 0; for (let i = 0; i < n; i++) { const a = X + 1 + i * 15, k = FR[(i + seed) % 4]; R(a, Y + 6, 14, 10, '#a8844e'); R(a, Y + 6, 14, 1, '#d0ac70'); R(a + 1, Y + 7, 12, 8, '#3a2a18'); for (let r = 0; r < 2; r++) for (let j = 0; j < 3; j++) if (H2(i, r * 3 + j, seed) > .2) fruit(a + 1 + j * 4, Y + 7 + r * 4 - r, k); R(a + 3, Y + 13, 8, 4, '#24303a'); R(a + 4, Y + 14, 5, 1, '#e8e4d4'); } });
  stand(336, 172, 46, 1); stand(30, 278, 46, 2);
  for (const [X, Y, i] of [[340, 210, 0], [352, 216, 0], [347, 224, 1], [84, 300, 2], [92, 292, 3], [80, 286, 2], [20, 306, 0]]) fruit(X, Y, FR[i]);
  // bread, the flower bucket, the carts left in a tangle
  pr(184, 186, 14, 26, 8, () => { R(184, 186, 2, 26, '#c8ced2'); R(196, 186, 2, 26, '#8a9298'); for (const y of [194, 202, 210]) { R(184, y, 14, 1, '#aab4ba'); R(186, y - 4, 10, 4, '#c8903a'); R(187, y - 5, 8, 1, '#e8b860'); for (let a = 188; a < 195; a += 3) R(a, y - 4, 1, 2, '#8a5a20'); } });
  const cart = (X, Y, flip) => pr(X, Y, 22, 20, 7, () => { R(X + 2, Y + 3, 18, 10, 'rgba(40,48,56,.55)'); for (let a = 2; a <= 20; a += 3) R(X + a, Y + 3, 1, 10, '#c0c8cc'); for (const b of [3, 7, 12]) R(X + 2, Y + b, 19, 1, b === 3 ? '#eef2f4' : '#9aa4aa'); R(flip ? X : X + 20, Y, 2, 4, '#8a9298'); R(flip ? X : X + 17, Y, 5, 2, '#a8261c'); R(X + 4, Y + 13, 1, 4, '#8a9298'); R(X + 17, Y + 13, 1, 4, '#6a7278'); R(X + 4, Y + 15, 14, 1, '#8a9298'); for (const a of [3, 16]) { R(X + a, Y + 17, 3, 3, '#17171a'); R(X + a + 1, Y + 18, 1, 1, '#8a9298'); } });
  cart(150, 284, 1); cart(168, 290, 0); cart(264, 286, 0); cart(248, 280, 1);
  kDrum(12, 196, '#3a6a4a'); kStack(12, 236, 8);
  kLitter(36, 222, 60, 12, 5, 81); kLitter(116, 222, 56, 12, 6, 83); kLitter(268, 222, 56, 12, 6, 85); kLitter(330, 232, 40, 30, 5, 87); kLitter(186, 224, 60, 44, 6, 89); paper(250, 262, 80, 30, 7, 91);
  for (let i = 0; i < 24; i++) { const X = 326 + (H2(i, 1, 323) * 24 | 0), Y = 288 + (H2(i, 2, 323) * 14 | 0); R(X, Y, 4 + i % 3, 1, '#d8d4c4'); }
  kMat(204, 162, 40, 14, '#2f5a3a');
  // ---- on the shop's walls
  kNote(12, 140, 14, 15, '#a83a32'); kFrame(30, 140, 34, 15, '#d8d4c8'); R(32, 142, 30, 11, '#e8e4d4'); TC('SALE', 47, 145, '#a8261c');
  kFrame(104, 139, 46, 16, '#6e4c2e'); R(106, 141, 42, 12, '#24342a'); TC('PRODUCE', 127, 145, '#d8e8c8'); kClock(160, 141); kFrame(178, 140, 30, 15, '#d8d4c8'); R(180, 142, 26, 11, '#8ab0c0'); R(180, 148, 26, 5, '#6a8a3a'); for (let i = 0; i < 4; i++) fruit(183 + i * 6, 147, FR[i]);
  kFrame(250, 140, 40, 15, '#d8d4c8'); R(252, 142, 36, 11, '#c8982a'); TC('2 FOR 1', 270, 145, '#3a2410'); R(296, 139, 14, 16, '#e8e4d4'); R(296, 139, 14, 4, '#2f6a3a'); for (let r = 0; r < 3; r++) for (let a = 0; a < 4; a++) R(298 + a * 3, 145 + r * 3, 2, 2, (a + r) % 3 ? '#8a8478' : '#a83a32'); kExt(318, 139); kBoard(328, 141, 28, 13, 'EXIT', '#1a4a2a');
  kFrame(396, 140, 40, 15, '#8a9298'); R(398, 142, 36, 11, '#1a3a5a'); TC('DAIRY', 416, 145, '#e8f4f8');
  places.push(['Office', 8, 28, 140, 104], ['Loading room', 154, 28, 138, 104], ['Cold room', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
