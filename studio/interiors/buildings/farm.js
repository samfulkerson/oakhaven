// Hollow Creek Farm: canning room, parlour and the locked cupboard room across the back; the kitchen, mudroom and back porch across the front.
globalThis.BUILDING = {
  id: 'farm', W: 448, H: 320, floors: ['hf0'], from: { hf0: [240, 292] },
  say: { hf0: { 'Canning room': 'Every lid dated in pencil.', 'Parlour': 'The good chairs, still covered.', 'Cupboard room': 'Locked long before all this.', 'Farm kitchen': 'The table seats ten.', 'Mudroom': 'Boots by size. Coats on pegs.', 'Back porch': 'The swing still moves in the wind.', 'Way out': 'The screen door slaps.' } },
  draw(fl) {
/*KIT*/
  floor('flagstone', 'walnut', 8, 28, 140, 104); floor('carpet', 'moss', 154, 28, 138, 104); floor('planks', 'rust', 298, 28, 142, 104);
  floor('diamond', 'harvest', 8, 158, 184, 154); floor('cobble', 'sand', 192, 158, 128, 154); floor('planks', 'mint', 320, 158, 120, 154);
  shell(); face(8, 6, 140, 22, wall('shiplap', 'rose', 'beadboard', 'cherry')); face(154, 6, 138, 22, wall('floral', 'olive', 'wainscot', 'oak')); face(298, 6, 142, 22, wall('log', 'oak'));
  vwall(148, 6, 132); vwall(292, 6, 132);
  hwall(132, [[8, 52], [94, 108], [236, 126], [396, 44]], wall('stripe', 'mustard', 'boards', 'oak'), '#5a4224'); gapV(60, 34, 132, 'flagstone', 'walnut'); gapV(202, 34, 132, 'carpet', 'moss'); gapV(362, 34, 132, 'planks', 'rust');
  vwall(188, 158, 40); vwall(188, 244, 68); vwall(316, 158, 40); vwall(316, 244, 68);
  cap(8, 312, 212, 8); cap(260, 312, 180, 8); R(220, 308, 40, 12, '#4a2a20'); R(222, 310, 36, 10, '#7a9a7a'); for (let a = 225; a < 256; a += 4) R(a, 312, 1, 7, '#3a5a3a'); lamp(240, 300, 62, .8, '255,225,190'); doors.push(['out', 224, 304, 32, 12]);
  winF(34, 36); winF(118, 36); winF(346, 30); winF(396, 34);
  lockDoor(362, 133, '#7a9a4a');
  lamp(70, 72, 54, .55, '255,180,90'); lamp(224, 70, 60, .55, '255,190,100'); lamp(372, 66, 48, .45, '255,190,100'); lamp(92, 232, 82, .65, '255,160,80'); lamp(252, 222, 56, .5, '255,205,130'); lamp(380, 232, 68, .45, '235,240,250');
  const jars = (a, y, n) => jar(a, y, ['#c8702e', '#7a9a4a', '#b83c32', '#d8b83a', '#8a5a7a'][n % 5]), tins = (a, y, n) => can(a, y, ['#8a9298', '#a83a32', '#c8982a'][n % 3]);
  // ---- the canning room: Victoria's
  shelfUnit(14, 34, 60, 34, 251, [jars, jars, jars], '#8a623c'); shelfUnit(82, 34, 60, 34, 253, [jars, jars, tins], '#8a623c'); site('jars', 'Preserve shelves', 40, 84, 'food'); site('dry', 'Dry goods', 112, 84, 'food');
  kTable(36, 108, 56, () => { for (let i = 0; i < 6; i++) jar(42 + i * 8, 108 - (i % 2) * 3, ['#b83c32', '#c8702e', '#7a9a4a'][i % 3]); R(82, 100, 6, 4, '#d8d4c4'); });
  sack(10, 108); sack(20, 114); kBarrel(128, 100, '#8a623c'); kNote(72, 9, 12, 15, '#7a3a2a'); kHang(96, 9, 46, 'herbs', 7);
  // ---- the parlour
  rug(180, 58, 90, 58, '#4a3a5a', '#c9a24a'); pr(160, 34, 30, 46, 10, () => { R(162, 36, 26, 42, '#5a3420'); R(162, 36, 26, 3, '#8a5a3a'); R(168, 42, 14, 14, '#e8e4d4'); R(174, 45, 1, 5, '#17171a'); R(174, 49, 4, 1, '#17171a'); R(170, 60, 10, 14, '#2a1a10'); R(174, 60, 2, 9, '#c9a24a'); R(173, 69, 4, 4, '#f0d47a'); R(160, 76, 30, 3, '#3a2214'); });
  kCouch(212, 40, 56, '#b8b0a0'); site('settee', 'Covered settee', 240, 70, 'something put away'); kTable(216, 98, 34, () => { R(222, 91, 12, 9, '#5a3420'); R(224, 93, 8, 5, '#c8d8d0'); R(238, 90, 4, 9, '#d8b85a'); });
  chair(198, 92, '#7a3a32'); chair(258, 94, '#7a3a32'); books(266, 76, 24, 40, 255); kFrame(200, 9, 20, 17, '#c9a24a'); pict(224, 9, 28, 15, sea); kFrame(256, 9, 20, 17, '#c9a24a'); plant(160, 104, 1);
  // ---- the cupboard room, behind the lock
  pr(304, 34, 56, 38, 10, () => { R(304, 34, 56, 36, '#5a3a22'); R(304, 34, 56, 2, '#9a6a42'); R(307, 39, 50, 26, '#2a3a44'); for (let i = 0; i < 5; i++) { const a = 311 + i * 10; R(a, 42, 2, 18, '#4a4e52'); R(a, 42, 1, 18, '#a8b0b6'); R(a - 1, 56, 4, 9, '#6e4c2e'); R(a - 1, 56, 4, 1, '#b08a58'); } R(307, 39, 50, 1, '#8ab8c8'); R(332, 39, 1, 26, '#8a623c'); R(329, 52, 2, 3, '#c9a24a'); });
  meds(386, 34, 40, 36, 11); site('lk1', 'Gun cabinet', 330, 84, 'rounds', 1); site('lk2', 'Medicine cupboard', 406, 84, 'medicine', 1); crate(308, 106, 18, 13, '#4d5a34'); crate(324, 112, 16, 11, '#8a6a42'); kSafe(414, 96);
  // ---- the farm kitchen
  kStove(16, 160, 1); counter(48, 184, 80, '#7a5230', '#d8d0bc', () => { R(56, 171, 16, 12, '#c8ced2'); R(58, 174, 12, 7, '#6a7278'); R(80, 174, 12, 9, '#4a5056'); R(78, 176, 3, 2, '#4a5056'); R(100, 177, 16, 5, '#a8844e'); R(103, 174, 8, 4, '#c8985a'); });
  site('range', 'Range cupboards', 84, 212, 'food'); kFridge(166, 160, '#e8e4d4'); site('icebox', 'Icebox', 166, 204, 'drink');
  kTable(40, 254, 112, () => { for (let i = 0; i < 5; i++) { R(48 + i * 20, 247, 11, 7, '#e8e4d4'); R(50 + i * 20, 249, 7, 3, '#a85a4a'); } R(92, 241, 9, 10, '#3a5a8a'); R(92, 241, 9, 2, '#7a9aca'); });
  for (let i = 0; i < 4; i++) { chair(48 + i * 26, 236, '#7a5230'); chair(52 + i * 26, 278, '#7a5230'); } kHang(136, 141, 48, 'pans', 3); kClock(18, 141);
  pr(12, 270, 26, 24, 8, () => { R(14, 280, 22, 13, '#8a6a42'); R(14, 280, 22, 1, '#c09a60'); for (let i = 0; i < 6; i++) { R(16 + i * 3, 275 + i % 2 * 2, 4, 6, i % 2 ? '#a83a32' : '#c8702e'); R(17 + i * 3, 274 + i % 2 * 2, 1, 2, '#3a7a4a'); } });
  // ---- the mudroom
  kHooks(198, 139, 34, ['#a8844e', '#3a5a7a', '#7a3a2a']); kRail(266, 139, 48);
  pr(196, 162, 58, 44, 8, () => { R(196, 164, 58, 3, '#8a623c'); R(196, 164, 58, 1, '#c89a6a'); for (let i = 0; i < 4; i++) { const X = 200 + i * 14, k = ['#a8844e', '#3a5a7a', '#6a5a3a', '#7a3a2a'][i]; R(X + 4, 167, 2, 3, '#c8ced2'); R(X + 1, 170, 9, 26, k); R(X + 1, 170, 9, 2, lit(k, 1.4)); R(X + 1, 172, 1, 24, lit(k, 1.25)); R(X + 9, 172, 1, 24, lit(k, .65)); R(X + 5, 173, 1, 22, lit(k, .7)); R(X + 2, 186, 3, 4, lit(k, .7)); R(X - 1, 172, 2, 14, lit(k, .85)); R(X + 10, 172, 2, 14, lit(k, .7)); } });
  site('card', 'Work coats', 222, 222, 'something heavy'); pr(264, 176, 46, 20, 8, () => { R(264, 182, 46, 12, '#8a623c'); R(264, 182, 46, 1, '#c09a60'); for (const [a, k] of [[267, '#4a3420'], [277, '#2a3a2a'], [289, '#24221e'], [299, '#a8844e']]) { R(a + 2, 172, 5, 11, k); R(a, 180, 9, 3, k); R(a + 2, 172, 5, 1, lit(k, 1.5)); } });
  site('boots', 'Boot bench', 288, 206, 'odds and ends'); kStack(286, 280, 17); kBin(196, 284, '#7a7e80'); kMat(226, 284, 28, 12, '#6a4a32'); kExt(308, 164);
  // ---- the back porch: the swing, the churn, the tool shelf
  pr(326, 164, 60, 36, 8, () => { for (const a of [330, 380]) for (let y = 164; y < 190; y += 3) R(a, y, 1, 2, '#c8ced2'); R(328, 182, 56, 10, '#e8e4d4'); R(328, 182, 56, 2, '#fff'); for (let a = 332; a < 382; a += 6) { R(a, 172, 2, 10, '#c8c4b4'); } R(328, 172, 56, 3, '#e8e4d4'); R(336, 179, 14, 6, '#a83a32'); });
  site('swing', 'Porch swing', 356, 212, 'left on the seat'); shelfUnit(392, 162, 44, 34, 257, [tins, (a, y) => { R(a, y - 7, 8, 7, '#a8583a'); R(a - 1, y - 8, 10, 2, '#c8785a'); return 11; }, tins], '#6e4c2e'); site('potting', 'Potting shelf', 412, 212, 'seed and scrap');
  kBarrel(420, 260, '#3a5a7a'); kBarrel(420, 284, '#3a5a7a'); pr(332, 250, 20, 34, 8, () => { R(336, 260, 12, 22, '#a87a4e'); R(336, 260, 1, 22, '#d0a870'); for (const y of [264, 276]) R(336, y, 12, 2, '#5a6066'); R(338, 256, 8, 4, '#8a623c'); R(341, 250, 2, 8, '#c89a6a'); }); plant(372, 284, 0); plant(386, 286, 1); crate(364, 248, 18, 13, '#a8844e'); kLitter(330, 222, 80, 60, 3, 71, ['#a8743a', '#8a5a2a', '#c8982a']);
  places.push(['Canning room', 8, 28, 140, 104], ['Parlour', 154, 28, 138, 104], ['Cupboard room', 298, 28, 142, 104], ['Farm kitchen', 8, 158, 180, 154], ['Mudroom', 194, 158, 122, 126], ['Back porch', 322, 158, 118, 154], ['Way out', 216, 288, 48, 30]);
  return done(); } };
