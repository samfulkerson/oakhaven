// Millbrook, Lumber mill: the saw floor with a log half through the blade, the filing room, break shack and parts cage behind. Moss tin, ash boards, safety yellow.
globalThis.BUILDING = {
  id: 'milllumber', W: 448, H: 320, floors: ['ln0'], from: { ln0: [216, 296] }, wear: .7,
  say: { ln0: { 'Filing room': 'Every blade tagged, sharpened and hung. He kept at it to the end.', 'Break shack': 'Cards dealt for four. Nobody looked at theirs.', 'Parts cage': 'Spares for a mill that can’t run. Good steel all the same.', 'Saw floor': 'The log is still half cut.', 'Yard office': 'Orders for spring.', 'Way out': 'Sawdust to the ankles. Watch your step.' } },
  draw(fl) {
/*KIT*/
  floor('plate', 'rust', 8, 28, 142, 104); floor('basket', 'olive', 156, 28, 134, 104); floor('concrete', 'sand', 296, 28, 144, 104); floor('planks', 'ash', 8, 158, 328, 154); floor('lino', 'cherry', 342, 158, 98, 154);
  shell(); face(8, 6, 142, 22, wall('panel', 'cherry')); face(156, 6, 134, 22, wall('plaid', 'moss', 'boards', 'walnut')); face(296, 6, 144, 22, wall('block', 'oak', 'hazard', 'mustard'));
  hwall(132, [[8, 56], [98, 140], [272, 72], [378, 62]], wall('corrugated', 'moss', 'steel', 'slate')); gapV(64, 34, 132, 'planks', 'ash'); gapV(238, 34, 132, 'planks', 'ash'); gapV(344, 34, 132, 'concrete', 'sand'); vwall(150, 6, 132); vwall(290, 6, 132); vwall(336, 214, 98);
  // painted walkway and the carriage rails, set in the floor
  for (const y of [178, 278]) for (let a = 10; a < 334; a += 9) R(a, y, 5, 2, '#c8a22a'); for (const y of [224, 244]) { R(16, y, 268, 2, '#4a5056'); R(16, y, 268, 1, '#9aa4aa'); for (let a = 18; a < 282; a += 12) R(a, y + 2, 3, 2, '#3a2a1c'); }
  const dust = (X, Y, w, s) => { for (let i = 0; i < w * 3; i++) { const q = hash2(i, s, 501), t = hash2(i, s, 502); const a = X + (q - .5) * w * (1.2 - t * .4), b = Y + (t - .5) * w * .35; R(a | 0, b | 0, 2, 1, ['#d8b878', '#c4a062', '#e8cc90', '#a8844e'][i % 4]); } };
  dust(206, 258, 46, 1); dust(118, 196, 30, 2); dust(286, 292, 34, 3); dust(40, 172, 22, 4);
  front(200, [36, 96, 150, 270, 388], '#5a4a2a'); lamp(80, 60, 74, .7); lamp(222, 56, 72, .66); lamp(366, 54, 72, .6, '235,240,250'); lamp(90, 214, 92, .66); lamp(234, 204, 96, .7); lamp(390, 220, 70, .62);
  lockDoor(344, 133, '#c8a22a');
  // ---- the headsaw and the log on its carriage
  pr(92, 214, 108, 36, 16, () => { const b = '#6a4628'; R(92, 236, 108, 8, '#4a5056'); R(92, 236, 108, 1, '#9aa4aa'); for (const a of [96, 130, 170, 192]) { R(a, 244, 6, 6, '#24282c'); R(a + 1, 244, 2, 1, '#8a9298'); } for (const a of [100, 140, 182]) { R(a, 224, 5, 12, '#c8a22a'); R(a, 224, 1, 12, '#f0d060'); } R(94, 220, 100, 17, b); R(94, 220, 100, 2, lit(b, 1.45)); R(94, 234, 100, 3, lit(b, .6)); for (let a = 98; a < 188; a += 7) { R(a, 223 + (a % 5), 5, 1, lit(b, .72)); R(a + 2, 229 + (a % 3), 6, 1, lit(b, 1.18)); } R(94, 221, 8, 15, '#c89a62'); R(95, 224, 5, 8, '#a87a46'); R(97, 227, 2, 2, '#7a5230'); R(150, 221, 44, 6, '#d8b878'); R(150, 221, 44, 1, '#f0d8a0'); R(150, 227, 44, 1, '#8a6238'); });
  pr(204, 190, 44, 58, 14, () => { const cx = 226, cy = 216; for (let y = -22; y <= 22; y++) for (let a = -22; a <= 22; a++) { const d = Math.hypot(a, y), g = Math.atan2(y, a) * 9 % 2; if (d < 19 + (Math.abs(g) < 1 ? 3 : 0)) R(cx + a, cy + y, 1, 1, d > 18 ? '#d8dee2' : a + y < -10 ? '#b8c0c4' : a + y > 12 ? '#6a7278' : (d | 0) % 6 === 0 ? '#848c92' : '#98a0a6'); } R(cx - 4, cy - 4, 8, 8, '#3a4046'); R(cx - 3, cy - 4, 6, 1, '#8a9298'); R(cx - 1, cy - 1, 2, 2, '#d8a83a'); R(204, 232, 44, 14, '#3a6a4a'); R(204, 232, 44, 1, '#8ac09a'); R(204, 245, 44, 3, '#1e3426'); for (let a = 208; a < 244; a += 9) { R(a, 235, 6, 8, '#2e5a3c'); R(a + 1, 236, 1, 1, '#c8ced2'); } });
  // boards stacked to dry
  const boards = (X, Y, n) => pr(X, Y, 42, 30, 16, () => { for (let r = 0; r < 5; r++) { const y = Y + 24 - r * 6, o = (r * 3 + n) % 5; R(X + o, y, 36, 5, ['#d8b070', '#c89a5a'][r % 2]); R(X + o, y, 36, 1, '#f0d098'); R(X + o, y + 4, 36, 1, '#7a5630'); R(X + o, y + 1, 3, 3, '#a87a46'); R(X + o + 12 + r * 4, y + 2, 6, 1, '#a87a46'); if (r < 4) for (const a of [6, 28]) R(X + o + a, y - 1, 3, 1, '#5a3c22'); } });
  boards(246, 262, 1); boards(30, 260, 3); site('stack', 'Drying stacks', 66, 300, 'scrap'); site('offcuts', 'Offcut pile', 266, 302, 'scrap');
  // the sawyer's booth: glass on three sides, the key on its nail
  pr(20, 168, 46, 46, 16, () => { R(20, 168, 46, 5, '#c8a22a'); R(20, 168, 46, 1, '#f0d060'); R(22, 173, 42, 26, '#1e2a30'); for (const a of [22, 42, 62]) R(a, 173, 2, 26, '#c8a22a'); R(25, 176, 2, 14, '#7a98a4'); R(46, 176, 1, 8, '#7a98a4'); R(33, 186, 8, 12, '#6a4a30'); R(34, 182, 6, 5, '#8a623c'); R(52, 180, 1, 3, '#c8ced2'); R(50, 183, 4, 3, '#e0c05a'); R(51, 186, 1, 3, '#e0c05a'); R(20, 199, 46, 15, '#8a7422'); R(20, 199, 46, 1, '#f0d060'); for (let a = 24; a < 62; a += 8) R(a, 203, 4, 8, '#1e1e20'); });
  site('card', 'Sawyer’s booth', 44, 222, 'the cage key'); TC('SAWYER', 43, 162, '#e8d8a0');
  // blade and tool wall
  const disc = (cx, cy, r) => { for (let y = -r - 1; y <= r + 1; y++) for (let a = -r - 1; a <= r + 1; a++) { const d = Math.hypot(a, y); if (d < r + (((Math.atan2(y, a) * 7) & 1) ? 1.4 : 0)) R(cx + a, cy + y, 1, 1, d < 2 ? '#2a2e32' : a + y < -3 ? '#d0d8dc' : '#8a949a'); } };
  R(16, 9, 104, 17, '#6e4c2e'); R(16, 9, 104, 1, '#a87a4e'); [8, 7, 6, 8, 5].forEach((r, i) => { disc(28 + i * 21, 17, r); R(28 + i * 21 - 1, 8, 2, 3, '#e8e2cc'); }); kHooks(96, 140, 48, ['#8a9298', '#a83a32', '#c8982a', '#6a7278']);
  kTable(20, 74, 54, () => { disc(34, 72, 7); R(48, 70, 16, 2, '#c8ced2'); R(62, 69, 6, 4, '#8a3a2e'); R(66, 76, 3, 3, '#3a5a8a'); }, '#6e4c2e'); site('bench', 'Filing bench', 46, 100, 'parts');
  shelfUnit(92, 36, 48, 32, 411, stock(['box', '#a8844e'], ['can', '#a83a32'], ['box', '#8a7a52'], ['gap'], ['can', '#3a5a8a']), '#6a5a42'); site('files', 'Blade shelf', 116, 78, 'parts');
  // break shack
  kTable(190, 76, 46, () => { for (const [a, b] of [[194, 70], [212, 68], [224, 74], [204, 77]]) { R(a, b, 5, 4, '#e8e4d4'); R(a + 1, b + 1, 1, 1, '#a8261c'); R(a + 3, b + 2, 1, 1, '#1a1a1e'); } R(230, 69, 4, 5, '#3a6a8a'); R(218, 74, 4, 2, '#8a9298'); }, '#7a5636'); chair(178, 70); chair(242, 70); site('table', 'Lunch table', 212, 102, 'food and water');
  kFridge(264, 34, '#c8c0a0'); site('icebox', 'Break fridge', 270, 78, 'food and water'); kStove(162, 34); kCork(194, 9, 30, 17, 3); kClock(232, 11); kBoard(244, 10, 36, 15, 'BREAK', '#3a4a2a');
  // parts cage
  R(300, 9, 42, 17, '#23282e'); for (let a = 302; a < 342; a += 6) R(a, 9, 1, 17, '#8a9298'); R(300, 17, 42, 1, '#8a9298'); kBoard(362, 9, 40, 17, 'PARTS', '#5a4210', '#f0d47a'); kBoard(406, 9, 32, 17, 'KEEP', '#24303a');
  shelfUnit(304, 40, 52, 36, 421, stock(['box', '#98744a'], ['carton', '#5a7a4a'], ['can', '#8a9298'], ['box', '#a8844e'], ['jar', '#c8982a']), '#5a6468'); site('lk1', 'Spare blades', 330, 88, 'parts and scrap', 1);
  pr(384, 40, 46, 36, 12, () => { R(384, 40, 46, 34, '#7a2a22'); R(384, 40, 46, 1, '#d06a5a'); R(384, 41, 1, 33, '#a8443a'); R(429, 41, 1, 33, '#4a140e'); for (let r = 0; r < 4; r++) { const y = 44 + r * 7; R(387, y, 40, 6, '#8a342a'); R(387, y, 40, 1, '#c06050'); R(398, y + 2, 18, 2, '#c8ced2'); R(398, y + 3, 18, 1, '#5a6064'); R(390, y + 2, 4, 3, '#e8e2cc'); } R(386, 74, 4, 2, '#17171a'); R(424, 74, 4, 2, '#17171a'); }); site('lk2', 'Hardware chest', 406, 88, 'the good stuff', 1);
  kStack(362, 98, 5); kDrum(304, 100, '#6a5a3a');
  // yard office
  kTable(380, 200, 48, () => { R(384, 193, 14, 9, '#e8e4d4'); for (let b = 195; b < 201; b += 2) R(386, b, 9, 1, '#8a8478'); R(404, 190, 10, 12, '#3a4046'); R(406, 192, 6, 3, '#8ac08a'); R(418, 196, 5, 6, '#a83a32'); }, '#5a3420'); chair(398, 214); site('desk', 'Yard desk', 402, 230, 'odds and ends');
  kLocker(398, 258, 3, '#5a6a3a'); site('lockers', 'Crew lockers', 416, 300, 'odds and ends'); kMap(352, 138, 28, 19, 'land'); kBoard(386, 139, 48, 16, 'ORDERS', '#24303a'); plant(344, 280, 1);
  kBoard(106, 139, 38, 16, 'NO SMOKE', '#7a2420'); kPoster(150, 137, 34, 19, 'HANDS', '#c8a22a', '#1a1a1e'); kExt(226, 139); kBoard(280, 139, 54, 16, 'DAYS SAFE 0', '#2a4a2a');
  kStack(296, 192, 23); kDrum(150, 280, '#a83a32'); kMop(120, 164); kLitter(150, 164, 80, 30, 6, 411); kSheets(352, 244, 34, 40, 5, 8); paper(160, 60, 40, 40, 4, 3);
  places.push(['Filing room', 8, 28, 142, 104], ['Break shack', 156, 28, 134, 104], ['Parts cage', 296, 28, 144, 104], ['Saw floor', 8, 158, 326, 110], ['Yard office', 342, 158, 98, 154], ['Way out', 188, 288, 56, 30]);
  return done(); } };
