// Pharmacy: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'pharmacy', W: 448, H: 320, floors: ['sp0'], from: { sp0: [224, 296] },
  say: { sp0: {"Office": "A note is still taped to the register roll.", "Break room": "Two mugs. One says Ruth.", "Back stockroom": "Gauze and saline, like the note said.", "Way out": "The sign still says 24 HRS."} },
  draw(fl) {
/*KIT*/
    const W = ['#d8e0dc', '#2a7a5a'], C = ['#c8d4ce', '#bccac2'];
  const CL = ['#c03a2e', '#d9b02a', '#2a7a4a', '#2a52a8', '#e8e4d4', '#c8702e', '#7a4a8a'];
  // a shop gondola: posts, price rails, and stock that's been picked over
  const shelf = (X, Y, w, n) => cab(X, Y, w, 30, '#8a8e92', () => {
    R(X + 2, Y + 3, w - 4, 24, '#4a5056');
    for (let r = 0; r < 3; r++) { const y = Y + 3 + r * 8; R(X + 2, y, w - 4, 1, '#2e3438'); let a = X + 3, i = 0;
      while (a < X + w - 6) { const q = H2(a, r, n), c = CL[H2(a, r, n + 1) * CL.length | 0];
        if (q < .26) { if (q < .07) { R(a, y + 5, 4, 2, shadeHex(c, .8)); R(a, y + 5, 4, 1, lit(c, 1.2)); } a += 5; continue; }
        if (q < .55) { R(a, y + 2, 4, 5, c); R(a, y + 2, 4, 1, lit(c, 1.4)); R(a, y + 3, 1, 4, lit(c, 1.2)); R(a + 3, y + 3, 1, 4, shadeHex(c, .6)); R(a + 1, y + 4, 2, 2, '#ece6d4'); a += 5; }
        else if (q < .8) { R(a, y + 3, 3, 4, c); R(a, y + 3, 1, 4, lit(c, 1.35)); R(a + 2, y + 3, 1, 4, shadeHex(c, .6)); R(a + 1, y + 1, 1, 2, '#e4e8e8'); R(a, y + 5, 3, 1, '#ece6d4'); a += 4; }
        else { R(a, y + 2, 2, 5, c); R(a, y + 2, 1, 5, lit(c, 1.3)); R(a, y + 1, 2, 1, '#3a3e42'); a += 3; }
        i++; }
      R(X + 2, y + 7, w - 4, 1, '#d0d6da'); for (let a = X + 6; a < X + w - 8; a += 13) { R(a, y + 7, 5, 1, H2(a, r, n + 2) > .75 ? '#e8c83a' : '#f4f2e8'); R(a + 1, y + 7, 1, 1, '#8a2a22'); } }
    for (const a of [2, w >> 1, w - 4]) { R(X + a, Y + 3, 1, 24, '#aab2b8'); R(X + a + 1, Y + 3, 1, 24, '#5a6268'); } });
  const mug = (X, Y, k) => { R(X, Y, 4, 5, k); R(X, Y, 4, 1, lit(k, 1.5)); R(X + 1, Y, 2, 1, '#3a2416'); R(X, Y + 1, 1, 4, lit(k, 1.25)); R(X + 3, Y + 1, 1, 4, shadeHex(k, .65)); R(X + 4, Y + 1, 1, 1, k); R(X + 5, Y + 2, 1, 1, k); R(X + 4, Y + 3, 1, 1, shadeHex(k, .7)); };
  const sheet = (X, Y, w, h) => { R(X, Y, w, h, '#d8d4c4'); R(X, Y, w, 1, '#eeeade'); for (let i = 2; i < h - 1; i += 2) R(X + 1, Y + i, w - 2 - (i % 3), 1, '#7a8288'); };
  const framed = (X, Y, w, h, f) => { R(X, Y, w, h, '#8a6a32'); R(X, Y, w, 1, '#d8b85a'); R(X, Y, 1, h, '#b8923e'); R(X + 1, Y + 1, w - 2, h - 2, '#e4ded0'); f && f(); R(X, Y + h, w, 1, 'rgba(0,0,0,.4)'); };
  floor('basket', 'sand', 8, 28, 140, 104); floor('lino', 'mint', 154, 28, 138, 104); floor('offset', 'steel', 298, 28, 142, 104); floor('square', 'white', 8, 158, 432, 154);
  const SW = wall('tile', 'white', 'band', 'jade');
  shell(); face(8, 6, 140, 22, wall('pinstripe', 'mint', 'wainscot', 'walnut')); face(154, 6, 138, 22, wall('dots', 'mint', 'beadboard', 'white')); face(298, 6, 142, 22, wall('subway', 'white', 'steel', 'steel'));
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], SW); gapV(66, 34, 132, 'square', 'white'); gapV(212, 34, 132, 'square', 'white'); gapV(358, 34, 132, 'square', 'white'); vwall(148, 6, 132); vwall(292, 6, 132);
  // office wall: the licence, a calendar with the days crossed off, a key hook
  framed(56, 9, 16, 13, () => { R(59, 12, 10, 1, '#3a3a44'); R(58, 14, 12, 1, '#8a9298'); R(58, 16, 12, 1, '#8a9298'); R(64, 18, 4, 2, '#b83c32'); });
  R(84, 8, 14, 15, '#ece8da'); R(84, 8, 14, 4, '#b83c32'); R(87, 7, 1, 2, '#c8ced2'); R(94, 7, 1, 2, '#c8ced2'); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { R(86 + i * 3, 14 + r * 3, 2, 2, '#c4c0b0'); if (r * 4 + i < 7) R(86 + i * 3, 14 + r * 3, 1, 1, '#8a2a22'); }
  R(112, 12, 16, 3, '#6e4c2e'); R(112, 12, 16, 1, '#a87a50'); for (let i = 0; i < 3; i++) { R(115 + i * 5, 15, 1, 2, '#c8ced2'); if (i !== 1) { R(114 + i * 5, 17, 3, 2, '#d9b84a'); R(115 + i * 5, 19, 1, 3, '#d9b84a'); } }
  // break room wall: a clock, the rota, a poster
  R(178, 9, 13, 13, '#5a6064'); R(179, 8, 11, 15, '#5a6064'); R(180, 10, 9, 11, '#e8e4d4'); R(179, 11, 11, 9, '#e8e4d4'); R(184, 12, 1, 4, '#1a1a1e'); R(184, 15, 4, 1, '#1a1a1e'); R(184, 11, 1, 1, '#b83c32');
  framed(206, 8, 26, 15, () => { for (let i = 0; i < 4; i++) { R(208, 11 + i * 3, 5, 1, '#3a3a44'); for (let j = 0; j < 4; j++) R(215 + j * 4, 11 + i * 3, 2, 1, (i + j) % 3 ? '#8a9298' : '#2a52a8'); } });
  framed(248, 8, 20, 15, () => { R(250, 10, 16, 8, '#8ab0c0'); R(250, 15, 16, 3, '#4a7a4a'); R(260, 11, 3, 3, '#e8c84a'); R(252, 20, 12, 1, '#3a3a44'); });
  // stockroom wall: the delivery clipboard
  R(318, 9, 12, 15, '#8a623c'); sheet(319, 11, 10, 12); R(322, 8, 4, 3, '#c8ced2'); R(406, 10, 22, 11, '#e4ded0'); R(406, 10, 22, 3, '#2a7a5a'); for (let i = 0; i < 2; i++) R(408, 15 + i * 3, 18 - i * 4, 1, '#4a5258');
  cap(8, 312, 196, 8); cap(244, 312, 196, 8);
  // the front doors: one still has its glass, one is boarded
  R(204, 308, 40, 12, '#2a3238'); R(204, 308, 40, 1, '#8a9298'); R(206, 310, 17, 10, '#8ab8c8'); R(206, 310, 17, 1, '#d8f0f4'); for (let i = 0; i < 6; i++) R(208 + i, 317 - i, 1, 1, '#e8f8fc'); R(225, 310, 17, 10, '#2a3840'); for (let i = 0; i < 3; i++) { R(225, 311 + i * 3, 17, 2, '#8a6a42'); R(225, 311 + i * 3, 17, 1, '#b4875a'); R(227, 312 + i * 3, 1, 1, '#2a2a2e'); R(239, 312 + i * 3, 1, 1, '#2a2a2e'); } R(223, 308, 2, 12, '#c8ced2'); R(220, 313, 2, 4, '#d9b84a'); R(226, 313, 2, 4, '#d9b84a');
  lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); winF(60, 30); winF(130, 30); winF(290, 30); winF(360, 30);
  // the stockroom door: steel, barred window, hinges, a lock that wants a key
  pr(358, 133, 34, 25, 0, () => { R(358, 133, 34, 25, '#5a6066'); R(358, 133, 34, 1, '#c0c8ce'); R(358, 133, 1, 25, '#8a9298'); R(391, 133, 1, 25, '#30363a'); R(360, 135, 30, 22, '#666e74'); R(360, 135, 30, 1, '#9aa4aa'); R(360, 156, 30, 1, '#3a4046'); R(367, 137, 16, 8, '#1c2a30'); R(367, 137, 16, 1, '#3a4046'); for (let a = 370; a < 383; a += 4) R(a, 137, 1, 8, '#9aa4aa'); R(368, 141, 14, 1, '#9aa4aa'); for (const y of [137, 150]) { R(358, y, 3, 5, '#c0c6ca'); R(358, y + 4, 3, 1, '#3a4046'); } for (const a of [362, 387]) for (const y of [137, 147, 154]) R(a, y, 1, 1, '#c8ced2'); R(382, 147, 6, 6, '#d9b02a'); R(382, 147, 6, 1, '#f4d860'); R(384, 149, 2, 2, '#1a1a1e'); R(380, 145, 8, 1, '#c8ced2'); R(365, 148, 14, 6, '#e8e4d4'); R(366, 149, 12, 1, '#b83c32'); R(367, 151, 10, 1, '#3a3a44'); R(366, 155, 3, 1, '#8a4a22'); }); cars[cars.length - 1].tag = 'vdoor';
  strip(70, 29, 0); strip(360, 29, 0);
  counter(40, 70, 64, '#3a7a6a', '#e8ecec', () => { pc(46, 69, 0); R(58, 64, 12, 7, '#4a5258'); R(58, 64, 12, 1, '#8a9298'); R(60, 61, 8, 5, '#eeeade'); R(61, 62, 6, 1, '#7a8288'); R(63, 63, 5, 4, '#f0dc78'); R(64, 64, 3, 1, '#6a5418'); R(60, 68, 8, 1, '#c8ced2'); sheet(75, 64, 9, 7); sheet(77, 63, 9, 7); R(86, 69, 7, 1, '#2a52a8'); R(93, 69, 1, 1, '#e8e4d4'); mug(94, 63, '#3a5a8a'); });
  site('card', 'Office desk', 72, 94, 'the stockroom key');
  cab(14, 34, 24, 30, '#8a9298', () => { for (let i = 0; i < 3; i++) { const y = 37 + i * 8; R(16, y, 19, 7, '#7c848a'); R(16, y, 19, 1, '#b4bcc2'); R(16, y + 6, 19, 1, '#4a5258'); R(22, y + 2, 7, 2, '#e8e4d4'); R(23, y + 3, 4, 1, '#6a7278'); R(23, y + 5, 5, 1, '#d8dee2'); } R(16, 44, 19, 2, '#1e2428'); for (let a = 18; a < 33; a += 4) { R(a, 43, 3, 2, ['#d8b848', '#c8a878', '#d8b848', '#8ab0c0'][(a >> 2) % 4]); } });
  vend(166, 34, '#2a52a8'); site('vend', 'Vending machine', 173, 66, 'food');
  // the break table: two mugs (one says Ruth on a strip of tape), half a sandwich, the last paper
  counter(206, 92, 50, '#8a7a5a', '#d8d4c4', () => { mug(213, 86, '#d8d4c4'); R(213, 89, 4, 1, '#e8c83a'); mug(232, 86, '#c03a2e'); R(222, 89, 8, 3, '#e8eeee'); R(223, 88, 5, 2, '#c89a5a'); R(223, 89, 5, 1, '#8ab06a'); sheet(241, 86, 12, 7); R(242, 87, 10, 1, '#2a2a2e'); }); chair(216, 108); chair(236, 108);
  meds(306, 34, 34, 40, 3); meds(398, 34, 34, 40, 5); site('lk1', 'Stock shelves', 324, 88, 'the best medicine', 1); site('lk2', 'Stock shelves', 414, 88, 'the best medicine', 1); crate(362, 40); crate(374, 46); sgn('STOCK', 366, 12, '#10141a'); R(348, 11, 37, 1, '#c8ced2');
  for (const [X, Y, n] of [[30, 188, 11], [30, 244, 13], [110, 188, 17], [110, 244, 19]]) shelf(X, Y, 56, n); site('aisle1', 'Shelves', 58, 230, 'odds and ends'); site('aisle2', 'Shelves', 138, 286, 'odds and ends');
  counter(286, 214, 120, '#2a7a5a', '#e8ecec', () => { pc(296, 213, 0);
    R(310, 211, 9, 4, '#4a5258'); R(311, 208, 7, 3, '#8a9298'); R(312, 209, 5, 1, '#1c2a30');                                                        // card reader
    R(324, 212, 16, 4, '#2a7a5a'); R(324, 212, 16, 1, '#5aaa8a'); for (let i = 0; i < 6; i++) R(326 + i * 2 + (i % 2), 213 + (i % 2), 1, 1, '#f4f2e8'); R(338, 210, 6, 2, '#c8ced2');   // counting tray
    for (let i = 0; i < 3; i++) { const a = 349 + i * 9; R(a, 207, 7, 8, '#c8a878'); R(a, 207, 7, 1, '#e8cc98'); R(a + 1, 206, 5, 1, '#b89868'); R(a + 6, 208, 1, 7, '#8a7248'); R(a + 1, 210, 4, 3, '#eeeade'); R(a + 2, 211, 2, 1, '#3a3a44'); }   // bags never collected
    R(378, 213, 8, 2, '#8a6a2a'); R(379, 210, 6, 3, '#d9b84a'); R(380, 210, 2, 1, '#fff0b0'); R(381, 208, 2, 2, '#8a6a2a');                              // bell
    R(391, 208, 5, 7, '#b86a2a'); R(391, 207, 5, 2, '#e8e8e8'); R(392, 210, 3, 3, '#eeeade'); });
  site('rx1', 'Dispensary counter', 320, 240, 'medicine'); meds(400, 250, 34, 36, 7); site('rx2', 'Medicine cabinet', 416, 298, 'medicine');
  sgn('PHARMACY', 346, 176, '#2a7a5a'); R(324, 175, 45, 1, '#d8c890'); R(324, 185, 45, 1, '#1c4a36'); R(323, 175, 1, 11, '#d8c890'); R(369, 175, 1, 11, '#1c4a36'); for (const a of [328, 364]) R(a, 168, 1, 7, '#8a9298');
  // a mat inside the doors, a dropped basket, spilled tablets
  R(206, 292, 36, 11, '#3a4a42'); rect(x, 208, 294, 32, 7, '#5a7a6a'); for (let a = 211; a < 238; a += 3) R(a, 297, 1, 1, '#8aa898');
  R(262, 280, 13, 8, '#a83a2e'); R(262, 280, 13, 1, '#d86a58'); for (let a = 264; a < 274; a += 3) R(a, 282, 1, 5, '#5a1a14'); R(264, 277, 9, 1, '#8a9298'); R(264, 278, 1, 2, '#8a9298'); R(272, 278, 1, 2, '#8a9298');
  R(386, 296, 6, 3, '#b86a2a'); R(392, 297, 1, 2, '#e8e8e8'); for (let i = 0; i < 9; i++) R(374 + (H2(i, 3, 88) * 14 | 0), 294 + (H2(i, 4, 88) * 8 | 0), 2, 1, i % 3 ? '#f4f2e8' : '#e8b0a8');
  plant(186, 282, 1); paper(180, 180, 100, 100, 30, 9);

  // ======== everything below is dressing: nothing above moved
  const PILL = ['#f4f2e8', '#e8b0a8', '#8ab0c0', '#e8c83a'];
  // ---- office: the safe that was emptied, files by the box, the chair pushed back
  kMat(40, 96, 66, 26, '#3a5a4a'); chair(90, 90, '#5a3a2a');
  kSafe(122, 34); kStack(12, 100, 4); kBin(116, 92, '#4a6a5a'); kStack(122, 100, 6); kSheets(18, 70, 20, 28, 6, 91); kSheets(108, 66, 30, 22, 5, 92); kSheets(72, 104, 30, 16, 4, 93);
  kShelfW(16, 9, 34, 5); kCork(132, 9, 14, 15, 1);
  // ---- break room: the kitchen end, the sofa somebody slept on
  pr(236, 22, 30, 34, 9, () => { R(236, 40, 30, 16, '#7a9a8a'); R(236, 36, 30, 4, '#d8dcd8'); R(236, 36, 30, 1, '#f4f8f6'); R(236, 40, 30, 1, '#4a6a5a'); for (const a of [238, 252]) { R(a, 42, 12, 12, '#8aaa9a'); R(a, 42, 12, 1, '#b8d4c4'); R(a, 53, 12, 1, '#4a6a5a'); R(a + 11, 43, 1, 10, '#5a7a6a'); R(a + 8, 46, 2, 3, '#e0e4e6'); } R(239, 26, 14, 10, '#c8ced2'); R(239, 26, 14, 1, '#eef4f4'); R(240, 28, 8, 6, '#1c2a30'); R(241, 29, 3, 1, '#6a8a90'); R(249, 28, 2, 2, '#3a4046'); R(249, 32, 2, 2, '#a83a32'); R(256, 27, 8, 9, '#2a2c30'); R(256, 27, 8, 2, '#8a9298'); R(257, 30, 5, 5, '#6a8a90'); R(258, 32, 4, 3, '#3a1c0e'); R(263, 31, 2, 3, '#2a2c30'); });
  kFridge(270, 24); kCouch(158, 102, 44, '#4a6a5a'); kBin(276, 96);
  rug(200, 82, 62, 40, '#8a4a3a', '#c8a860');
  kShelfW(156, 9, 20, 11); kHooks(268, 9, 22, ['#d8d4c4', null]);
  kSheets(256, 112, 26, 12, 3, 94); kLitter(176, 66, 60, 16, 5, 95); kStack(158, 68, 8);
  // ---- stockroom: the delivery that never got shelved
  pr(340, 68, 46, 36, 14, () => { R(340, 98, 46, 6, '#8a6a3a'); R(340, 98, 46, 1, '#b8945a'); for (let a = 342; a < 384; a += 13) R(a, 101, 6, 3, '#3a2a18'); kBox(342, 85, 15, 13); kBox(358, 86, 13, 12, '#98744a'); kBox(372, 85, 13, 13, '#b89460'); kBox(347, 73, 14, 12, '#b89460'); kBox(363, 74, 16, 12); kBox(356, 68, 12, 8, '#98744a'); });
  kStack(416, 92, 12); kDrum(302, 96, '#4a7a8a'); kStack(318, 108, 14);
  pr(398, 84, 14, 34, 7, () => { for (const a of [399, 409]) { R(a, 84, 2, 30, '#a83a32'); R(a, 84, 1, 30, '#d86a58'); } for (const y of [88, 98, 108]) { R(399, y, 12, 1, '#c8ced2'); R(399, y + 1, 12, 1, '#5a6268'); } R(398, 112, 14, 2, '#8a9298'); for (const a of [397, 409]) { R(a, 114, 5, 4, '#17171a'); R(a + 2, 115, 1, 2, '#8a9298'); } });
  kSheets(380, 60, 30, 20, 3, 96); kSpill(306, 78, 26, 16, 97, PILL); kLitter(384, 104, 16, 14, 2, 98);
  // ---- on the shop's walls
  kPoster(12, 140, 30, 16, 'FLU', '#2a7a5a'); kCork(46, 140, 18, 15, 2); kShelfW(104, 139, 40, 21); kClock(148, 142); kPoster(164, 140, 44, 16, 'PICK UP', '#2a5a7a');
  kExt(250, 139); kShelfW(262, 139, 36, 23); kPoster(302, 140, 24, 16, 'RX', '#8a2a22'); kRail(330, 140, 26); for (let i = 0; i < 3; i++) { const a = 333 + i * 8; R(a, 143, 1, 12, '#c8ced2'); R(a + 3, 143, 1, 12, '#8a9298'); R(a - 1, 143, 6, 2, '#3a4046'); R(a + 1, 154, 2, 2, '#2a2a2e'); }
  kFrame(396, 140, 40, 15, '#d8d4c8'); R(398, 142, 36, 11, '#e8e4d4'); TC('NO CASH', 416, 145, '#a8261c');
  // ---- the shop floor: the blood pressure chair, the card spinner, where people queued
  pr(110, 160, 26, 24, 9, () => { R(112, 162, 10, 18, '#4a6a8a'); R(112, 162, 10, 1, '#8ab0d0'); R(112, 163, 1, 16, '#6a8aaa'); R(112, 174, 18, 5, '#3a5a7a'); R(112, 174, 18, 1, '#6a8aaa'); R(124, 164, 11, 8, '#c8ced2'); R(124, 164, 11, 1, '#eef4f4'); R(126, 166, 7, 4, '#123a2a'); R(127, 167, 4, 1, '#5aff8a'); R(129, 172, 2, 4, '#8a9298'); R(114, 179, 2, 5, '#5a6268'); R(127, 179, 2, 5, '#5a6268'); R(124, 173, 6, 2, '#1c1c1f'); });
  const spinner = (X, Y, seed) => pr(X, Y, 15, 30, 7, () => { R(X + 7, Y, 1, 27, '#8a9298'); for (let r = 0; r < 4; r++) { const y = Y + 2 + r * 6; for (let i = 0; i < 3; i++) if (H2(i, r, seed) > .22) { const k = CL[H2(i, r, seed + 1) * CL.length | 0], a = X + i * 5; R(a, y, 4, 5, k); R(a, y, 4, 1, lit(k, 1.4)); R(a + 1, y + 2, 2, 1, '#ece6d4'); } R(X, y + 5, 15, 1, '#c8ced2'); } R(X + 3, Y + 27, 9, 2, '#4a5258'); R(X + 2, Y + 29, 11, 1, '#2a3038'); });
  spinner(144, 160, 361); spinner(12, 168, 365);
  seats(256, 166, 5, '#2a6a5a'); kBin(306, 166, '#8a2a22'); kStack(398, 160, 17); kStack(16, 282, 19); kDrum(420, 168, '#3a7a5a');
  const cart = (X, Y) => pr(X, Y, 20, 18, 7, () => { R(X + 2, Y + 3, 16, 9, '#5a6268'); for (let a = X + 3; a < X + 18; a += 3) R(a, Y + 3, 1, 9, '#c8ced2'); R(X + 2, Y + 3, 16, 1, '#eef4f4'); R(X + 2, Y + 7, 16, 1, '#aab4ba'); R(X + 2, Y + 11, 16, 1, '#8a9298'); R(X, Y + 1, 4, 2, '#a83a32'); R(X + 4, Y + 13, 13, 1, '#8a9298'); for (const a of [4, 14]) { R(X + a, Y + 14, 3, 3, '#17171a'); R(X + a + 1, Y + 15, 1, 1, '#8a9298'); } R(X + 7, Y, 5, 4, '#d8d4c4'); R(X + 8, Y + 1, 3, 1, '#3a7a4a'); });
  cart(172, 262); cart(176, 280);
  shelf(262, 262, 56, 23); shelf(330, 262, 40, 29);
  pr(180, 232, 18, 26, 5, () => { kFrame(180, 232, 18, 17, '#8a9298'); R(182, 234, 14, 13, '#e8e4d4'); TC('NO', 189, 235, '#a8261c'); TC('RX', 189, 241, '#a8261c'); R(188, 249, 2, 7, '#8a9298'); R(183, 256, 12, 2, '#4a5258'); });
  kSpill(348, 242, 46, 16, 99, PILL); kSpill(62, 222, 40, 14, 101, PILL); kSpill(40, 292, 30, 12, 103, PILL);
  kLitter(32, 222, 56, 16, 6, 105); kLitter(112, 224, 54, 16, 6, 107); kLitter(86, 280, 20, 20, 3, 109); kLitter(378, 222, 16, 30, 3, 111); kLitter(250, 296, 60, 10, 3, 113);
  kSheets(236, 190, 40, 40, 5, 115); kSheets(96, 292, 50, 12, 4, 117); kSheets(316, 296, 50, 8, 3, 119);
  places.push(['Office', 8, 28, 140, 104], ['Break room', 154, 28, 138, 104], ['Back stockroom', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
