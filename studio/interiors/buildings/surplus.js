// Army surplus store: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'surplus', W: 448, H: 320, floors: ['su0'], from: { su0: [224, 296] },
  say: { su0: {"Office": "A guest book by the till. Sign on the way out.", "Changing room": "Old clothes folded on the bench.", "Stockroom": "What Ryan left is gone. There is still more.", "Way out": "A crate of boots that don't match."} },
  draw(fl) {
/*KIT*/
  const W = ['#a8a47c', '#4a4a32'], C = ['#8a866a', '#7e7a60'];
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  floor('basket', 'walnut', 8, 28, 140, 104); floor('stripe', 'olive', 154, 28, 138, 104); floor('plate', 'moss', 298, 28, 142, 104); floor('planks', 'ash', 8, 158, 432, 154);
  shell(); face(8, 6, 140, 22, wall('log', 'walnut')); face(154, 6, 138, 22, wall('shiplap', 'olive', 'boards', 'walnut')); face(298, 6, 142, 22, wall('concrete', 'olive', 'hazard', 'olive'));
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], ...W); gapV(66, 34, 132, 'planks', 'ash'); gapV(212, 34, 132, 'planks', 'ash'); gapV(358, 34, 132, 'planks', 'ash'); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); winF(60, 30); winF(130, 30); winF(290, 30); winF(360, 30);
  lockDoor(358, 133, '#8a9a4a');
  strip(70, 29, 0); strip(360, 29, 0);

  const OD = '#5a6a3a', KH = '#8a7a4a', DK = '#3c4728';
  // ---- under everything
  rug(200, 289, 48, 14, '#4a4a32', '#b0a878'); paper(230, 250, 90, 40, 6, 45);
  // bootprints in and out
  for (let i = 0; i < 11; i++) { const X = 222 + (i % 2) * 8 + Math.round(Math.sin(i / 2) * 5), Y = 278 - i * 10; R(X, Y, 3, 4, 'rgba(34,26,16,.4)'); R(X, Y + 5, 3, 2, 'rgba(34,26,16,.4)'); }
  // small gear
  const helmet = (X, Y, k = OD) => { R(X + 1, Y + 6, 10, 1, 'rgba(0,0,0,.35)'); R(X + 2, Y, 7, 2, lit(k, 1.35)); R(X + 1, Y + 1, 9, 4, k); R(X, Y + 4, 11, 2, lit(k, .7)); R(X + 2, Y + 1, 3, 1, lit(k, 1.6)); R(X + 8, Y + 2, 2, 2, lit(k, .7)); R(X + 4, Y + 3, 4, 1, lit(k, .6)); },
    ammo = (X, Y, k = OD) => { R(X + 1, Y + 8, 10, 1, 'rgba(0,0,0,.35)'); R(X, Y + 2, 10, 6, k); R(X, Y, 10, 2, lit(k, 1.25)); R(X, Y, 10, 1, lit(k, 1.5)); R(X + 3, Y - 1, 4, 1, '#c8ced2'); R(X, Y + 3, 1, 5, lit(k, 1.3)); R(X + 9, Y + 2, 1, 6, lit(k, .6)); R(X + 2, Y + 4, 6, 1, '#d8c870'); R(X + 2, Y + 6, 4, 1, '#d8c870'); R(X + 4, Y + 2, 2, 2, '#8a9298'); },
    pouch = (X, Y, k = KH) => { R(X, Y, 6, 7, k); R(X, Y, 6, 3, lit(k, 1.2)); R(X, Y, 6, 1, lit(k, 1.4)); R(X + 5, Y + 1, 1, 6, lit(k, .65)); R(X + 2, Y + 2, 2, 2, '#2a2a22'); R(X, Y + 6, 6, 1, lit(k, .6)); },
    boot = (X, Y, k, flip) => { R(X + 1, Y + 8, 7, 1, 'rgba(0,0,0,.3)'); R(X + (flip ? 3 : 1), Y, 4, 6, k); R(X + (flip ? 3 : 1), Y, 4, 1, lit(k, 1.5)); R(X + (flip ? 0 : 1), Y + 5, 7, 3, k); R(X + (flip ? 0 : 1), Y + 7, 7, 1, '#17130e'); for (let b = 1; b < 5; b += 2) R(X + (flip ? 4 : 2), Y + b, 2, 1, '#c8c0a0'); };
  // ---- the office: the guest book by the till
  kMat(36, 100, 56, 20, '#6a5a32'); paper(16, 110, 50, 14, 5, 47);
  counter(30, 72, 60, '#4a4a32', '#8a866a', () => { R(44, 66, 22, 9, '#6a2a22'); R(45, 67, 10, 7, '#e8e4d4'); R(56, 67, 9, 7, '#dcd8c4'); R(55, 66, 1, 9, '#3a140e'); for (let r = 0; r < 3; r++) { R(46, 68 + r * 2, 7 - r, 1, '#5a5a6a'); R(57, 68 + r * 2, r ? 3 : 7, 1, '#5a5a6a'); } R(66, 73, 6, 1, '#c9a24a'); R(72, 73, 1, 1, '#17171a'); R(33, 67, 8, 8, '#3a3e44'); R(33, 67, 8, 1, '#8a9298'); R(34, 69, 6, 2, '#12281f'); R(35, 72, 1, 1, '#c8ced2'); R(37, 72, 1, 1, '#c8ced2'); R(77, 69, 5, 6, '#7a8a5a'); R(77, 69, 5, 1, '#aaba8a'); R(82, 70, 1, 3, '#7a8a5a'); R(78, 70, 3, 1, '#3a1c0e'); });
  site('card', 'Guest book desk', 60, 96, 'the stockroom key');
  cab(112, 34, 26, 34, '#4d5a34', () => { for (let i = 0; i < 3; i++) { const y = 38 + i * 9; R(114, y, 21, 8, '#44502e'); R(114, y, 21, 1, '#7a8a52'); R(114, y + 7, 21, 1, '#222a16'); R(121, y + 3, 8, 2, '#c8ced2'); R(121, y + 5, 8, 1, '#2a321c'); R(116, y + 2, 4, 3, '#ded8c4'); } });
  chair(92, 80, '#4d5a34'); kStack(116, 98, 3);
  pr(12, 36, 30, 28, 9, () => { R(12, 46, 30, 17, '#4d5a34'); R(12, 46, 30, 2, '#7a8a52'); R(12, 56, 30, 1, DK); for (const a of [16, 34]) { R(a, 46, 3, 17, KH); R(a, 54, 3, 3, '#c8ced2'); } R(23, 55, 8, 4, '#d8c870'); helmet(15, 40, KH); ammo(28, 38); });
  kFrame(14, 9, 34, 15, '#6e4c2e'); R(16, 11, 30, 11, '#b8b094'); for (let i = 0; i < 8; i++) R(19 + (H2(i, 1, 330) * 24 | 0), 12 + (H2(i, 2, 330) * 8 | 0), 3, 2, '#6a7a4a'); for (const a of [22, 33, 40]) R(a, 14 + a % 4, 2, 2, '#a8261c');
  kClock(54, 10); kRail(72, 9, 44); for (let i = 0; i < 4; i++) { const X = 75 + i * 11; if (i === 2) continue; R(X + 1, 11, 5, 3, '#2a2c26'); R(X, 14, 7, 8, '#3a3e34'); R(X + 1, 15, 2, 2, '#8ab0b8'); R(X + 4, 15, 2, 2, '#8ab0b8'); R(X + 2, 19, 3, 4, '#24261e'); R(X, 14, 7, 1, '#6a6e5a'); }
  kNote(128, 9, 14, 15, '#4a5a2a');
  // ---- the changing room: three curtains, a bench, a mirror
  for (const [i, X] of [[0, 164], [1, 200], [2, 236]]) { R(X - 2, 29, 30, 2, '#c8ced2'); R(X - 2, 29, 30, 1, '#eef2f4'); const open = i === 1, w = open ? 12 : 26; if (open) { R(X + 12, 31, 14, 38, '#2a2418'); R(X + 15, 36, 8, 14, KH); R(X + 17, 34, 4, 2, '#c8ced2'); R(X + 16, 41, 6, 1, DK); R(X + 14, 60, 4, 6, '#3a2a18'); R(X + 20, 61, 4, 5, '#3a2a18'); }
    for (let a = 0; a < w; a++) { const f = [1.3, 1.12, 1, .82, .66, .82, 1][a % 7]; R(X + a, 31, 1, 38 + (a % 7 < 3), lit(OD, f)); R(X + a, 33, 1, 1, lit(OD, f * .7)); R(X + a, 65, 1, 1, lit(OD, f * 1.35)); if (a % 7 === 0) R(X + a, 30, 1, 2, '#8a9298'); } }
  seats(188, 98, 4, '#5a6a3a'); site('bench', 'Folded clothes', 212, 82, 'what people left');
  for (const [X, Y, k] of [[190, 96, KH], [199, 97, OD], [216, 96, '#6a5a3a']]) { R(X, Y, 8, 2, k); R(X, Y + 2, 8, 2, lit(k, .8)); R(X, Y, 8, 1, lit(k, 1.4)); }
  pr(158, 62, 18, 40, 7, () => { kFrame(158, 62, 18, 34, '#8a6a42'); R(161, 65, 12, 28, '#8aaab4'); for (let i = 0; i < 11; i++) R(162 + i, 88 - i * 2, 1, 2, '#d8f0f4'); R(160, 96, 2, 6, '#5a3a22'); R(172, 96, 2, 6, '#5a3a22'); });
  pr(256, 70, 28, 30, 9, () => { R(256, 82, 28, 17, '#8a6a42'); R(256, 82, 28, 1, '#c09a60'); R(257, 84, 26, 13, '#3a2a18'); for (let i = 0; i < 9; i++) { const k = [OD, KH, '#6a5a3a', DK][i % 4], a = 258 + i % 3 * 8, b = 78 + (i / 3 | 0) * 5; R(a, b, 9, 5, k); R(a, b, 9, 1, lit(k, 1.35)); R(a + 2, b + 2, 5, 1, lit(k, .7)); } R(276, 76, 7, 12, KH); R(276, 76, 7, 1, '#c8b880'); R(256, 90, 28, 1, '#c09a60'); });
  for (const [X, Y, f] of [[168, 114, 0], [179, 112, 1], [258, 110, 0]]) boot(X, Y, '#4a3420', f);
  kBoard(160, 10, 40, 13, 'SIZES M', '#2a321c'); kFrame(208, 9, 18, 16, '#8a6a42'); R(210, 11, 14, 12, '#8aaab4'); R(212, 13, 1, 6, '#d8f0f4'); kRail(232, 12, 54); for (let i = 0; i < 5; i++) { const X = 236 + i * 10, k = [OD, KH, DK][i % 3]; if (i !== 3) { R(X + 2, 15, 1, 2, '#c8ced2'); R(X, 17, 6, 8, k); R(X, 17, 6, 1, lit(k, 1.4)); R(X + 3, 18, 1, 6, lit(k, .7)); } }
  // ---- the stockroom: what Ryan left
  const gear = [(a, y, n) => { helmet(a, y - 6, n % 2 ? OD : KH); return 11; }, (a, y, n) => { ammo(a, y - 8, n % 2 ? OD : DK); return 10; }, (a, y, n) => { pouch(a, y - 7, n % 2 ? KH : OD); return 6; }];
  shelfUnit(306, 34, 40, 30, 131, gear); shelfUnit(394, 34, 40, 30, 133, gear); site('lk1', 'Stock shelves', 324, 82, 'the best gear', 1); site('lk2', 'Stock shelves', 414, 82, 'the best gear', 1); crate(360, 40, 14, 10, '#4d5a34'); crate(372, 50, 14, 10, '#4d5a34'); sgn('STOCK', 366, 12, '#10141a');
  // plate carriers on their stand
  pr(304, 92, 44, 34, 9, () => { R(304, 94, 44, 2, '#c8ced2'); R(304, 94, 2, 30, '#8a9298'); R(346, 94, 2, 30, '#6a7278'); for (let i = 0; i < 3; i++) { if (i === 1) { R(324, 96, 1, 3, '#c8ced2'); continue; } const X = 308 + i * 13; R(X + 1, 96, 2, 4, DK); R(X + 7, 96, 2, 4, DK); R(X, 99, 10, 17, OD); R(X, 99, 10, 1, lit(OD, 1.45)); R(X + 9, 100, 1, 16, lit(OD, .6)); R(X + 1, 102, 8, 1, DK); for (let a = 0; a < 3; a++) pouch(X + a * 3 + (a > 1 ? 0 : 0), 108, KH); R(X + 3, 104, 4, 2, '#d8d4c4'); } R(302, 122, 8, 3, '#17171a'); R(342, 122, 8, 3, '#17171a'); });
  pr(390, 92, 42, 32, 10, () => { for (const [a, b] of [[0, 20], [13, 20], [27, 20], [6, 11], [20, 11], [13, 2]]) ammo(391 + a, 93 + b, (a + b) % 2 ? OD : DK); });
  for (const [X, Y] of [[356, 110], [370, 116]]) helmet(X, Y);
  for (const X of [302, 386]) { for (let a = 0; a < 50; a++) for (let b = 9; b < 25; b++) if ((a + b) % 8 === 0 || (a - b + 64) % 8 === 0) R(X + a, b, 1, 1, '#2e3620'); for (let i = 0; i < 34; i++) R(X + (H2(i, X, 331) * 46 | 0), 9 + (H2(i, X, 332) * 14 | 0), 4, 2, [OD, KH, DK][i % 3]); }
  // ---- the shop floor
  const canteens = (a, y, n) => { const k = [OD, KH, '#6a6e72'][n % 3]; R(a, y - 7, 7, 7, k); R(a + 1, y - 8, 5, 1, k); R(a + 2, y - 10, 3, 2, '#2a2a22'); R(a, y - 7, 1, 7, lit(k, 1.4)); R(a + 6, y - 6, 1, 6, lit(k, .6)); R(a + 1, y - 4, 5, 1, lit(k, .7)); return 7; },
    mre = (a, y, n) => { const k = ['#8a7a4a', '#6a6a4a', '#a89060'][n % 3]; R(a, y - 8, 6, 8, k); R(a, y - 8, 6, 1, lit(k, 1.4)); R(a + 5, y - 7, 1, 7, lit(k, .65)); R(a + 1, y - 6, 4, 2, '#2a2a22'); R(a + 1, y - 3, 3, 1, '#d8d4c4'); return 6; },
    tins = (a, y, n) => can(a, y, [OD, KH, '#8a9298'][n % 3]);
  shelfUnit(30, 186, 64, 30, 137, [canteens, canteens, tins]); shelfUnit(116, 186, 64, 30, 139, [mre, mre, tins]); site('canteen', 'Canteen shelf', 62, 228, 'water'); site('mre', 'Ration shelf', 148, 228, 'food');
  for (const [X, seed] of [[262, 1], [348, 2]]) pr(X, 186, 70, 30, 10, () => { R(X, 188, 70, 2, '#c8ced2'); R(X, 188, 70, 1, '#eef2f4'); R(X + 3, 188, 2, 28, '#8a9298'); R(X + 65, 188, 2, 28, '#6a7278'); R(X + 1, 214, 6, 2, '#3a4044'); R(X + 63, 214, 6, 2, '#3a4044');
    for (let i = 0; i < 7; i++) { if (i === (seed === 1 ? 4 : 2)) { R(X + 9 + i * 8, 190, 5, 1, '#c8ced2'); continue; } const a = X + 7 + i * 8, k = [OD, KH, DK, '#6a5a3a'][(i + seed) % 4], L = 19 + (i + seed) % 3 * 2; R(a + 3, 189, 1, 3, '#c8ced2'); R(a + 1, 192, 6, 2, k); R(a, 193, 8, L - 4, k); R(a, 193, 1, L - 4, lit(k, 1.4)); R(a + 7, 193, 1, L - 4, lit(k, .6)); R(a + 4, 194, 1, L - 6, lit(k, .65)); R(a + 1, 198, 2, 3, lit(k, .75)); R(a + 5, 198, 2, 3, lit(k, .75)); R(a + 3, 192, 2, 2, lit(k, .55)); R(a, 189 + L, 8, 1, lit(k, .65)); if (i === 1) { R(a + 5, 205, 3, 4, '#e8e4d4'); R(a + 6, 206, 1, 1, '#a8261c'); } } });
  site('coats', 'Coat racks', 297, 232, 'pockets'); site('coats2', 'Coat racks', 383, 232, 'pockets');
  for (const [X, Y] of [[40, 262], [58, 270], [44, 282], [112, 266], [132, 280]]) crate(X, Y, 16, 12, '#4d5a34'); site('foot', 'Footlockers', 88, 290, 'ammo');
  counter(280, 272, 70, '#4a4a32', '#8a866a', () => { pc(288, 271, 0); R(320, 268, 14, 6, '#e8e4d4'); R(321, 269, 10, 1, '#a8261c'); R(321, 271, 8, 1, '#6a6458'); for (let i = 0; i < 5; i++) { R(300 + i * 3, 270, 2, 4, '#c8ced2'); R(300 + i * 3, 274, 2, 1, '#6a7278'); } R(337, 267, 9, 7, '#6a4a30'); R(337, 267, 9, 1, '#a87a4e'); R(339, 269, 5, 2, '#c9a24a'); });
  site('till', 'Front counter', 315, 300, 'odds and ends'); sgn('SURPLUS', 186, 164, '#4a4a32');
  // the boots that don't match, by the door
  pr(150, 280, 36, 28, 10, () => { R(150, 292, 36, 15, '#8a6a3a'); R(150, 292, 36, 1, '#c09a60'); R(150, 299, 36, 1, '#5a4224'); for (const a of [151, 182]) R(a, 293, 3, 13, '#a8844e'); boot(153, 284, '#4a3420', 0); boot(162, 282, '#24221e', 1); boot(172, 285, '#8a6a42', 0); boot(158, 287, '#6a5a3a', 1); boot(174, 281, '#2e3620', 1); R(160, 300, 16, 6, '#e4dcc4'); TC('BOOTS', 168, 301, '#3a2a18'); });
  boot(192, 298, '#24221e', 1);
  // mannequins in the window, the cot, the table of helmets, the jerrycans
  const dummy = (X, Y, k, hat) => pr(X, Y, 16, 38, 7, () => { R(X + 7, Y + 24, 2, 11, '#8a6a42'); R(X + 3, Y + 34, 10, 3, '#3a2a18'); R(X + 6, Y + 8, 4, 2, '#c8b088'); R(X + 2, Y + 10, 12, 16, k); R(X + 2, Y + 10, 12, 1, lit(k, 1.45)); R(X, Y + 11, 3, 12, lit(k, .85)); R(X + 13, Y + 11, 3, 12, lit(k, .65)); R(X + 8, Y + 11, 1, 15, lit(k, .65)); for (const a of [3, 10]) { R(X + a, Y + 14, 3, 3, lit(k, .75)); R(X + a, Y + 14, 3, 1, lit(k, 1.2)); } R(X + 2, Y + 22, 12, 2, '#2a2a1c'); R(X + 7, Y + 22, 2, 2, '#c9a24a'); if (hat) helmet(X + 3, Y + 2); else R(X + 5, Y + 2, 6, 7, '#c8b088'); });
  dummy(12, 268, OD, 1); dummy(196, 214, KH, 0);
  pr(116, 244, 54, 24, 10, () => { R(116, 252, 54, 12, KH); R(116, 252, 54, 1, '#c8b880'); R(116, 262, 54, 2, '#5a4a2a'); for (const a of [118, 140, 166]) { R(a, 264, 2, 4, '#6a7278'); } R(118, 248, 12, 8, '#d8d4c4'); R(118, 248, 12, 1, '#f0ece0'); R(134, 250, 30, 12, OD); R(134, 250, 30, 2, '#8a9a5a'); for (let a = 140; a < 162; a += 7) R(a, 253, 1, 8, DK); });
  pr(372, 270, 52, 32, 11, () => { R(372, 284, 52, 6, '#8a6a42'); R(372, 284, 52, 1, '#c09a60'); R(374, 290, 3, 11, '#5a4224'); R(419, 290, 3, 11, '#4a361c'); R(374, 294, 48, 2, '#5a4224'); helmet(375, 276, OD); helmet(388, 277, KH); helmet(401, 276, DK); pouch(415, 276); helmet(382, 271, OD); R(398, 288, 14, 6, '#e8e4d4'); TC('$8', 405, 289, '#a8261c'); });
  const jerry = (X, Y, k) => pr(X, Y, 14, 20, 8, () => { R(X, Y + 3, 14, 16, k); R(X + 2, Y, 8, 4, k); R(X + 3, Y + 1, 6, 1, '#17171a'); R(X + 11, Y + 1, 2, 3, '#c8ced2'); R(X, Y + 3, 14, 1, lit(k, 1.45)); R(X, Y + 4, 1, 15, lit(k, 1.3)); R(X + 13, Y + 4, 1, 15, lit(k, .6)); for (let i = 0; i < 9; i++) { R(X + 2 + i, Y + 6 + i, 2, 1, lit(k, .7)); R(X + 11 - i, Y + 6 + i, 2, 1, lit(k, 1.2)); } R(X, Y + 19, 14, 1, lit(k, .5)); });
  jerry(424, 222, OD); jerry(424, 246, '#8a7a4a'); kDrum(12, 196, DK); kStack(12, 232, 7);
  for (const [X, Y] of [[52, 232], [66, 236], [182, 260], [330, 240], [338, 248]]) ammo(X, Y);
  helmet(230, 300, KH); pouch(108, 232); pouch(362, 232, OD); kLitter(100, 224, 80, 14, 4, 93, [OD, KH, DK]); kLitter(236, 224, 60, 30, 4, 95, [OD, KH, DK]); kMat(204, 162, 40, 14, '#4a4a32');
  // ---- on the shop's walls
  kNote(12, 140, 14, 15, '#4a5a2a'); kFrame(30, 140, 32, 15, '#d8d4c8'); R(32, 142, 28, 11, '#e8e4d4'); TC('NO ID', 46, 145, '#2a321c');
  // a flag, packs on pegs, shovels, a netted corner
  R(104, 140, 30, 16, '#d8d4c4'); for (let y = 0; y < 16; y += 4) R(104, 140 + y, 30, 2, '#a83a32'); R(104, 140, 13, 8, '#2a3a6a'); for (let a = 106; a < 116; a += 3) for (let b = 141; b < 147; b += 3) R(a, b, 1, 1, '#e8e4d4'); R(104, 139, 30, 1, '#c9a24a');
  kRail(140, 139, 68); for (let i = 0; i < 5; i++) { const X = 143 + i * 13, k = [OD, KH, DK][i % 3]; if (i === 2 || i === 3) continue; R(X + 3, 141, 2, 2, '#c8ced2'); R(X, 143, 10, 13, k); R(X + 1, 142, 8, 2, lit(k, 1.2)); R(X, 143, 1, 13, lit(k, 1.35)); R(X + 9, 143, 1, 13, lit(k, .6)); R(X + 2, 150, 6, 5, lit(k, .8)); R(X + 2, 150, 6, 1, lit(k, 1.3)); R(X + 4, 147, 2, 2, '#c8ced2'); }
  for (let i = 0; i < 3; i++) { const X = 254 + i * 10; R(X + 2, 139, 2, 2, '#c8ced2'); R(X + 2, 141, 2, 8, '#a87a4e'); R(X, 149, 6, 6, '#5a6066'); R(X, 149, 6, 1, '#c8ced2'); R(X + 1, 155, 4, 1, '#3a4044'); }
  kFrame(288, 140, 30, 15, '#6e4c2e'); R(290, 142, 26, 11, '#c8b890'); for (let i = 0; i < 6; i++) { R(292 + i * 4, 144, 3, 3, ['#a8261c', '#3a5a9a', '#c9a24a'][i % 3]); R(293 + i * 4, 147, 1, 4, '#c9a24a'); }
  kExt(326, 139); kNote(336, 140, 9, 14, '#a83a32');
  for (let a = 394; a < 440; a++) for (let b = 139; b < 157; b++) if ((a + b) % 7 === 0 || (a - b + 700) % 7 === 0) R(a, b, 1, 1, '#2e3620'); for (let i = 0; i < 40; i++) R(394 + (H2(i, 7, 333) * 42 | 0), 139 + (H2(i, 8, 333) * 15 | 0), 4, 2, [OD, KH, DK][i % 3]);
  places.push(['Office', 8, 28, 140, 104], ['Changing room', 154, 28, 138, 104], ['Stockroom', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
