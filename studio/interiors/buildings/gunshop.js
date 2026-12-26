// Gun & Pawn: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'gunshop', W: 448, H: 320, floors: ['sk0'], from: { sk0: [224, 296] },
  say: { sk0: {"Office": "An index card. Are you the patient kind?", "Pawn storage": "Wedding rings, tagged and dated.", "Gun room": "The black rifles are gone. The old ones stayed.", "Way out": "Bars on every window. Glass all over."} },
  draw(fl) {
/*KIT*/
  const frame = (X, Y, w, h, k = '#8a5a2a') => { R(X, Y, w, h, k); R(X, Y, w, 1, lit(k, 1.6)); R(X, Y, 1, h, lit(k, 1.3)); R(X + w - 1, Y + 1, 1, h - 1, lit(k, .6)); R(X + 1, Y + h - 1, w - 1, 1, lit(k, .55)); R(X + 1, Y + h, w, 1, 'rgba(0,0,0,.35)'); };
  const tag = (X, Y) => { R(X, Y, 3, 2, '#f0e8c8'); R(X + 1, Y + 1, 1, 1, '#8a3a2a'); R(X + 1, Y - 1, 1, 1, '#6a5a48'); };
  // ---- floors and walls
  floor('plaid', 'slate', 8, 28, 140, 104); floor('parquet', 'ash', 154, 28, 138, 104); floor('lino', 'moss', 298, 28, 142, 104); floor('square', 'oak', 8, 158, 432, 154);
  const W = wall('plaster', 'sand', 'wainscot', 'walnut');
  shell(); face(8, 6, 140, 22, wall('damask', 'wine', 'wainscot', 'walnut')); face(154, 6, 138, 22, wall('diamond', 'sand', 'boards', 'oak')); face(298, 6, 142, 22, wall('block', 'olive', 'steel', 'slate'));
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], W); gapV(66, 34, 132, 'square', 'oak'); gapV(212, 34, 132, 'square', 'oak'); gapV(358, 34, 132, 'square', 'oak'); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); shopDoor(204, 308); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]);
  for (const X of [60, 130, 290, 360]) { winF(X, 30); for (let a = 4; a < 28; a += 6) { R(X + a, 311, 2, 9, '#2a2e32'); R(X + a, 311, 1, 9, '#7a8288'); } R(X, 315, 30, 1, '#3a4046'); }
  rug(200, 289, 48, 14, '#5a2a26', '#c8b890');
  lockDoor(358, 133, '#c8743a');
  strip(70, 29, 0); strip(360, 29, 0);

  // ---- the office: the desk, the index card, the safe
  counter(30, 72, 60, '#4a3a2a', '#8a6a4a', () => {
    R(48, 72, 22, 3, '#6a2a2a'); R(48, 72, 22, 1, '#8a4a42');
    R(40, 68, 13, 7, '#f0e8cc'); R(40, 68, 13, 1, '#fffbe8'); R(41, 70, 11, 1, '#c87a7a'); R(42, 72, 8, 1, '#5a5a6a'); R(42, 74, 6, 1, '#5a5a6a');
    R(70, 66, 12, 8, '#2a2a2e'); R(70, 66, 12, 1, '#6a6a72'); R(72, 68, 8, 4, '#c8b890'); R(73, 69, 6, 1, '#6a5a48'); R(73, 72, 1, 1, '#c03a2e'); R(78, 72, 2, 1, '#8a9298'); R(75, 64, 1, 2, '#8a9298');
    R(56, 70, 9, 3, '#3a3e44'); R(56, 70, 9, 1, '#8a9298'); R(62, 73, 3, 3, '#5a3a22'); R(54, 71, 2, 1, '#aab4ba');
    for (let i = 0; i < 3; i++) { R(34 + i, 74 - i * 2, 5, 2, '#c9a24a'); R(34 + i, 74 - i * 2, 5, 1, '#f0d47a'); }
    R(85, 68, 2, 7, '#8a6a22'); R(83, 65, 6, 4, '#2a6a4a'); R(83, 65, 6, 1, '#6aba8a'); });
  glow.push([84, 68, 4, 1, '#ffe6b0']); lamp(84, 76, 36, .6, '255,190,100');
  site('card', 'Office safe', 60, 96, 'the gun room key');
  cab(108, 40, 30, 30, '#3a4046', () => { R(112, 44, 22, 21, '#2e3338'); R(112, 44, 22, 1, '#7a848c'); R(112, 45, 1, 20, '#5a646c'); R(133, 45, 1, 20, '#14181c'); R(112, 64, 22, 1, '#14181c'); for (const y of [47, 59]) { R(110, y, 3, 4, '#8a9298'); R(110, y, 3, 1, '#e0e4e6'); } R(118, 49, 9, 9, '#c9a24a'); R(119, 48, 7, 11, '#c9a24a'); R(119, 50, 7, 7, '#e8c86a'); R(121, 52, 3, 3, '#5a4210'); R(122, 49, 1, 3, '#2a2010'); for (const [a, b] of [[119, 50], [125, 50], [119, 56], [125, 56]]) R(a, b, 1, 1, '#5a4210'); R(128, 52, 4, 2, '#c8ced2'); R(130, 53, 2, 5, '#8a9298'); R(115, 60, 14, 3, '#1e2226'); R(117, 61, 10, 1, '#c9a24a'); });
  frame(16, 9, 22, 16, '#c9a24a'); R(18, 11, 18, 12, '#8ab0b8'); R(18, 17, 18, 6, '#5a6a3a'); R(24, 15, 6, 6, '#8a5a2a'); R(29, 13, 3, 4, '#8a5a2a'); R(29, 11, 1, 2, '#e8dcc0'); R(32, 11, 1, 2, '#e8dcc0');
  frame(50, 10, 16, 14, '#d8d4c8'); R(52, 12, 12, 10, '#e8e4d4'); R(54, 13, 8, 1, '#a83a32'); for (let r = 0; r < 3; r++) R(53, 16 + r * 2, 10 - r * 2, 1, '#7a7468');
  R(84, 10, 22, 2, '#5a3a22'); for (let i = 0; i < 4; i++) { const X = 86 + i * 5; R(X, 12, 1, 2, '#aab4ba'); if (i !== 2) { R(X - 1, 14, 3, 3, '#c9a24a'); R(X, 15, 1, 1, '#5a3a22'); R(X, 17, 1, 4 + i % 2, '#c9a24a'); R(X + 1, 19, 1, 1, '#c9a24a'); } }

  // ---- pawn storage: what people brought in, tagged
  const pawned = [
    (a, y) => { R(a, y - 6, 9, 6, '#7a4a2a'); R(a, y - 6, 9, 1, '#b87a4a'); R(a + 1, y - 5, 4, 4, '#2a1a10'); for (let i = 1; i < 4; i += 2) R(a + 1, y - 5 + i, 4, 1, '#8a6a4a'); R(a + 6, y - 4, 2, 2, '#e8c86a'); R(a + 2, y - 8, 1, 2, '#c8ced2'); tag(a + 6, y - 2); return 9; },
    (a, y) => { R(a, y - 1, 7, 1, '#5a3a22'); R(a + 1, y - 7, 5, 6, '#c9a24a'); R(a + 2, y - 8, 3, 1, '#c9a24a'); R(a + 2, y - 6, 3, 3, '#f0ece0'); R(a + 3, y - 6, 1, 2, '#1a1a1e'); R(a + 1, y - 7, 1, 6, '#f0d47a'); return 7; },
    (a, y) => { R(a, y - 7, 3, 2, '#e8c86a'); R(a + 3, y - 6, 3, 1, '#e8c86a'); R(a + 1, y - 5, 4, 3, '#c9a24a'); R(a + 1, y - 5, 1, 3, '#f8e490'); R(a + 2, y - 2, 2, 1, '#8a6a22'); R(a + 1, y - 1, 4, 1, '#3a2414'); return 6; },
    (a, y) => { R(a, y - 5, 8, 5, '#2a2a2e'); R(a, y - 5, 8, 1, '#c8ced2'); R(a + 2, y - 6, 3, 1, '#8a9298'); R(a + 3, y - 4, 3, 3, '#6a8aa8'); R(a + 3, y - 4, 1, 1, '#e8f8fc'); tag(a + 5, y - 2); return 8; },
    (a, y) => { R(a, y - 4, 5, 4, '#7a2a3a'); R(a, y - 4, 5, 1, '#b85a6a'); R(a + 1, y - 6, 3, 2, '#2a1a20'); R(a + 2, y - 6, 1, 1, '#ffffff'); R(a + 1, y - 5, 1, 1, '#e8c86a'); R(a + 3, y - 5, 1, 1, '#e8c86a'); tag(a + 1, y - 2); return 5; },
    (a, y) => { R(a, y - 8, 9, 8, '#8a8e92'); R(a, y - 8, 9, 1, '#d8dcde'); R(a + 1, y - 7, 6, 5, '#1a2a30'); R(a + 2, y - 6, 2, 1, '#5a7a84'); R(a + 7, y - 6, 1, 1, '#e8e4da'); R(a + 7, y - 4, 1, 1, '#e8e4da'); return 9; }];
  shelfUnit(160, 34, 52, 30, 111, pawned, '#8a7a62'); shelfUnit(232, 34, 52, 30, 113, pawned, '#8a7a62'); site('pawn1', 'Pawn shelves', 186, 82, 'what people pawned'); site('pawn2', 'Pawn shelves', 258, 82, 'what people pawned');
  // a guitar on its nail, and the price board
  R(216, 9, 2, 8, '#8a5a2a'); R(215, 8, 4, 3, '#3a2414'); R(213, 16, 8, 5, '#c87a3a'); R(214, 15, 6, 8, '#c87a3a'); R(214, 15, 6, 1, '#f0b070'); R(216, 18, 2, 2, '#2a1a10'); R(215, 21, 4, 1, '#3a2414');
  frame(166, 9, 22, 14, '#d8d4c8'); R(168, 11, 18, 10, '#2a3a2e'); TC('PAWN', 177, 13, '#f0e8c8');

  // ---- the gun room: the old rifles, and the gaps
  for (const [X, gone] of [[306, [1]], [396, [0, 3]]]) cab(X, 34, 36, 40, '#4a3a2a', () => {
    R(X + 2, 37, 32, 33, '#1e1610'); R(X + 3, 38, 30, 31, '#3a5a46'); R(X + 3, 38, 30, 1, '#22342a'); for (let i = 0; i < 80; i++) R(X + 3 + (H2(i, X, 115) * 29 | 0), 39 + (H2(i, 2, 116) * 29 | 0), 1, 1, i % 2 ? '#345040' : '#436650');
    for (let i = 0; i < 5; i++) { const a = X + 5 + i * 6; if (gone.includes(i)) { R(a, 41, 1, 24, '#2c4436'); R(a - 1, 58, 3, 9, '#2c4436'); tag(a - 1, 52); continue; }
      R(a, 39 + i % 2 * 2, 1, 16, '#5a646c'); R(a + 1, 40 + i % 2 * 2, 1, 14, '#2a2e32'); R(a, 39 + i % 2 * 2, 1, 1, '#d8dee2'); R(a - 1, 52, 3, 7, '#8a5a30'); R(a - 1, 52, 1, 7, '#b88048'); R(a + 2, 55, 1, 3, '#8a9298'); R(a - 1, 59, 3, 8, '#7a4a26'); R(a - 2, 63, 4, 4, '#7a4a26'); R(a - 2, 63, 1, 4, '#a87040'); R(a - 2, 66, 4, 1, '#2a1a10'); }
    R(X + 2, 49, 32, 2, '#6e4a2a'); R(X + 2, 49, 32, 1, '#a87a4e'); R(X + 2, 67, 32, 2, '#6e4a2a'); R(X + 2, 67, 32, 1, '#a87a4e'); });
  site('lk1', 'Rifle racks', 324, 88, 'the best ammo', 1); site('lk2', 'Rifle racks', 414, 88, 'the best ammo', 1); crate(362, 40, 14, 10, '#4d5a34'); sgn('GUNS', 366, 12, '#6a2a22');
  frame(306, 10, 22, 14, '#5a5e62'); R(308, 12, 18, 10, '#e8e4d4'); for (const [i, j, r] of [[317, 17, 4], [317, 17, 2]]) for (let a = 0; a < 16; a++) R(i + Math.round(Math.cos(a / 16 * 6.28) * r), j + Math.round(Math.sin(a / 16 * 6.28) * r), 1, 1, '#2a2a2e'); R(317, 17, 1, 1, '#c03a2e'); R(319, 15, 1, 1, '#2a2a2e');
  R(404, 11, 26, 2, '#3a2414'); for (let i = 0; i < 4; i++) { R(406 + i * 6, 13, 1, 3, '#aab4ba'); R(404 + i * 6, 16, 5, 6 - i % 2, '#5a6a3a'); R(404 + i * 6, 16, 5, 1, '#8a9a5a'); R(405 + i * 6, 18, 3, 1, '#c8b890'); }

  // ---- the shop floor: the cases, the shelves, the counter
  const revolver = (X, Y) => { R(X, Y, 7, 2, '#8a949c'); R(X, Y, 7, 1, '#e0e6ea'); R(X + 3, Y + 1, 3, 2, '#5a646c'); R(X + 6, Y + 2, 3, 3, '#8a5a30'); R(X + 6, Y + 2, 3, 1, '#b88048'); };
  const auto = (X, Y) => { R(X, Y, 8, 2, '#1e2024'); R(X, Y, 8, 1, '#6a727a'); R(X + 5, Y + 2, 3, 3, '#2a2c30'); R(X + 3, Y + 2, 2, 1, '#14161a'); };
  caseG(40, 210, 70, 24, () => { revolver(45, 217); auto(58, 219); revolver(72, 218); tag(88, 222); auto(94, 217); });
  caseG(130, 210, 70, 24, () => { auto(135, 218); revolver(150, 220); for (let a = 0; a < 3; a++) { R(166 + a * 9, 218, 7, 5, ['#c8702e', '#4d5a34', '#2a52a8'][a]); R(166 + a * 9, 218, 7, 1, '#e8e4da'); } tag(192, 223); });
  site('case1', 'Display case', 75, 246, 'ammo'); site('case2', 'Display case', 165, 246, 'ammo');
  cab(262, 176, 80, 32, '#5a4a3a', () => { for (let r = 0; r < 3; r++) { const y = 186 + r * 9; R(264, y - 8, 76, 8, '#1e1610'); for (let i = 0; i < 8; i++) { const a = 266 + i * 9; if (H2(i, r, 117) <= .5) { if (i % 3 === 0) R(a + 2, y - 1, 2, 1, '#e0c05a'); continue; } const k = ['#5a6a3a', '#4d5a34', '#8a6a3a', '#7a2a24'][(H2(i, r, 118) * 4 | 0)]; R(a, y - 6, 7, 6, k); R(a, y - 6, 7, 1, lit(k, 1.55)); R(a + 6, y - 5, 1, 5, lit(k, .6)); R(a + 1, y - 4, 5, 2, '#e4dcc4'); R(a + 2, y - 3, 3, 1, '#3a3a3e'); } R(264, y, 76, 1, '#a88a68'); } });
  site('ammo', 'Ammo shelf', 302, 222, 'ammo');
  caseG(360, 210, 70, 24, () => { for (let a = 0; a < 6; a++) { const X = 365 + a * 10, Y = 218 + (a % 2) * 3; if (a % 3 === 2) { R(X, Y, 6, 1, '#c9a24a'); R(X + 1, Y + 1, 4, 1, '#c9a24a'); R(X + 2, Y + 2, 2, 2, '#e8f0f4'); } else { R(X + 1, Y, 3, 1, '#f8e490'); R(X, Y + 1, 1, 2, '#f0d070'); R(X + 4, Y + 1, 1, 2, '#c9a24a'); R(X + 1, Y + 3, 3, 1, '#a8822a'); R(X + 2, Y - 1, 1, 1, '#bfeaff'); } } tag(419, 224); });
  site('jewel', 'Pawn case', 395, 246, 'odds and ends');
  shelfUnit(36, 266, 60, 30, 119, [pawned[0], pawned[5], (a, y, n) => carton(a, y, ['#b89a6a', '#8a6a4a'][n % 2], 7, 6 + n % 3), (a, y, n) => { R(a, y - 3, 7, 3, '#3a2a1c'); R(a + 1, y - 7, 3, 4, '#3a2a1c'); R(a + 1, y - 7, 3, 1, '#8a6a4a'); R(a, y - 1, 7, 1, '#14100c'); return 7; }, (a, y, n) => can(a, y, '#8a3a2a')], '#7a7e82');
  site('stuff', 'Junk shelf', 108, 296, 'odds and ends');
  counter(262, 272, 70, '#6a2a22', '#c8b890', () => { pc(270, 271, 0);
    R(283, 270, 14, 4, '#e8e4d4'); R(284, 271, 10, 1, '#5a5a6a'); R(284, 273, 7, 1, '#5a5a6a'); R(297, 271, 1, 4, '#c03a2e');
    R(301, 266, 10, 8, '#8a9298'); R(301, 266, 10, 1, '#e0e4e6'); R(303, 268, 6, 2, '#2a3a2e'); for (let a = 0; a < 3; a++) R(303 + a * 2, 271, 1, 1, '#e8e4da');
    R(315, 273, 12, 1, '#c9a24a'); R(320, 266, 2, 7, '#c9a24a'); R(314, 267, 14, 1, '#e8c86a'); for (const a of [314, 325]) { R(a, 268, 1, 2, '#c9a24a'); R(a - 1, 270, 5, 1, '#f0d47a'); } });
  site('till', 'Front counter', 297, 300, 'odds and ends');
  frame(128, 170, 65, 13, '#3a2414'); sgn('GUN & PAWN', 160, 172, '#6a2a22'); for (const a of [130, 190]) R(a, 176, 1, 1, '#e0c05a');
  // glass all over
  for (let i = 0; i < 80; i++) { const X = 120 + (H2(i, 1, 121) * 150 | 0), Y = 252 + (H2(i, 2, 122) * 52 | 0); R(X, Y, 1 + i % 3 % 2, 1, i % 4 ? '#b8d8e0' : '#f0fcff'); if (i % 5 === 0) R(X + 1, Y + 1, 2, 1, 'rgba(160,205,220,.7)'); }
  paper(330, 262, 60, 30, 5, 121);

  // ---- on the shop's walls
  frame(16, 140, 40, 14, '#3a2414'); R(18, 142, 36, 10, '#e0c05a'); TC('WE BUY', 36, 145, '#3a2410');
  frame(112, 139, 32, 16, '#8a5a2a'); R(114, 141, 28, 12, '#5a2a26'); R(127, 146, 2, 4, '#c8a878'); R(125, 145, 6, 2, '#c8a878'); for (const s of [-1, 1]) for (const [i, j] of [[4, 0], [6, -1], [8, -2], [10, -2], [6, -3], [9, -4], [11, -3]]) R(127 + s * i + (s > 0 ? 1 : 0), 146 + j, 2, 1, '#e8dcc0');
  R(184, 139, 13, 13, '#c8ced2'); R(186, 141, 9, 9, '#f0ece0'); R(190, 142, 1, 4, '#1a1a1e'); R(188, 145, 3, 1, '#a83a32');
  frame(262, 140, 30, 14, '#5a5e62'); R(264, 142, 26, 10, '#2a3038'); for (const [a, h] of [[267, 8], [273, 6], [279, 9]]) { R(a, 143, 1, h, '#c8ced2'); R(a - 1, 143 + h - 3, 3, 3, '#8a5a30'); }
  frame(306, 140, 36, 14, '#d8d4c8'); R(308, 142, 32, 10, '#e8e4d4'); TC('NO IOU', 324, 145, '#a83a32');
  rug(38, 100, 56, 22, '#3a4a5a', '#c8b890'); for (const [X, Y] of [[112, 108], [120, 116], [104, 119]]) { R(X, Y, 7, 5, '#f0e8cc'); R(X + 1, Y + 1, 5, 1, '#c87a7a'); R(X + 1, Y + 3, 4, 1, '#5a5a6a'); }
  rug(190, 92, 68, 26, '#5a2a26', '#c8a060'); for (let i = 0; i < 9; i++) tag(168 + (H2(i, 5, 131) * 104 | 0), 72 + (H2(i, 6, 132) * 14 | 0));
  R(322, 98, 30, 12, '#8a7a5a'); R(322, 98, 30, 1, '#b0a078'); R(325, 102, 24, 1, '#c8ced2'); R(347, 101, 4, 3, '#8a5a30'); R(330, 106, 6, 3, '#3a5a4a'); R(331, 105, 2, 1, '#d8dcde'); R(340, 105, 7, 4, '#d8d0bc');
  for (let i = 0; i < 26; i++) { const X = 356 + (H2(i, 7, 133) * 66 | 0), Y = 96 + (H2(i, 8, 134) * 26 | 0); R(X, Y, i % 2 ? 3 : 1, i % 2 ? 1 : 3, '#e0b84a'); R(X, Y, 1, 1, '#f8e490'); }
  places.push(['Office', 8, 28, 140, 104], ['Pawn storage', 154, 28, 138, 104], ['Gun room', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
