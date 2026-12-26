// Harbor Master: two floors. Downstairs the counter, chart room and radio room; upstairs the watch room where he kept the light on, his bunk and the signal locker.
globalThis.BUILDING = {
  id: 'harbor', W: 448, H: 320, floors: ['hb0', 'hb1'], from: { hb0: [224, 292], hb1: [224, 74] }, wear: [1, .8],
  say: { hb0: { 'Front counter': 'Mooring fees, paid to the end of the week.', 'Chart room': 'Somebody circled one island, twice.', 'Radio room': 'Still tuned to the boats’ channel.' },
         hb1: { 'Watch room': 'He stayed to keep the light on.', 'His bunk': 'Slept in his coat, facing the window.', 'Signal locker': 'Flares for boats that didn’t call back.' } },
  draw(fl) {
/*KIT*/
  const NV = '#2a3e5a', MU = '#c8982a', WD = '#7a5432', BR = '#c9a24a';
  const win2 = (X, w) => { winF(X, w); };
  const globe = (X, Y) => pr(X, Y, 16, 24, 7, () => { R(X + 6, Y + 17, 4, 5, WD); R(X + 3, Y + 21, 10, 3, '#5a3c24'); R(X + 3, Y, 10, 16, '#4a86a0'); R(X + 1, Y + 3, 14, 10, '#4a86a0'); R(X + 3, Y + 1, 5, 3, '#8ac0d0'); R(X + 5, Y + 4, 6, 5, '#6a9a5a'); R(X + 8, Y + 9, 4, 4, '#7aaa6a'); R(X + 2, Y + 8, 2, 4, '#6a9a5a'); R(X + 13, Y + 4, 2, 8, '#2a5a74'); R(X, Y + 7, 16, 1, BR); R(X + 7, Y - 2, 2, 3, BR); });
  const ring = (X, Y) => { R(X + 3, Y, 8, 14, '#e8e4d4'); R(X, Y + 3, 14, 8, '#e8e4d4'); R(X + 1, Y + 1, 12, 12, '#e8e4d4'); R(X + 4, Y + 4, 6, 6, '#3a3a40'); R(X + 5, Y, 4, 4, '#b8382a'); R(X + 5, Y + 10, 4, 4, '#b8382a'); R(X, Y + 5, 4, 4, '#b8382a'); R(X + 10, Y + 5, 4, 4, '#8a2a1e'); R(X + 3, Y + 1, 2, 1, '#fff'); };
  const anchor = (X, Y) => { R(X + 5, Y, 4, 3, '#8a9298'); R(X + 6, Y + 3, 2, 11, '#6a7278'); R(X + 3, Y + 5, 8, 2, '#8a9298'); R(X, Y + 9, 2, 4, '#6a7278'); R(X + 12, Y + 9, 2, 4, '#4a5258'); R(X + 1, Y + 12, 12, 2, '#6a7278'); R(X + 6, Y + 3, 1, 11, '#aab2b6'); };
  const coil = (X, Y) => { for (let r = 9; r > 2; r -= 2) for (let a = 0; a < 44; a++) R(Math.round(X + Math.cos(a / 7) * r), Math.round(Y + Math.sin(a / 7) * r * .55), 1, 1, r % 4 === 1 ? '#d0b480' : '#8a6a42'); };
  const buoy = (X, Y, k = '#c8482a') => pr(X, Y, 14, 24, 8, () => { R(X + 6, Y, 2, 5, '#8a9298'); R(X + 3, Y + 4, 8, 4, k); R(X + 1, Y + 8, 12, 10, k); R(X + 3, Y + 18, 8, 4, lit(k, .75)); R(X + 1, Y + 11, 12, 4, '#e8e4d4'); R(X + 2, Y + 8, 2, 10, lit(k, 1.4)); R(X + 11, Y + 8, 2, 10, lit(k, .65)); R(X + 2, Y + 22, 10, 2, '#3a2a18'); });
  const binos = (X, Y) => { R(X, Y, 4, 6, '#1c1c20'); R(X + 5, Y, 4, 6, '#1c1c20'); R(X + 4, Y + 1, 1, 2, '#5a5a62'); R(X, Y, 4, 1, '#6a6a72'); R(X + 5, Y, 4, 1, '#6a6a72'); R(X + 1, Y + 5, 2, 1, '#8ab8c8'); R(X + 6, Y + 5, 2, 1, '#8ab8c8'); };
  const logbook = (X, Y) => { R(X, Y, 18, 9, '#6a2a22'); R(X + 1, Y + 1, 8, 7, '#e8e4d4'); R(X + 9, Y + 1, 8, 7, '#dcd8c4'); R(X + 9, Y, 1, 9, '#3a140e'); for (let r = 0; r < 3; r++) { R(X + 2, Y + 2 + r * 2, 6, 1, '#4a4a5a'); R(X + 10, Y + 2 + r * 2, r ? 2 : 6, 1, '#4a4a5a'); } R(X + 16, Y + 8, 7, 1, BR); };
  const chartT = (X, Y, w) => kTable(X, Y, w, () => { R(X + 3, Y - 3, w - 12, 11, '#c8dce0'); R(X + 3, Y - 3, w - 12, 1, '#e8f4f4'); for (let a = 5; a < w - 14; a += 3) R(X + a, Y - 2 + Math.round(2 + 2 * Math.sin(a / 5)), 3, 1, '#8a7a4a'); R(X + w / 2, Y + 3, 6, 4, '#c8b882'); R(X + w / 2 - 2, Y + 1, 10, 1, '#a8261c'); R(X + w / 2 - 2, Y + 7, 10, 1, '#a8261c'); R(X + w / 2 - 3, Y + 2, 1, 5, '#a8261c'); R(X + w / 2 + 8, Y + 2, 1, 5, '#a8261c'); R(X + 8, Y + 4, 9, 1, BR); R(X + 12, Y - 1, 1, 7, '#c8ced2'); R(X + w - 8, Y - 2, 5, 8, '#e8dcc0'); R(X + w - 8, Y - 2, 5, 1, '#fff'); });
  const drawers = (X, Y) => cab(X, Y, 42, 30, WD, () => { for (let i = 0; i < 3; i++) { const y = Y + 3 + i * 8; R(X + 2, y, 38, 7, '#8a623c'); R(X + 2, y, 38, 1, '#c09a70'); R(X + 2, y + 6, 38, 1, '#4a3018'); R(X + 9, y + 3, 5, 2, BR); R(X + 28, y + 3, 5, 2, BR); R(X + 18, y + 2, 6, 3, '#e8e4d4'); } for (let i = 0; i < 4; i++) { R(X + 4 + i * 9, Y - 1, 8, 3, i % 2 ? '#e8dcc0' : '#c8dce0'); R(X + 4 + i * 9, Y - 1, 2, 3, '#a89870'); } });

  if (fl === 0) {
    floor('star', 'sand', 8, 28, 170, 122); floor('carpettile', 'ink', 272, 28, 168, 122); floor('slab', 'steel', 184, 28, 82, 122); floor('planks', 'denim', 8, 176, 432, 136);
    shell(); face(8, 6, 170, 22, wall('stripe', 'denim', 'wainscot', 'walnut')); face(184, 6, 20, 22, wall('paint', 'white', 'band', 'denim')); face(244, 6, 22, 22, wall('paint', 'white', 'band', 'denim')); face(272, 6, 168, 22, wall('paint', 'teal', 'boards', 'walnut'));
    hwall(150, [[8, 72], [114, 93], [241, 80], [355, 85]], wall('shiplap', 'white', 'band', 'denim')); gapV(80, 34, 150, 'planks', 'denim'); gapV(207, 34, 150, 'slab', 'steel'); gapV(321, 34, 150, 'planks', 'denim');
    vwall(178, 6, 144); vwall(266, 6, 144);
    stairs(204, false); TC('UP', 224, 60, '#f0e4c4'); doors.push(['up', 206, 44, 36, 12]);
    cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]);
    for (const X of [40, 120, 300, 380]) winF(X, 30);
    lamp(90, 80, 70, .65, '255,205,130'); lamp(352, 80, 60, .5, '140,255,160'); lantern(352, 250); lamp(100, 236, 70, .55, '255,190,100'); strip(214, 66, 0);
    // chart room
    kMap(16, 8, 74, 19, 'sea'); kFrame(96, 9, 16, 15, WD); R(98, 11, 12, 11, '#e8e4d4'); R(103, 12, 2, 8, '#a8261c'); R(100, 16, 8, 1, NV); kClock(120, 10); kShelfW(136, 16, 38, 5);
    drawers(16, 40); site('charts', 'Chart drawers', 37, 78, 'papers and odds');
    chartT(78, 90, 60); site('card', 'Chart table', 108, 116, 'the locker key'); chair(66, 94, WD);
    globe(150, 44); kStack(14, 112, 21); kBarrel(160, 120, '#6a4a30'); kSheets(30, 80, 120, 50, 9, 391); coil(56, 132); crate(140, 80, 16, 12, '#6a5a32'); kMat(76, 126, 48, 16, NV);
    // radio room
    kBoard(280, 9, 44, 15, 'CH 16', '#10141a', '#7aff9a'); kCork(330, 8, 44, 18, 2); kClock(382, 10); kExt(428, 9); kKeys(398, 12, 3);
    kRadio(316, 62, 62); site('radio', 'Radio desk', 346, 92, 'parts'); chair(344, 98, '#3a5a6a');
    meds(410, 40, 28, 32, 7); site('aid', 'First aid cabinet', 424, 84, 'medicine');
    kLocker(276, 36, 2, '#3a5a7a', -1); plant(284, 116, 1); kBin(422, 122); kStack(392, 112, 23); kSheets(290, 90, 130, 50, 8, 393); kLitter(300, 120, 90, 20, 5, 395, [MU, NV, '#a83a32']);
    // stair hall
    ring(187, 62); ring(249, 92); coil(200, 118); crate(186, 126, 15, 11, '#4d5a34');
    // front counter
    counter(40, 236, 112, NV, '#a8744a', () => { pc(48, 235, 0); logbook(70, 227); R(96, 229, 8, 6, BR); R(98, 227, 4, 2, BR); R(99, 226, 2, 1, '#8a6a22'); paper(110, 228, 24, 6, 7, 71); R(138, 228, 8, 7, '#e8e4d4'); R(139, 230, 5, 1, '#6a4a30'); });
    site('desk', 'Front counter', 96, 262, 'odds and ends'); chair(70, 210, NV); chair(116, 210, NV);
    seats(296, 210, 5, NV); site('bench', 'Waiting bench', 318, 228, 'what people left');
    kLocker(392, 190, 3, '#4a6478', 1); site('lockers', 'Crew lockers', 410, 234, 'what people left');
    buoy(16, 184); buoy(32, 190, '#c8982a'); buoy(14, 282, '#3a7a5a'); anchor(186, 184); kDrum(420, 268, NV); kDrum(404, 278, '#8a4a2e'); kStack(372, 282, 25); crate(150, 286, 18, 13, '#7a5a32'); crate(170, 292, 14, 11, '#4d5a34');
    coil(60, 292); coil(280, 284); coil(352, 170 + 18); kMat(204, 180, 40, 14, NV); kMat(204, 282, 40, 16, NV);
    plant(268, 188, 1); kLitter(160, 220, 120, 40, 8, 397, [MU, NV, '#a83a32']); kSheets(170, 236, 130, 40, 9, 399); paper(230, 250, 60, 30, 5, 73);
    // a dinghy up on blocks, a ship model under glass, rope and floats around them
    pr(214, 232, 72, 34, 14, () => { for (let i = 0; i < 20; i++) { const d = i < 6 ? 6 - i : i > 16 ? (i - 16) * 2 : 0; R(216 + d, 236 + i, 68 - d * 2, 1, i < 3 ? '#e8e4d4' : i < 6 ? '#d8d4c4' : i % 4 === 0 ? '#6e2a1e' : '#a8442e'); } R(222, 239, 56, 9, '#5a3c24'); for (const a of [236, 252, 268]) { R(a, 239, 4, 9, '#b08a58'); R(a, 239, 4, 1, '#d8b480'); } R(226, 256, 8, 8, '#6e4c2e'); R(266, 256, 8, 8, '#6e4c2e'); R(226, 256, 8, 1, '#b08a58'); R(266, 256, 8, 1, '#b08a58'); R(232, 242, 26, 2, '#c8a46a'); R(256, 240, 6, 6, '#c8a46a'); TC('NO 4', 270, 250, '#f0e8d0'); });
    caseG(160, 196, 40, 26, () => { R(166, 209, 28, 4, '#6a2a22'); R(169, 213, 22, 2, '#2a1c10'); R(179, 198, 1, 11, '#8a623c'); R(172, 200, 7, 7, '#e8e4d4'); R(181, 201, 8, 6, '#dcd8c4'); R(179, 197, 4, 2, '#a8261c'); });
    kBarrel(346, 262, '#6a4a30', 1); crate(360, 270, 14, 11, '#6a5a32');
    // front room walls
    ring(16, 158); kFrame(36, 159, 36, 15, WD); R(38, 161, 32, 11, '#e8e4d4'); TC('TIDES', 54, 164, NV);
    anchor(122, 159); sgn('HARBOR MASTER', 168, 161, NV, '#eef2f4'); kNote(246, 159, 11, 14, '#a83a32'); kFrame(262, 159, 40, 15, '#8a9298'); sea(264, 161, 36, 11);
    kPoster(360, 156, 28, 19, 'SAFE', '#8a4a2e'); ring(398, 158); kKeys(418, 160, 2);
    places.push(['Front counter', 8, 176, 180, 110], ['Chart room', 8, 28, 170, 122], ['Radio room', 272, 28, 168, 122]);
  } else {
    floor('parquet', 'walnut', 8, 28, 432, 284); floor('rubber', 'ink', 8, 28, 126, 100); floor('plaid', 'ink', 314, 28, 126, 122);
    shell(); face(8, 6, 126, 22, wall('corrugated', 'denim', 'hazard', 'denim')); face(140, 6, 64, 22, wall('shiplap', 'sky', 'beadboard', 'white')); face(244, 6, 64, 22, wall('shiplap', 'sky', 'beadboard', 'white')); face(314, 6, 126, 22, wall('pinstripe', 'sky', 'wainscot', 'walnut'));
    hwall(128, [[8, 46], [88, 46]], wall('brick', 'slate')); gapV(54, 34, 128, 'rubber', 'ink'); vwall(134, 6, 148);
    vwall(308, 6, 66); vwall(308, 108, 72); gapH(308, 72, 36, 'parquet', 'walnut'); hwall(154, [[314, 126]], wall('dots', 'hotel', 'boards', 'walnut'));
    stairs(204, true); TC('DOWN', 224, 60, '#f0e4c4'); doors.push(['dn', 206, 44, 36, 12]);
    cap(8, 312, 432, 8); for (let X = 24; X < 420; X += 44) winF(X, 34);
    lockDoor(54, 129, '#c8982a');
    strip(60, 29, 0); lamp(370, 90, 56, .55, '255,190,100'); lantern(330, 44); lamp(224, 232, 130, .9, '255,190,100');
    // ---- the big lamp he kept lit, in its cage
    pr(200, 192, 48, 58, 18, () => { R(206, 236, 36, 12, '#4a4e52'); R(206, 236, 36, 2, '#9aa0a4'); R(212, 228, 24, 8, '#5a5e62'); R(212, 228, 24, 1, '#aab2b6'); for (let a = 210; a < 240; a += 6) R(a, 242, 2, 2, '#c8ced2');
      R(208, 202, 32, 27, '#8a6a22'); R(210, 204, 28, 23, '#ffd878'); R(214, 207, 20, 17, '#ffe8a0'); R(219, 210, 10, 11, '#fff8d8'); for (let y = 206; y < 227; y += 4) R(210, y, 28, 1, 'rgba(255,255,255,.55)'); for (let a = 210; a <= 236; a += 8) { R(a, 202, 2, 27, BR); R(a, 202, 1, 27, '#f0d47a'); } R(206, 199, 36, 4, BR); R(206, 199, 36, 1, '#f8e490'); R(214, 194, 20, 5, '#8a6a22'); R(220, 192, 8, 3, BR); R(206, 228, 36, 3, BR); R(206, 230, 36, 1, '#6a4a14'); });
    glow.push([210, 204, 28, 23, '#ffd878']); tidy.push([186, 190, 76, 70]);
    for (let a = 0; a < 40; a++) { const an = a / 40 * 6.283; R(Math.round(224 + Math.cos(an) * 52), Math.round(240 + Math.sin(an) * 28), 3, 2, BR); }
    pr(262, 236, 16, 22, 7, () => { R(264, 244, 12, 13, '#a8261c'); R(264, 244, 12, 2, '#e8786a'); R(264, 245, 1, 12, '#d04a3a'); R(275, 245, 1, 12, '#6e140e'); R(266, 240, 7, 4, '#2a2a2e'); R(274, 238, 3, 6, '#c8ced2'); TC('OIL', 270, 249, '#f0e8d0'); });
    // the watch: desk by the windows, the log, binoculars on a stand
    kTable(60, 276, 56, () => { logbook(66, 270); binos(92, 270); R(104, 273, 6, 6, '#e8e4d4'); R(105, 274, 4, 1, '#6a4a30'); }); site('log', 'Watch desk', 88, 302, 'what he left'); chair(78, 258, WD);
    pr(354, 262, 18, 34, 8, () => { R(362, 272, 2, 16, '#8a9298'); R(356, 288, 2, 8, '#6a7278'); R(368, 288, 2, 8, '#4a5258'); R(362, 288, 2, 8, '#8a9298'); R(354, 264, 18, 8, '#2a2c30'); R(354, 264, 18, 2, '#6a6e74'); R(368, 263, 5, 10, BR); R(370, 265, 2, 6, '#8ab8c8'); R(355, 266, 3, 4, BR); });
    chartT(110, 196, 46); chair(98, 198, WD); kStack(312, 196, 31); crate(338, 214, 16, 12, '#6a5a32'); kBarrel(176, 150, '#6a4a30'); crate(160, 160, 16, 12, '#4d5a34'); buoy(286, 280, '#c8982a');
    globe(150, 262); drawers(146, 36); site('drawer', 'Signal log drawers', 167, 74, 'papers and odds');
    books(262, 34, 40, 32, 29); site('shelf', 'Book shelf', 282, 74, 'odds and ends');
    kMap(142, 8, 56, 19, 'sea'); ring(250, 9); kBoard(268, 9, 36, 14, 'WATCH', NV);
    seats(36, 196, 3, WD); site('slicker', 'Coat bench', 50, 216, 'pockets'); kHooks(20, 158, 60, ['#c8a22a', '#2a3e5a', null, '#c8a22a']);
    kStack(398, 270, 27); kBarrel(420, 196, '#6a4a30'); crate(404, 222, 18, 13, '#7a5a32'); crate(410, 236, 16, 12, '#4d5a34'); buoy(14, 236); coil(128, 218); coil(330, 208); coil(318, 290);
    kMat(204, 160, 40, 14, NV); kLitter(140, 280, 100, 24, 7, 401, [MU, NV, '#a83a32']); kSheets(96, 150, 90, 60, 8, 403); kSheets(268, 170, 120, 60, 8, 405); paper(150, 120, 140, 20, 9, 75); crate(142, 122, 16, 12, '#6a5a32'); kDrum(286, 128, NV);
    // his bunk
    kCot(408, 40, NV, 1); kStove(326, 34, 0); site('cot', 'His bunk', 416, 76, 'what he kept'); kTable(354, 108, 34, () => { R(358, 104, 8, 7, '#8a9298'); R(358, 104, 8, 1, '#c8ced2'); R(372, 108, 10, 5, '#e8e4d4'); R(373, 110, 7, 1, '#6a6458'); }); chair(336, 112, WD);
    kFrame(362, 9, 20, 15, WD); man(364, 11, 16, 11); kFrame(386, 10, 16, 13, WD); sea(388, 12, 12, 9); kClock(410, 10); kMat(346, 74, 46, 18, '#6a3e2a'); boots: { R(394, 120, 5, 8, '#3a2a18'); R(402, 122, 5, 8, '#3a2a18'); R(394, 126, 8, 3, '#2a1c10'); R(402, 128, 8, 3, '#2a1c10'); }
    kNote(330, 162, 11, 14, '#2a3e5a'); kFrame(352, 162, 40, 15, WD); sea(354, 164, 36, 11); ring(410, 161);
    // ---- the signal locker
    shelfUnit(12, 34, 36, 32, 211, [(a, y, n) => { R(a, y - 8, 4, 8, '#c8382a'); R(a, y - 8, 4, 2, '#e8e4d4'); R(a, y - 8, 1, 8, '#e8786a'); return 4; }, (a, y, n) => carton(a, y, '#8a7a4a', 7, 7)]); shelfUnit(96, 34, 36, 32, 213, [(a, y, n) => can(a, y, ['#c8982a', '#3a5a7a'][n % 2]), (a, y, n) => carton(a, y, '#a83a32', 6, 7)]);
    site('lk1', 'Flare racks', 30, 80, 'flares and rounds', 1); site('lk2', 'Stores', 114, 80, 'the good stuff', 1);
    sgn('SIGNALS', 72, 12, '#10141a', '#e8c85a'); kNote(16, 10, 10, 15, '#a83a32'); ring(112, 9); crate(56, 40, 18, 13, '#a8442e'); crate(62, 52, 18, 13, '#7a5a32'); kBarrel(14, 96, '#7a3a2a'); crate(112, 104, 16, 12, '#4d5a34');
    places.push(['Watch room', 140, 160, 170, 110], ['His bunk', 314, 28, 126, 122], ['Signal locker', 8, 28, 126, 100]);
  }
  return done(); } };
