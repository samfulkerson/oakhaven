// Millbrook, Sheriff's office: evidence and the armory along the back, three cells stacked down the right, front desk and deputies' room up front. Tan, oak and steel.
globalThis.BUILDING = {
  id: 'millsheriff', W: 448, H: 320, floors: ['mz0'], from: { mz0: [88, 296] }, wear: .7,
  say: { mz0: { 'Evidence room': 'Bags, tags, dates. The last one is blank.', 'Armory': 'Signed out, signed out, signed out. Not all signed back.', 'Far cell': 'This one was locked from the inside.', 'Holding cells': 'Scratches in fives. Somebody stopped at twenty-three.', 'Deputies’ room': 'Four desks. One family photo left face up.', 'Front desk': 'The phone log ends mid-sentence.', 'Way out': 'A boot print on the door, at about lock height.' } },
  draw(fl) {
/*KIT*/
  floor('basket', 'slate', 8, 28, 150, 104); floor('rubber', 'moss', 164, 28, 156, 104); floor('herringbone', 'sand', 8, 158, 152, 154); floor('carpettile', 'walnut', 166, 158, 154, 154); floor('concrete', 'mustard', 326, 28, 114, 284); floor('concrete', 'mustard', 320, 28, 6, 284);
  shell(); face(8, 6, 150, 22, wall('block', 'steel', 'hazard', 'mustard')); face(164, 6, 156, 22, wall('metal', 'olive', 'steel', 'steel')); face(326, 6, 114, 22, wall('stone', 'ash'));
  hwall(132, [[8, 56], [98, 120], [252, 68]], wall('panel', 'oak', 'boards', 'walnut')); gapV(64, 34, 132, 'herringbone', 'sand'); gapV(218, 34, 132, 'carpettile', 'walnut'); vwall(158, 6, 132);
  vwall(160, 158, 30); vwall(160, 228, 84); tile(160, 188, 6, 40, 'carpettile', 'walnut');
  for (const [y, h] of [[6, 40], [82, 82], [196, 60], [292, 20]]) vwall(320, y, h);
  hwall(110, [[326, 114]], wall('stone', 'ash')); hwall(202, [[326, 114]], wall('stone', 'ash'));
  cap(8, 312, 60, 8); cap(108, 312, 332, 8); shopDoor(68, 308); lamp(88, 300, 66, .78, '255,214,150'); doors.push(['out', 72, 304, 32, 12]); for (const X of [20, 196, 260, 370]) winF(X, 30);
  lamp(80, 58, 70, .66, '235,240,250'); lamp(240, 58, 74, .66, '235,240,250'); lamp(382, 60, 56, .7); lamp(382, 160, 52, .5, '235,240,250'); lamp(382, 262, 56, .6); lamp(70, 214, 84, .72); lamp(244, 222, 90, .72);
  lockDoor(218, 133, '#8a7a3a');
  const star = (X, Y) => { for (const [a, b, w, h] of [[4, 0, 3, 3], [0, 3, 11, 3], [2, 6, 7, 2], [1, 8, 3, 2], [7, 8, 3, 2]]) R(X + a, Y + b, w, h, '#d8b02a'); R(X + 4, Y, 1, 8, '#fff0a0'); R(X + 4, Y + 4, 3, 2, '#8a6a22'); };
  // ---- the cells: bars, doors swung, a bunk each
  const bars = (y, h) => { for (let b = y; b < y + h; b += 5) { R(321, b, 4, 2, '#98a2a8'); R(321, b, 4, 1, '#d8dee2'); } R(326, y, 16, 3, '#6a7278'); for (let a = 327; a < 342; a += 4) R(a, y + 2, 1, 9, '#c8ced2'); };
  bars(46, 36); bars(162, 34); bars(256, 36);
  const bunk = (X, Y) => pr(X, Y, 34, 18, 12, () => { R(X, Y + 4, 34, 10, '#6a7278'); R(X, Y + 4, 34, 1, '#b8c0c4'); R(X + 2, Y, 30, 9, '#8a8a62'); R(X + 2, Y, 30, 1, '#c0c08a'); R(X + 3, Y + 2, 9, 5, '#d8d4c4'); R(X + 14, Y + 1, 2, 8, '#6a6a48'); R(X + 1, Y + 14, 3, 4, '#3a4248'); R(X + 30, Y + 14, 3, 4, '#3a4248'); });
  bunk(402, 44); bunk(402, 140); bunk(402, 232);
  const belt = (X, Y) => pr(X, Y, 20, 10, 0, () => { R(X, Y + 2, 20, 4, '#2a1c10'); R(X, Y + 2, 20, 1, '#6a4a30'); R(X + 8, Y + 1, 5, 6, '#d8b02a'); R(X + 2, Y + 5, 5, 5, '#1c1c1f'); R(X + 15, Y + 5, 4, 4, '#1c1c1f'); R(X + 16, Y + 8, 1, 3, '#e0c05a'); });
  belt(408, 72); site('card', 'Duty belt', 414, 94, 'the armory key'); site('cell2', 'Under the bunk', 408, 176, 'odds and ends'); site('cell3', 'Mattress', 408, 268, 'anything');
  for (let i = 0; i < 23; i++) R(336 + i * 3 + (i / 5 | 0) * 3, 124, 1, 7, '#e8e4d4'); kBin(344, 92, '#6a7278');
  // ---- evidence
  const bags = (a, y, n) => { kBox(a, y - 9, 11, 9, ['#a8844e', '#c8b088', '#98744a'][n % 3]); R(a + 2, y - 6, 7, 3, '#e8e4d4'); R(a + 3, y - 5, 4, 1, '#a83a32'); return 12; };
  shelfUnit(14, 34, 44, 34, 711, [bags], '#7a8288'); shelfUnit(62, 34, 44, 34, 719, [bags], '#7a8288'); shelfUnit(110, 34, 44, 34, 727, [bags, (a, y) => { bottle(a, y, '#3a7a5a'); return 5; }], '#7a8288'); box(8, 28, 150, 34); site('evid', 'Evidence shelves', 84, 80, 'odds and ends'); site('evid2', 'Seized goods', 132, 80, 'medicine');
  kTable(20, 108, 44, () => { R(26, 100, 12, 8, 'rgba(220,235,240,.7)'); R(29, 103, 6, 3, '#4a4a52'); R(44, 101, 10, 7, '#d8d0b8'); }, '#6a7278'); kStack(122, 100, 11);
  // ---- the armory
  const rack = X => pr(X, 34, 42, 36, 9, () => { R(X, 34, 42, 34, '#3a4248'); R(X, 34, 42, 1, '#8a969c'); R(X + 2, 36, 38, 30, '#15191c'); for (let i = 0; i < 5; i++) { const a = X + 4 + i * 7; if (i === 3) continue; R(a + 1, 38, 2, 16, '#3a4248'); R(a + 1, 38, 1, 16, '#98a2a8'); R(a, 52, 4, 13, '#2a2a2e'); R(a, 52, 1, 13, '#5a5a62'); } R(X + 2, 50, 38, 2, '#6a7278'); R(X, 68, 42, 2, '#1e2428'); });
  rack(172); rack(268); site('lk1', 'Rifle rack', 193, 80, 'ammunition', 1); site('lk2', 'Riot gear', 289, 80, 'the good stuff', 1);
  for (let i = 0; i < 3; i++) { const X = 222 + i * 14; R(X, 9, 11, 9, '#2a3438'); R(X, 9, 11, 2, '#6a7a80'); R(X + 1, 13, 9, 4, '#8ac0d0'); }
  kTable(222, 58, 40, () => { for (let i = 0; i < 3; i++) { R(226 + i * 12, 50, 10, 8, '#4a5a34'); R(226 + i * 12, 50, 10, 1, '#8a9a5a'); R(228 + i * 12, 53, 6, 2, '#d8c890'); } }, '#5a6066'); kDrum(174, 98, '#4a5a34');
  // ---- front desk
  counter(14, 224, 70, '#6e4c2e', '#c8a878', () => { pc(24, 214, 0); R(44, 208, 12, 6, '#1a1a1e'); R(46, 206, 8, 3, '#2a2a2e'); R(62, 210, 14, 4, '#e8e4d4'); }); site('frontd', 'Front desk', 48, 244, 'odds and ends');
  kFrame(14, 137, 22, 20, '#6e4c2e'); star(20, 142); kBoard(104, 139, 46, 16, 'SHERIFF', '#3a2a18', '#f0d47a');
  seats(14, 270, 3, '#6a4a2c'); vend(136, 262, '#7a2a24', 'COLA'); site('vend', 'Vending machine', 134, 300, 'water and food'); kSheets(60, 252, 60, 22, 5, 731); plant(140, 176, 1);
  // ---- the deputies
  const desk = (X, Y, n) => kTable(X, Y, 48, () => { pc(X + 5, Y + 2, n === 1); R(X + 20, Y - 2, 11, 7, '#e8e4d4'); R(X + 21, Y, 8, 1, '#8a8478'); if (n === 0) { R(X + 36, Y - 6, 8, 9, '#c9a24a'); R(X + 38, Y - 4, 4, 5, '#5a7a9a'); } else { R(X + 36, Y, 5, 6, '#e8e4d4'); R(X + 36, Y, 5, 2, '#6a4a2a'); } });
  desk(182, 208, 0); desk(256, 208, 1); desk(182, 264, 2); desk(256, 264, 3); chair(202, 220); chair(276, 220); chair(202, 276); site('desk', 'Desk drawers', 222, 240, 'odds and ends'); kLocker(272, 160, 3, '#6a5a3a'); site('lockers', 'Gear lockers', 290, 204, 'gear and ammunition');
  kMap(262, 137, 44, 19, 'land'); counter(100, 190, 40, '#6e4c2e', '#c8a878', () => { for (let i = 0; i < 3; i++) R(106 + i * 11, 180, 8, 6, '#d8d0b8'); }); kCooler(14, 168, 18, 34, 743); kRail(336, 213, 60); kCork(170, 139, 42, 16); kExt(150, 270);
  drag(96, 300, 150, 244); kLitter(170, 230, 130, 16, 4, 741);
  places.push(['Evidence room', 8, 28, 150, 104], ['Armory', 164, 28, 156, 104], ['Far cell', 326, 28, 114, 82], ['Holding cells', 326, 136, 114, 176], ['Deputies’ room', 166, 158, 154, 154], ['Way out', 64, 288, 48, 30], ['Front desk', 8, 158, 152, 130]);
  return done(); } };
