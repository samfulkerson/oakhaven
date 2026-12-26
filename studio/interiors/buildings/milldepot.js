// Millbrook, Bus depot: the waiting hall full of benches and bags, ticket office, left-luggage cage and drivers' room behind. Olive, slate and departure-board amber.
globalThis.BUILDING = {
  id: 'milldepot', W: 448, H: 320, floors: ['bd0'], from: { bd0: [186, 296] }, wear: .6,
  say: { bd0: { 'Ticket office': 'Forty-one seats. The stubs are counted twice.', 'Left luggage': 'One bag each. These were the second ones.', 'Drivers’ room': 'A thermos, a cap, a schedule with one line circled.', 'Waiting hall': 'People sat here holding numbers.', 'Baggage room': 'Tagged and stacked. Never loaded.', 'Way out': 'The sign says Friday at noon.' } },
  draw(fl) {
/*KIT*/
  floor('terrazzo', 'denim', 8, 28, 112, 104); floor('lino', 'mustard', 126, 28, 174, 104); floor('carpettile', 'olive', 306, 28, 134, 104); floor('square', 'slate', 8, 158, 318, 154); floor('planks', 'slate', 326, 158, 114, 154);
  shell(); face(8, 6, 112, 22, wall('pinstripe', 'olive', 'wainscot', 'walnut')); face(126, 6, 174, 22, wall('brick', 'ash')); face(306, 6, 134, 22, wall('floral', 'ash', 'boards', 'walnut'));
  hwall(132, [[8, 44], [86, 104], [224, 124], [382, 58]], wall('subway', 'olive', 'tile', 'ink')); gapV(52, 34, 132, 'square', 'slate'); gapV(190, 34, 132, 'lino', 'mustard'); gapV(348, 34, 132, 'carpettile', 'olive'); vwall(120, 6, 132); vwall(300, 6, 132); vwall(326, 214, 98);
  for (let a = 20; a < 318; a += 8) R(a, 180, 5, 2, '#c8a22a'); TC('WAIT BEHIND LINE', 108, 172, '#d8c070');
  front(170, [30, 100, 250, 344, 392], '#3a4a5a'); lamp(64, 60, 70, .7); lamp(212, 56, 80, .56, '235,240,250'); lamp(372, 58, 72, .72); lamp(80, 220, 96, .68, '235,240,250'); lamp(240, 216, 100, .68, '235,240,250'); lamp(384, 226, 76, .62);
  lockDoor(190, 133, '#c9a24a');
  // departures board
  R(96, 134, 88, 24, '#14161a'); R(96, 134, 88, 1, '#6a7278'); TC('DEPARTURES', 140, 136, '#e8e4d4'); T('FT CORRAN  12:00', 101, 144, '#f0b040'); T('---  CANCELLED', 101, 151, '#c84a3a'); glow.push([101, 144, 60, 5, 'rgba(240,176,64,.35)']); kClock(230, 141); kBoard(246, 139, 70, 16, 'ONE BAG EACH', '#7a2420'); kPoster(8, 137, 40, 19, 'TOUR', '#3a6a8a'); kMap(388, 137, 40, 20, 'land');
  // ticket office
  counter(20, 70, 72, '#4d5e3a', '#c8a878', () => { R(26, 64, 14, 9, '#e8e4d4'); for (let b = 66; b < 72; b += 2) R(28, b, 9, 1, '#8a8478'); R(48, 62, 12, 12, '#3a4046'); R(50, 64, 8, 3, '#8ac08a'); for (let a = 66; a < 86; a += 5) { R(a, 68, 3, 6, '#d8b848'); R(a, 68, 3, 1, '#f4e08a'); } }); site('till', 'Ticket till', 56, 98, 'odds and ends');
  R(18, 9, 60, 17, '#6e4c2e'); for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { R(20 + i * 7, 11 + r * 8, 6, 6, '#2a1c10'); if ((i + r * 3) % 4) R(21 + i * 7, 13 + r * 8, 4, 3, ['#d8d0b8', '#c8b090'][i % 2]); } chair(100, 62); kBin(100, 96); kSheets(20, 104, 60, 20, 6, 14); plaq(90, 14);
  // left-luggage cage: racks of second bags
  const rack = (X, n) => pr(X, 34, 52, 42, 10, () => { R(X, 34, 2, 42, '#6a7278'); R(X + 50, 34, 2, 42, '#4a5056'); for (const y of [46, 60, 74]) { R(X, y, 52, 2, '#8a9298'); R(X, y, 52, 1, '#c8d0d4'); } const C = ['#7a3a32', '#35516e', '#4d5e3a', '#8a6a3a', '#5a4668']; for (let r = 0; r < 3; r++) { let a = X + 3; for (let i = 0; a < X + 40; i++) { const w = 11 + (i + r + n) % 3 * 3; kCase(a, 38 + r * 14 + i % 2, w, 8 - i % 2, C[(i * 2 + r + n) % 5]); a += w + 2; } } });
  rack(132, 0); rack(242, 2); site('lk1', 'Held bags', 158, 86, 'the good stuff', 1); site('lk2', 'Held trunks', 268, 86, 'the good stuff', 1); kBoard(188, 9, 50, 17, 'HELD', '#24303a'); kBags(132, 98, 3); kBags(260, 96, 8);
  // drivers' room
  kLocker(394, 34, 3, '#4d5e3a'); site('card', 'Driver’s locker', 412, 80, 'the cage key'); kTable(312, 62, 44, () => { R(318, 52, 5, 11, '#a8261c'); R(318, 52, 5, 2, '#c8ced2'); R(330, 58, 11, 5, '#35516e'); R(330, 62, 13, 2, '#1a2a44'); R(346, 56, 7, 8, '#e8e4d4'); R(347, 59, 5, 2, '#a8261c'); }, '#7a5636'); chair(322, 76); site('table', 'Break table', 344, 90, 'food and water');
  kBoard(312, 9, 46, 17, 'ROSTER', '#24303a'); kHooks(362, 9, 30, ['#35516e', '#8a3a2e']); vend(420, 92, '#35516e'); site('vend', 'Snack machine', 420, 126, 'food and water'); kCouch(310, 100, 40, '#4a5a5a');
  // ---- waiting hall
  for (const [x, y] of [[34, 204], [34, 254], [228, 204], [228, 254]]) seats(x, y, 7, y < 230 ? '#2e5a7a' : '#8a6a2a');
  kBags(104, 202, 11); kBags(186, 250, 13); kBags(108, 262, 17); site('bags1', 'Heap of bags', 120, 242, 'whatever people packed'); site('bags2', 'Duffels', 202, 290, 'whatever people packed');
  kCase(152, 228, 14, 9, '#7a3a32'); kCase(276, 236, 12, 8, '#4d5e3a'); R(162, 240, 8, 4, '#8a3a5a'); R(170, 242, 5, 3, '#d8d4c4'); kLitter(40, 224, 260, 24, 9, 641); kSheets(60, 288, 90, 16, 6, 15); kBin(304, 162); plant(10, 170, 1); plant(308, 284, 1);
  // ---- baggage room
  shelfUnit(378, 168, 54, 36, 651, [(a, y) => (kCase(a, y - 8, 12, 8, '#7a3a32'), 14), (a, y) => (kCase(a, y - 7, 10, 7, '#35516e'), 12), (a, y) => (kCase(a, y - 9, 13, 9, '#8a6a3a'), 15)], '#6a5a42'); site('shelf', 'Baggage shelves', 404, 216, 'whatever people packed');
  pr(344, 244, 54, 36, 14, () => { R(344, 270, 54, 4, '#c8982a'); R(344, 270, 54, 1, '#f0d060'); R(346, 248, 2, 22, '#c8ced2'); for (const a of [350, 386]) { R(a, 274, 7, 6, '#1c1c1f'); R(a + 2, 276, 3, 2, '#8a9298'); } kCase(350, 258, 22, 12, '#5a4668'); kCase(374, 260, 20, 10, '#4d5e3a'); kCase(356, 248, 16, 10, '#8a6a3a'); }); site('cart', 'Luggage cart', 370, 292, 'whatever people packed');
  kBags(402, 278, 19); kBoard(342, 139, 6, 16, '', '#24303a'); kRail(330, 162, 36);
  places.push(['Ticket office', 8, 28, 112, 104], ['Left luggage', 126, 28, 174, 104], ['Drivers’ room', 306, 28, 134, 104], ['Waiting hall', 8, 158, 316, 110], ['Baggage room', 332, 158, 108, 154], ['Way out', 158, 288, 56, 30]);
  return done(); } };
