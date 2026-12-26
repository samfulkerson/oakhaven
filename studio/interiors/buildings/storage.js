// U-Store-It: a row of units across the back (14, on the right, is locked), the drive, the office bottom left and the rental truck bottom right.
globalThis.BUILDING = {
  id: 'storage', W: 448, H: 320, floors: ['us0'], from: { us0: [176, 292] },
  say: { us0: { 'Unit 11': 'Somebody\u2019s whole living room.', 'Unit 12': 'A band that never got big.', 'Unit 13': 'Forty years of Christmas.', 'Unit 14': 'Paid up in advance, in cash.', 'Office': 'A bell, a ledger, no manager.', 'The drive': 'Half the doors pried up.', 'Way out': 'The gate hangs off one hinge.' } },
  wear: 1.1,
  draw(fl) {
/*KIT*/
  floor('concrete', 'rust', 8, 28, 104, 104); floor('rubber', 'olive', 118, 28, 104, 104); floor('slab', 'bone', 228, 28, 104, 104); floor('plate', 'wine', 338, 28, 102, 104);
  floor('asphalt', 'ash', 8, 158, 432, 154); floor('carpettile', 'coral', 8, 200, 112, 112);
  shell(); for (const [X, k] of [[8, 'mustard'], [118, 'denim'], [228, 'jade']]) face(X, 6, 104, 22, wall('corrugated', k)); face(338, 6, 102, 22, wall('corrugated', 'rust'));
  vwall(112, 6, 132); vwall(222, 6, 132); vwall(332, 6, 132);
  hwall(132, [[8, 34], [76, 76], [186, 76], [296, 76], [406, 34]], wall('brick', 'bone', 'band', 'mustard'), '#6a5a42'); gapV(42, 34, 132, 'concrete', 'rust'); gapV(152, 34, 132, 'rubber', 'olive'); gapV(262, 34, 132, 'slab', 'bone'); gapV(372, 34, 132, 'plate', 'wine');
  // the roll-up doors, shoved up above each opening, and the numbers
  for (const [i, X] of [[0, 42], [1, 152], [2, 262]]) { R(X - 2, 132, 38, 7, '#c8982a'); for (let a = 0; a < 3; a++) R(X - 2, 133 + a * 2, 38, 1, '#7a5a1a'); R(X - 2, 132, 38, 1, '#f0c850'); }
  for (const [n, X] of [['11', 94], ['12', 204], ['13', 314], ['14', 422]]) sgn(n, X, 142, '#1a1a1a', '#e8e4d4');
  vwall(120, 200, 34); vwall(120, 276, 36); hwall(194, [[8, 112]], wall('panel', 'ash'), '#4a4238');
  cap(8, 312, 148, 8); cap(196, 312, 244, 8); R(156, 308, 40, 12, '#2a2c2e'); for (let a = 158; a < 196; a += 4) R(a, 310, 1, 10, '#9aa4aa'); R(156, 311, 40, 1, '#c8ced2'); lamp(176, 300, 62, .75, '225,235,240'); doors.push(['out', 160, 304, 32, 12]);
  winF(30, 34); winF(230, 30);
  lockDoor(372, 133, '#d9b02a');
  lamp(58, 70, 48, .45, '255,190,100'); lamp(168, 66, 48, .45, '140,255,160'); lamp(280, 70, 52, .55, '255,205,130'); lamp(388, 66, 46, .4, '255,190,100'); lamp(60, 256, 62, .6, '255,205,130'); lamp(230, 210, 80, .45, '235,240,250'); lamp(380, 244, 60, .4, '255,190,100');
  strip(50, 29, 0); strip(270, 29, 1);
  for (let a = 130; a < 320; a += 18) R(a, 238, 9, 2, '#c8a83a');
  // ---- 11: a living room, stacked
  kCouch(14, 34, 54, '#8a4a3a'); site('sofa', 'Stacked sofa', 40, 66, 'loose change'); pr(76, 34, 30, 50, 10, () => { R(78, 36, 26, 44, '#8a623c'); R(78, 36, 26, 2, '#c09a60'); for (let y = 42; y < 76; y += 12) { R(80, y, 22, 10, '#7a5230'); R(80, y, 22, 1, '#a87a4e'); R(88, y + 4, 6, 2, '#c9a24a'); } R(82, 26, 8, 10, '#d8c890'); R(84, 36, 3, 2, '#8a9298'); });
  site('dresser', 'Dresser', 90, 94, 'clothes and bits'); pr(12, 90, 30, 30, 8, () => { R(14, 94, 6, 26, '#5a3a22'); for (let i = 0; i < 5; i++) R(20, 96 + i * 5, 20, 2, '#8a623c'); R(36, 92, 4, 28, '#5a3a22'); }); kBox(50, 108, 18, 13); kBox(68, 112, 14, 10, '#3a5a7a');
  // ---- 12: the band
  pr(126, 34, 46, 40, 12, () => { R(148, 58, 22, 14, '#a83a32'); R(148, 58, 22, 2, '#e8786a'); R(150, 61, 18, 8, '#e8e4d4'); R(134, 50, 16, 10, '#a83a32'); R(134, 50, 16, 2, '#e8e4d4'); R(128, 42, 14, 2, '#c9a24a'); R(134, 44, 1, 26, '#8a9298'); R(156, 46, 14, 2, '#c9a24a'); R(163, 48, 1, 10, '#8a9298'); });
  pr(184, 34, 34, 44, 12, () => { for (const [a, b] of [[186, 36], [186, 56], [202, 52]]) { R(a, b, 15, 19, '#1c1c1e'); R(a, b, 15, 1, '#6a6e72'); R(a + 3, b + 4, 9, 9, '#3a3c40'); R(a + 6, b + 7, 3, 3, '#8a9298'); } R(205, 36, 6, 12, '#c8702e'); R(207, 24, 2, 14, '#5a3a22'); });
  site('amps', 'Amp stack', 200, 90, 'wire and batteries'); site('kit', 'Drum kit', 146, 86, 'odds and ends'); kBox(122, 106, 20, 14, '#2a2c2e'); kLitter(130, 96, 70, 26, 4, 81);
  // ---- 13: Christmas
  pr(232, 36, 26, 44, 9, () => { for (let i = 0; i < 6; i++) { const w = 6 + i * 4; R(245 - w / 2 | 0, 38 + i * 6, w, 7, '#2e5a32'); R(245 - w / 2 | 0, 38 + i * 6, w, 1, '#5a8a52'); R(243 - w / 2 + 4 + i * 3 % 5 | 0, 41 + i * 6, 2, 2, ['#a83a32', '#f0d47a', '#4a86b4'][i % 3]); } R(243, 34, 4, 4, '#f0d47a'); R(242, 74, 6, 6, '#6e4c2e'); });
  const tubs = (a, y, n) => { const k = ['#a83a32', '#3a7a4a', '#d8d4c4'][n % 3]; R(a, y - 7, 11, 7, k); R(a, y - 8, 11, 2, lit(k, 1.35)); R(a + 4, y - 5, 4, 3, '#e8e4d4'); return 13; };
  shelfUnit(266, 34, 60, 34, 261, [tubs, tubs, tubs]); site('tubs', 'Labelled tubs', 296, 84, 'candles and tins'); kStack(232, 98, 19); site('cartons', 'Cartons', 268, 120, 'anything at all'); for (let a = 292; a < 328; a += 4) R(a, 112 + Math.round(Math.sin(a / 5) * 5), 3, 3, ['#a83a32', '#f0d47a', '#4a86b4', '#3a9a4a'][(a / 4) % 4]);
  // ---- 14, behind the lock
  const ammo = (a, y, n) => { const k = ['#4d5a34', '#6a6a4a'][n % 2]; R(a, y - 6, 10, 6, k); R(a, y - 8, 10, 2, lit(k, 1.3)); R(a + 3, y - 9, 4, 1, '#c8ced2'); R(a + 2, y - 4, 5, 1, '#d8c870'); return 12; }, water = (a, y) => { bottle(a, y, '#4a86b4'); return 4; };
  shelfUnit(342, 34, 42, 34, 263, [ammo, ammo, ammo]); shelfUnit(392, 34, 42, 34, 265, [water, water, water]); site('lk1', 'Ammo shelves', 362, 84, 'rounds', 1); site('lk2', 'Water cases', 412, 84, 'water', 1); kDrum(420, 92, '#4d5a34'); crate(346, 104, 18, 13, '#4d5a34'); crate(362, 112, 16, 11, '#4d5a34');
  // ---- the office
  vend(14, 214, '#a83a32'); site('vend', 'Vending machine', 24, 252, 'snacks'); counter(46, 244, 60, '#5a5248', '#8a623c', () => { R(54, 236, 14, 8, '#e8e4d4'); R(61, 236, 1, 8, '#8a7a5a'); R(76, 234, 8, 7, '#c9a24a'); R(79, 231, 2, 3, '#c9a24a'); R(90, 234, 12, 9, '#2a3a44'); });
  site('desk', 'Front desk', 76, 270, 'the ledger and drawers'); kKeys(46, 207, 6); kNote(96, 205, 12, 15); chair(62, 280, '#3a4a5a'); plant(100, 284, 1);
  // ---- the drive: the rental truck, a cart, what got dropped
  pr(308, 206, 108, 66, 22, () => { R(312, 268, 104, 4, 'rgba(0,0,0,.35)'); R(312, 214, 72, 48, '#e8e4da'); R(312, 214, 72, 3, '#fff'); R(312, 240, 72, 6, '#c8862a'); TC('MOVE IT', 348, 226, '#1a3a6a'); R(314, 250, 68, 1, '#b8b4a8');
    R(384, 228, 28, 34, '#c8862a'); R(384, 228, 28, 3, '#f0b050'); R(390, 233, 17, 13, '#2a3a44'); R(392, 235, 3, 9, '#8ab8c8'); R(398, 250, 6, 2, '#c8ced2'); R(410, 252, 4, 5, '#f0d47a'); for (const a of [322, 388]) { R(a, 256, 18, 15, '#17171a'); R(a + 5, 260, 8, 7, '#8a9298'); } });
  site('card', 'Truck cab', 398, 282, 'keys on the seat'); pr(266, 224, 38, 46, 10, () => { for (let i = 0; i < 16; i++) R(304 - i * 2, 236 + i * 2, 4, 2, '#8a9298'); kBox(276, 232, 14, 11); kBox(286, 244, 12, 10, '#7a3a32'); });
  pr(196, 196, 30, 30, 10, () => { for (let a = 198; a < 224; a += 4) R(a, 200, 1, 18, '#c8ced2'); R(196, 200, 30, 2, '#e0e4e6'); R(196, 216, 30, 3, '#8a9298'); for (const a of [199, 219]) R(a, 220, 5, 5, '#17171a'); kBox(202, 190, 13, 10); R(214, 192, 8, 9, '#3a7a4a'); }); site('trolley', 'Loaded trolley', 210, 238, 'what was going');
  kDrum(140, 196, '#3a5a7a'); kTyres(420, 180, 3); kStack(130, 282, 21); kBin(214, 290); paper(136, 224, 150, 70, 9, 83); kExt(130, 140); drag(200, 250, 290, 262);
  places.push(['Unit 11', 8, 28, 104, 104], ['Unit 12', 118, 28, 104, 104], ['Unit 13', 228, 28, 104, 104], ['Unit 14', 338, 28, 102, 104], ['Office', 8, 222, 112, 90], ['The drive', 130, 158, 310, 120], ['Way out', 152, 288, 48, 30]);
  return done(); } };
