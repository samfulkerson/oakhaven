// Hollow Creek greenhouse: seed room, potting shed and the chemical store (locked) across the back; one long glasshouse in front, stripped of its glass.
globalThis.BUILDING = {
  id: 'greenhouse', W: 448, H: 320, floors: ['gh0'], from: { gh0: [224, 292] },
  say: { gh0: { 'Seed room': 'Labelled in two different hands.', 'Potting shed': 'Soil still under the bench.', 'Chemical store': 'A skull on a sticker. Somebody locked up properly.', 'Glasshouse': 'Weston took every pane that would come out.', 'Way out': 'Wind goes straight through.' } },
  draw(fl) {
/*KIT*/
  floor('planks', 'moss', 8, 28, 142, 104); floor('cobble', 'rust', 156, 28, 130, 104); floor('concrete', 'olive', 292, 28, 148, 104);
  floor('flagstone', 'sand', 8, 158, 432, 154);
  for (let X = 40; X < 430; X += 56) R(X, 158, 3, 152, 'rgba(45,70,70,.22)'); for (let y = 166; y < 306; y += 46) R(10, y, 428, 3, 'rgba(45,70,70,.18)');
  shell(); face(8, 6, 142, 22, wall('shiplap', 'mint')); face(156, 6, 130, 22, wall('brick', 'rust')); face(292, 6, 148, 22, wall('block', 'ash', 'hazard', 'mustard'));
  vwall(150, 6, 132); vwall(286, 6, 132);
  hwall(132, [[8, 52], [94, 108], [236, 120], [390, 50]], wall('plaster', 'moss'), '#3a4a3a'); gapV(60, 34, 132, 'planks', 'moss'); gapV(202, 34, 132, 'cobble', 'rust'); gapV(356, 34, 132, 'concrete', 'olive');
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#2a3a2a'); for (let a = 207; a < 242; a += 8) R(a, 310, 2, 10, '#7a9a7a'); lamp(224, 300, 66, .8, '225,235,240'); doors.push(['out', 208, 304, 32, 12]);
  for (const X of [20, 62, 104, 146, 260, 302, 344, 386]) winF(X, 36);
  lockDoor(356, 133, '#d9b02a');
  lamp(80, 70, 58, .5, '255,205,130'); lamp(220, 70, 56, .55, '255,190,100'); lamp(366, 68, 56, .45, '140,255,160'); lamp(80, 228, 80, .55, '235,240,250'); lamp(224, 208, 80, .55, '235,240,250'); lamp(368, 228, 80, .55, '235,240,250');
  // the frames: posts and rails with the glass gone, a few panes left that would not come out
  for (const X of [10, 430]) for (let y = 160; y < 306; y += 24) { R(X, y, 8, 3, '#8a9a9a'); R(X + 3, y, 2, 24, '#6a7a7a'); }
  for (const [X, y] of [[11, 186], [431, 234], [11, 258]]) { R(X, y, 5, 18, '#8ab8c8'); R(X + 1, y + 2, 1, 10, '#d8f0f4'); }
  const pots = (a, y, n) => { const k = ['#a8583a', '#8a4a30', '#c8785a'][n % 3]; R(a, y - 6, 8, 6, k); R(a - 1, y - 7, 10, 2, lit(k, 1.3)); if (n % 2) { R(a + 3, y - 11, 2, 5, '#4a8a3a'); R(a + 1, y - 11, 6, 2, '#6aaa4a'); } return 11; };
  const packets = (a, y, n) => { const k = ['#e8e4d4', '#c8982a', '#a83a32', '#3a7a4a', '#7a4a8a'][n % 5]; R(a, y - 9, 6, 9, k); R(a, y - 9, 6, 2, lit(k, 1.3)); R(a + 1, y - 5, 4, 3, '#3a5a3a'); return 8; };
  const jugs = (a, y, n) => { const k = ['#e8e4d4', '#d9b02a', '#3a5a8a'][n % 3]; R(a, y - 9, 9, 9, k); R(a, y - 9, 9, 1, lit(k, 1.3)); R(a + 2, y - 11, 3, 2, '#2a2a2a'); R(a + 2, y - 6, 5, 4, '#a83a32'); return 11; };
  // ---- the seed room
  shelfUnit(14, 34, 62, 36, 291, [packets, packets, packets], '#8a623c'); shelfUnit(82, 34, 62, 36, 293, [packets, pots, packets], '#8a623c'); site('seeds', 'Seed packets', 42, 86, 'seed'); site('trays', 'Seed trays', 114, 86, 'what sprouted');
  kTable(88, 106, 52, () => { for (let i = 0; i < 3; i++) { R(92 + i * 16, 100, 14, 7, '#3a2a1a'); for (let k = 0; k < 4; k++) R(94 + i * 16 + k * 3, 98 + (k + i) % 2, 2, 3, '#7aba4a'); } }); sack(12, 108); sack(24, 114); kNote(68, 9, 12, 15, '#3a7a4a'); kHang(98, 9, 40, 'herbs', 3);
  // ---- the potting shed
  counter(164, 64, 66, '#6e4c2e', '#8a623c', () => { R(170, 52, 16, 10, '#3a2a1a'); R(172, 50, 12, 3, '#5a4028'); for (let i = 0; i < 3; i++) { R(192 + i * 11, 54, 8, 8, '#a8583a'); R(191 + i * 11, 53, 10, 2, '#c8785a'); } });
  site('bench', 'Potting bench', 196, 92, 'tools'); kShelfW(238, 34, 1); kRail(234, 52, 46); kHooks(236, 55, 40, ['#8a9298', '#c8702e', '#3a7a4a']); site('tools', 'Tool hooks', 258, 90, 'scrap');
  for (const [X, Y] of [[252, 104], [264, 110], [256, 116]]) { R(X, Y, 11, 9, '#a8583a'); R(X - 1, Y - 1, 13, 3, '#c8785a'); R(X + 2, Y + 2, 7, 2, '#3a2a1a'); } sack(164, 106); kBarrel(172, 112, '#3a5a7a');
  // ---- the chemical store, behind the lock
  shelfUnit(298, 34, 52, 36, 295, [jugs, jugs, jugs], '#5a6066'); meds(398, 34, 36, 34, 17); site('lk1', 'Feed and chemicals', 322, 86, 'the sealed stock', 1); site('lk2', 'Grower’s cabinet', 416, 84, 'medicine', 1);
  kDrum(300, 100, '#d9b02a'); kDrum(316, 108, '#3a5a7a'); sack(404, 104); sack(418, 110); sack(408, 118); R(372, 12, 14, 12, '#d9b02a'); R(376, 14, 6, 5, '#17171a'); R(377, 15, 1, 2, '#e8e4d4'); R(380, 15, 1, 2, '#e8e4d4'); R(374, 20, 10, 2, '#17171a');
  // ---- the glasshouse: raised beds, a water butt, the hand pump, the glazing tools left out
  const rbed = (X, Y, seed, green) => pr(X, Y, 70, 30, 14, () => { R(X, Y + 4, 70, 26, '#7a5230'); R(X, Y + 4, 70, 2, '#b08a58'); R(X + 3, Y + 7, 64, 19, '#3a2a1a'); for (let i = 0; i < 14; i++) { const a = X + 6 + (i * 23 + seed) % 58, b = Y + 9 + (i * 11 + seed) % 14, k = green ? ['#4a8a3a', '#6aaa4a', '#8a9a3a'][i % 3] : ['#8a7a3a', '#6a5a2a'][i % 2]; R(a, b, 3, 2, k); R(a + 1, b - 2, 1, 3, k); if (green && i % 5 === 0) R(a, b + 2, 2, 2, '#c03a2e'); } });
  rbed(30, 176, 3, 1); rbed(30, 240, 11, 0); rbed(124, 176, 19, 0); rbed(254, 176, 7, 1); rbed(348, 176, 13, 0); rbed(348, 240, 29, 1);
  site('bed1', 'Tomato bed', 64, 218, 'whatever ripened'); site('bed2', 'Far bed', 288, 218, 'greens'); site('card', 'Flowerpot', 172, 262, 'something under it');
  pr(160, 232, 24, 22, 8, () => { R(164, 240, 16, 12, '#a8583a'); R(162, 238, 20, 3, '#c8785a'); R(171, 230, 2, 9, '#4a8a3a'); R(166, 230, 12, 3, '#6aaa4a'); });
  pr(264, 244, 30, 42, 10, () => { R(268, 274, 22, 10, '#6a7278'); R(268, 274, 22, 2, '#a8b0b6'); R(276, 252, 7, 24, '#2a5a4a'); R(276, 252, 2, 24, '#5a9a80'); R(272, 248, 16, 5, '#2a5a4a'); R(286, 244, 3, 14, '#17171a'); R(282, 262, 10, 3, '#2a5a4a'); });
  site('pump', 'Hand pump', 280, 298, 'water'); kBarrel(302, 262, '#3a5a7a'); crate(116, 272, 20, 14, '#a8844e'); site('crate', 'Weston’s crate', 126, 300, 'glazing tools');
  for (let i = 0; i < 4; i++) { R(392 + i * 6, 282 - i, 4, 22, '#8ab8c8'); R(392 + i * 6, 282 - i, 1, 22, '#d8f0f4'); } R(390, 302, 28, 3, '#8a623c');
  kLitter(100, 216, 250, 70, 6, 99, ['#cfe6f0', '#8ab8c8', '#a8583a']); plant(12, 292, 0); plant(422, 292, 1);
  places.push(['Seed room', 8, 28, 142, 104], ['Potting shed', 156, 28, 130, 104], ['Chemical store', 292, 28, 148, 104], ['Glasshouse', 8, 158, 432, 130], ['Way out', 200, 288, 48, 30]);
  return done(); } };
