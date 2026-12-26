// Millbrook, Truck stop: aisles by the door, lunch counter, stockroom and showers behind, a lounge for drivers. Green check, rust and mustard.
globalThis.BUILDING = {
  id: 'milltruckstop', W: 448, H: 320, floors: ['ts0'], from: { ts0: [126, 296] }, wear: .6,
  say: { ts0: { 'Lunch counter': 'Pie case empty. Coffee still in the pot, don’t.', 'Stockroom': 'Still on the pallets. Nobody got this far.', 'Showers': 'Towels folded. One jacket, no owner.', 'Store': 'Maps, jerky, air fresheners. Mostly air fresheners.', 'Drivers’ lounge': 'Log books open. All stop the same night.', 'Way out': 'The pumps outside are dry.' } },
  draw(fl) {
/*KIT*/
  floor('octagon', 'harvest', 8, 28, 140, 104); floor('offset', 'rust', 154, 28, 146, 104); floor('penny', 'teal', 306, 28, 134, 104); floor('check', 'racing', 8, 158, 292, 154); floor('carpet', 'denim', 306, 158, 134, 154);
  shell(); face(8, 6, 140, 22, wall('stripe', 'rust', 'wainscot', 'cherry')); face(154, 6, 146, 22, wall('corrugated', 'sand')); face(306, 6, 134, 22, wall('mosaic', 'teal'));
  hwall(132, [[8, 84], [126, 68], [228, 106], [368, 72]], wall('panel', 'mustard', 'band', 'rust')); gapV(92, 34, 132, 'check', 'racing'); gapV(194, 34, 132, 'offset', 'rust'); gapV(334, 34, 132, 'penny', 'teal'); vwall(148, 6, 132); vwall(300, 6, 132); vwall(300, 214, 98);
  front(110, [30, 170, 236, 330, 392], '#2a4a32'); lamp(76, 58, 78, .74); lamp(226, 56, 72, .62, '235,240,250'); lamp(374, 56, 70, .64); lamp(84, 222, 92, .68, '235,240,250'); lamp(228, 214, 92, .68); lamp(372, 222, 76, .68);
  lockDoor(194, 133, '#d9b02a');
  // ---- lunch counter and stools
  counter(22, 64, 94, '#8a2a22', '#d8dcd8', () => { R(28, 56, 16, 12, '#8ab8c8'); R(28, 56, 16, 1, '#e0f4f8'); R(29, 62, 14, 1, '#c8ced2'); R(52, 58, 7, 10, '#2a2a2e'); R(53, 62, 5, 5, '#5a3420'); R(59, 60, 2, 4, '#2a2a2e'); for (const a of [70, 86]) { R(a, 65, 10, 3, '#e8e4d4'); R(a + 2, 64, 5, 2, '#a8762e'); } R(102, 58, 4, 10, '#a8261c'); R(108, 60, 3, 8, '#c8982a'); });
  for (let a = 28; a < 112; a += 20) pr(a, 82, 10, 15, 6, () => { R(a, 82, 10, 5, '#a8261c'); R(a + 1, 82, 8, 1, '#e8786a'); R(a, 86, 10, 1, '#c8ced2'); R(a + 4, 87, 2, 8, '#c8ced2'); R(a + 1, 95, 8, 2, '#5a6064'); });
  site('pie', 'Under the counter', 58, 106, 'food'); kFridge(126, 34, '#c8d0d4'); site('cooler', 'Kitchen fridge', 134, 78, 'water and food'); kBoard(20, 9, 66, 17, 'EATS 24 HRS', '#7a2420', '#ffe6a0'); kShelfW(92, 24, 34, 611); kClock(130, 10);
  // ---- stockroom
  const pallet = (X, Y, n) => pr(X, Y, 34, 30, 14, () => { R(X, Y + 25, 34, 5, '#8a623c'); R(X, Y + 25, 34, 1, '#c89a6a'); for (let a = 4; a < 34; a += 12) R(X + a, Y + 27, 6, 2, '#3a2416'); for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) kBox(X + 1 + i * 11, Y + 15 - r * 10, 10, 10, ['#a8844e', '#98744a', '#b89460'][(i + r + n) % 3]); if (n % 2) kBox(X + 8, Y - 3, 16, 8, '#a8844e'); R(X + 4, Y + 18, 5, 3, '#a83a32'); });
  pallet(162, 40, 1); pallet(264, 40, 2); site('lk1', 'Tinned goods', 179, 82, 'the good stuff', 1); site('lk2', 'Dry goods', 281, 82, 'the good stuff', 1); kBoard(206, 9, 44, 17, 'STOCK', '#24303a'); kCork(160, 9, 28, 17, 2); kSheets(204, 100, 50, 20, 4, 13); kStack(270, 98, 9); kDrum(158, 100, '#6a5a3a'); kExt(290, 10);
  // ---- showers
  for (const [x, k] of [[312, '#5a9a94'], [352, '#4a86a4']]) { R(x, 30, 34, 3, '#c8ced2'); R(x + 16, 30, 2, 9, '#c8ced2'); R(x + 13, 38, 8, 3, '#8a9298'); R(x + 14, 66, 6, 3, '#2a3438'); curtV(x, 32, 40, k); curtV(x + 34, 32, 40, k); curtain(x + 3, 32, 14, k); }
  R(397, 36, 2, 4, '#c8ced2'); pr(392, 38, 18, 30, 0, () => { R(393, 41, 16, 22, '#4a3a2a'); R(393, 41, 16, 1, '#8a6e52'); R(390, 43, 4, 16, '#3a2c20'); R(408, 43, 4, 16, '#2a2016'); R(397, 39, 8, 4, '#6e5640'); R(400, 43, 2, 20, '#c8ced2'); R(395, 52, 5, 4, '#2e2218'); R(403, 52, 5, 4, '#2e2218'); R(395, 63, 12, 3, '#3a2c20'); });
  site('card', 'Jacket on the hook', 401, 76, 'the stockroom key'); kSink(418, 66); kTable(312, 112, 36, () => { for (const [a, k] of [[316, '#d8d4c4'], [330, '#5a9a94']]) { R(a, 106, 11, 5, k); R(a, 106, 11, 1, lit(k, 1.1)); R(a, 109, 11, 1, lit(k, .7)); } }, '#8a9298'); kBin(422, 102); kMat(352, 104, 40, 18, '#4a7a78');
  // ---- the store aisles
  const aisle = (x, y, s, id, nm) => { shelfUnit(x, y, 72, 30, s, s % 2 ? stock(['can', '#a83a32'], ['carton', '#c8982a'], ['jar', '#3a7a4a'], ['gap'], ['carton', '#35516e']) : stock(['bottle', '#3a7a8a'], ['bottle', '#5a9a5a'], ['box', '#a8844e'], ['can', '#c8982a']), '#8a9298'); site(id, nm, x + 36, y + 42, 'food and water'); };
  aisle(30, 184, 621, 'aisle1', 'Snack aisle'); aisle(194, 184, 622, 'aisle2', 'Drinks aisle'); aisle(194, 242, 624, 'aisle3', 'Travel aisle');
  counter(24, 252, 56, '#2e5a3c', '#c8a878', () => { R(30, 244, 12, 10, '#3a4046'); R(32, 246, 8, 3, '#8ac08a'); R(48, 248, 8, 6, '#e8e4d4'); R(62, 246, 12, 8, '#a8261c'); R(64, 247, 8, 2, '#f0d47a'); }); site('till', 'Till', 52, 280, 'odds and ends');
  vend(276, 188, '#a8261c'); kBoard(20, 139, 56, 16, 'FUEL UP', '#2e5a3c'); kPoster(134, 137, 40, 19, 'ROUTE', '#35516e'); kMap(240, 137, 36, 20, 'land'); kKeys(284, 142, 2);
  kSpill(96, 210, 60, 30, 631, ['#a83a32', '#c8982a', '#3a7a4a']); kLitter(110, 240, 70, 40, 6, 632); kMop(276, 270);
  // ---- drivers' lounge
  kCouch(318, 180, 54, '#7a4a2a'); kTable(326, 230, 40, () => { R(330, 223, 12, 8, '#e8e4d4'); R(336, 223, 1, 8, '#8a8478'); R(352, 224, 4, 6, '#c8ced2'); R(360, 226, 3, 4, '#a8261c'); }, '#6e4c2e'); site('logs', 'Lounge table', 346, 244, 'odds and ends');
  pr(408, 180, 24, 30, 8, () => { R(408, 182, 24, 17, '#2a2a2e'); R(408, 182, 24, 1, '#7a7a80'); R(411, 185, 16, 11, '#14202a'); R(412, 186, 5, 1, '#6a8a9a'); R(429, 186, 2, 2, '#c8ced2'); R(410, 199, 20, 11, '#5a3420'); R(410, 199, 20, 1, '#a8744e'); });
  kLocker(394, 254, 3, '#35516e'); site('lockers', 'Drivers’ lockers', 412, 298, 'odds and ends'); chair(330, 270); chair(356, 270); kTable(326, 262, 40, () => { for (let a = 330; a < 362; a += 7) { R(a, 256, 4, 4, '#d8d4c4'); R(a + 1, 257, 2, 1, '#a8261c'); } }, '#2e5a3c'); kCork(312, 139, 20, 17, 2); kPoster(372, 137, 36, 19, 'REST', '#4a2a4a'); kBoard(412, 139, 24, 16, '10-4', '#24303a');
  places.push(['Lunch counter', 8, 28, 140, 104], ['Stockroom', 154, 28, 146, 104], ['Showers', 306, 28, 134, 104], ['Store', 8, 158, 290, 110], ['Drivers’ lounge', 306, 158, 134, 154], ['Way out', 98, 288, 56, 30]);
  return done(); } };
