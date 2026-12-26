// Ranger station: bunk and radio rooms down the left, the visitor hall up the middle, the supply shed on the right with the gun locker behind it.
globalThis.BUILDING = {
  id: 'ranger', W: 448, H: 320, floors: ['rs0'], from: { rs0: [224, 292] }, wear: .9,
  say: { rs0: { 'Visitor hall': 'Free trail maps. Take two.', 'Bunk room': 'One bunk made tight. One not.', 'Radio room': 'Lookout calls, logged by the hour.', 'Supply shed': 'Split wood, stacked for a whole winter.', 'Gun locker': 'Somebody’s been through. Not all the way.', 'Way out': 'Pine needles, blown in under the door.' } },
  draw(fl) {
/*KIT*/
  const GR = '#4e6a3e', WD = '#7a5432', RU = '#a8502e', BR = '#c9a24a';
  floor('parquet', 'sand', 146, 28, 154, 284); floor('carpet', 'rust', 8, 28, 132, 122); floor('basket', 'moss', 8, 176, 132, 136); floor('dirt', 'ash', 306, 154, 134, 158); floor('plate', 'olive', 306, 28, 134, 100);
  shell(); face(8, 6, 132, 22, wall('panel', 'walnut')); face(146, 6, 154, 22, wall('log', 'oak')); face(306, 6, 134, 22, wall('block', 'olive', 'hazard', 'olive'));
  hwall(150, [[8, 132]], wall('shiplap', 'moss', 'boards', 'walnut'));
  vwall(140, 6, 70); vwall(140, 112, 118); vwall(140, 266, 46); gapH(140, 76, 36, 'carpet', 'rust'); gapH(140, 230, 36, 'basket', 'moss');
  vwall(300, 6, 196); vwall(300, 238, 74); gapH(300, 202, 36, 'dirt', 'ash');
  hwall(128, [[306, 36], [376, 64]], wall('stone', 'grey')); gapV(342, 34, 128, 'dirt', 'ash');
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#4a3020'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, BR); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]);
  winF(40, 30); winF(160, 30); winF(260, 30); winF(370, 30);
  lockDoor(342, 129, RU);
  lantern(186, 120); lantern(280, 180); lamp(188, 130, 66, .7, '255,190,100'); lamp(78, 84, 56, .55, '255,190,100'); lamp(70, 240, 50, .5, '140,255,160'); lantern(318, 196); lamp(320, 204, 52, .5, '255,190,100'); lamp(374, 74, 44, .45, '255,190,100');

  // ---- forest things
  const antlers = (X, Y) => { R(X + 9, Y + 7, 8, 8, '#6e4c2e'); R(X + 10, Y + 8, 6, 5, '#d8c8a8'); R(X + 11, Y + 13, 4, 2, '#b8a888'); for (const [s, d] of [[X + 9, -1], [X + 16, 1]]) { for (let i = 0; i < 9; i++) R(s + d * i, Y + 8 - (i >> 1), 1, 2, '#e8dcc0'); R(s + d * 3, Y + 2, 1, 5, '#d8c8a8'); R(s + d * 6, Y, 1, 5, '#d8c8a8'); R(s + d * 8, Y + 1, 1, 3, '#b8a888'); } };
  const logs = (X, Y, w) => pr(X, Y, w, 24, 9, () => { for (let r = 0; r < 3; r++) for (let a = X + r * 4; a < X + w - 7 - r * 4; a += 8) { const y = Y + 17 - r * 7, m = (a * 3 + r) % 4, b = ['#5a3c24', '#6a4a2c', '#4a3220', '#634428'][m]; R(a + 2, y, 4, 7, b); R(a + 1, y + 1, 6, 5, b); R(a, y + 2, 8, 3, b); R(a + 2, y + 1, 4, 5, '#c8a46a'); R(a + 1, y + 2, 6, 3, '#c8a46a'); R(a + 2, y + 1, 3, 1, '#e4c890'); R(a + 3, y + 2, 2, 3, '#a88450'); R(a + 2, y + 3, 4, 1, '#a88450'); R(a + 3 + m % 2, y + 3, 1, 1, '#6a4a2c'); R(a + 2, y, 3, 1, lit(b, 1.5)); } });
  const pack = (X, Y, k) => { R(X + 1, Y + 15, 11, 1, 'rgba(0,0,0,.3)'); R(X + 1, Y + 2, 10, 13, k); R(X + 2, Y, 8, 3, lit(k, 1.25)); R(X + 1, Y + 2, 1, 13, lit(k, 1.35)); R(X + 10, Y + 2, 1, 13, lit(k, .6)); R(X + 3, Y + 8, 6, 6, lit(k, .82)); R(X + 3, Y + 8, 6, 1, lit(k, 1.3)); R(X + 5, Y + 5, 2, 2, '#c8ced2'); R(X, Y - 2, 12, 3, '#8a7a4a'); R(X, Y - 2, 12, 1, '#c8b880'); };
  const axe = (X, Y) => { R(X + 2, Y, 2, 14, '#b08a58'); R(X + 2, Y, 1, 14, '#d8b480'); R(X - 2, Y + 1, 5, 5, '#8a9298'); R(X - 2, Y + 1, 1, 5, '#e0e4e6'); R(X + 4, Y + 2, 2, 3, '#5a6066'); };
  const shoe = (X, Y) => { for (let a = 0; a < 2; a++) { const x = X + a * 11; R(x + 1, Y, 6, 1, WD); R(x, Y + 1, 1, 12, WD); R(x + 7, Y + 1, 1, 12, WD); R(x + 2, Y + 13, 4, 1, WD); R(x + 3, Y + 14, 2, 5, WD); for (let b = 3; b < 12; b += 2) R(x + 1, Y + b, 6, 1, '#c8b888'); R(x + 3, Y + 1, 1, 12, '#c8b888'); } };
  const pine = (X, Y) => pr(X, Y, 18, 30, 6, () => { R(X + 7, Y + 22, 4, 5, '#5a3c24'); R(X + 4, Y + 26, 10, 4, '#8a5a3a'); for (let i = 0; i < 4; i++) for (let r = 0; r < 7; r++) { const w = 3 + r * 2 - (i ? 0 : 2) + i; R(X + 9 - (w >> 1), Y + i * 5 + r, w, 1, r < 2 ? '#6a8a52' : r < 5 ? '#48683a' : '#2e4a2a'); } });
  // ---- the visitor hall
  kMap(172, 8, 74, 19, 'land'); antlers(147, 8); antlers(274, 9); sgn('TRAILS', 260, 12, '#2a3a22', '#e8dcb0');
  counter(168, 112, 74, GR, '#a8744a', () => { R(184, 105, 18, 9, '#6a4a2a'); R(185, 106, 8, 7, '#e8e4d4'); R(194, 106, 8, 7, '#dcd8c4'); for (let r = 0; r < 3; r++) { R(186, 107 + r * 2, 6, 1, '#4a4a5a'); R(195, 107 + r * 2, r ? 3 : 6, 1, '#4a4a5a'); } R(203, 112, 7, 1, BR); R(216, 104, 10, 9, '#8a9298'); R(217, 105, 8, 3, '#d8c890'); R(228, 106, 8, 7, '#e8e4d4'); R(229, 108, 6, 2, GR); });
  site('desk', 'Visitor desk', 204, 138, 'odds and ends'); chair(202, 90, WD);
  pr(150, 176, 20, 34, 8, () => { R(150, 176, 20, 32, WD); R(150, 176, 20, 1, '#c09a70'); R(151, 178, 18, 28, '#3a2a18'); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) { const k = ['#d8d4c4', '#e0cc78', '#a8c8d0'][(r + c) % 3]; R(152 + c * 6, 180 + r * 9, 5, 7, k); R(153 + c * 6, 182 + r * 9, 3, 1, '#4a6a3a'); } R(151, 187 + r * 9, 18, 1, '#8a623c'); } R(151, 208, 2, 2, '#3a2a18'); R(167, 208, 2, 2, '#3a2a18'); });
  site('brochures', 'Leaflet rack', 160, 222, 'odds and ends');
  seats(252, 236, 4, WD); site('bench', 'Waiting bench', 270, 254, 'what people left');
  kStove(268, 92, 1); logs(252, 134, 28);
  pine(150, 280); pine(278, 280); pine(150, 40);
  // fire danger board on a post
  pr(262, 36, 34, 34, 6, () => { R(276, 56, 4, 14, WD); R(262, 36, 34, 22, '#6e4c2e'); R(263, 37, 32, 20, '#e8dcb0'); TC('FIRE', 279, 39, '#6a2a1e'); for (const [a, k] of [[0, '#4a8a3a'], [1, '#c8b02a'], [2, '#d87a2a'], [3, '#b8302a']]) R(267 + a * 6, 47, 6, 6, k); R(285, 45, 1, 6, '#1a1a1e'); R(284, 45, 3, 1, '#1a1a1e'); });
  // a bear rug and the lookout's things
  R(196, 188, 52, 34, '#4a2e1c'); R(198, 190, 48, 30, '#5e3c24'); for (const [a, b] of [[190, 186], [248, 186], [190, 216], [248, 216]]) { R(a, b, 10, 8, '#4a2e1c'); R(a + (a < 200 ? 0 : 8), b + (b < 200 ? 0 : 6), 2, 2, '#e8dcc0'); } R(214, 180, 16, 12, '#5e3c24'); R(216, 178, 4, 3, '#4a2e1c'); R(225, 178, 4, 3, '#4a2e1c'); R(218, 184, 2, 2, '#1a1a1e'); R(224, 184, 2, 2, '#1a1a1e'); R(220, 187, 4, 2, '#2a1c10'); for (let i = 0; i < 46; i++) R(200 + (H2(i, 1, 421) * 42 | 0), 192 + (H2(i, 2, 421) * 26 | 0), 2, 1, i % 2 ? '#6e4a2e' : '#4a2e1c');
  crate(232, 280, 16, 12, '#6a5a32'); kBin(176, 292, GR); paper(180, 240, 100, 50, 12, 85); kLitter(160, 250, 120, 40, 7, 423, [GR, RU, BR]); kMat(204, 290, 40, 14, GR, null); kSheets(160, 140, 90, 30, 5, 425);
  // ---- bunk room
  kCot(14, 40, GR, 0); kCot(38, 40, RU, 1); kLocker(96, 36, 3, '#4a6a4a', -1); site('foot', 'Bunk lockers', 114, 80, 'pockets');
  // the ranger's coat on a stand, the key in it
  pr(108, 88, 18, 36, 6, () => { R(116, 90, 2, 32, WD); R(110, 122, 14, 2, '#5a3c24'); R(112, 89, 10, 2, '#8a623c'); R(110, 94, 14, 20, '#7a6a42'); R(110, 94, 14, 2, '#b8a870'); R(108, 96, 3, 14, '#8a7a4a'); R(123, 96, 3, 14, '#5a4a2a'); R(116, 96, 1, 18, '#4a3a20'); R(112, 104, 4, 4, '#6a5a32'); R(119, 104, 4, 4, '#6a5a32'); R(119, 98, 3, 3, BR); R(113, 86, 8, 3, '#8a7a4a'); R(115, 83, 4, 3, '#6a5a32'); });
  site('card', 'Ranger’s coat', 117, 130, 'the locker key');
  kTable(20, 106, 30, () => { R(24, 101, 6, 8, '#8a9298'); R(34, 104, 11, 8, '#6a2a22'); R(35, 105, 9, 6, '#e8e4d4'); }); kMat(46, 82, 44, 18, RU); kFrame(16, 9, 22, 15, WD); hills(18, 11, 18, 11); shoe(60, 7); kClock(100, 10); kHooks(114, 10, 24, ['#7a6a42']);
  R(68, 130, 6, 7, '#3a2a18'); R(76, 132, 6, 7, '#3a2a18'); R(68, 136, 9, 3, '#2a1c10'); kSheets(16, 118, 90, 24, 5, 427);
  // ---- radio room
  kRadio(24, 214, 62); site('radio', 'Radio desk', 54, 244, 'parts'); chair(52, 252, WD);
  meds(106, 184, 28, 32, 9); site('aid', 'First aid cabinet', 120, 228, 'medicine');
  kCork(14, 157, 40, 18, 2); kMap(58, 156, 44, 19, 'land'); kKeys(108, 160, 3); books(10, 274, 32, 30, 33); kDrum(118, 284, GR); kStack(90, 286, 33); kLitter(20, 260, 100, 20, 6, 429, [GR, RU, BR]); kSheets(40, 196, 90, 80, 10, 431);
  // ---- supply shed
  logs(384, 182, 52); logs(384, 208, 52); axe(312, 156); axe(322, 156); shoe(386, 154); kHooks(408, 156, 30, ['#c8a22a', RU]); kBoard(308, 130, 30, 14, 'SHED', '#2a3a22');
  pr(312, 240, 40, 20, 8, () => { pack(313, 243, RU); pack(327, 244, GR); pack(340, 242, '#2e4a66'); }); site('packs', 'Hikers’ packs', 332, 270, 'what people left');
  shelfUnit(390, 248, 44, 34, 231, [(a, y, n) => can(a, y, [GR, RU, '#8a9298'][n % 3]), (a, y, n) => jar(a, y, ['#a8582a', '#c8982a'][n % 2]), (a, y, n) => carton(a, y, '#a8844e', 6, 7)]); site('pantry', 'Trail stores', 410, 290, 'food');
  kBarrel(312, 280, '#6a4a30', 1); kBarrel(328, 286, '#7a5230', 1); for (const [X, Y] of [[360, 286], [370, 290]]) sack(X, Y);
  pr(350, 172, 24, 20, 8, () => { R(353, 184, 18, 7, '#8a623c'); R(353, 184, 18, 1, '#c09a70'); R(355, 176, 2, 10, '#b08a58'); R(350, 174, 8, 5, '#98a2a8'); R(350, 174, 8, 1, '#e0e4e6'); });
  for (let i = 0; i < 60; i++) R(310 + (H2(i, 3, 433) * 124 | 0), 160 + (H2(i, 4, 433) * 146 | 0), 3, 1, i % 2 ? '#c8a46a' : '#6e4c2e');
  // ---- gun locker
  const gunrack = (X, Y, have) => pr(X, Y, 38, 34, 8, () => { R(X, Y, 38, 32, '#4a3020'); R(X, Y, 38, 1, '#94704a'); R(X + 2, Y + 3, 34, 25, '#2a1c10'); R(X, Y + 22, 38, 4, '#6e4c2e'); R(X, Y + 22, 38, 1, '#b08a58'); R(X, Y + 7, 38, 2, '#6e4c2e'); for (let i = 0; i < 5; i++) { const a = X + 4 + i * 7; R(a, Y + 26, 3, 2, '#1a120a'); if (!have.includes(i)) continue; R(a + 1, Y + 3, 1, 16, '#5a6066'); R(a + 1, Y + 3, 1, 2, '#aab2b6'); R(a, Y + 15, 3, 13, '#8a5a32'); R(a, Y + 15, 1, 13, '#c08a58'); R(a + 2, Y + 18, 1, 2, '#2a2a2e'); } R(X + 2, Y + 32, 4, 2, '#2a1c10'); R(X + 32, Y + 32, 4, 2, '#2a1c10'); });
  gunrack(312, 34, [0, 3]); gunrack(398, 34, [2]); site('lk1', 'Gun rack', 331, 82, 'rounds', 1); site('lk2', 'Ammo shelf', 420, 108, 'the good stuff', 1);
  shelfUnit(402, 74, 36, 28, 233, [(a, y, n) => { const k = ['#5a6a3a', '#6a6a4a'][n % 2]; R(a, y - 6, 8, 6, k); R(a, y - 6, 8, 2, lit(k, 1.3)); R(a + 2, y - 4, 4, 1, '#d8c870'); return 8; }]);
  kSafe(362, 36); crate(350, 78, 18, 13, '#4d5a34'); crate(330, 96, 16, 12, '#4d5a34'); crate(312, 90, 16, 12, '#7a5a32');
  sgn('LOCKER', 372, 12, '#10141a', '#e8c85a'); kNote(312, 9, 11, 15, RU); kExt(428, 9);
  places.push(['Visitor hall', 146, 140, 154, 130], ['Bunk room', 8, 28, 132, 122], ['Radio room', 8, 176, 132, 136], ['Supply shed', 306, 154, 134, 158], ['Gun locker', 306, 28, 134, 100], ['Way out', 200, 284, 48, 30]);
  return done(); } };
