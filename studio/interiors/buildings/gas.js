// Gas station: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'gas', W: 448, H: 320, floors: ['sg0'], from: { sg0: [224, 296] },
  say: { sg0: {"Office": "A receipt roll with the times written on it.", "Restroom": "The key is on a hubcap. Nobody locked it.", "Supply cage": "The good stock, behind wire.", "Way out": "NO GAS, on every pump."} },
  draw(fl) {
/*KIT*/
  const W = ['#d8d4c4', '#b8302a'], C = ['#b8b4a8', '#aaa69a'];
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  floor('carpettile', 'sand', 8, 28, 140, 104); floor('penny', 'sky', 154, 28, 138, 104); floor('plate', 'grey', 298, 28, 142, 104); floor('check', 'bone', 8, 158, 432, 154);
  shell(); face(8, 6, 140, 22, wall('panel', 'ash', 'band', 'rust')); face(154, 6, 138, 22, wall('subway', 'sky', 'tile', 'white')); face(298, 6, 142, 22, wall('block', 'grey', 'hazard', 'charcoal'));
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], ...W); gapV(66, 34, 132, 'check', 'bone'); gapV(212, 34, 132, 'check', 'bone'); gapV(358, 34, 132, 'check', 'bone'); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); winF(60, 30); winF(130, 30); winF(290, 30); winF(360, 30);
  lockDoor(358, 133, '#c8463a');
  strip(70, 29, 0); strip(360, 29, 0);

  // ---- under everything: oil, spills, what rolled
  rug(200, 289, 48, 14, '#3a3c40', '#8a8e92');
  for (const [X, Y, rx] of [[352, 296, 9], [96, 176, 7], [320, 276, 11]]) for (let a = -rx; a <= rx; a++) for (let b = -rx / 2; b <= rx / 2; b++) { const d = Math.hypot(a / rx, b / rx * 2) + H2(X + a, Y + b | 0, 310) * .35; if (d < 1) R(X + a, Y + b | 0, 1, 1, d < .5 ? 'rgba(18,14,10,.55)' : 'rgba(30,22,12,.3)'); }
  // ---- the office: the desk, the times, the drawer
  kMat(36, 100, 56, 20, '#6a3a30');
  for (let i = 0; i < 46; i++) { const X = 88 + i, Y = 104 + Math.round(Math.sin(i / 7) * 5); R(X, Y, 1, 5, '#d8d4c4'); if (i % 4 === 1) R(X, Y + 1, 1, 3, '#7a7468'); }
  paper(20, 108, 60, 18, 7, 31);
  counter(30, 72, 60, '#5a5a62', '#c8ccd0', () => { pc(38, 71, 0); R(58, 68, 17, 6, '#e8e4d4'); for (let r = 0; r < 3; r++) R(59, 69 + r * 2, 13 - r * 3, 1, '#7a7468'); R(77, 66, 6, 8, '#3a3e44'); R(77, 66, 6, 1, '#8a9298'); R(78, 68, 4, 2, '#12281f'); for (let r = 0; r < 3; r++) R(78 + r % 2, 71 + r, 3, 1, '#c8ced2'); R(84, 70, 4, 4, '#a83a32'); R(84, 70, 4, 1, '#d8645a'); R(88, 71, 1, 2, '#a83a32'); R(49, 73, 8, 1, '#d9b02a'); R(33, 72, 3, 2, '#c9a24a'); R(36, 73, 2, 1, '#8a9298'); });
  site('card', 'Cash drawer', 60, 96, 'the supply key');
  cab(112, 34, 26, 34, '#8a3a2e', () => { for (let i = 0; i < 3; i++) { const y = 38 + i * 9; R(114, y, 21, 8, '#7a3026'); R(114, y, 21, 1, '#b85a48'); R(114, y + 7, 21, 1, '#4a1812'); R(121, y + 3, 8, 2, '#c8ced2'); R(121, y + 5, 8, 1, '#4a1812'); R(116, y + 2, 4, 3, '#ded8c4'); } R(130, 46, 4, 5, '#d8d4c4'); });
  kStack(12, 34, 3); kDrum(84, 34, '#8a3a2e'); chair(96, 80, '#4a3a2a');
  kFrame(14, 9, 26, 15, '#6e4c2e'); R(16, 11, 22, 11, '#a87a4e'); for (let i = 0; i < 6; i++) { const X = 18 + i * 3.4 | 0; R(X, 12, 1, 1, '#e0e4e6'); if (i % 4 !== 2) { R(X, 13, 1, 4 + i % 3, '#c9a24a'); R(X - 1, 17 + i % 3, 3, 2, '#c9a24a'); } }
  kNote(46, 9, 16, 15); kClock(68, 10); kBoard(94, 9, 32, 13, 'OIL', '#8a2a22'); kExt(136, 9);
  // ---- the restroom: two stalls, two basins, a hubcap with nothing on it
  for (const X of [172, 214]) { kFrame(X, 30, 22, 14, '#aab4ba'); R(X + 2, 32, 18, 10, '#7aa4b8'); for (let i = 0; i < 7; i++) R(X + 4 + i, 40 - i, 1, 1, '#d8f0f4'); R(X + 14, 33, 1, 4, '#3a5a68'); R(X + 15, 37, 3, 1, '#3a5a68'); R(X + 8, 45, 6, 2, '#c8ced2');
    pr(X + 4, 40, 14, 20, 10, () => { R(X + 4, 40, 14, 8, '#c8d0d0'); R(X + 4, 40, 14, 1, '#eef4f4'); R(X + 17, 41, 1, 7, '#8a969a'); R(X + 14, 42, 2, 1, '#8a9298'); R(X + 4, 47, 14, 1, '#8a969a'); R(X + 6, 48, 10, 10, '#d8e0e0'); R(X + 5, 49, 12, 7, '#d8e0e0'); R(X + 7, 50, 8, 6, '#6a8a90'); R(X + 8, 51, 6, 3, '#4a6a58'); R(X + 6, 48, 10, 1, '#f4f8f8'); R(X + 15, 50, 1, 7, '#98a4a8'); R(X + 8, 58, 6, 2, '#aab4b8'); }); }
  kMop(160, 66); R(188, 92, 15, 15, '#8a9298'); for (let a = 190; a < 202; a += 3) R(a, 94, 2, 11, '#2a3038'); R(188, 92, 15, 1, '#d8dee2');
  for (const [X, Y] of [[236, 92], [244, 100]]) { R(X, Y, 7, 9, '#d8d4c4'); R(X, Y, 7, 1, '#f0ece0'); R(X + 2, Y + 3, 3, 3, '#8a8478'); } for (let i = 0; i < 26; i++) R(232 - i, 104 + Math.round(Math.sin(i / 4) * 3), 2, 4, '#d8d4c4');
  meds(256, 40, 28, 32, 33); site('rest', 'Restroom cabinet', 270, 90, 'medicine');
  R(160, 10, 10, 13, '#c8ced2'); R(160, 10, 10, 1, '#f4f8f8'); R(161, 20, 8, 5, '#d8d4c4'); R(162, 14, 6, 2, '#2a3038');
  R(246, 10, 13, 13, '#c8ced2'); R(248, 8, 9, 17, '#c8ced2'); R(249, 11, 7, 11, '#e8eef0'); R(250, 13, 5, 7, '#8a9298'); R(251, 15, 3, 3, '#e0e4e6'); R(252, 24, 1, 3, '#c9a24a'); R(251, 26, 3, 2, '#c9a24a');
  kBoard(266, 10, 20, 12, 'WC', '#2a5a7a');
  // ---- the supply cage: the good stock, behind wire
  for (const [X, w] of [[300, 46], [386, 52]]) { for (let a = 0; a < w; a++) for (let b = 9; b < 27; b++) if ((a + b) % 6 === 0 || (a - b + 60) % 6 === 0) R(X + a, b, 1, 1, '#c0c8cc'); R(X, 8, w, 1, '#e0e4e6'); R(X, 27, w, 1, '#5a6268'); for (const a of [0, w - 1]) R(X + a, 8, 1, 20, '#8a9298'); }
  const stock = [(a, y, n) => can(a, y, ['#a83a32', '#c8982a', '#8a9298'][n % 3]), (a, y, n) => carton(a, y, ['#a8844e', '#c8702e'][n % 2], 6 + n % 3, 5 + n % 3), (a, y, n) => bottle(a, y, ['#c8982a', '#3a7a5a'][n % 2]), (a, y) => { R(a, y - 7, 6, 7, '#a83a32'); R(a, y - 7, 6, 1, '#e8786a'); R(a + 1, y - 8, 2, 1, '#2a2a2e'); R(a + 1, y - 5, 4, 3, '#d8d4c4'); return 6; }];
  shelfUnit(306, 34, 40, 30, 35, stock); shelfUnit(394, 34, 40, 30, 37, stock); site('lk1', 'Caged shelves', 324, 82, 'the best of the stock', 1); site('lk2', 'Caged shelves', 414, 82, 'the best of the stock', 1); crate(360, 40); crate(372, 48); sgn('CAGE', 366, 12, '#10141a');
  // the standby generator, and what fed it
  pr(304, 92, 40, 28, 14, () => { R(306, 96, 36, 2, '#c8ced2'); R(306, 96, 2, 26, '#8a9298'); R(340, 96, 2, 26, '#6a7278'); R(309, 99, 30, 17, '#c8982a'); R(309, 99, 30, 1, '#f0cc60'); R(309, 100, 1, 16, '#dcae3c'); R(338, 100, 1, 16, '#7a5a10'); R(309, 115, 30, 1, '#6a4e0c'); R(312, 102, 12, 9, '#3a3e44'); for (let a = 313; a < 323; a += 2) R(a, 103, 1, 7, '#17171a'); R(327, 102, 9, 6, '#24303a'); R(329, 104, 2, 2, '#5aff8a'); R(333, 104, 2, 2, '#a83a32'); R(327, 110, 9, 3, '#d8d4c4'); R(320, 93, 8, 4, '#2a2a2e'); R(321, 93, 6, 1, '#6a7278'); for (const a of [308, 336]) { R(a, 116, 5, 4, '#17171a'); R(a + 2, 117, 1, 1, '#8a9298'); } });
  for (let i = 0; i < 40; i++) R(344 + i, 112 + Math.round(Math.sin(i / 8) * 4), 1, 2, '#1c1c1f');
  kDrum(420, 96); kDrum(405, 102, '#8a3a2e'); kStack(382, 90, 5);
  // ---- the shop: four aisles
  const crisps = (a, y, n) => { const k = ['#a83a32', '#c8982a', '#3a7a4a', '#3a5a9a', '#7a4a8a'][n % 5]; R(a, y - 7, 6, 7, k); R(a, y - 7, 6, 1, '#d0d6d8'); R(a, y - 6, 1, 6, lit(k, 1.4)); R(a + 5, y - 6, 1, 6, lit(k, .65)); R(a + 1, y - 4, 4, 2, '#e8dcc0'); R(a + 2, y - 4, 2, 1, '#a86a2a'); return 6; },
    candy = (a, y, n) => { R(a, y - 3, 8, 3, '#6a4a30'); for (let i = 0; i < 3; i++) R(a + i * 3, y - 6 + (i + n) % 2, 2, 3 - (i + n) % 2, ['#a83a32', '#c8982a', '#3a5a9a'][(n + i) % 3]); R(a, y - 2, 8, 1, '#d8c890'); return 8; },
    quart = (a, y, n) => { const k = ['#24262a', '#c8982a', '#8a2a22'][n % 3]; R(a, y - 6, 5, 6, k); R(a, y - 6, 1, 6, lit(k, 1.6)); R(a + 1, y - 8, 2, 2, k); R(a + 1, y - 9, 2, 1, '#d8d4c4'); R(a + 1, y - 4, 3, 2, '#d8d4c4'); return 5; },
    cans = (a, y, n) => can(a, y, ['#a83a32', '#3a5a9a', '#3a7a4a', '#c8c2a8'][n % 4]), boxes = (a, y, n) => carton(a, y, ['#c8702e', '#3a7a8a', '#c8982a'][n % 3], 5 + n % 3, 6 + n % 3);
  shelfUnit(40, 190, 60, 30, 41, [crisps]); shelfUnit(40, 250, 60, 30, 43, [candy, boxes, crisps]); shelfUnit(130, 190, 60, 30, 47, [cans, cans, boxes]); shelfUnit(130, 250, 60, 30, 53, [quart, quart, (a, y, n) => jar(a, y, '#a86a2a')]);
  site('snack1', 'Snack aisle', 70, 232, 'food'); site('snack2', 'Snack aisle', 160, 292, 'food'); kCooler(398, 176, 36, 44, 55); kCooler(398, 236, 36, 44, 57); site('cooler', 'Drink coolers', 380, 214, 'water'); site('cooler2', 'Drink coolers', 380, 274, 'water');
  counter(262, 232, 70, '#b8302a', '#e8e4d4', () => { pc(270, 231, 0); R(282, 226, 12, 8, '#3a3e44'); R(282, 226, 12, 1, '#8a9298'); for (let a = 0; a < 9; a += 3) for (let b = 0; b < 4; b += 2) R(284 + a, 228 + b, 2, 1, '#c8ced2'); for (const [i, k] of ['#a83a32', '#c8982a', '#3a7a4a'].entries()) { R(298 + i * 5, 228, 4, 6, k); R(298 + i * 5, 228, 4, 1, '#d0d6d8'); R(299 + i * 5, 230, 2, 2, '#e4dcc4'); } R(316, 229, 8, 5, '#aab4ba'); R(317, 227, 6, 2, '#d8c890'); R(318, 228, 1, 1, '#8a6a22'); R(326, 232, 5, 2, '#d8d4c4'); });
  site('till', 'Front counter', 296, 262, 'odds and ends'); sgn('GAS & GO', 296, 180, '#b8302a'); crate(268, 284, 12, 10, '#a8302a'); crate(282, 288, 12, 10, '#a8302a');
  // the coffee, the smokes, the hot dogs
  pr(108, 148, 56, 30, 9, () => { R(108, 160, 56, 17, '#6e4c2e'); R(108, 160, 56, 3, '#c8ccd0'); R(108, 160, 56, 1, '#eef2f4'); for (let a = 110; a < 160; a += 18) { R(a, 165, 16, 10, '#7a5636'); R(a, 165, 16, 1, '#a87a4e'); R(a + 6, 169, 4, 1, '#e0c05a'); R(a, 174, 16, 1, '#4a3020'); }
    for (const X of [112, 126]) { R(X, 149, 11, 11, '#2a2c30'); R(X, 149, 11, 2, '#8a9298'); R(X + 2, 153, 7, 6, '#4a6a72'); R(X + 3, 155, 5, 4, '#3a1c0e'); R(X + 3, 153, 1, 5, '#aed0d8'); R(X + 9, 151, 1, 1, '#c8463a'); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4 - i; j++) R(141 + i * 6, 157 - j * 2, 4, 2, j % 2 ? '#d8d4c4' : '#c8702e'); R(159, 152, 4, 8, '#a83a32'); R(160, 150, 2, 2, '#d8d4c4'); });
  pr(252, 150, 30, 30, 9, () => { R(252, 150, 30, 28, '#3a3438'); R(252, 150, 30, 1, '#8a8288'); R(252, 150, 1, 28, '#6a6268'); R(281, 150, 1, 28, '#1a161a'); for (let r = 0; r < 4; r++) { const y = 153 + r * 6; for (let i = 0; i < 6; i++) if (H2(i, r, 311) > .3) { const k = ['#a83a32', '#d8d4c4', '#3a5a9a', '#c8982a', '#3a7a4a'][(i + r * 2) % 5]; R(254 + i * 4.4 | 0, y, 3, 4, k); R(254 + i * 4.4 | 0, y, 3, 1, lit(k, 1.35)); R(255 + i * 4.4 | 0, y + 2, 1, 1, '#e8e4d4'); } R(253, y + 4, 28, 1, '#aab4ba'); } });
  pr(346, 174, 36, 30, 10, () => { R(348, 180, 32, 14, '#6a7278'); R(348, 180, 32, 1, '#d8dee2'); R(350, 182, 28, 9, '#2a2420'); for (let r = 0; r < 4; r++) { R(350, 183 + r * 2, 28, 1, '#aab4ba'); if (r !== 2) { R(353 + r * 4, 182 + r * 2, 9, 2, '#a85a32'); R(353 + r * 4, 182 + r * 2, 9, 1, '#d8844e'); } } R(346, 174, 36, 5, '#a83a32'); R(346, 174, 36, 1, '#e8786a'); for (let a = 348; a < 380; a += 6) R(a, 175, 3, 4, '#e8dcc0'); R(349, 194, 3, 9, '#8a9298'); R(376, 194, 3, 9, '#5a6268'); R(352, 196, 24, 2, '#6a7278'); R(356, 192, 4, 2, '#5aff8a'); });
  // the ice chest, the tyres, the washer fluid, the oil
  pr(66, 284, 44, 24, 11, () => { R(66, 286, 44, 21, '#c8d4da'); R(66, 286, 44, 3, '#eef6f8'); R(66, 289, 44, 1, '#6a8a9a'); R(66, 290, 1, 17, '#e4eef2'); R(109, 290, 1, 17, '#7a8e98'); for (const X of [69, 89]) { R(X, 291, 18, 4, '#4a7a94'); R(X, 291, 18, 1, '#a8d0e0'); R(X + 7, 293, 4, 1, '#e0e4e6'); } TC('ICE', 88, 298, '#2a5a8a'); R(70, 306, 4, 2, '#2a2e32'); R(102, 306, 4, 2, '#2a2e32'); });
  kTyres(12, 276, 4); kTyres(34, 288, 2); kDrum(12, 166, '#3a3c40'); kStack(12, 214, 9); kDrum(14, 248, '#8a7a2a');
  pr(330, 284, 40, 24, 9, () => { R(330, 302, 40, 5, '#8a6a3a'); R(330, 302, 40, 1, '#b8945a'); for (let a = 332; a < 370; a += 12) R(a, 304, 4, 3, '#3a2a18'); for (let r = 1; r >= 0; r--) for (let i = 0; i < 4 - r; i++) { const X = 332 + i * 9 + r * 4, Y = 292 - r * 8; R(X, Y, 8, 10, '#4a8aba'); R(X, Y, 1, 10, '#9ac8e4'); R(X + 7, Y, 1, 10, '#2a5a80'); R(X + 2, Y - 2, 3, 2, '#d8d4c4'); R(X + 2, Y + 3, 4, 4, '#e4dcc4'); R(X + 3, Y + 4, 2, 1, '#2a5a8a'); } });
  pr(412, 290, 24, 20, 8, () => { R(412, 290, 24, 18, '#6a7278'); R(412, 290, 24, 1, '#c0c8cc'); R(414, 292, 20, 12, '#2a3038'); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { R(415 + i * 5, 293 + j * 6, 4, 5, ['#24262a', '#c8982a'][(i + j) % 2]); R(416 + i * 5, 292 + j * 6, 2, 1, '#d8d4c4'); } });
  // dropped on the way out
  kLitter(44, 224, 60, 18, 7, 61); kLitter(134, 224, 56, 18, 6, 63); kLitter(232, 262, 26, 40, 5, 65); kLitter(336, 224, 44, 40, 5, 67); kLitter(112, 288, 36, 16, 4, 69); paper(206, 168, 80, 40, 6, 71);
  for (let i = 0; i < 26; i++) { const X = 176 + (H2(i, 1, 312) * 46 | 0), Y = 176 + (H2(i, 2, 312) * 36 | 0); R(X, Y, 2, 1, ['#e8dcc0', '#c8982a', '#d8d4c4'][i % 3]); }
  kMat(204, 162, 40, 14, '#3a4a5a');
  // ---- on the shop's walls
  kNote(12, 140, 14, 15, '#2a5a8a'); kFrame(30, 140, 32, 15, '#d8d4c8'); R(32, 142, 28, 11, '#e8e4d4'); TC('NO GAS', 46, 145, '#a8261c');
  kRail(104, 139, 56); for (let i = 0; i < 6; i++) { const X = 108 + i * 9; for (let a = 0; a < 7; a++) { R(X + (a < 2 || a > 4 ? 1 : 0), 143 + a * 2, 1, 2, '#24262a'); R(X + 5 - (a < 2 || a > 4 ? 1 : 0), 143 + a * 2, 1, 2, '#24262a'); } R(X + 1, 148, 4, 3, i % 2 ? '#c8982a' : '#a83a32'); }
  kFrame(168, 140, 38, 15, '#8a9298'); R(170, 142, 34, 11, '#8aa0a8'); R(172, 147, 30, 5, '#4a7a4a'); for (let a = 173; a < 200; a += 3) R(a, 149 - (a % 7 === 0 ? 2 : 0), 3, 1, '#a83a32'); R(196, 143, 4, 3, '#f0d890');
  kClock(256, 141); kBoard(272, 140, 46, 15, 'ATM', '#1a3a5a'); kNote(324, 140, 13, 15, '#c8982a'); kExt(345, 139);
  R(396, 140, 40, 15, '#24303a'); R(396, 140, 40, 1, '#8a9298'); for (let r = 0; r < 2; r++) { TC(r ? '-.--' : '-.--', 416, 142 + r * 7, '#e8a03a'); }
  places.push(['Office', 8, 28, 140, 104], ['Restroom', 154, 28, 138, 104], ['Supply cage', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
