// Pier 9 warehouse: the foreman's office and the night crew's room down the left, the bonded cage top right, the loading bay with its containers.
globalThis.BUILDING = {
  id: 'port', W: 448, H: 320, floors: ['pr0'], from: { pr0: [224, 292] }, wear: 1.1,
  say: { pr0: { 'Office': 'Manifests, stacked by date. The dates stop.', 'Break room': 'Night shift. Somebody still owes for coffee.', 'Bonded cage': 'Held for customs. Customs isn’t coming.', 'Loading bay': 'Container 4471. Forty thousand pairs of shoes.', 'Way out': 'The forklift never made it to the door.' } },
  draw(fl) {
/*KIT*/
  floor('slab', 'ash', 142, 28, 298, 284); floor('basket', 'rust', 8, 28, 128, 122); floor('lino', 'slate', 8, 176, 128, 136); floor('grate', 'ink', 312, 28, 128, 100);
  // painted lanes on the bay floor
  for (const X of [160, 424]) for (let y = 160; y < 304; y += 3) { R(X, y, 3, 2, '#c9a22a'); if (y % 12 < 3) R(X, y, 3, 1, '#e8c85a'); }
  for (let X = 163; X < 424; X += 9) R(X, 160, 6, 2, '#c9a22a');
  for (let X = 196; X < 252; X += 8) for (let i = 0; i < 4; i++) R(X + i, 299 - i, 3, 1, '#c9a22a');
  shell(); face(8, 6, 128, 22, wall('pinstripe', 'slate', 'wainscot', 'rust')); face(142, 6, 164, 22, wall('corrugated', 'rust', 'hazard', 'rust')); face(312, 6, 128, 22, wall('block', 'ink', 'hazard', 'mustard'));
  vwall(136, 6, 66); vwall(136, 108, 118); vwall(136, 262, 50); gapH(136, 72, 36, 'basket', 'rust'); gapH(136, 226, 36, 'lino', 'slate');
  hwall(150, [[8, 128]], wall('paint', 'mustard', 'band', 'rust'));
  vwall(306, 6, 148); hwall(128, [[312, 40], [386, 54]], wall('brick', 'slate')); gapV(352, 34, 128, 'slab', 'ash');
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]);
  winF(60, 30); winF(150, 30); winF(290, 30); winF(380, 30);
  lockDoor(352, 129, '#c98a3c');
  strip(190, 29, 1); strip(262, 29, 0); strip(362, 29, 0); lamp(70, 80, 60, .6, '255,205,130'); lamp(72, 220, 56, .55, '255,190,100'); lamp(300, 230, 80, .5, '215,232,240');

  const RU = '#8a4a2e', NV = '#2e4a66', OL = '#5a6a3a', MU = '#c8982a';
  // ---- small goods
  const shoe = (X, Y, k, f) => { R(X + 1, Y + 4, 7, 1, 'rgba(0,0,0,.3)'); R(X + (f ? 4 : 1), Y, 3, 3, k); R(X, Y + 2, 8, 2, k); R(X + (f ? 4 : 1), Y, 3, 1, lit(k, 1.5)); R(X, Y + 2, 8, 1, lit(k, 1.2)); R(X, Y + 4, 8, 1, '#d8d4c4'); R(X + (f ? 2 : 4), Y + 2, 2, 1, '#e8e4d4'); };
  const SH = ['#a83a32', '#2e4a66', '#3a3430', '#c8982a', '#d8d4c4', '#4a6a4a', '#8a5a3a'];
  const sbox = (X, Y, i) => { const k = ['#b8915a', '#a8844e', '#c8a46a'][i % 3]; R(X, Y, 11, 7, k); R(X, Y, 11, 2, lit(k, 1.25)); R(X, Y, 11, 1, lit(k, 1.45)); R(X + 10, Y + 1, 1, 6, lit(k, .65)); R(X + 3, Y + 3, 5, 3, '#e8e4d4'); R(X + 4, Y + 4, 3, 1, SH[i % 7]); R(X, Y + 7, 11, 1, 'rgba(0,0,0,.35)'); };
  // ---- the containers: ribbed steel, corner blocks, a number, doors at one end
  const box40 = (X, Y, w, k, no, split) => pr(X, Y, w, 46, 18, () => { R(X, Y, w, 8, lit(k, 1.2)); R(X, Y, w, 1, lit(k, 1.55)); for (let a = 4; a < w - 4; a += 8) R(X + a, Y + 2, 5, 4, lit(k, 1.05));
    R(X, Y + 8, w, 36, k); for (let a = 3; a < w - 24; a += 5) { R(X + a, Y + 11, 2, 29, lit(k, 1.28)); R(X + a + 2, Y + 11, 1, 29, lit(k, .66)); }
    R(X, Y + 8, w, 2, lit(k, .6)); R(X, Y + 41, w, 3, lit(k, .55)); R(X, Y + 8, 1, 36, lit(k, 1.4)); R(X + w - 1, Y + 8, 1, 36, lit(k, .5));
    R(X + w - 22, Y + 10, 21, 30, lit(k, .9)); R(X + w - 12, Y + 10, 1, 30, lit(k, .45)); for (const a of [18, 15, 8, 5]) { R(X + w - a, Y + 11, 1, 28, '#98a2a8'); R(X + w - a - 1, Y + 26, 3, 2, '#c8ced2'); }
    for (const [a, b] of [[0, 0], [w - 4, 0], [0, 42], [w - 4, 42]]) { R(X + a, Y + b, 4, 3, '#5a6066'); R(X + a + 1, Y + b + 1, 2, 1, '#1a1c1e'); }
    R(X + 8, Y + 15, 26, 9, '#d8d4c4'); TC(no, X + 21, Y + 17, '#22282e'); R(X + 8, Y + 27, 14, 2, '#d8d4c4'); R(X + 8, Y + 30, 9, 1, '#d8d4c4');
    for (let i = 0; i < w / 9; i++) { const a = 3 + (H2(i, X, 371) * (w - 8) | 0), l = 3 + (H2(i, Y, 372) * 12 | 0); R(X + a, Y + 40 - l, 1, l, 'rgba(120,60,30,.55)'); }
    if (split) { R(X + 40, Y + 10, 36, 34, '#17140f'); for (let i = 0; i < 12; i++) { R(X + 39 + (i % 3 === 0), Y + 10 + i * 3, 2, 3, lit(k, 1.3)); R(X + 75 - (i % 4 === 1), Y + 10 + i * 3, 2, 3, lit(k, .6)); } for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) if ((r + c * 2) % 5 > 0 || r > 1) sbox(X + 42 + c * 11, Y + 12 + r * 8, r * 3 + c); } });
  box40(188, 62, 108, RU, '4471', 1); box40(316, 176, 100, NV, '2086', 0);
  // what spilled out of 4471
  for (let i = 0; i < 34; i++) { const X = 214 + (H2(i, 1, 373) * 76 | 0), Y = 108 + (H2(i, 2, 373) * H2(i, 3, 373) * 46 | 0); shoe(X, Y, SH[i % 7], H2(i, 4, 373) > .5); }
  for (const [X, Y, i] of [[226, 112, 1], [240, 108, 2], [262, 114, 0]]) sbox(X, Y, i);
  site('shoes', 'Split container', 248, 116, 'whatever was shipped');
  // ---- rations off a split pallet
  const pallet = (X, Y, w) => { for (let a = 0; a < w; a += 9) { R(X + a, Y, 8, 3, '#a8844e'); R(X + a, Y, 8, 1, '#c8a46a'); } R(X, Y + 3, w, 2, '#6e4c2e'); for (let a = 0; a < w - 3; a += (w - 4) / 2 | 0) R(X + a, Y + 5, 4, 3, '#5a3c24'); };
  const ration = (X, Y, i) => { const k = ['#8a7a4a', '#6a6a4a', '#9a8850'][i % 3]; R(X, Y, 13, 10, k); R(X, Y, 13, 3, lit(k, 1.22)); R(X, Y, 13, 1, lit(k, 1.45)); R(X + 12, Y + 1, 1, 9, lit(k, .62)); R(X + 2, Y + 4, 9, 4, '#d8d4c4'); TC('MRE', X + 7, Y + 4, '#3a2a18'); R(X + 6, Y, 2, 3, '#c8a22a'); };
  pr(178, 200, 46, 40, 16, () => { pallet(179, 232, 44); for (const [a, b, i] of [[0, 22, 0], [14, 22, 1], [28, 22, 2], [3, 12, 1], [17, 12, 2], [31, 13, 0], [9, 2, 2], [23, 3, 0]]) ration(179 + a, 200 + b, i); });
  site('rations', 'Ration pallet', 200, 244, 'food');
  for (const [X, Y] of [[226, 236], [234, 228], [170, 246]]) { R(X, Y, 8, 6, '#8a7a4a'); R(X, Y, 8, 1, '#b8a870'); R(X + 2, Y + 2, 4, 2, '#d8d4c4'); }
  // ---- the forklift, stopped mid-lift
  pr(250, 224, 46, 42, 16, () => { R(252, 226, 2, 26, '#3a3e42'); R(272, 226, 2, 26, '#3a3e42'); R(252, 226, 22, 3, '#4a4e52'); R(252, 226, 22, 1, '#8a9298'); R(256, 242, 8, 10, '#1c1c20'); R(256, 242, 8, 2, '#4a4a52'); R(250, 250, 28, 12, MU); R(250, 250, 28, 2, '#f0c850'); R(250, 251, 1, 11, '#e0b440'); R(277, 251, 1, 11, '#7a5a14'); for (let a = 252; a < 264; a += 3) R(a, 254, 2, 1, '#7a5a14'); R(266, 253, 9, 6, '#3a3e42'); R(267, 254, 7, 1, '#8a9298'); for (const a of [252, 268]) { R(a, 258, 9, 8, '#17171a'); R(a + 2, 260, 5, 4, '#5a5e62'); R(a + 3, 261, 3, 1, '#aab2b6'); } R(278, 228, 3, 36, '#5a6066'); R(278, 228, 1, 36, '#aab2b6'); R(284, 228, 3, 36, '#4a5056'); R(281, 252, 3, 2, '#c8ced2'); R(281, 262, 15, 2, '#8a9298'); R(281, 262, 15, 1, '#d8dee2'); R(283, 250, 11, 12, '#b8915a'); R(283, 250, 11, 3, '#c8a46a'); R(287, 250, 3, 12, '#d8c890'); R(263, 222 + 4, 4, 3, '#e86a2a'); });
  // ---- racking along the back wall of the bay
  const goods = [(a, y, n) => carton(a, y, ['#a8844e', '#b89460', '#98744a'][n % 3], 9, 8), (a, y, n) => carton(a, y, '#c8a46a', 6, 6), (a, y, n) => can(a, y, ['#3a5a7a', '#8a3a2a', '#5a6a3a'][n % 3])];
  shelfUnit(146, 34, 38, 34, 201, goods, '#c8742a'); site('racks', 'Pallet racking', 165, 76, 'odds and ends');
  kBoard(206, 9, 38, 13, 'BAY 9', '#22282e'); kClock(250, 10); kExt(294, 10); kNote(264, 9, 11, 15, '#c98a3c');
  // the empty brackets where the boat hook hung
  for (const X of [278, 286]) { R(X, 13, 2, 6, '#c8ced2'); R(X, 18, 4, 1, '#8a9298'); } R(274, 21, 22, 1, 'rgba(40,20,10,.35)');
  // workbench and drums
  kTable(146, 144 - 30, 34, () => { R(150, 109, 9, 6, '#a8261c'); R(150, 109, 9, 1, '#e86a5a'); R(153, 107, 3, 2, '#3a3e42'); R(162, 114, 12, 2, '#aab2b6'); R(162, 113, 3, 4, '#8a9298'); R(170, 107, 7, 6, '#5a6a7a'); R(171, 108, 5, 1, '#a8c8d0'); R(165, 118, 2, 2, '#c9a24a'); R(160, 119, 2, 2, '#c9a24a'); });
  site('bench', 'Repair bench', 163, 140, 'scrap');
  kDrum(146, 262, NV); kDrum(160, 270, RU); kBarrel(146, 284, '#6a4a30'); kStack(400, 262, 3); kStack(372, 276, 9); crate(358, 290, 16, 12, '#6a5a32'); crate(404, 236, 16, 12, '#6a5a32'); crate(414, 248, 14, 11, '#4d5a34');
  crate(180, 282, 18, 13, '#7a5a32');
  // coiled strap, rope, pallets lying, litter
  for (const [X, Y] of [[300, 278], [318, 286]]) pallet(X, Y, 26); pallet(394, 150, 26); pallet(232, 176, 26); pallet(236, 172, 22);
  for (const [X, Y] of [[190, 170], [300, 120]]) { for (let r = 9; r > 2; r -= 2) for (let a = 0; a < 40; a++) R(Math.round(X + Math.cos(a / 6.37) * r), Math.round(Y + Math.sin(a / 6.37) * r * .55), 1, 1, r % 4 === 1 ? '#c8a878' : '#8a6a42'); }
  kStack(384, 126 + 20, 11); crate(408, 176 - 24, 16, 12, '#4d5a34'); kTyres(330, 264, 2);
  pr(330, 144, 16, 30, 8, () => { R(331, 144, 2, 24, '#a8261c'); R(343, 144, 2, 24, '#a8261c'); R(331, 144, 1, 24, '#e8786a'); for (let y = 150; y < 166; y += 7) R(333, y, 10, 2, '#c8ced2'); R(330, 167, 17, 2, '#8a9298'); R(330, 169, 5, 5, '#17171a'); R(342, 169, 5, 5, '#17171a'); R(332, 171, 1, 1, '#aab2b6'); R(344, 171, 1, 1, '#aab2b6'); });
  drag(276, 270, 214, 296); kLitter(172, 168, 120, 36, 9, 381, [MU, NV, RU]); kLitter(300, 240, 80, 30, 6, 383, [MU, NV, OL]); kSheets(150, 180, 140, 60, 8, 385); paper(300, 140, 100, 20, 7, 61);
  sgn('PIER 9', 250, 142, '#22282e', '#e8c85a');
  // bay walls
  kFrame(313, 133, 37, 15, '#8a9298'); R(315, 135, 33, 11, '#c8982a'); TC('NO FIRE', 332, 138, '#22282e');
  kRail(392, 134, 44); for (let i = 0; i < 4; i++) { const X = 395 + i * 10; if (i === 2) continue; R(X + 2, 136, 1, 2, '#c8ced2'); R(X, 138, 7, 10, i % 2 ? '#e86a2a' : '#c8d22a'); R(X, 138, 7, 1, '#f8f0a0'); R(X + 3, 138, 1, 10, '#7a5a14'); R(X, 144, 7, 2, '#d8dee2'); }
  // ---- the office
  counter(30, 84, 56, '#6a3e2a', '#a8744a', () => { pc(36, 83, 0); paper(50, 76, 16, 6, 6, 63); R(68, 77, 10, 8, '#e8e4d4'); R(69, 79, 7, 1, '#6a6458'); R(69, 81, 5, 1, '#6a6458'); R(80, 76, 4, 6, '#d8d4c4'); R(80, 76, 4, 1, '#f0ece0'); R(81, 77, 2, 1, '#3a1c0e'); R(52, 84, 9, 2, '#c9a24a'); });
  site('desk', 'Foreman’s desk', 58, 110, 'what he kept'); chair(56, 56, '#6a3e2a');
  cab(100, 36, 28, 38, '#5a626a', () => { for (let i = 0; i < 4; i++) { const y = 39 + i * 8; R(102, y, 24, 7, '#6a727a'); R(102, y, 24, 1, '#aab4ba'); R(102, y + 6, 24, 1, '#3a4248'); R(110, y + 3, 8, 2, '#c8ced2'); R(104, y + 2, 4, 3, '#ded8c4'); } R(122, 63, 3, 4, '#8a5028'); });
  site('files', 'Filing cabinet', 114, 86, 'odds and ends');
  plant(14, 36, 1); kStack(12, 116, 5); kBin(116, 118, '#5a626a'); kMat(42, 120, 48, 18, '#6a3e2a'); kSheets(30, 100, 90, 40, 9, 387);
  kMap(14, 8, 42, 18, 'sea'); kCork(62, 8, 38, 18, 3); kClock(108, 10); kKeys(122, 12, 2);
  // ---- the night crew's room
  kLocker(16, 184, 4, '#4a6478', 2); site('lockers', 'Night lockers', 40, 228, 'what people left');
  vend(108, 186, '#a8442e'); site('vend', 'Vending machine', 115, 220, 'snacks');
  kTable(40, 250, 40, () => { R(44, 246, 6, 7, '#e8e4d4'); R(45, 248, 4, 1, '#6a4a30'); R(54, 251, 12, 4, '#d8d4c4'); for (let i = 0; i < 4; i++) { R(55 + i * 3, 252, 2, 2, ['#a83a32', '#e8e4d4'][i % 2]); } R(68, 247, 6, 6, '#3a5a7a'); R(69, 246, 4, 1, '#aab2b6'); }, '#7a5a3a'); chair(30, 254); chair(84, 254); chair(56, 270);
  kKeys(96, 160, 3); sgn('NIGHT CREW', 46, 159, '#22282e', '#e8c85a'); kNote(78, 159, 11, 14, '#a83a32'); kFrame(120, 159, 12, 14, '#8a623c'); R(122, 161, 8, 10, '#8aaab4'); R(123, 163, 1, 5, '#d8f0f4');
  site('card', 'Key hooks', 105, 186, 'the cage key');
  kCot(14, 272, '#3a5a6a', 1); kBin(120, 290); crate(44, 296, 16, 11, '#6a5a32'); kLitter(40, 232, 80, 14, 5, 389, [MU, RU, NV]);
  // ---- the bonded cage
  shelfUnit(316, 34, 34, 32, 203, goods); shelfUnit(402, 34, 34, 32, 205, goods); site('lk1', 'Seized goods', 334, 80, 'the good stuff', 1); site('lk2', 'Seized goods', 418, 80, 'the good stuff', 1);
  kSafe(366, 36); crate(356, 68, 18, 13, '#7a5a32'); crate(376, 74, 18, 13, '#4d5a34'); crate(362, 84, 16, 12, '#8a6a3a'); kBarrel(318, 92, '#7a3a2a'); kDrum(420, 90, OL);
  for (let X = 314; X < 438; X += 6) for (let y = 104; y < 122; y++) if ((y % 6) === (X / 6 | 0) % 6 || (y % 6) === 5 - (X / 6 | 0) % 6) R(X + y % 6, y, 1, 1, '#8a9298');
  sgn('BONDED', 376, 12, '#10141a', '#e8c85a'); kNote(322, 10, 10, 15, '#c98a3c'); kNote(424, 10, 10, 15, '#a83a32');
  places.push(['Office', 8, 28, 128, 122], ['Break room', 8, 176, 128, 136], ['Bonded cage', 312, 28, 128, 100], ['Loading bay', 142, 150, 298, 120], ['Way out', 200, 284, 48, 30]);
  return done(); } };
