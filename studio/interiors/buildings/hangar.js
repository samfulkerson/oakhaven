// Hangar 2: the bay with a half-stripped plane, flight stores (locked) top left, pilots' room and workshop down the right.
globalThis.BUILDING = {
  id: 'hangar', W: 448, H: 320, floors: ['hg0'], from: { hg0: [200, 292] },
  say: { hg0: { 'The bay': 'Cowling off, job half done.', 'Flight stores': 'Signed for, counted, locked.', 'Pilots\u2019 room': 'The coffee ring is still on the chart.', 'Workshop': 'Every tool has an outline. Some are empty.', 'Way out': 'The big door is jammed. Use the small one.' } },
  draw(fl) {
/*KIT*/
  const W = ['#8d969c', '#3f484f'];
  const tins = (a, y, n) => can(a, y, ['#c8982a', '#a83a32', '#3a5a8a'][n % 3]), jars = (a, y, n) => jar(a, y, ['#c8702e', '#7a9a4a', '#b83c32'][n % 3]), boxes = (a, y, n) => { carton(a, y, ['#4d5a34', '#8a7a4a', '#a8844e'][n % 3]); return 6; };
  floor('concrete', 'denim', 8, 28, 290, 284); floor('grate', 'slate', 8, 28, 92, 104); floor('carpettile', 'mustard', 302, 28, 138, 104); floor('diamond', 'charcoal', 302, 158, 138, 154);
  floor('concrete', 'denim', 296, 236, 6, 34); floor('carpettile', 'mustard', 342, 130, 34, 30);
  // painted guide lines round the plane, and oil
  for (let a = 112; a < 290; a += 8) { R(a, 160, 5, 2, '#d8b83a'); R(a, 268, 5, 2, '#d8b83a'); } for (let b = 160; b < 270; b += 8) { R(112, b, 2, 5, '#d8b83a'); R(288, b, 2, 5, '#d8b83a'); }
  for (let y = 44; y < 120; y += 9) R(198, y, 3, 5, '#e8e4d4');
  grime(170, 236, 70, 24, 7, 11);
  shell(); face(8, 6, 92, 22, wall('block', 'olive', 'hazard', 'olive')); face(106, 6, 190, 22, wall('corrugated', 'steel')); face(302, 6, 138, 22, wall('stripe', 'denim', 'wainscot', 'walnut'));
  vwall(100, 6, 132); hwall(132, [[8, 34], [76, 30]], ...W); gapV(42, 34, 132, 'grate', 'slate');
  vwall(296, 6, 230); vwall(296, 270, 42); hwall(132, [[302, 40], [376, 64]], wall('metal', 'olive'), '#3f484f'); gapV(342, 34, 132, 'carpettile', 'mustard');
  cap(8, 312, 172, 8); cap(220, 312, 220, 8); R(180, 308, 40, 12, '#3a4046'); R(182, 310, 36, 10, '#7a848a'); R(182, 310, 36, 1, '#c8d0d4'); R(212, 314, 3, 2, '#17171a'); lamp(200, 300, 62, .8, '225,235,240'); doors.push(['out', 184, 304, 32, 12]);
  winF(30, 34); winF(244, 34); winF(336, 34); winF(396, 30);
  lockDoor(42, 133, '#d9b02a');
  lamp(200, 100, 80, .6, '235,240,250'); lamp(200, 220, 70, .5, '235,240,250'); lamp(370, 70, 54, .6, '255,205,130'); lamp(370, 232, 66, .55, '255,190,100'); lamp(54, 70, 46, .45, '255,190,100');
  strip(130, 29, 0); strip(250, 29, 1); strip(354, 29, 0);
  // ---- the hangar door on the back wall: tall sliding leaves, one stuck open a crack
  for (let i = 0; i < 4; i++) { const X = 130 + i * 34; R(X, 9, 33, 19, '#56616a'); R(X, 9, 33, 1, '#a8b4bc'); R(X, 9, 1, 19, '#8a969e'); R(X + 32, 9, 1, 19, '#2e363c'); for (let a = 4; a < 30; a += 6) { R(X + a, 11, 2, 16, '#46505a'); R(X + a, 11, 1, 16, '#6e7a84'); } R(X + 3, 14, 7, 5, '#2a3a44'); R(X + 4, 15, 2, 1, '#bfe0ee'); R(X + 27, 19, 2, 4, '#c9a24a'); R(X + 2, 25, 4, 2, '#7a4a2a'); }
  R(198, 9, 3, 19, '#cfe6f0'); R(126, 8, 146, 2, '#23282c'); sgn('HANGAR 2', 200, 9, '#1d3a5a');
  // ---- the plane: a high-wing single, cowling off
  pr(122, 156, 156, 86, 34, () => { const Y = 156;
    for (let a = 0; a < 140; a++) R(132 + a, 238 - (a % 7 === 0 ? 1 : 0), 1, 2, 'rgba(0,0,0,.28)');
    for (const [wx, wy] of [[168, 222], [210, 222], [254, 228]]) { R(wx, wy - 6, 2, 8, '#8a9298'); R(wx - 5, wy + 1, 12, 12, '#1a1a1c'); R(wx - 4, wy, 10, 14, '#1a1a1c'); R(wx - 2, wy + 3, 6, 8, '#3a3c40'); R(wx, wy + 5, 2, 4, '#c8ced2'); }
    // tail
    for (let i = 0; i < 30; i++) { R(250 + i * .8 | 0, 190 - i, 18, 1, i < 4 ? '#f4f2ea' : '#d8d6cc'); R(250 + i * .8 | 0, 190 - i, 2, 1, '#f8f6f0'); } R(268, 166, 8, 14, '#b8302a'); R(268, 166, 8, 1, '#e8786a');
    R(246, 204, 30, 5, '#c8c6bc'); R(246, 204, 30, 1, '#f4f2ea'); R(246, 208, 30, 1, '#8a887e');
    // fuselage
    for (let a = 0; a < 132; a++) { const t = a / 132, top = 188 + (a < 30 ? (30 - a) * .25 : 0) + (a > 80 ? (a - 80) * .12 : 0) | 0, bot = 224 - (a > 70 ? (a - 70) * .34 : 0) | 0; R(142 + a, top, 1, bot - top, '#d8d6cc'); R(142 + a, top, 1, 3, '#f4f2ea'); R(142 + a, bot - 6, 1, 6, '#a8a69c'); R(142 + a, top + 15, 1, 4, '#b8302a'); R(142 + a, top + 19, 1, 1, '#2a4a7a'); if (a % 22 === 0) for (let y = top + 3; y < bot - 3; y += 4) R(142 + a, y, 1, 1, '#6a6a64'); }
    // glass
    for (const [wx, ww] of [[166, 15], [184, 16], [203, 14]]) { R(wx, 193, ww, 11, '#2a3a44'); R(wx + 1, 194, ww - 2, 9, '#5a8aa0'); for (let i = 0; i < 6; i++) R(wx + 3 + i, 201 - i, 1, 2, '#cfe6f0'); R(wx, 204, ww, 1, '#f4f2ea'); }
    R(186, 207, 1, 14, '#6a6a64'); R(218, 207, 1, 12, '#6a6a64'); R(212, 212, 3, 1, '#2a2a2a'); TC('N4417K', 232, 207, '#2a4a7a');
    // engine with its cowling off
    R(126, 196, 18, 24, '#4a5056'); R(126, 196, 18, 1, '#a8b0b6'); for (let i = 0; i < 4; i++) { R(128, 199 + i * 5, 14, 3, '#2a2e32'); R(128, 199 + i * 5, 14, 1, '#7a848a'); R(136, 198 + i * 5, 3, 5, '#8a9298'); } R(130, 204, 1, 12, '#c8702e'); R(140, 202, 1, 14, '#a8261c'); R(122, 204, 6, 8, '#2a2c2e'); R(121, 164 + 20, 3, 46, '#3a3c40'); R(121, 184, 1, 46, '#8a9298'); R(120, 205, 5, 5, '#c8ced2');
    // wing on top, struts
    R(148, 176, 108, 11, '#d8d6cc'); R(148, 176, 108, 2, '#f8f6f0'); R(148, 184, 108, 3, '#9a988e'); R(148, 176, 6, 11, '#b8302a'); R(250, 176, 6, 11, '#b8302a'); for (let a = 162; a < 250; a += 12) R(a, 178, 1, 6, '#b0aea4'); for (const a of [176, 208]) R(a, 182, 8, 3, '#8a887e');
    for (let i = 0; i < 26; i++) { R(170 + i * .5 | 0, 187 + i, 2, 1, '#8a9298'); R(214 - i * .7 | 0, 187 + i, 2, 1, '#8a9298'); }
    R(228, 186, 7, 5, '#c8982a'); R(230, 191, 2, 7, '#c8982a'); });
  site('card', 'Plane cockpit', 190, 252, 'the stores key');
  // the cowling on the floor, a creeper, drip tray, chocks
  pr(122, 262, 30, 16, 6, () => { R(124, 266, 26, 11, '#d8d6cc'); R(124, 266, 26, 2, '#f4f2ea'); R(124, 273, 26, 4, '#9a988e'); R(128, 269, 16, 3, '#b8302a'); R(132, 264, 10, 3, '#2a2c2e'); });
  for (const X of [158, 244]) { R(X, 244, 9, 5, '#c9a24a'); R(X, 244, 9, 1, '#f0d47a'); R(X + 6, 246, 3, 3, '#7a5a1a'); }
  R(130, 244, 18, 7, '#4a5056'); R(132, 245, 13, 4, '#14100a'); R(134, 245, 3, 1, '#6a5a3a');
  // tow cart, fuel drums, parts on pallets, crates
  pr(228, 270, 50, 30, 11, () => { R(230, 280, 46, 13, '#c8982a'); R(230, 280, 46, 2, '#f0c850'); R(230, 290, 46, 3, '#7a5a1a'); R(262, 271, 13, 10, '#c8982a'); R(262, 271, 13, 2, '#f0c850'); R(264, 274, 9, 5, '#2a3a44'); for (const a of [233, 266]) { R(a, 290, 9, 9, '#17171a'); R(a + 3, 293, 3, 3, '#8a9298'); } R(236, 283, 18, 5, '#2a2a22'); for (let i = 0; i < 4; i++) R(238 + i * 4, 284, 2, 3, '#e8e4d4'); R(276, 286, 6, 2, '#3a3c40'); });
  kDrum(112, 34, '#a83a32'); kDrum(128, 36, '#3a5a7a'); kDrum(112, 56, '#c8982a'); kStack(262, 36, 3); kTyres(276, 74, 3); site('drums', 'Parts pallet', 270, 66, 'scrap');
  crate(150, 34, 18, 14, '#8a6a42'); crate(170, 36, 14, 12, '#4d5a34'); crate(158, 46, 16, 12, '#a8844e');
  // the parts cage, against the back of the bay
  shelfUnit(214, 36, 40, 32, 211, [(a, y, n) => { R(a, y - 6, 8, 6, '#6a7278'); R(a, y - 6, 8, 1, '#c8ced2'); R(a + 2, y - 4, 4, 2, '#2a2e32'); return 10; }, tins, (a, y, n) => { R(a, y - 4, 10, 4, '#b8bec2'); R(a + 1, y - 5, 8, 1, '#e0e4e6'); R(a + 4, y - 3, 2, 2, '#4a5056'); return 12; }]);
  for (let a = 208; a < 262; a += 6) R(a, 30, 1, 42, 'rgba(180,190,196,.35)'); site('parts', 'Parts cage', 234, 82, 'spare parts');
  // oil cans, rags, a ladder, an extinguisher, cones
  pr(276, 182, 14, 46, 8, () => { for (const a of [277, 287]) { R(a, 184, 2, 43, '#c9a24a'); R(a, 184, 1, 43, '#f0d47a'); } for (let b = 190; b < 224; b += 7) R(278, b, 9, 2, '#a8843a'); R(281, 196, 5, 6, '#a83a32'); });
  for (const [X, Y] of [[112, 140], [284, 140], [112, 292]]) { R(X - 2, Y + 8, 10, 2, '#a8501a'); R(X, Y + 2, 6, 6, '#e8782a'); R(X + 2, Y - 2, 2, 4, '#e8782a'); R(X + 1, Y + 4, 4, 2, '#f4f0e0'); }
  pr(12, 196, 36, 28, 9, () => { R(14, 206, 32, 16, '#b8302a'); R(14, 206, 32, 2, '#e8786a'); R(14, 214, 32, 1, '#6a1a14'); for (const b of [210, 218]) R(24, b, 12, 2, '#c8ced2'); R(16, 222, 4, 4, '#17171a'); R(40, 222, 4, 4, '#17171a'); R(18, 200, 3, 7, '#8a9298'); R(24, 202, 12, 4, '#3a4046'); R(38, 199, 2, 8, '#c8ced2'); });
  site('chest', 'Tool cart', 32, 234, 'tools and scrap');
  kStack(12, 280, 9); crate(40, 290, 18, 14, '#4d5a34'); kLitter(60, 180, 40, 60, 4, 41); paper(116, 278, 40, 24, 4, 43);
  kBoard(12, 140, 26, 14, 'NO 1', '#5a2a22'); kExt(60, 140); kRail(70, 139, 24);
  // ---- flight stores, behind the lock
  shelfUnit(10, 34, 40, 32, 221, [(a, y) => { R(a, y - 8, 8, 8, '#e8e4d4'); R(a, y - 8, 8, 1, '#fff'); R(a + 3, y - 6, 2, 5, '#a8261c'); R(a + 2, y - 5, 4, 3, '#a8261c'); return 10; }, jars, boxes]);
  shelfUnit(56, 34, 40, 32, 223, [(a, y, n) => { R(a, y - 7, 10, 7, '#4d5a34'); R(a, y - 7, 10, 2, '#7a8a52'); R(a + 3, y - 8, 4, 1, '#c8ced2'); R(a + 2, y - 4, 5, 1, '#d8c870'); return 12; }, tins, tins]);
  site('lk1', 'Medical locker', 30, 82, 'flight medicine', 1); site('lk2', 'Ammo shelf', 76, 82, 'rounds', 1); crate(14, 96, 16, 12, '#8a6a42'); crate(72, 100, 18, 14, '#4d5a34'); kNote(84, 9, 12, 14);
  // ---- the pilots' room
  kMap(308, 8, 46, 19, 'land'); kClock(362, 11); kNote(380, 9, 12, 15, '#2a4a7a'); kFrame(398, 10, 34, 14, '#6e4c2e'); pict(400, 11, 30, 12, sea);
  kTable(316, 74, 46, () => { R(320, 68, 24, 12, '#d0c8a0'); for (let i = 0; i < 5; i++) R(322 + i * 4, 70 + (i % 3) * 3, 3, 1, '#3a5a8a'); R(348, 66, 7, 6, '#e8e4d4'); R(355, 68, 2, 3, '#e8e4d4'); R(349, 66, 5, 2, '#4a2a14'); R(340, 78, 14, 1, '#c9a24a'); });
  chair(324, 92, '#3a5a7a'); chair(346, 94, '#3a5a7a'); site('table', 'Chart table', 338, 100, 'what they left');
  kCooler(398, 36, 34, 34, 7); site('cooler', 'Drinks cooler', 414, 84, 'drink');
  kLocker(392, 90, 3, '#3a5a7a', 1); site('locker', 'Flight lockers', 396, 134, 'coats and food'); kMat(346, 116, 26, 10, '#2a3a5a');
  pr(306, 34, 20, 30, 8, () => { R(308, 36, 16, 6, '#2a2c2e'); R(310, 42, 12, 18, '#8a9298'); R(310, 42, 12, 1, '#e0e4e6'); R(312, 48, 8, 7, '#4a2a14'); R(314, 46, 4, 1, '#d8f0f4'); R(306, 60, 20, 3, '#6e4c2e'); });
  // ---- the workshop
  kRail(308, 140, 30); kHooks(378, 140, 58, ['#c8ced2', '#a83a32', '#c9a24a', '#8a9298']);
  counter(308, 180, 74, '#4a5a6a', '#8a623c', () => { R(314, 170, 16, 8, '#6a7278'); R(314, 170, 16, 2, '#c8ced2'); R(330, 173, 8, 3, '#c8ced2'); R(342, 176, 16, 2, '#a87a4e'); R(356, 174, 5, 5, '#8a9298'); R(366, 168, 9, 10, '#a83a32'); R(366, 168, 9, 2, '#e8786a'); });
  site('bench', 'Workbench', 344, 208, 'tools and scrap');
  pr(398, 170, 34, 42, 12, () => { R(410, 196, 12, 14, '#4a5056'); R(404, 208, 24, 4, '#2a2e32'); R(402, 184, 28, 13, '#3a6a4a'); R(402, 184, 28, 2, '#6aaa7a'); R(400, 188, 5, 5, '#c8ced2'); R(426, 180, 5, 12, '#2a2e32'); R(414, 176, 2, 9, '#c8ced2'); R(408, 190, 6, 3, '#d8c870'); });
  kDrum(424, 246, '#4d5a34'); kStack(404, 280, 13); crate(310, 290, 18, 14, '#a8844e'); kBin(306, 244, '#6a7278');
  kTable(336, 262, 52, () => { for (let i = 0; i < 6; i++) { R(340 + i * 8, 256 + (i % 2) * 3, 6, 5, ['#8a9298', '#c8702e', '#6a7278'][i % 3]); R(340 + i * 8, 256 + (i % 2) * 3, 6, 1, '#e0e4e6'); } });
  site('spares', 'Sorting table', 362, 290, 'scrap');
  places.push(['The bay', 106, 158, 190, 120], ['Flight stores', 8, 28, 92, 100], ['Pilots\u2019 room', 302, 28, 138, 104], ['Workshop', 302, 158, 138, 150], ['Way out', 176, 288, 48, 30]);
  return done(); } };
