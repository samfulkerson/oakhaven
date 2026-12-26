// Millbrook, Bay State Cannery: the loading dock down the left, the cutting line and the retorts across the floor, the office and the finished-goods cage at the back. Sea green, rust and tin.
globalThis.BUILDING = {
  id: 'millcannery', W: 448, H: 320, floors: ['mn0'], from: { mn0: [150, 296] }, wear: .75,
  say: { mn0: { 'Loading dock': 'A pallet, shrink-wrapped, addressed to a store that isn’t there.', 'Cutting line': 'The belt stopped with tins halfway down it.', 'Cookers': 'The gauges all read zero. Good.', 'Office': 'Quota board. Line two was ahead.', 'Finished goods': 'Cases to the ceiling. Somebody locked it and walked away.', 'Way out': 'The time clock. Thirty cards in, none out.' } },
  draw(fl) {
/*KIT*/
  floor('cobble', 'oak', 8, 28, 100, 284); floor('grate', 'teal', 114, 138, 196, 174); floor('flagstone', 'rust', 310, 138, 130, 174); floor('slab', 'mustard', 114, 28, 126, 84); floor('plate', 'teal', 246, 28, 194, 84);
  shell(); face(8, 6, 100, 22, wall('corrugated', 'steel', 'hazard', 'mustard')); face(114, 6, 126, 22, wall('panel', 'ash', 'boards', 'walnut')); face(246, 6, 194, 22, wall('brick', 'slate', 'steel', 'steel'));
  vwall(108, 6, 164); vwall(108, 214, 98); tile(108, 170, 6, 44, 'cobble', 'oak'); vwall(240, 6, 106);
  hwall(112, [[114, 34], [182, 152], [368, 72]], wall('brick', 'rust', 'boards', 'walnut')); gapV(148, 34, 112, 'slab', 'mustard'); gapV(334, 34, 112, 'grate', 'teal');
  cap(8, 312, 122, 8); cap(170, 312, 270, 8); shopDoor(130, 308); lamp(150, 300, 66, .78, '255,214,150'); doors.push(['out', 134, 304, 32, 12]); for (const X of [200, 262, 330, 392]) winF(X, 30);
  R(16, 312, 84, 8, '#4a5a5e'); for (let a = 313; a < 320; a += 2) R(16, a, 84, 1, '#98a8ac');
  lamp(56, 70, 72, .62, '235,240,250'); lamp(56, 240, 84, .62, '235,240,250'); lamp(176, 60, 62, .7); lamp(340, 58, 84, .62, '235,240,250'); lamp(176, 200, 90, .66, '235,240,250'); lamp(284, 270, 90, .6, '235,240,250'); lamp(380, 190, 80, .66, '255,160,80');
  for (const [X, on] of [[140, 1], [250, 0]]) strip(X, 140, on);
  lockDoor(334, 113, '#2a7a6a');
  const tin = (X, Y, k = '#2a6a8a') => { R(X, Y, 5, 6, '#b8c2c6'); R(X, Y, 5, 1, '#f0f6f6'); R(X + 4, Y + 1, 1, 5, '#6a767a'); R(X, Y + 2, 5, 3, k); R(X + 1, Y + 2, 1, 3, lit(k, 1.5)); };
  const cases = (X, Y, rows, seed) => pr(X, Y, 36, rows * 10 + 4, 12, () => { for (let r = 0; r < rows; r++) for (let i = 0; i < 2; i++) { const a = X + i * 18, b = Y + r * 10; kBox(a, b, 17, 10, ['#a8844e', '#b89460', '#98744a'][(r + i + seed) % 3]); R(a + 4, b + 5, 9, 3, '#2a6a8a'); R(a + 6, b + 6, 5, 1, '#e8e4d4'); } R(X, Y + rows * 10, 36, 4, '#6a4a2a'); });
  // ---- the loading dock
  cases(16, 40, 3, 0); cases(62, 40, 2, 1); cases(16, 108, 2, 2); site('dock', 'Waiting pallet', 34, 86, 'food'); site('dock2', 'Split cases', 34, 144, 'odds and ends');
  const fork = (X, Y) => pr(X, Y, 54, 44, 18, () => { R(X + 4, Y + 16, 30, 20, '#d8a22a'); R(X + 4, Y + 16, 30, 2, '#f8d060'); R(X + 4, Y + 18, 2, 18, '#e8b840'); R(X + 8, Y + 2, 3, 16, '#3a4248'); R(X + 28, Y + 2, 3, 16, '#3a4248'); R(X + 8, Y, 23, 3, '#4a545a'); R(X + 14, Y + 10, 9, 10, '#2a2a2e'); R(X + 36, Y + 2, 4, 36, '#5a6268'); R(X + 36, Y + 2, 1, 36, '#aab2b8'); R(X + 40, Y + 34, 14, 3, '#8a9298'); for (const a of [6, 24]) { R(X + a, Y + 32, 12, 12, '#17171a'); R(X + a + 4, Y + 36, 4, 4, '#8a9298'); } });
  fork(30, 210); site('fork', 'Forklift', 56, 268, 'parts and scrap'); kDrum(14, 276, '#3a6a6a'); kSheets(40, 170, 40, 24, 4, 911);
  // ---- the office
  kTable(184, 62, 46, () => { pc(190, 64, 0); R(206, 56, 12, 9, '#e8e4d4'); R(220, 57, 6, 6, '#a83a32'); }, '#6a4a30'); chair(202, 36, '#3a5a5a'); site('desk', 'Foreman’s desk', 208, 92, 'odds and ends');
  kLocker(116, 34, 2, '#3a6a6a'); site('lockers', 'Work lockers', 128, 80, 'anything'); kBoard(146, 9, 50, 16, 'LINE 2', '#1e3a2a', '#d8e0d8'); kClock(214, 10);
  // ---- finished goods
  cases(252, 34, 4, 1); cases(398, 34, 4, 2); cases(292, 34, 2, 0); site('lk1', 'Finished cases', 270, 90, 'lots of food', 1); site('lk2', 'Finished cases', 416, 90, 'lots of food', 1); box(246, 28, 194, 10);
  for (let a = 248; a < 440; a += 6) R(a, 8, 1, 18, 'rgba(190,200,208,.3)'); kBoard(316, 9, 56, 15, 'SHIPPING', '#1a3a4a');
  // ---- the cutting line: a long belt with tins halfway down it
  const belt = (X, Y, w, on) => pr(X, Y, w, 30, 16, () => { R(X, Y + 6, w, 14, '#8a9a9e'); R(X, Y + 6, w, 1, '#e0eaec'); R(X + 2, Y + 8, w - 4, 9, '#23282c'); for (let a = 4; a < w - 4; a += 5) R(X + a, Y + 9, 1, 7, '#454c52'); R(X, Y + 20, w, 3, '#4a5a5e'); for (let a = 2; a < w; a += 28) { R(X + a, Y + 23, 4, 7, '#6a767a'); R(X + a, Y + 23, 1, 7, '#b8c2c6'); } for (const a of [0, w - 6]) { R(X + a, Y + 4, 6, 18, '#3a6a6a'); R(X + a, Y + 4, 6, 1, '#7ac0ba'); } if (on) on(); });
  belt(128, 176, 148, () => { for (let i = 0; i < 9; i++) tin(140 + i * 9 + (i > 5 ? 20 : 0), 183); });
  belt(128, 242, 120, () => { for (let i = 0; i < 4; i++) { R(146 + i * 22, 252, 12, 5, '#8aa0a8'); R(146 + i * 22, 252, 12, 1, '#c8dce0'); R(158 + i * 22, 251, 3, 7, '#6a808a'); } });
  site('line', 'Under the belt', 182, 216, 'parts and scrap'); site('knives', 'Knife bench', 270, 296, 'parts and scrap'); counter(252, 284, 40, '#3a6a6a', '#dce4e2', () => { for (let i = 0; i < 4; i++) { R(257 + i * 8, 268, 2, 8, '#d8dee2'); R(257 + i * 8, 275, 2, 4, '#5a3420'); } });
  kSpill(140, 214, 120, 18, 912, ['#8aa0a8', '#b8c2c6']); kHooks(196, 118, 56, ['#d8c22a', '#d8c22a', '#d8c22a', null]); kPoster(262, 116, 46, 19, 'GLOVES', '#2a6a6a'); kExt(116, 118);
  // ---- the retorts: big pressure cookers, doors shut on nothing
  const retort = (X, Y) => pr(X, Y, 44, 50, 22, () => { const k = '#8a6a58'; R(X + 4, Y + 2, 36, 40, k); R(X, Y + 8, 44, 28, k); R(X + 4, Y + 2, 36, 2, lit(k, 1.55)); R(X, Y + 8, 2, 28, lit(k, 1.3)); R(X + 42, Y + 8, 2, 28, lit(k, .55)); R(X + 10, Y + 10, 24, 24, '#4a5054'); R(X + 13, Y + 7, 18, 30, '#4a5054'); R(X + 12, Y + 12, 20, 20, '#6a767a'); R(X + 12, Y + 12, 20, 1, '#c8d0d4'); R(X + 20, Y + 16, 4, 12, '#2a2e32'); R(X + 16, Y + 20, 12, 4, '#2a2e32'); R(X + 21, Y + 21, 2, 2, '#c8ced2'); for (let a = 7; a < 40; a += 8) { R(X + a, Y + 4, 2, 2, '#d8c890'); R(X + a, Y + 38, 2, 2, '#d8c890'); } R(X + 32, Y - 2, 9, 9, '#c8ced2'); R(X + 34, Y, 5, 5, '#f0f0e8'); R(X + 36, Y + 1, 1, 3, '#c0302a'); R(X + 6, Y + 42, 6, 8, '#3a4248'); R(X + 32, Y + 42, 6, 8, '#3a4248'); });
  retort(338, 150); retort(390, 150); retort(390, 232); site('valve', 'Cooker valves', 362, 214, 'parts and scrap');
  kBarrel(318, 262, '#6a3a2a'); R(322, 286, 22, 14, '#2a6a8a'); R(322, 286, 22, 2, '#6ab0c8'); R(329, 283, 8, 3, '#1a3a4a'); R(326, 292, 14, 2, '#d8c890'); site('card', 'Lunch pail', 334, 306, 'the cage key');
  places.push(['Loading dock', 8, 28, 100, 284], ['Office', 114, 28, 126, 84], ['Finished goods', 246, 28, 194, 84], ['Way out', 126, 288, 48, 30], ['Cookers', 310, 138, 130, 174], ['Cutting line', 114, 138, 190, 140]);
  return done(); } };
