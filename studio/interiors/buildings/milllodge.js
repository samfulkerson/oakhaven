// Millbrook, Ski lodge: the fireside lounge and rental shop, with kitchen, staff bunks and the patrol room behind. Logs, grey stone and ski-jacket red.
globalThis.BUILDING = {
  id: 'milllodge', W: 448, H: 320, floors: ['sl0'], from: { sl0: [224, 296] }, wear: .6,
  say: { sl0: { 'Kitchen': 'Soup pot still on. Long cold.', 'Bunk room': 'Staff bunks. Wool socks on the rail.', 'Ski patrol room': 'Rations for a week of whiteout.', 'Lounge': 'The fire’s nearly out. Somebody fed it, once.', 'Rental shop': 'Boots by size. One rattles.', 'Way out': 'The lift’s stopped. Walk.' } },
  draw(fl) {
/*KIT*/
  floor('square', 'mustard', 8, 28, 132, 104); floor('planks', 'cherry', 146, 28, 154, 104); floor('rubber', 'steel', 306, 28, 134, 104); floor('flagstone', 'grey', 8, 158, 298, 154); floor('basket', 'cherry', 306, 158, 134, 154);
  shell(); face(8, 6, 132, 22, wall('tile', 'mustard')); face(146, 6, 154, 22, wall('plaid', 'denim', 'boards', 'walnut')); face(306, 6, 134, 22, wall('shiplap', 'wine', 'steel', 'steel'));
  hwall(132, [[8, 50], [92, 106], [232, 114], [380, 60]], wall('log', 'rust', 'stone', 'slate')); gapV(58, 34, 132, 'flagstone', 'grey'); gapV(198, 34, 132, 'planks', 'cherry'); gapV(346, 34, 132, 'rubber', 'steel'); vwall(140, 6, 132); vwall(300, 6, 132); vwall(306, 214, 98);
  front(208, [30, 100, 150, 280, 388], '#6a2a22'); lamp(72, 56, 72, .68); lamp(222, 58, 80, .62); lamp(372, 56, 72, .6, '235,240,250'); lamp(58, 230, 76, .62); lamp(248, 222, 82, .62); lamp(376, 224, 80, .72);
  lockDoor(346, 133, '#d9b02a');
  // ---- the hearth and the chairs round it
  rug(96, 196, 88, 46, '#6a2a22', '#d8b86a'); kFire(112, 134, 58); kArm(84, 196, '#6a4a3a', '#35516e'); kArm(176, 196, '#5a3a2a', '#a8261c'); site('chair', 'Armchair', 187, 226, 'odds and ends');
  kTable(118, 232, 44, () => { R(122, 225, 6, 6, '#a8261c'); R(128, 227, 2, 2, '#a8261c'); R(136, 224, 16, 9, '#e8dcb0'); R(138, 226, 12, 1, '#3a5a8a'); R(154, 226, 4, 5, '#e8e4d4'); }, '#6e4c2e'); site('coffee', 'Coffee table', 140, 248, 'food and water');
  pr(96, 176, 14, 14, 7, () => { for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) { const a = 96 + i * 7 + r % 2, b = 184 - r * 4; R(a, b, 6, 4, '#7a5230'); R(a, b, 6, 1, '#a87a4e'); R(a, b + 1, 2, 2, '#d8b078'); } });
  // antlers and old skis on the wall
  R(188, 139, 2, 2, '#e8dcc0'); for (const s of [-1, 1]) for (const [a, b] of [[2, 0], [4, -1], [6, -2], [8, -3], [6, -4], [9, -5], [4, -4], [11, -2]]) R(188 + s * a, 145 + b, 2, 2, '#e0d0a8'); R(186, 144, 6, 7, '#8a623c');
  for (const [a, k] of [[12, '#a8261c'], [24, '#35516e']]) { R(a, 140, 3, 17, k); R(a, 139, 3, 1, lit(k, 1.6)); R(a + 5, 140, 3, 17, k); R(a + 5, 139, 3, 1, lit(k, 1.6)); R(a, 147, 8, 2, '#2a2a2e'); } kBoard(240, 139, 46, 16, 'TRAILS', '#24303a'); kMap(100, 139, 8, 14, 'land'); kClock(286, 142);
  kTable(226, 262, 46, () => { for (const [a, k] of [[230, '#e8e4d4'], [250, '#e8e4d4']]) { R(a, 256, 12, 6, k); R(a + 3, 257, 6, 3, '#a8762e'); } R(264, 252, 4, 9, '#3a6a4a'); }, '#7a5230'); chair(232, 278); chair(258, 278); site('supper', 'Supper table', 250, 294, 'food and water');
  kCouch(20, 262, 58, '#4a5a3a'); kStack(8, 168, 11); sack(36, 176); site('wood', 'Lounge stores', 28, 204, 'food and water'); kSheets(90, 270, 100, 26, 6, 16); kLitter(190, 176, 80, 20, 4, 811); plant(284, 170, 1);
  // ---- kitchen
  kStove(20, 34); R(26, 44, 14, 6, '#8a9298'); R(26, 44, 14, 1, '#d8dee2'); counter(52, 52, 50, '#8a5a2a', '#d8dcd8', () => { R(58, 46, 12, 9, '#8a9298'); R(58, 46, 12, 2, '#c8ced2'); R(76, 52, 14, 3, '#c89a6a'); R(80, 49, 8, 3, '#c8982a'); R(94, 48, 3, 8, '#e8e4d4'); });
  kFridge(116, 34, '#c8d0d4'); site('fridge', 'Lodge fridge', 124, 78, 'food'); shelfUnit(16, 88, 44, 32, 821, stock(['can', '#a83a32'], ['jar', '#c8982a'], ['carton', '#4d5e3a'], ['gap']), '#8a6a42'); site('pantry', 'Kitchen shelf', 68, 112, 'food and water'); kHooks(58, 9, 56, ['#8a9298', '#5a6064', '#a8583a', '#8a9298']); kShelfW(14, 24, 36, 822); sack(122, 108);
  // ---- staff bunks
  kBed(152, 34, '#a8261c'); kBed(264, 34, '#35516e', 0); kBed(206, 34, '#4d5e3a'); kLocker(152, 90, 2, '#8a3a2e'); site('lockers', 'Staff lockers', 164, 130 - 2, 'odds and ends'); kBags(262, 92, 29); 
  R(244, 10, 16, 14, '#e8e4d4'); R(246, 13, 12, 8, '#3a6a8a'); kRail(182, 14, 22); for (const [a, k] of [[184, '#a8261c'], [194, '#d8d4c4']]) { R(a, 16, 4, 9, k); R(a, 16, 4, 1, '#f0ece2'); R(a, 23, 6, 3, k); } rug(196, 94, 46, 22, '#2a4a6a', '#d8d4c4');
  // ---- ski patrol room
  R(312, 9, 30, 18, '#e8e4d4'); R(323, 11, 8, 14, '#a8261c'); R(320, 14, 14, 8, '#a8261c'); kRadio(312, 62, 40); shelfUnit(384, 34, 48, 36, 831, stock(['box', '#a8261c'], ['can', '#4d5e3a'], ['carton', '#c8b090'], ['bottle', '#3a7a8a']), '#5a6468'); site('lk1', 'Ration shelf', 408, 82, 'the good stuff', 1);
  kStack(404, 92, 13); site('lk2', 'Emergency cache', 396, 122, 'the good stuff', 1); pr(316, 88, 48, 20, 8, () => { R(316, 94, 48, 12, '#d8601a'); R(316, 94, 48, 1, '#ffa060'); R(316, 105, 48, 2, '#8a3a08'); R(320, 90, 12, 6, '#2a2a2e'); R(336, 96, 24, 7, '#35516e'); R(344, 96, 2, 7, '#e8e4d4'); R(314, 104, 52, 2, '#c8ced2'); }); kExt(372, 10);
  // ---- rental shop: skis in the rack, boots on the shelf
  pr(316, 162, 76, 46, 9, () => { R(316, 176, 76, 3, '#8a623c'); R(316, 176, 76, 1, '#c89a6a'); R(316, 204, 76, 4, '#6e4c2e'); for (let i = 0; i < 10; i++) { const a = 320 + i * 7, k = ['#a8261c', '#35516e', '#d8b848', '#3a7a5a', '#e8e4d4'][i % 5]; if (i === 6) continue; R(a, 164, 3, 42, k); R(a, 164, 1, 42, lit(k, 1.4)); R(a + 1, 162, 2, 2, k); R(a, 184, 3, 7, '#2a2a2e'); } }); site('skis', 'Ski rack', 354, 218, 'warm gear');
  const boot = (a, y, k) => { R(a, y - 10, 7, 10, k); R(a, y - 10, 7, 1, lit(k, 1.5)); R(a + 1, y - 8, 5, 1, '#c8ced2'); R(a + 1, y - 5, 5, 1, '#c8ced2'); R(a, y - 3, 10, 3, lit(k, .7)); return 12; };
  shelfUnit(354, 240, 72, 34, 841, [(a, y) => boot(a, y, '#a8261c'), (a, y) => boot(a, y, '#35516e'), (a, y) => boot(a, y, '#3a3a40'), (a, y, n) => n % 2 ? 9 : boot(a, y, '#d8b848')], '#6a5a42'); site('card', 'Rental boots', 390, 284, 'the patrol key');
  counter(400, 190, 32, '#6a2a22', '#c8a878', () => { R(406, 184, 12, 9, '#e8e4d4'); R(422, 182, 6, 10, '#3a4046'); }); kPoster(312, 137, 30, 19, 'SKI', '#a8261c'); kBoard(384, 139, 52, 16, 'RENTALS', '#35516e'); kBags(316, 276, 31); R(400, 290, 20, 2, '#c8ced2'); R(398, 296, 24, 2, '#8a9298');
  places.push(['Kitchen', 8, 28, 132, 104], ['Bunk room', 146, 28, 154, 104], ['Ski patrol room', 306, 28, 134, 104], ['Lounge', 8, 158, 298, 110], ['Rental shop', 312, 158, 128, 154], ['Way out', 196, 288, 56, 30]);
  return done(); } };
