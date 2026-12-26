// Freight yard: the split boxcar and the sealed one (locked) across the back; the dispatcher's office, the platform and the locomotive in front.
globalThis.BUILDING = {
  id: 'freight', W: 448, H: 320, floors: ['fy0'], from: { fy0: [224, 292] },
  say: { fy0: { 'Split boxcar': 'Tins all down one side.', 'Sealed boxcar': 'The seal was never cut.', 'Dispatch office': 'The board still shows a train due.', 'Platform': 'Loaded, weighed, never sent.', 'Engine bay': 'The engine is cold. The cab door is open.', 'Way out': 'Rails tick as they cool.' } },
  wear: 1.2,
  draw(fl) {
/*KIT*/
  floor('planks', 'wine', 8, 28, 258, 104); floor('planks', 'bone', 272, 28, 168, 104);
  floor('concrete', 'oak', 8, 158, 432, 154); floor('lino', 'denim', 8, 158, 128, 154); floor('dirt', 'slate', 304, 158, 136, 154);
  shell(); face(8, 6, 258, 22, wall('corrugated', 'rust')); face(272, 6, 168, 22, wall('corrugated', 'olive'));
  vwall(266, 6, 132);
  hwall(132, [[8, 110], [152, 184], [370, 70]], wall('shiplap', 'ash'), '#3a3a3a'); gapV(118, 34, 132, 'planks', 'wine'); gapV(336, 34, 132, 'planks', 'bone');
  vwall(136, 158, 40); vwall(136, 250, 62);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#3a2a20'); for (let a = 207; a < 242; a += 6) R(a, 310, 2, 10, '#8a623c'); lamp(224, 300, 62, .75, '255,225,190'); doors.push(['out', 208, 304, 32, 12]);
  winF(30, 34); winF(150, 30); winF(270, 26); winF(396, 30);
  lockDoor(336, 133, '#c8862a');
  lamp(70, 66, 54, .45, '255,190,100'); lamp(204, 72, 60, .5, '255,205,130'); lamp(354, 70, 62, .45, '255,190,100'); lamp(68, 232, 62, .6, '255,205,130'); lamp(222, 224, 80, .5, '235,240,250'); lamp(372, 236, 66, .5, '255,160,80');
  strip(60, 29, 0); strip(220, 29, 0);
  const tins = (a, y, n) => can(a, y, ['#3a5a8a', '#3a5a8a', '#c8982a'][n % 3]), bots = (a, y) => { bottle(a, y, '#4a86b4'); return 4; };
  // ---- the split boxcar: the torn side, the tuna
  for (let y = 28; y < 74; y += 2) { const w = 6 + (y * 7 % 9); R(150 - w / 2 | 0, y, w, 2, '#10151a'); R(150 - (w / 2 | 0) - 2, y, 2, 2, '#b86a3a'); R(150 + (w / 2 | 0), y, 2, 2, '#7a3a20'); }
  const tuna = (x, y) => { R(x, y, 7, 4, '#8a9298'); R(x, y, 7, 1, '#d8dee2'); R(x + 1, y + 1, 5, 2, '#3a5a8a'); R(x + 3, y + 1, 1, 2, '#e8e4d4'); };
  for (let i = 0; i < 46; i++) tuna(128 + (i * 29 % 54), 74 + (i * 17 % 30));
  site('tuna', 'Spilled tins', 156, 112, 'tinned fish');
  kStack(14, 36, 31); kStack(48, 36, 33); crate(16, 74, 22, 15, '#8a6a42'); crate(40, 80, 18, 13, '#a8844e'); site('pallet', 'Broken pallet', 46, 108, 'whatever fell out');
  kStack(186, 36, 35); crate(228, 40, 26, 18, '#6e4c2e'); crate(232, 62, 22, 14, '#8a6a42'); site('crates', 'Stencilled crates', 236, 90, 'freight'); kDrum(248, 100, '#3a5a7a');
  // ---- the sealed boxcar
  shelfUnit(278, 34, 52, 34, 271, [tins, tins, tins], '#6e4c2e'); shelfUnit(384, 34, 52, 34, 273, [bots, bots, bots], '#6e4c2e'); site('lk1', 'Food pallets', 302, 84, 'sealed food', 1); site('lk2', 'Water pallets', 410, 84, 'water', 1);
  sack(282, 104); sack(294, 110); sack(286, 117); crate(404, 106, 24, 16, '#8a6a42'); kBarrel(382, 102, '#8a623c'); paper(330, 50, 40, 20, 3, 91);
  // ---- the dispatcher's office
  kBoard(16, 163, 50, 20, 'DUE 6:15', '#1a2a22'); kClock(76, 165);
  counter(20, 208, 66, '#4a5a68', '#8a623c', () => { R(28, 198, 16, 10, '#e8e4d4'); R(30, 200, 12, 1, '#8a7a5a'); R(30, 203, 10, 1, '#8a7a5a'); R(52, 194, 14, 13, '#2a2c2e'); R(54, 196, 10, 4, '#8affa8'); R(58, 190, 1, 5, '#8a9298'); R(72, 201, 8, 6, '#a83a32'); });
  site('desk', 'Dispatch desk', 52, 234, 'papers and drawers'); chair(46, 244, '#3a4a5a'); kLocker(96, 164, 2, '#4a6a7a', 1); site('lockers', 'Crew lockers', 112, 214, 'coats and lunches');
  kFridge(14, 262, '#d8d4c4'); site('fridge', 'Crew fridge', 26, 306, 'drink'); kTable(56, 280, 42, () => { R(62, 273, 8, 6, '#e8e4d4'); R(76, 271, 5, 8, '#3a7a4a'); R(86, 275, 8, 4, '#c8982a'); }); chair(68, 298, '#7a3a32'); kCork(104, 270, 24, 20, 5);
  // ---- the platform: the scale, the hand truck, what was waiting to go
  for (let X = 140; X < 304; X += 8) { R(X, 160, 5, 4, '#d9b02a'); R(X + 5, 160, 3, 4, '#2a2a2a'); }
  pr(152, 170, 50, 36, 8, () => { R(154, 190, 46, 14, '#5a6066'); R(154, 190, 46, 2, '#a8b0b6'); R(158, 193, 38, 8, '#3a4046'); R(196, 172, 3, 20, '#8a9298'); R(188, 170, 18, 10, '#e8e4d4'); R(196, 172, 1, 6, '#a83a32'); });
  site('scale', 'Freight scale', 176, 218, 'a parcel left on it'); kStack(262, 182, 37); crate(244, 196, 18, 13, '#a8844e'); site('parcels', 'Waiting parcels', 262, 224, 'other people’s post');
  pr(270, 262, 24, 34, 8, () => { R(274, 264, 2, 28, '#c8ced2'); R(288, 264, 2, 28, '#c8ced2'); R(274, 264, 16, 2, '#8a9298'); kBox(275, 278, 14, 11); R(272, 291, 5, 5, '#17171a'); R(287, 291, 5, 5, '#17171a'); }); kDrum(164, 278, '#a83a32'); kDrum(182, 286, '#3a5a7a'); paper(150, 236, 120, 40, 8, 93); drag(190, 266, 250, 250);
  // ---- the locomotive and the bench
  for (const y of [236, 262]) { R(304, y, 136, 3, '#9aa4aa'); R(304, y + 3, 136, 1, '#4a5258'); } for (let X = 308; X < 440; X += 10) R(X, 232, 4, 38, '#5a3a24');
  pr(318, 196, 116, 70, 22, () => { R(322, 262, 112, 5, 'rgba(0,0,0,.35)'); R(320, 214, 76, 42, '#2e5a44'); R(320, 214, 76, 3, '#6a9a80'); R(320, 236, 76, 5, '#d9b02a'); for (let a = 326; a < 388; a += 8) R(a, 220, 4, 12, '#1a3a2a');
    R(396, 200, 34, 56, '#2e5a44'); R(394, 198, 38, 4, '#17171a'); R(402, 206, 22, 16, '#2a3a44'); R(404, 208, 4, 12, '#8ab8c8'); R(412, 228, 1, 24, '#17171a'); R(416, 240, 4, 2, '#c8ced2'); R(322, 208, 8, 8, '#f0d47a'); R(344, 204, 8, 11, '#17171a');
    for (const a of [326, 348, 392, 414]) { R(a, 252, 16, 14, '#17171a'); R(a + 4, 256, 8, 6, '#6a7278'); } });
  site('card', 'Locomotive cab', 414, 278, 'something on the seat');
  counter(312, 184, 54, '#5a6066', '#8a623c', () => { R(318, 172, 16, 9, '#a83a32'); R(318, 172, 16, 2, '#e8786a'); R(340, 177, 16, 2, '#c8ced2'); R(358, 170, 6, 12, '#8a9298'); }); site('bench', 'Repair bench', 334, 206, 'tools and scrap'); kRail(372, 165, 56); kHooks(374, 168, 50, ['#c8702e', '#8a9298', '#d9b02a']);
  kTyres(420, 292, 2); crate(312, 290, 20, 14, '#4d5a34'); site('coal', 'Spares crate', 336, 306, 'scrap iron');
  places.push(['Split boxcar', 8, 28, 258, 104], ['Sealed boxcar', 272, 28, 168, 104], ['Dispatch office', 8, 158, 128, 154], ['Platform', 142, 158, 160, 130], ['Engine bay', 306, 158, 134, 154], ['Way out', 200, 288, 48, 30]);
  return done(); } };
