// Millbrook, Pawn shop: back storage and the gun vault behind, a repair bench in the nook between them, the showroom in front. Walnut, wine and brass.
globalThis.BUILDING = {
  id: 'millpawn', W: 448, H: 320, floors: ['mp0'], from: { mp0: [344, 296] }, wear: .7,
  say: { mp0: { 'Back storage': 'Every box has a ticket. Every ticket has a date.', 'Repair bench': 'A watch in pieces, laid out in order.', 'Gun vault': 'People pawn things when money gets tight. Some never came back for them.', 'Showroom': 'Wedding rings, by the tray.', 'Way out': 'The bell over the door still works. Mind it.' } },
  draw(fl) {
/*KIT*/
  floor('slab', 'ash', 8, 28, 168, 104); floor('herringbone', 'rust', 182, 28, 86, 104); floor('plate', 'sand', 274, 28, 166, 104); floor('carpet', 'walnut', 8, 158, 432, 154);
  shell(); face(8, 6, 168, 22, wall('plaster', 'sand', 'boards', 'walnut')); face(182, 6, 86, 22, wall('brick', 'rose', 'boards', 'walnut')); face(274, 6, 166, 22, wall('block', 'olive', 'hazard', 'mustard'));
  hwall(132, [[8, 100], [142, 40], [262, 68], [364, 76]], wall('damask', 'wine', 'boards', 'walnut')); gapV(108, 34, 132, 'carpet', 'walnut'); gapV(330, 34, 132, 'carpet', 'walnut'); gapV(182, 80, 132, 'herringbone', 'rust'); vwall(176, 6, 132); vwall(268, 6, 132);
  cap(8, 312, 316, 8); cap(364, 312, 76, 8); shopDoor(324, 308); lamp(344, 300, 70, .8, '255,214,150'); doors.push(['out', 328, 304, 32, 12]); for (const X of [40, 110, 200, 270, 392]) winF(X, 30);
  rug(320, 289, 48, 14, '#4a1f28', '#c9a24a');
  lamp(92, 60, 80, .72); lamp(222, 50, 60, .85); lamp(354, 58, 74, .62, '235,240,250'); lamp(90, 210, 90, .7); lamp(230, 220, 96, .72); lamp(360, 200, 84, .7);
  lockDoor(330, 133, '#c9a24a');
  const tag = (X, Y) => { R(X, Y, 4, 5, '#e8dcb0'); R(X, Y, 4, 1, '#fff0c8'); R(X + 1, Y + 2, 2, 1, '#8a6a3a'); R(X + 2, Y - 2, 1, 2, '#a83a32'); };
  // ---- the grandfather clock somebody never came back for. The vault key lives in it
  pr(146, 34, 22, 54, 9, () => { const w = '#5a3420'; R(148, 34, 18, 4, lit(w, 1.3)); R(150, 33, 14, 1, lit(w, 1.6)); R(150, 38, 14, 15, w); R(150, 38, 1, 15, lit(w, 1.5)); R(152, 40, 10, 11, '#e8e0c4'); R(152, 40, 10, 1, '#fff6d8'); R(156, 41, 1, 5, '#1a1a1e'); R(156, 45, 4, 1, '#1a1a1e'); for (const [a, b] of [[156, 41], [160, 45], [156, 49], [153, 45]]) R(a, b, 1, 1, '#8a6a22'); R(151, 53, 12, 26, w); R(151, 53, 1, 26, lit(w, 1.45)); R(162, 53, 1, 26, lit(w, .6)); R(154, 56, 6, 20, '#241410'); R(154, 56, 1, 20, '#7a94a0'); R(156, 57, 1, 12, '#c9a24a'); R(154, 69, 5, 5, '#c9a24a'); R(154, 69, 5, 1, '#f4d878'); R(155, 71, 2, 1, '#8a6a22'); R(148, 79, 18, 8, lit(w, 1.15)); R(148, 79, 18, 1, lit(w, 1.6)); R(150, 82, 14, 1, lit(w, .6)); tag(163, 56); });
  site('card', 'Grandfather clock', 157, 98, 'the vault key');
  const lot = [(a, y, n) => { kBox(a, y - 9, 11, 9, ['#a8844e', '#98744a'][n % 2]); tag(a + 3, y - 7); return 12; }, (a, y) => { R(a, y - 7, 12, 7, '#2a2a2e'); R(a, y - 7, 12, 1, '#6a6a70'); R(a + 2, y - 5, 4, 4, '#8a9298'); R(a + 3, y - 4, 2, 2, '#1a1a1e'); R(a + 8, y - 5, 3, 1, '#a8261c'); return 13; }, (a, y, n) => { R(a, y - 8, 9, 8, ['#4a6a8a', '#8a3a2e'][n % 2]); R(a, y - 8, 9, 1, '#d8c890'); R(a + 3, y - 6, 3, 3, '#e8e2cc'); return 10; }];
  shelfUnit(16, 36, 44, 32, 311, lot, '#8a6a42'); shelfUnit(66, 36, 44, 32, 317, lot, '#8a6a42'); site('boxes', 'Ticketed boxes', 62, 78, 'odds and ends');
  kDrum(16, 98, '#6a5a3a'); kStack(48, 104, 3); kTyres(148, 104, 2); kPoster(100, 9, 46, 17, 'NO REFUNDS', '#7a2420');
  // ---- the bench: lamp, loupe, a watch in pieces
  kTable(196, 50, 58, () => { R(200, 42, 3, 12, '#3a5a3a'); R(200, 40, 12, 4, '#4a7a4a'); R(200, 40, 12, 1, '#8ac08a'); R(204, 44, 6, 1, '#fff0b0'); for (const [a, b, k] of [[214, 52, '#c9a24a'], [219, 53, '#c8ced2'], [223, 51, '#c9a24a'], [228, 53, '#8a9298']]) { R(a, b, 3, 3, k); R(a, b, 1, 1, '#ffffff'); } R(234, 50, 7, 6, '#1a1a1e'); R(235, 51, 5, 4, '#6a9ab4'); R(235, 51, 2, 1, '#d8f0f8'); R(244, 53, 8, 1, '#c8ced2'); R(243, 52, 2, 3, '#8a3a2e'); }, '#6e4c2e');
  kHooks(192, 9, 66, ['#8a9298', '#c9a24a', '#6a7278', '#8a3a2e']); site('bench', 'Repair bench', 224, 80, 'parts and scrap'); chair(220, 92);
  // ---- the gun vault
  const gunrack = (X, n) => pr(X, 34, 48, 34, 9, () => { R(X, 34, 48, 32, '#4a3020'); R(X, 34, 48, 1, '#94694a'); R(X + 2, 36, 44, 28, '#1e1612'); for (let i = 0; i < 6; i++) { const a = X + 4 + i * 7; if ((i + n) % 4 === 2) { R(a, 58, 4, 2, '#3a2a1c'); continue; } R(a + 1, 37, 2, 17, '#3a4248'); R(a + 1, 37, 1, 17, '#98a2a8'); R(a + 3, 40, 1, 8, '#22282c'); R(a, 53, 4, 11, '#7a5230'); R(a, 53, 1, 11, '#a87a4e'); R(a + 3, 55, 1, 9, '#4a3018'); } R(X + 2, 50, 44, 2, '#6e4c2e'); R(X + 2, 50, 44, 1, '#b08a58'); R(X, 66, 48, 2, '#2a1c10'); });
  gunrack(282, 0); gunrack(388, 1); site('lk1', 'Gun rack', 306, 78, 'ammunition', 1);
  kSafe(404, 92); site('lk2', 'Shop safe', 394, 118, 'the good stuff', 1);
  const ammo = (X, Y) => { R(X, Y + 2, 14, 8, '#4a5a34'); R(X, Y + 2, 14, 1, '#8a9a5a'); R(X + 1, Y, 12, 3, '#5a6a3e'); R(X + 5, Y - 1, 4, 1, '#8a9298'); R(X + 3, Y + 5, 8, 2, '#d8c890'); R(X + 13, Y + 3, 1, 7, '#2a3420'); };
  kTable(334, 52, 40, () => { ammo(338, 44); ammo(354, 46); }, '#5a6066'); kBoard(340, 9, 34, 16, 'PAWNS', '#24303a');
  // ---- the showroom: glass cases of other people's things
  const trays = (X, n) => () => { for (let i = 0; i < 6; i++) { const a = X + 5 + i * 10; R(a, 192, 8, 6, '#4a1f28'); R(a, 192, 8, 1, '#8a4a54'); if ((i + n) % 5 === 3) continue; const k = (i + n) % 3; if (k === 0) for (const b of [1, 4]) { R(a + b, 194, 2, 2, '#e0c05a'); R(a + b, 194, 1, 1, '#fff0a0'); } else if (k === 1) { R(a + 2, 193, 4, 4, '#c8ced2'); R(a + 3, 194, 2, 2, '#e8e4d4'); R(a + 4, 194, 1, 1, '#1a1a1e'); } else { R(a + 1, 194, 6, 1, '#e0c05a'); R(a + 3, 195, 2, 2, '#4a8ab0'); } } };
  caseG(28, 186, 68, 24, trays(28, 0)); caseG(112, 186, 68, 24, trays(112, 2)); site('rings', 'Jewellery case', 62, 220, 'odds and ends'); site('watches', 'Watch case', 146, 220, 'odds and ends');
  // guitars on the wall between the back rooms
  const guitar = (X, k) => { R(X + 3, 138, 2, 9, '#8a623c'); R(X + 2, 136, 4, 3, '#2a1c10'); R(X + 1, 146, 6, 4, k); R(X + 2, 149, 4, 2, lit(k, .8)); R(X, 150, 8, 6, k); R(X, 150, 1, 6, lit(k, 1.5)); R(X + 7, 150, 1, 6, lit(k, .6)); R(X + 3, 151, 2, 2, '#1a100a'); R(X + 4, 139, 1, 16, 'rgba(240,240,230,.45)'); };
  ['#a8602e', '#7a2430', '#c89a4a'].forEach((k, i) => guitar(34 + i * 16, k)); kClock(160, 141); kNote(268, 139, 14, 16, '#2a5a7a'); kBoard(285, 139, 43, 16, 'WE BUY', '#3a2a10', '#f0d47a'); kPoster(372, 137, 34, 19, 'PAWN', '#4a1f28');
  // the loan window: counter and brass bars
  counter(198, 176, 52, '#5a3420', '#c9a878', () => { R(206, 172, 10, 6, '#e8e4d4'); R(208, 174, 6, 1, '#8a8478'); R(232, 171, 9, 7, '#4a5a3a'); R(233, 172, 7, 3, '#8ac08a'); });
  pr(198, 150, 52, 20, 0, () => { R(198, 150, 52, 3, '#c9a24a'); R(198, 150, 52, 1, '#f4d878'); for (let a = 200; a < 250; a += 6) { R(a, 153, 1, 16, '#c9a24a'); R(a + 1, 153, 1, 16, '#6a5220'); } R(214, 153, 20, 8, '#3a2a10'); TC('LOANS', 224, 155, '#f0d47a'); });
  site('window', 'Loan drawer', 224, 210, 'odds and ends');
  // tools and electronics people never bought back
  shelfUnit(28, 246, 64, 30, 331, lot, '#6a5a42'); site('pawned', 'Pawned goods', 60, 288, 'parts and scrap');
  shelfUnit(112, 246, 64, 30, 337, [(a, y) => { R(a, y - 6, 12, 6, '#d8601a'); R(a, y - 6, 12, 1, '#ffa060'); R(a + 3, y - 3, 3, 3, '#2a2a2e'); R(a + 12, y - 5, 3, 1, '#c8ced2'); return 17; }, lot[1]], '#6a5a42'); site('tools', 'Tool shelf', 144, 288, 'parts and scrap');
  kLocker(396, 176, 3, '#6a3a34'); site('lockers', 'Holding lockers', 414, 222, 'anything');
  const tv = (X, Y) => { R(X, Y, 20, 15, '#4a4640'); R(X, Y, 20, 1, '#8a8478'); R(X + 2, Y + 2, 13, 11, '#14202a'); R(X + 3, Y + 3, 4, 1, '#6a8a9a'); R(X + 17, Y + 3, 2, 2, '#c8ced2'); R(X + 17, Y + 8, 2, 2, '#c8ced2'); };
  pr(276, 236, 42, 34, 12, () => { tv(276, 251); tv(298, 253); tv(286, 236); R(276, 266, 42, 4, '#5a3420'); }); kCouch(384, 262, 46, '#6a2a34');
  kLitter(200, 236, 60, 40, 6, 331); kSheets(260, 270, 70, 24, 5, 3); kExt(432, 139);
  places.push(['Back storage', 8, 28, 168, 104], ['Repair bench', 182, 28, 86, 104], ['Gun vault', 274, 28, 166, 104], ['Showroom', 8, 158, 432, 100], ['Way out', 320, 288, 48, 30]);
  return done(); } };
