// Millbrook, Hardware store: end-on aisles, the contractor's cage back left, paint and keys at the back, the lumber bay down the right. Orange wood and green tin.
globalThis.BUILDING = {
  id: 'millhardware', W: 448, H: 320, floors: ['mw0'], from: { mw0: [160, 296] }, wear: .65,
  say: { mw0: { 'Contractor’s cage': 'Accounts only. Ask at the desk.', 'Paint and keys': 'A colour chip taped up: Harbor Fog, two gallons, paid.', 'Lumber bay': 'Cut to length, never picked up.', 'Aisles': 'Take what you need. Most people only took what they needed.', 'Way out': 'The door was propped with a paint can.' } },
  draw(fl) {
/*KIT*/
  floor('grate', 'rust', 8, 28, 142, 92); floor('terrazzo', 'olive', 156, 28, 144, 112); floor('slab', 'moss', 306, 28, 134, 284); floor('offset', 'mustard', 8, 146, 292, 166); floor('offset', 'mustard', 150, 140, 150, 6);
  shell(); face(8, 6, 142, 22, wall('concrete', 'olive', 'hazard', 'mustard')); face(156, 6, 144, 22, wall('shiplap', 'moss', 'boards', 'oak')); face(306, 6, 134, 22, wall('corrugated', 'olive', 'boards', 'oak'));
  hwall(120, [[8, 54], [96, 60]], wall('log', 'ash', 'boards', 'oak')); gapV(62, 34, 120, 'offset', 'mustard'); vwall(150, 6, 140); vwall(300, 6, 196); vwall(300, 244, 68); tile(300, 202, 6, 42, 'slab', 'moss');
  cap(8, 312, 132, 8); cap(180, 312, 260, 8); shopDoor(140, 308); lamp(160, 300, 70, .8, '255,205,130'); doors.push(['out', 144, 304, 32, 12]); for (const X of [40, 210, 250, 340, 396]) winF(X, 30);
  rug(136, 289, 48, 14, '#3a5a34', '#d8b85a'); drag(176, 300, 190, 286);
  lamp(80, 60, 72, .66, '235,240,250'); lamp(228, 62, 80, .76); lamp(372, 80, 80, .66); lamp(372, 240, 84, .7); lamp(60, 200, 90, .62, '235,240,250'); lamp(160, 230, 96, .7); lamp(262, 200, 84, .66, '235,240,250');
  for (const X of [30, 140, 250]) strip(X, 148, 1);
  lockDoor(62, 121, '#4a8a4a');
  // ---- the contractor's cage
  const spool = (X, Y, k) => pr(X, Y, 18, 20, 8, () => { R(X + 2, Y, 14, 4, '#8a623c'); R(X + 2, Y, 14, 1, '#c89a6a'); R(X + 3, Y + 4, 12, 11, k); for (let a = 5; a < 15; a += 2) R(X + 3, Y + a, 12, 1, lit(k, .7)); R(X + 3, Y + 4, 2, 11, lit(k, 1.35)); R(X, Y + 15, 18, 5, '#765334'); R(X, Y + 15, 18, 1, '#b08a58'); });
  const toolbox = (a, y, n) => { const k = ['#d8601a', '#2a7a5a', '#a8261c', '#d9b02a'][n % 4]; R(a, y - 7, 12, 7, k); R(a, y - 7, 12, 1, lit(k, 1.5)); R(a + 3, y - 9, 6, 2, '#2a2a2e'); R(a + 1, y - 4, 10, 1, '#1a1a1e'); R(a + 5, y - 5, 2, 2, '#c8ced2'); return 13; };
  shelfUnit(14, 34, 46, 32, 511, [toolbox], '#6a7a5a'); shelfUnit(98, 34, 46, 32, 523, [toolbox, (a, y) => { R(a, y - 10, 9, 10, '#c03a2e'); R(a, y - 10, 9, 1, '#f0786a'); R(a + 6, y - 12, 2, 2, '#d8b85a'); R(a + 2, y - 7, 5, 3, '#e8e2cc'); return 10; }], '#6a7a5a'); site('lk1', 'Power tools', 36, 76, 'the good stuff', 1); site('lk2', 'Fuel and batteries', 120, 76, 'the good stuff', 1);
  spool(20, 90, '#c8782a'); spool(120, 90, '#3a6a9a'); kBoard(64, 9, 40, 14, 'CAGE', '#24303a');
  // ---- paint counter and the key board
  const paintcan = (a, y, n) => { const k = ['#4a7a9a', '#c8a27a', '#7a9a6a', '#a85a4a', '#d8d4c4'][n % 5]; R(a, y - 8, 8, 8, '#aab2b8'); R(a, y - 8, 8, 1, '#eef2f4'); R(a, y - 6, 8, 4, k); R(a, y - 6, 1, 4, lit(k, 1.4)); R(a + 3, y - 7, 1, 1, k); return 9; };
  shelfUnit(162, 34, 56, 32, 531, [paintcan], '#8a6a42'); site('paint', 'Paint shelf', 190, 76, 'odds and ends');
  const board = (X, Y) => { kFrame(X, Y, 50, 20, '#8a623c'); R(X + 2, Y + 2, 46, 16, '#4a3520'); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = X + 4 + i * 5, b = Y + 4 + r * 7; R(a + 1, b, 1, 1, '#c8ced2'); if (i === 6 && r === 1) continue; const k = (i + r) % 3 ? '#e0c05a' : '#c8ced2'; R(a, b + 1, 3, 2, k); R(a + 1, b + 3, 1, 3, k); R(a + 2, b + 4, 1, 1, k); } };
  board(236, 7);
  counter(230, 56, 58, '#c0642a', '#c8a878', () => { R(236, 46, 14, 9, '#4a524a'); R(236, 46, 14, 1, '#8a948a'); R(240, 42, 6, 4, '#8a9298'); R(248, 49, 6, 3, '#c9a24a'); R(256, 50, 10, 2, '#c8ced2'); R(270, 48, 12, 6, '#24303a'); for (let a = 271; a < 281; a += 3) R(a, 50, 2, 2, '#e0c05a'); });
  site('card', 'Key board', 258, 82, 'the cage key');
  kTable(168, 118, 46, () => { R(172, 108, 10, 10, '#aab2b8'); R(172, 111, 10, 5, '#4a7a9a'); R(186, 112, 14, 2, '#c89a6a'); R(198, 110, 6, 5, '#e8e4d4'); R(203, 113, 6, 3, '#7a9a6a'); }, '#8a623c'); site('mix', 'Mixing bench', 190, 136, 'parts and scrap'); kSpill(176, 132, 40, 8, 533, ['#4a7a9a', '#a85a4a']);
  // ---- the lumber bay
  const planks = (X, Y, n) => pr(X, Y, 56, 30, 16, () => { for (let r = 0; r < 4; r++) { const y = Y + r * 7, k = ['#c89a5a', '#b8884a', '#d0a868', '#a87a42'][(r + n) % 4], o = (r * 5 + n * 3) % 6; R(X + o, y, 50, 6, k); R(X + o, y, 50, 1, lit(k, 1.35)); R(X + o, y + 5, 50, 1, lit(k, .6)); for (let a = 6; a < 46; a += 13) R(X + o + a, y + 3, 6, 1, lit(k, .75)); R(X + o + 50, y, 3, 6, '#e0c08a'); R(X + o + 51, y + 2, 1, 2, '#8a5a2a'); } R(X + 10, Y, 2, 29, '#5a6a3a'); R(X + 40, Y, 2, 29, '#5a6a3a'); });
  planks(314, 42, 0); planks(378, 42, 1); planks(378, 100, 2); site('lumber', 'Lumber stacks', 342, 90, 'parts and scrap');
  const saw = (X, Y) => pr(X, Y, 44, 26, 10, () => { R(X, Y + 8, 44, 8, '#8a9298'); R(X, Y + 8, 44, 1, '#d8dee2'); for (let a = 0; a < 18; a += 2) R(X + 13 + a, Y + 8 - (9 - Math.abs(9 - a)) * .8 | 0, 2, 2, '#c8ced2'); R(X + 20, Y + 6, 4, 3, '#a8261c'); for (const a of [4, 36]) { R(X + a, Y + 16, 4, 10, '#4a5054'); R(X + a, Y + 16, 1, 10, '#8a9298'); } R(X + 8, Y + 18, 28, 2, '#3a4248'); });
  saw(334, 160); site('saw', 'Under the saw', 356, 196, 'parts and scrap'); for (let i = 0; i < 70; i++) { const q = H2(i, 9, 541); R(326 + (H2(i, 1, 542) * 62 | 0), 186 + (H2(i, 2, 543) * 18 | 0), 2, 1, q > .5 ? '#e0c08a' : '#b8905a'); }
  const bags = (X, Y) => pr(X, Y, 30, 24, 10, () => { for (const [a, b] of [[0, 14], [15, 15], [7, 5]]) { R(X + a, Y + b, 15, 9, '#b0a890'); R(X + a, Y + b, 15, 2, '#d0c8ae'); R(X + a, Y + b + 8, 15, 1, '#7a7260'); R(X + a + 3, Y + b + 3, 9, 3, '#4a6a9a'); } });
  bags(316, 250); bags(400, 262); kBarrel(414, 160, '#6a5230'); kStack(352, 268, 5); kSheets(320, 120, 40, 20, 3, 544);
  // ---- the aisles, seen end on
  const aisle = (X, Y, n) => pr(X, Y, 26, 96, 84, () => { R(X, Y, 26, 82, '#3a4a30'); R(X, Y, 26, 1, '#9ab07a'); R(X + 12, Y, 2, 82, '#7a8a5a'); for (const [a, s] of [[2, 0], [15, 1]]) for (let b = 3; b < 78; b += 7) { const q = H2(b, a + n, 551); if (q > .84) continue; const k = ['#c0642a', '#aab2b8', '#d9b02a', '#4a7a9a', '#8a623c'][(q * 29 | 0) % 5]; R(X + a, Y + b, 9, 5, k); R(X + a, Y + b, 9, 1, lit(k, 1.45)); R(X + a + 8 * (1 - s), Y + b + 1, 1, 4, lit(k, .6)); R(X + a + 2, Y + b + 2, 4, 1, '#e8e2cc'); } R(X, Y + 82, 26, 14, '#4a5a3a'); R(X, Y + 82, 26, 1, '#9ab07a'); R(X + 3, Y + 85, 20, 8, '#e8e4d4'); TC(String(n), X + 13, Y + 87, '#a8501a'); for (let a = 2; a < 24; a += 4) R(X + a, Y + 94, 2, 1, '#2a3420'); });
  aisle(44, 172, 1); aisle(108, 172, 2); aisle(196, 172, 3); aisle(260, 172, 4);
  site('nails', 'Nails and fixings', 90, 224, 'parts and scrap'); site('tools', 'Hand tools', 154, 232, 'tools'); site('plumb', 'Pipe and wire', 242, 224, 'parts and scrap');
  const wheelb = (X, Y) => pr(X, Y, 24, 16, 8, () => { R(X + 2, Y + 3, 18, 7, '#2a7a5a'); R(X + 2, Y + 3, 18, 1, '#6ac09a'); R(X + 4, Y + 1, 12, 3, '#8a6a42'); R(X + 19, Y + 6, 5, 2, '#8a623c'); R(X + 4, Y + 10, 6, 6, '#17171a'); R(X + 6, Y + 12, 2, 2, '#8a9298'); R(X + 16, Y + 10, 2, 5, '#4a5054'); });
  wheelb(152, 180); counter(12, 284, 40, '#3a5a34', '#c8a878', () => { R(18, 272, 12, 8, '#3a4248'); R(20, 274, 8, 3, '#123a2a'); }); site('till', 'Front till', 32, 304, 'odds and ends');
  kCork(14, 125, 40, 17); kHooks(100, 126, 46, ['#c8a22a', '#3a5a8a', '#8a3a2e']); kExt(292, 250); kLitter(150, 150, 120, 16, 4, 561);
  // somebody painted it on the floor and left the door open
  TC('TAKE WHAT', 154, 152, '#f4f0e0'); TC('YOU NEED', 154, 160, '#f4f0e0');
  places.push(['Contractor’s cage', 8, 28, 142, 92], ['Paint and keys', 156, 28, 144, 110], ['Lumber bay', 306, 28, 134, 284], ['Aisles', 8, 150, 292, 130], ['Way out', 136, 288, 48, 30]);
  return done(); } };
