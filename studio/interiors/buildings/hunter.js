// Hunter's cabin: the stove room, with his bunk and the locked store behind it, the smokehouse and the skinning shed off to the right.
globalThis.BUILDING = {
  id: 'hunter', W: 448, H: 320, floors: ['hc0'], from: { hc0: [140, 292] }, wear: .8,
  say: { hc0: { 'Stove room': 'One chair at the table.', 'Sleeping corner': 'Made up tight. Forty years of habit.', 'Smokehouse': 'Still smells of hickory.', 'Skinning shed': 'Hides stretched and waiting.', 'Store room': 'Every shelf labelled in pencil.', 'Way out': 'Boots by the door. One pair.' } },
  draw(fl) {
/*KIT*/
  const HIDE = '#b08a5a', WD = '#6e4a2c', RD = '#8a3a2a', BR = '#c9a24a';
  floor('planks', 'rust', 8, 154, 254, 158); floor('carpet', 'wine', 140, 28, 122, 100); floor('offset', 'walnut', 8, 28, 126, 100); floor('dirt', 'walnut', 268, 28, 172, 122); floor('terrazzo', 'ash', 268, 176, 172, 136);
  shell(); face(8, 6, 126, 22, wall('panel', 'walnut')); face(140, 6, 122, 22, wall('log', 'cherry')); face(268, 6, 172, 22, wall('brick', 'charcoal'));
  hwall(128, [[8, 46], [88, 46], [140, 30], [212, 50]], wall('log', 'walnut')); gapV(54, 34, 128, 'planks', 'rust'); gapV(170, 42, 128, 'planks', 'rust'); vwall(134, 6, 148); vwall(262, 6, 66); vwall(262, 108, 64); gapH(262, 72, 36, 'dirt', 'walnut'); vwall(262, 208, 56); vwall(262, 300, 12); gapH(262, 172, 36, 'planks', 'rust'); gapH(262, 264, 36, 'planks', 'rust'); hwall(150, [[268, 172]], wall('stone', 'ash'));
  cap(8, 312, 112, 8); cap(160, 312, 280, 8); R(120, 308, 40, 12, '#3a2818'); R(123, 310, 34, 10, '#6e4c2e'); for (let a = 128; a < 156; a += 7) R(a, 310, 1, 10, '#4a3018'); R(150, 313, 3, 3, BR); lamp(140, 300, 60, .7, '225,235,240'); doors.push(['out', 124, 304, 32, 12]);
  winF(40, 28); winF(196, 28); winF(330, 28);
  lockDoor(54, 129, '#a87a3a');
  lantern(214, 220); lamp(216, 230, 84, .75, '255,190,100'); lantern(232, 70); lamp(226, 82, 48, .55, '255,180,90'); lamp(356, 100, 66, .7, '255,160,80'); lamp(300, 240, 50, .45, '255,190,100'); lamp(70, 76, 40, .45, '255,180,90');

  const antlers = (X, Y) => { R(X + 9, Y + 7, 8, 8, '#4a3020'); R(X + 10, Y + 8, 6, 5, '#d8c8a8'); R(X + 11, Y + 13, 4, 2, '#b8a888'); for (const [s, d] of [[X + 9, -1], [X + 16, 1]]) { for (let i = 0; i < 9; i++) R(s + d * i, Y + 8 - (i >> 1), 1, 2, '#e8dcc0'); R(s + d * 3, Y + 2, 1, 5, '#d8c8a8'); R(s + d * 6, Y, 1, 5, '#d8c8a8'); } };
  const hide = (X, Y, k = HIDE) => pr(X, Y, 34, 36, 7, () => { R(X, Y, 34, 2, WD); R(X, Y + 30, 34, 2, WD); R(X, Y, 2, 36, '#94704a'); R(X + 32, Y, 2, 36, '#5a3c24'); R(X + 8, Y + 5, 18, 22, k); R(X + 4, Y + 4, 7, 6, k); R(X + 23, Y + 4, 7, 6, k); R(X + 4, Y + 22, 7, 7, k); R(X + 23, Y + 22, 7, 7, k); R(X + 14, Y + 26, 6, 4, k); R(X + 11, Y + 9, 12, 14, lit(k, 1.18)); R(X + 8, Y + 5, 18, 1, lit(k, 1.4)); R(X + 25, Y + 8, 1, 16, lit(k, .7)); for (const [a, b] of [[4, 4], [29, 4], [4, 28], [29, 28]]) { R(X + a, Y + b, 1, 1, '#2a1c10'); R(X + a + (a < 10 ? -2 : 1), Y + b, 2, 1, '#e8dcc0'); } });
  const trap = (X, Y) => { R(X + 5, Y - 3, 1, 4, '#c8ced2'); for (let a = 0; a < 12; a++) { const h = Math.round(Math.sin(a / 11 * 3.14) * 5); R(X + a, Y + h + 1, 1, 1, '#8a9298'); R(X + a, Y - h + 7, 1, 1, '#5a6066'); if (a % 2 && a < 11) R(X + a, Y + 3, 1, 2, '#aab2b6'); } R(X, Y + 3, 12, 1, '#6a4a30'); };
  const rifle = (X, Y) => { R(X, Y + 2, 24, 1, '#5a6066'); R(X + 14, Y + 1, 18, 3, '#8a5a32'); R(X + 14, Y + 1, 18, 1, '#c08a58'); R(X + 28, Y + 2, 8, 4, '#7a4a28'); R(X + 8, Y, 8, 2, '#2a2a2e'); R(X + 3, Y - 1, 2, 4, '#c9a24a'); R(X + 24, Y - 1, 2, 4, '#c9a24a'); };
  const snow = (X, Y) => { for (let a = 0; a < 2; a++) { const x = X + a * 11; R(x + 1, Y, 6, 1, WD); R(x, Y + 1, 1, 11, WD); R(x + 7, Y + 1, 1, 11, WD); R(x + 2, Y + 12, 4, 1, WD); R(x + 3, Y + 13, 2, 4, WD); for (let b = 3; b < 11; b += 2) R(x + 1, Y + b, 6, 1, '#c8b888'); R(x + 3, Y + 1, 1, 11, '#c8b888'); } };
  const logs = (X, Y, w) => pr(X, Y, w, 24, 9, () => { for (let r = 0; r < 3; r++) for (let a = X + r * 4; a < X + w - 7 - r * 4; a += 8) { const y = Y + 17 - r * 7, m = (a * 3 + r) % 4, b = ['#5a3c24', '#6a4a2c', '#4a3220', '#634428'][m]; R(a + 2, y, 4, 7, b); R(a + 1, y + 1, 6, 5, b); R(a, y + 2, 8, 3, b); R(a + 2, y + 1, 4, 5, '#c8a46a'); R(a + 1, y + 2, 6, 3, '#c8a46a'); R(a + 2, y + 1, 3, 1, '#e4c890'); R(a + 3, y + 2, 2, 3, '#a88450'); R(a + 2, y + 3, 4, 1, '#a88450'); R(a + 3 + m % 2, y + 3, 1, 1, '#6a4a2c'); R(a + 2, y, 3, 1, lit(b, 1.5)); } });
  // ---- the stove room
  kStove(226, 172, 1); logs(186, 176, 32);
  // table set for one
  R(62, 214, 96, 58, '#5a2a22'); R(65, 217, 90, 52, '#7a3a2a'); R(68, 220, 84, 46, '#a8845a'); R(71, 223, 78, 40, '#7a3a2a'); for (let a = 76; a < 146; a += 10) for (let b = 228; b < 260; b += 9) R(a, b, 3, 3, (a + b) % 4 ? '#d8b880' : '#3a5a4a'); for (let a = 64; a < 156; a += 3) { R(a, 212, 1, 2, '#d8c8a0'); R(a, 272, 1, 2, '#d8c8a0'); }
  kTable(88, 234, 46, () => { R(98, 229, 14, 9, '#8a9298'); R(99, 230, 12, 7, '#e8e4d4'); R(102, 232, 6, 3, '#8a3a22'); R(115, 228, 6, 7, '#5a6a7a'); R(115, 228, 6, 1, '#c8ced2'); R(94, 231, 2, 8, '#c8ced2'); R(122, 233, 9, 6, '#d8d4c4'); }); chair(104, 252, WD);
  // gun rack and trophies on the wall of the stove room
  antlers(94, 130); rifle(96, 147); antlers(216, 130); kFrame(12, 132, 28, 17, WD); hills(14, 134, 24, 13); trap(146, 138);
  pr(14, 168, 42, 34, 9, () => { R(14, 168, 42, 33, WD); R(14, 168, 42, 1, '#b08a58'); R(15, 170, 40, 28, '#2a1c10'); for (let r = 0; r < 3; r++) { R(14, 178 + r * 9, 42, 2, '#8a623c'); for (let i = 0; i < 6; i++) { const a = 17 + i * 6; if ((i + r * 2) % 7 === 3) continue; if (r === 1) can(a, 187, [RD, '#5a6a3a', '#8a9298'][i % 3]); else jar(a, 178 + r * 9, ['#a8582a', '#c8982a', '#6a8a4a', '#8a3a4a'][(i + r) % 4]); } } R(16, 201, 3, 2, '#2a1c10'); R(51, 201, 3, 2, '#2a1c10'); });
  site('cupboard', 'Kitchen cupboard', 35, 210, 'food');
  pr(20, 270, 36, 22, 10, () => { R(20, 276, 36, 16, '#5a3c24'); R(20, 270, 36, 7, '#7a5432'); R(20, 270, 36, 1, '#b08a58'); for (const a of [24, 48]) R(a, 270, 4, 22, '#3a3e42'); R(35, 276, 6, 6, BR); R(37, 279, 2, 2, '#2a1c10'); R(20, 291, 36, 1, '#2a1c10'); }); site('trunk', 'Old trunk', 38, 300, 'what he kept');
  books(200, 274, 38, 30, 35); site('shelf', 'Bookshelf', 219, 310, 'odds and ends');
  pr(178, 232, 18, 24, 7, () => { R(180, 232, 14, 12, WD); R(180, 232, 14, 1, '#b08a58'); for (let a = 183; a < 192; a += 3) R(a, 234, 1, 9, '#3a2a18'); R(178, 244, 18, 4, '#8a3a2a'); R(180, 248, 2, 6, WD); R(192, 248, 2, 6, '#4a3018'); for (let a = 176; a < 198; a++) R(a, 254 + Math.round(2 * Math.sin((a - 176) / 7)), 1, 2, '#5a3c24'); });
  R(166, 300, 5, 8, '#3a2a18'); R(174, 301, 5, 7, '#3a2a18'); R(166, 305, 8, 4, '#2a1c10'); R(174, 306, 8, 3, '#2a1c10'); kBarrel(244, 286, WD, 1); crate(60, 296, 16, 12, '#6a5a32'); sack(80, 298); sack(90, 296); kSheets(70, 180, 120, 30, 5, 441); kLitter(60, 180, 150, 30, 5, 443, [WD, HIDE, RD]); paper(150, 280, 40, 20, 4, 87);
  // ---- sleeping corner
  kCot(236, 40, RD, 1); site('bunk', 'His bunk', 232, 76, 'pockets'); kTable(146, 60, 30, () => { R(150, 55, 8, 8, '#8a9298'); R(162, 58, 10, 6, '#6a2a22'); R(163, 59, 8, 4, '#e8e4d4'); });
  snow(178, 8); kHooks(202, 10, 46, ['#7a6a42', null, RD, '#3a5a4a']); kClock(146, 10); R(184, 56, 44, 30, '#7a6248'); R(187, 59, 38, 24, '#94785a'); for (let i = 0; i < 40; i++) R(188 + (H2(i, 1, 445) * 36 | 0), 60 + (H2(i, 2, 445) * 22 | 0), 2, 1, i % 2 ? '#b0946e' : '#6a523a');
  crate(146, 98, 16, 12, '#6a5a32'); logs(228, 96, 32);
  // ---- the store room
  const stock = [(a, y, n) => jar(a, y, ['#a8582a', '#c8982a', '#6a8a4a'][n % 3]), (a, y, n) => can(a, y, ['#8a9298', RD][n % 2]), (a, y, n) => { R(a, y - 6, 8, 6, '#5a6a3a'); R(a, y - 6, 8, 2, '#8a9a5a'); R(a + 2, y - 3, 4, 1, '#d8c870'); return 8; }];
  shelfUnit(12, 34, 40, 34, 241, stock, '#8a623c'); shelfUnit(90, 34, 40, 34, 243, stock, '#8a623c'); site('lk1', 'Larder shelves', 32, 82, 'the winter food', 1); site('lk2', 'Cartridge shelf', 110, 82, 'rounds', 1);
  kBarrel(58, 36, WD); kBarrel(74, 38, '#7a5230'); sack(20, 94); sack(31, 100); sack(18, 108); crate(100, 96, 18, 13, '#4d5a34'); crate(108, 108, 16, 12, '#7a5a32');
  sgn('STORE', 68, 12, '#2a1c10', '#e8dcb0'); kNote(16, 9, 11, 15, RD); kRail(92, 10, 36); trap(100, 14); trap(116, 14);
  // ---- smokehouse: the racks over the fire pit
  kHang(276, 9, 60, 'meat', 3); kHang(372, 9, 62, 'meat', 7); sgn('SMOKE', 354, 12, '#10141a', '#e8a85a');
  const rack = (X, Y, seed, k) => pr(X, Y, 52, 34, 8, () => { R(X, Y, 3, 34, '#94704a'); R(X + 49, Y, 3, 34, '#5a3c24'); kHang(X, Y + 1, 52, k, seed); R(X, Y + 30, 52, 2, WD); });
  rack(276, 34, 15, 'meat'); rack(380, 34, 17, 'meat'); site('meat', 'Meat racks', 302, 74, 'food');
  pr(336, 78, 36, 28, 12, () => { for (let a = 0; a < 6.28; a += .52) { const x = Math.round(354 + Math.cos(a) * 14), y = Math.round(96 + Math.sin(a) * 7); R(x - 3, y - 2, 6, 5, '#7a7a74'); R(x - 3, y - 2, 6, 1, '#b4b4ac'); } R(345, 92, 18, 7, '#3a2a1c'); R(348, 90, 12, 6, '#a8421c'); R(351, 86, 6, 8, '#f08a2a'); R(353, 89, 3, 5, '#ffd060'); R(346, 96, 16, 2, '#2a1a10'); }); glow.push([351, 86, 6, 8, '#ffb050']); smoke.push([354, 82]);
  logs(392, 112, 44);
  pr(280, 108, 16, 26, 7, () => { R(281, 112, 14, 20, '#4a5258'); R(281, 112, 14, 2, '#8a9298'); R(283, 115, 2, 15, '#6a7278'); R(284, 108, 8, 4, '#3a4044'); R(285, 120, 6, 5, '#d8d4c4'); });
  site('card', 'Tin on a stump', 288, 142, 'the store key'); kBarrel(424, 70, WD); sack(314, 126); sack(325, 130); kDrum(266 + 6, 34, '#5a4a3a'); for (let i = 0; i < 40; i++) R(300 + (H2(i, 3, 447) * 108 | 0), 76 + (H2(i, 4, 447) * 46 | 0), 2, 1, '#8a8478');
  // ---- skinning shed
  hide(282, 178); hide(322, 178, '#8a5a3a'); hide(394, 180, '#c0a070');
  kTable(336, 250, 56, () => { R(342, 245, 20, 10, HIDE); R(342, 245, 20, 1, '#d8b888'); R(366, 248, 12, 2, '#c8ced2'); R(376, 247, 6, 3, WD); R(384, 244, 5, 7, '#8a9298'); R(346, 255, 9, 2, '#aab2b6'); }); site('bench', 'Skinning bench', 364, 276, 'scrap');
  kBarrel(408, 270, WD, 1); kBarrel(423, 276, '#7a5230', 1); kBarrel(414, 290, WD, 1); site('barrel', 'Rain barrels', 398, 292, 'water');
  trap(282, 156); trap(298, 156); trap(314, 156); snow(356, 154); kHooks(392, 157, 44, [HIDE, null, '#8a5a3a', HIDE]);
  logs(272, 280, 44); crate(326, 294, 16, 12, '#4d5a34'); kStack(276, 228, 37); for (let i = 0; i < 50; i++) R(274 + (H2(i, 5, 449) * 160 | 0), 214 + (H2(i, 6, 449) * 90 | 0), 3, 1, i % 2 ? '#c8a46a' : '#8a6a42');
  places.push(['Stove room', 8, 154, 254, 130], ['Sleeping corner', 140, 28, 122, 100], ['Store room', 8, 28, 126, 100], ['Smokehouse', 268, 28, 172, 122], ['Skinning shed', 268, 176, 172, 136], ['Way out', 116, 284, 48, 30]);
  return done(); } };
