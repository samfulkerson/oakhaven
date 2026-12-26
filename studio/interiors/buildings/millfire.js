// Millbrook, Fire house: the engine bay with gear and kitchen behind it; cage, chief's office and bunks down the right side. Brick red and cream, brass.
globalThis.BUILDING = {
  id: 'millfire', W: 448, H: 320, floors: ['mf0'], from: { mf0: [224, 296] }, wear: .7,
  say: { mf0: { 'Gear lockers': 'Seven names. Two coats still here.', 'Kitchen': 'Chili on the stove. It has stopped being chili.', 'Engine bay': 'The truck never got the call. Or got too many.', 'Medical cage': 'Padlocked, counted, signed for.', 'Chief’s office': 'The last shift roster stops halfway down.', 'Bunk room': 'One bunk is still made.' } },
  draw(fl) {
/*KIT*/
  floor('rubber', 'wine', 8, 28, 122, 104); floor('check', 'rust', 136, 28, 126, 104); floor('concrete', 'bone', 8, 158, 254, 154); floor('hex', 'mint', 268, 28, 172, 82); floor('parquet', 'wine', 268, 136, 172, 72); floor('planks', 'mustard', 268, 234, 172, 78);
  shell(); face(8, 6, 122, 22, wall('shiplap', 'bone', 'boards', 'walnut')); face(136, 6, 126, 22, wall('tile', 'rose', 'tile', 'sand')); face(268, 6, 172, 22, wall('metal', 'white', 'steel', 'steel'));
  hwall(132, [[8, 44], [86, 82], [202, 60]], wall('brick', 'charcoal', 'hazard', 'mustard')); gapV(52, 34, 132, 'concrete', 'bone'); gapV(168, 34, 132, 'concrete', 'bone'); vwall(130, 6, 132);
  vwall(262, 6, 164); vwall(262, 204, 108); tile(262, 170, 6, 34, 'parquet', 'wine');
  hwall(110, [[268, 72], [374, 66]], wall('panel', 'walnut', 'boards', 'walnut')); gapV(340, 34, 110, 'parquet', 'wine'); hwall(208, [[268, 20], [322, 118]], wall('pinstripe', 'sand', 'boards', 'walnut')); gapV(288, 34, 208, 'planks', 'mustard');
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); shopDoor(204, 308); lamp(224, 300, 70, .8, '255,214,150'); doors.push(['out', 208, 304, 32, 12]); for (const X of [300, 390]) winF(X, 30);
  // the big roll-up door the truck should have left by
  R(30, 312, 140, 8, '#8a2a22'); for (let a = 32; a < 170; a += 14) { R(a, 313, 12, 2, '#c85a4a'); R(a + 1, 316, 10, 3, '#4a6a7a'); R(a + 1, 316, 10, 1, '#b8dce8'); }
  lamp(68, 60, 66, .72); lamp(200, 62, 70, .8, '255,214,150'); lamp(354, 56, 70, .62, '235,240,250'); lamp(360, 170, 72, .7); lamp(370, 270, 66, .56); lamp(70, 200, 90, .66, '235,240,250'); lamp(200, 270, 96, .6, '235,240,250');
  for (const X of [50, 180]) strip(X, 160, 1);
  lockDoor(340, 111, '#c03a2e');
  // ---- gear lockers: boots out, coats on the hooks
  kLocker(12, 34, 4, '#8a2e26', 2); site('gear', 'Turnout lockers', 36, 78, 'anything');
  kHooks(68, 9, 58, ['#c8a22a', null, '#c8a22a', null, null]);
  const boots = (X, Y) => { R(X, Y, 5, 10, '#1c1c1f'); R(X, Y, 5, 2, '#d8c22a'); R(X, Y + 8, 8, 3, '#17171a'); R(X + 1, Y + 2, 1, 6, '#4a4a52'); };
  for (let i = 0; i < 3; i++) boots(74 + i * 14, 40);
  const helm = (X, Y, k) => { R(X + 2, Y, 8, 3, k); R(X + 2, Y, 8, 1, lit(k, 1.5)); R(X + 1, Y + 3, 10, 3, k); R(X, Y + 6, 12, 2, lit(k, .7)); R(X + 4, Y + 2, 4, 3, '#d8b85a'); };
  kTable(80, 100, 40, () => { helm(83, 90, '#a8261c'); helm(102, 91, '#d8b02a'); }, '#6a4a30');
  // ---- kitchen
  kStove(150, 30, 1); kFridge(236, 32); counter(178, 50, 52, '#7a3a2e', '#d8d4c4', () => { R(184, 46, 14, 8, '#8a9298'); R(185, 47, 12, 5, '#3a4a52'); R(189, 42, 2, 5, '#c8ced2'); for (const [a, k] of [[204, '#e8e4d4'], [213, '#c8702e'], [220, '#e8e4d4']]) { R(a, 45, 7, 6, k); R(a, 45, 7, 1, '#ffffff'); R(a + 7, 47, 2, 3, k); } });
  site('fridge', 'Kitchen fridge', 245, 76, 'food'); site('cupboard', 'Cupboards', 200, 76, 'food');
  kTable(166, 98, 54, () => { for (const a of [171, 190, 206]) { R(a, 92, 10, 6, '#d8d4c4'); R(a + 2, 93, 6, 3, '#8a4a2a'); R(a + 11, 92, 1, 7, '#c8ced2'); } }, '#8a623c'); chair(152, 98); chair(226, 98);
  // ---- the engine bay
  const truck = (X, Y) => pr(X, Y, 156, 66, 30, () => { const k = '#a8261c';
    R(X + 4, Y + 12, 104, 40, k); R(X + 4, Y + 12, 104, 2, '#e86a5a'); R(X + 4, Y + 14, 2, 38, '#d04a3a'); R(X + 106, Y + 14, 2, 38, '#6e140e');
    for (let a = 10; a < 100; a += 24) { R(X + a, Y + 20, 20, 26, '#8a1e16'); R(X + a, Y + 20, 20, 1, '#d8584a'); R(X + a + 2, Y + 22, 16, 22, k); for (let b = 24; b < 42; b += 3) R(X + a + 3, Y + b, 14, 1, '#c8ced2'); R(X + a + 8, Y + 42, 4, 1, '#d8b85a'); }
    R(X + 8, Y + 2, 96, 3, '#c8ced2'); R(X + 8, Y + 8, 96, 3, '#98a2a8'); for (let a = 10; a < 104; a += 7) R(X + a, Y + 2, 2, 9, '#d8dee2');
    R(X + 110, Y + 4, 42, 48, k); R(X + 110, Y + 4, 42, 2, '#e86a5a'); R(X + 150, Y + 6, 2, 46, '#6e140e'); R(X + 114, Y + 10, 16, 16, '#2a4a5a'); R(X + 134, Y + 10, 14, 16, '#2a4a5a'); R(X + 114, Y + 10, 16, 2, '#8ac0d0'); R(X + 134, Y + 10, 14, 2, '#8ac0d0'); R(X + 118, Y + 13, 2, 10, 'rgba(220,240,250,.5)'); R(X + 120, Y, 22, 4, '#c8ced2'); R(X + 122, Y, 7, 4, '#c03a2e'); R(X + 133, Y, 7, 4, '#3a6aa8');
    R(X + 112, Y + 30, 38, 1, '#6e140e'); TC('M.F.D.', X + 131, Y + 34, '#f0d47a'); R(X + 4, Y + 48, 148, 4, '#e8e4d4'); R(X + 150, Y + 40, 4, 8, '#fff0b0'); R(X + 2, Y + 52, 154, 4, '#3a4248'); R(X + 2, Y + 52, 154, 1, '#8a969c');
    for (const a of [14, 40, 122]) { R(X + a, Y + 50, 20, 14, '#17171a'); R(X + a - 2, Y + 53, 24, 9, '#17171a'); R(X + a + 2, Y + 50, 14, 1, '#5a5a60'); R(X + a + 6, Y + 53, 8, 8, '#8a9298'); R(X + a + 8, Y + 55, 4, 4, '#3a4248'); R(X + a + 6, Y + 53, 8, 1, '#d8dee2'); } });
  truck(34, 196); site('comp', 'Truck compartment', 66, 274, 'tools and parts'); site('pump', 'Pump panel locker', 126, 274, 'parts and scrap');
  const hose = (X, Y) => { R(X, Y, 18, 18, '#8a7a52'); for (let r = 1; r < 9; r += 2) rect(x, X + r, Y + r, 18 - r * 2, 18 - r * 2, r % 4 === 1 ? '#c8b884' : '#6a5a3a'); R(X + 7, Y + 7, 4, 4, '#c9a24a'); };
  hose(92, 137); hose(114, 137); kBoard(204, 138, 52, 17, 'BAY 1', '#4a1a14', '#f0d47a'); kExt(34, 138); kClock(14, 141);
  shelfUnit(206, 168, 48, 32, 411, [(a, y) => { R(a, y - 8, 10, 8, '#a8261c'); R(a, y - 8, 10, 1, '#e8786a'); R(a + 3, y - 10, 4, 2, '#2a2a2e'); return 11; }, (a, y, n) => can(a, y, '#3a5a7a'), (a, y) => { kBox(a, y - 8, 10, 8, '#6a5a3a'); return 11; }], '#7a4a3a'); site('tools', 'Tool shelves', 230, 210, 'parts and scrap');
  kDrum(14, 166, '#8a2e26'); kTyres(230, 262, 3); kMop(12, 270); kSpill(50, 268, 100, 24, 412, ['#2a2a2e', '#4a3a22']); drag(190, 280, 150, 296);
  // ---- the cage
  const mesh = (X, Y, w) => { for (let a = 0; a < w; a += 4) R(X + a, Y, 1, 20, 'rgba(190,200,208,.45)'); for (let b = 2; b < 20; b += 4) R(X, Y + b, w, 1, 'rgba(190,200,208,.35)'); };
  meds(276, 34, 40, 34); meds(392, 34, 40, 34); mesh(322, 7, 60); site('lk1', 'Medicine cabinet', 296, 80, 'medicine', 1); site('lk2', 'Medicine cabinet', 412, 80, 'medicine', 1);
  for (const [a, b] of [[336, 36], [356, 38]]) pr(a, b, 14, 18, 7, () => { R(a, b + 4, 14, 14, '#c03a2e'); R(a, b + 4, 14, 1, '#f0786a'); R(a + 4, b, 6, 4, '#3a4248'); R(a + 5, b + 8, 4, 8, '#f0f0ea'); R(a + 3, b + 10, 8, 4, '#f0f0ea'); });
  // ---- chief's office
  kTable(384, 164, 46, () => { R(390, 156, 9, 7, '#e8e4d4'); R(391, 158, 6, 1, '#8a8478'); R(403, 155, 10, 8, '#1a1a1e'); R(404, 156, 8, 4, '#6a9ab4'); R(418, 156, 6, 6, '#d8b02a'); }, '#5a3420'); chair(402, 176, '#4a2a1c');
  site('card', 'Chief’s desk', 376, 184, 'the cage key'); kMap(276, 137, 40, 18, 'land'); kFrame(384, 137, 18, 15, '#c9a24a'); R(387, 140, 12, 9, '#5a7a9a'); R(391, 142, 4, 7, '#1a2a3a'); kCork(408, 138, 30, 15);
  // ---- bunks
  kCot(380, 240, '#8a3a2e', 0); kCot(410, 240, '#4a5a7a', 1); site('bunk', 'Under the bunk', 390, 290, 'odds and ends');
  kLocker(326, 240, 3, '#5a6a72'); site('lockers', 'Footlockers', 344, 284, 'anything'); kSheets(300, 280, 50, 20, 4, 413); kNote(400, 235, 14, 16, '#3a5a8a');
  places.push(['Gear lockers', 8, 28, 122, 104], ['Kitchen', 136, 28, 126, 104], ['Engine bay', 8, 158, 254, 154], ['Medical cage', 268, 28, 172, 82], ['Chief’s office', 268, 136, 172, 72], ['Bunk room', 268, 234, 172, 78]);
  return done(); } };
