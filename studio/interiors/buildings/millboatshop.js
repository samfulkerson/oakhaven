// Millbrook, Boat repair: a tall shed with a hull on blocks, the paint bay and fuel locker behind, parts counter and office in front. Seaside blue, white and rope.
globalThis.BUILDING = {
  id: 'millboatshop', W: 448, H: 320, floors: ['bt0'], from: { bt0: [266, 296] }, wear: .7,
  say: { bt0: { 'Boat shed': 'She was nearly ready. The name’s only half painted.', 'Paint bay': 'Thirty tins, lids on. Somebody was tidy.', 'Fuel locker': 'No smoking. It still means it.', 'Parts counter': 'Ticket 41: propeller. Never collected.', 'Office': 'Tide tables, a month out of date and then some.', 'Way out': 'The slip runs down to cold water.' } },
  draw(fl) {
/*KIT*/
  floor('asphalt', 'grey', 8, 28, 208, 284); floor('rubber', 'denim', 222, 28, 108, 104); floor('grate', 'sand', 336, 28, 104, 104); floor('planks', 'sky', 216, 158, 120, 154); floor('basket', 'denim', 336, 158, 104, 154); floor('asphalt', 'grey', 216, 132, 6, 26);
  shell(); face(8, 6, 208, 22, wall('shiplap', 'seaside', 'boards', 'walnut')); face(222, 6, 108, 22, wall('brick', 'white', 'band', 'teal')); face(336, 6, 104, 22, wall('metal', 'jade', 'hazard', 'mustard'));
  hwall(132, [[222, 34], [290, 74], [398, 42]], wall('shiplap', 'denim', 'beadboard', 'white')); gapV(256, 34, 132, 'planks', 'sky'); gapV(364, 34, 132, 'grate', 'sand'); vwall(216, 6, 152); vwall(330, 6, 132); vwall(336, 214, 98);
  for (let a = 30; a < 200; a += 10) for (const y of [52, 276]) R(a, y, 6, 2, '#c8a22a'); for (const x of [40, 72]) { R(x, 282, 4, 30, '#5a6064'); R(x, 282, 1, 30, '#9aa4aa'); }
  kSpill(146, 118, 40, 44, 511, ['#a83a32', '#d8d4c4', '#35516e']); kSpill(226, 90, 60, 30, 512, ['#a83a32', '#3a7a6a', '#e8e2cc']);
  for (const [X, Y, w, h] of [[24, 128, 22, 52], [128, 190, 46, 30]]) { R(X, Y, w, h, '#b8ac8c'); R(X, Y, w, 1, '#d8ccaa'); for (let a = 3; a < w - 2; a += 9) R(X + a, Y + 2, 1, h - 5, '#9a8e70'); for (let i = 0; i < 14; i++) R(X + (hash2(i, w, 571) * (w - 3) | 0), Y + (hash2(i, h, 572) * (h - 3) | 0), 2, 2, ['#a83a32', '#35516e', '#f0ece2'][i % 3]); }
  for (let i = 0; i < 150; i++) { const a = 126 + Math.sin(i / 17) * 30 + i * .45, b = 258 + Math.sin(i / 9) * 12; R(a | 0, b | 0, 2, 2, '#d8601a'); } R(126, 254, 7, 8, '#2a2a2e');
  for (let i = 0; i < 90; i++) R(30 + (hash2(i, 1, 573) * 170 | 0), 250 + (hash2(i, 2, 573) * 26 | 0), 3, 1, ['#d8b878', '#c4a062', '#e8cc90'][i % 3]);
  front(250, [30, 100, 170, 300, 388], '#2a4a5a'); lamp(70, 70, 84, .62, '235,240,250'); lamp(120, 210, 104, .7); lamp(276, 58, 66, .66); lamp(388, 56, 62, .56, '235,240,250'); lamp(270, 208, 84, .68); lamp(390, 222, 70, .7);
  lockDoor(364, 133, '#d9b02a');
  // ---- the hull on blocks, bow to the back wall
  pr(48, 40, 74, 206, 196, () => { const cx = 85; for (let y = 0; y < 196; y++) { const w = Math.round(y < 80 ? 4 + 31 * Math.sin(y / 80 * 1.5708) : y > 184 ? 35 - (y - 184) * .4 : 35), Y = 40 + y; R(cx - w, Y, w * 2, 1, '#e4dccc'); R(cx - w, Y, 2, 1, '#f8f2e4'); R(cx + w - 3, Y, 3, 1, '#9a9284'); if (w > 6) { R(cx - w + 4, Y, w * 2 - 8, 1, y % 6 === 5 ? '#8a623c' : '#b88a56'); R(cx - w + 4, Y, 1, 1, '#6e4c2e'); R(cx + w - 5, Y, 1, 1, '#d8b078'); } } for (let y = 236; y < 246; y++) { R(52, y, 66, 1, y < 239 ? '#a8261c' : y < 243 ? '#7a1c14' : '#5a140e'); } R(52, 236, 66, 1, '#d8584a'); TC('MARG', 74, 237, '#f0ece2'); R(92, 238, 1, 4, '#f0ece2'); R(66, 120, 38, 46, '#d8d4c4'); R(66, 120, 38, 2, '#f8f4e8'); R(102, 122, 2, 44, '#8a8478'); R(69, 125, 32, 12, '#24445a'); R(70, 126, 9, 1, '#9ac0d0'); for (const a of [80, 90]) R(a, 125, 2, 12, '#d8d4c4'); R(76, 143, 14, 23, '#8a5a36'); R(76, 143, 14, 1, '#c89a6a'); R(87, 154, 2, 2, '#e0c05a'); R(78, 146, 10, 6, '#24445a'); R(81, 62, 8, 3, '#c8ced2'); R(84, 56, 2, 16, '#c8ced2'); for (let a = 0; a < 5; a++) R(68 + a, 190 + a, 30 - a * 2, 1, '#c8a870'); R(72, 196, 22, 9, '#a8884e'); R(74, 198, 18, 5, '#c8a870'); R(98, 184, 8, 12, '#d8601a'); R(98, 184, 8, 1, '#ffa060'); });
  site('card', 'Boat cabin', 85, 258, 'the fuel key');
  for (const [x, y] of [[36, 110], [122, 110], [36, 200], [122, 200]]) pr(x, y, 12, 16, 8, () => { R(x, y + 2, 12, 4, '#8a623c'); R(x, y + 2, 12, 1, '#c89a6a'); R(x + 2, y + 6, 8, 10, '#5a3c24'); R(x + 2, y + 6, 1, 10, '#8a623c'); });
  // ladder against the hull, sawhorses, outboards on their stand
  R(126, 142, 2, 40, '#c8982a'); R(136, 142, 2, 40, '#a87a18'); for (let y = 146; y < 180; y += 6) R(128, y, 8, 2, '#e0b44a');
  pr(152, 40, 56, 34, 10, () => { R(152, 58, 56, 4, '#8a623c'); R(152, 58, 56, 1, '#c89a6a'); for (const a of [154, 204]) R(a, 62, 3, 12, '#5a3c24'); [['#35516e', 156], ['#2a2a2e', 174], ['#a83a32', 192]].forEach(([k, a]) => { R(a, 42, 13, 14, k); R(a, 42, 13, 2, lit(k, 1.55)); R(a + 1, 44, 1, 11, lit(k, 1.3)); R(a + 3, 48, 7, 3, '#e8e2cc'); R(a + 5, 56, 3, 10, '#8a9298'); R(a + 3, 66, 7, 3, '#5a6064'); R(a + 9, 68, 2, 3, '#c9a24a'); }); }); site('motors', 'Outboard stand', 180, 84, 'parts and scrap');
  shelfUnit(152, 262, 52, 30, 521, stock(['can', '#35516e'], ['carton', '#a83a32'], ['jar', '#8a9298'], ['gap'], ['box', '#a8844e']), '#5a6a74'); site('chandlery', 'Fittings shelf', 178, 304, 'parts and scrap');
  const coil = (x, y, k) => { for (let r = 8; r > 1; r -= 2) for (let a = 0; a < 40; a++) R(x + Math.round(Math.cos(a / 6.4) * r), y + Math.round(Math.sin(a / 6.4) * r * .6), 2, 1, r % 4 ? k : lit(k, .7)); };
  coil(146, 232, '#c8a870'); coil(184, 224, '#d8d0b8'); coil(30, 70, '#3a6a8a'); kTyres(10, 214, 2); kDrum(194, 130, '#6a5a3a'); kStack(186, 184, 41);
  R(150, 9, 24, 17, '#c8ced2'); for (let a = 0; a < 40; a++) { const g = a / 6.37; R(162 + Math.round(Math.cos(g) * 7), 17 + Math.round(Math.sin(g) * 7), 2, 2, (a / 5 | 0) % 2 ? '#a8261c' : '#f0ece2'); }
  R(14, 12, 50, 3, '#8a623c'); R(14, 12, 50, 1, '#c89a6a'); R(14, 20, 50, 2, '#a87a4e'); R(62, 17, 8, 8, '#6e4c2e'); kBoard(80, 9, 62, 17, 'BOAT YARD', '#1d4e6a'); kHooks(180, 9, 34, ['#d8601a', '#c8a22a', '#d8601a']);
  // paint bay
  shelfUnit(230, 36, 56, 36, 531, stock(['can', '#a83a32'], ['can', '#35516e'], ['can', '#d8d4c4'], ['can', '#3a7a6a'], ['bottle', '#5a8a9a']), '#8a9298'); site('paint', 'Paint rack', 258, 84, 'parts and scrap');
  kTable(292, 58, 32, () => { can(296, 58, '#a83a32'); can(304, 57, '#d8d4c4'); R(312, 52, 10, 2, '#8a623c'); R(320, 50, 4, 5, '#35516e'); }, '#6a7278'); kDrum(226, 98, '#3a6a8a'); kPoster(290, 9, 36, 17, 'MASK', '#3a6a5a'); kRail(226, 12, 56);
  // fuel locker
  for (const [x, k] of [0, 1].map((q, i) => [[340, 378][i], ['#a8261c', '#c8982a'][i]])) pr(x, 42, 17, 22, 9, () => { R(x, 46, 17, 18, k); R(x, 46, 17, 1, lit(k, 1.6)); R(x, 47, 1, 17, lit(k, 1.3)); R(x + 16, 47, 1, 17, lit(k, .6)); R(x + 3, 42, 8, 4, lit(k, .7)); R(x + 12, 43, 3, 3, '#2a2a2e'); for (let a = 0; a < 9; a++) { R(x + 4 + a, 51 + a, 1, 1, lit(k, .65)); R(x + 12 - a, 51 + a, 1, 1, lit(k, .65)); } }); site('lk1', 'Fuel cans', 370, 76, 'the good stuff', 1);
  kLocker(402, 36, 3, '#7a6a2a'); site('lk2', 'Stores locker', 420, 82, 'parts and scrap', 1); kBoard(344, 9, 50, 17, 'NO FLAME', '#7a2420'); kExt(404, 10); kDrum(422, 100, '#a8261c'); kTyres(342, 102, 2);
  kTable(10, 270, 34, () => { R(14, 263, 12, 3, '#c8ced2'); R(24, 261, 5, 5, '#a8261c'); R(30, 266, 10, 2, '#8a623c'); R(16, 267, 5, 4, '#35516e'); }, '#7a5636'); site('bench', 'Tool bench', 27, 296, 'parts and scrap');
  // parts counter
  counter(246, 204, 66, '#35516e', '#c8a878', () => { R(252, 200, 12, 8, '#e8e4d4'); R(254, 202, 8, 1, '#8a8478'); R(272, 198, 10, 10, '#c8982a'); R(274, 200, 6, 3, '#24303a'); for (let a = 290; a < 306; a += 6) R(a, 203, 4, 4, '#8a9298'); }); site('counter', 'Parts counter', 279, 228, 'odds and ends');
  kHooks(296, 140, 34, ['#c9a24a', '#8a9298']); kBoard(222, 139, 30, 16, 'PARTS', '#24303a'); kMap(400, 137, 34, 20, 'sea'); kClock(352, 142);
  shelfUnit(224, 244, 16, 26, 541, stock(['jar', '#c9a24a'], ['can', '#8a9298']), '#5a6a74'); kRadio(362, 196, 58); site('desk', 'Office desk', 390, 226, 'odds and ends'); chair(386, 208);
  cab(404, 256, 26, 36, '#6a7a82', () => { for (let b = 259; b < 288; b += 9) { R(407, b, 20, 7, '#7a8a92'); R(407, b, 20, 1, '#b0c0c8'); R(413, b + 3, 8, 2, '#e8e2cc'); } }); site('files', 'Filing cabinet', 416, 302, 'odds and ends'); kStack(346, 262, 7); plant(378, 280, 1);
  kLitter(230, 244, 80, 30, 7, 543); kSheets(350, 230, 60, 24, 5, 12); R(300, 262, 22, 8, '#c8ced2'); R(322, 264, 8, 3, '#8a623c');
  places.push(['Boat shed', 8, 28, 208, 284], ['Paint bay', 222, 28, 108, 104], ['Fuel locker', 336, 28, 104, 104], ['Parts counter', 222, 158, 114, 108], ['Office', 342, 158, 98, 154], ['Way out', 238, 288, 56, 30]);
  return done(); } };
