// Fairground: prize store, candy kitchen and the cash office (locked) behind the ticket hall; ticket office left, first aid and costumes right.
globalThis.BUILDING = {
  id: 'fair', W: 448, H: 320, floors: ['fg0'], from: { fg0: [224, 292] },
  say: { fg0: { 'Prize store': 'A hundred bears, all facing you.', 'Candy kitchen': 'Still smells of burnt sugar.', 'Cash office': 'Counted twice, never banked.', 'Ticket office': 'A roll of tickets, still on the spool.', 'Ticket hall': 'The queue rope is still up.', 'First aid': 'Sunburn and stings, mostly.', 'Way out': 'The turnstile clicks.' } },
  draw(fl) {
/*KIT*/
  floor('star', 'denim', 8, 28, 150, 104); floor('bigcheck', 'rose', 164, 28, 134, 104); floor('marble', 'olive', 304, 28, 136, 104);
  floor('turf', 'sand', 8, 158, 432, 154); floor('stripe', 'wine', 8, 158, 124, 154); floor('square', 'mint', 322, 158, 118, 154);
  shell(); face(8, 6, 150, 22, wall('diamond', 'denim', 'beadboard', 'white')); face(164, 6, 134, 22, wall('tile', 'rose', 'steel', 'steel')); face(304, 6, 136, 22, wall('panel', 'ash'));
  vwall(158, 6, 132); vwall(298, 6, 132);
  hwall(132, [[8, 54], [96, 112], [242, 100], [376, 64]], wall('stripe', 'racing', 'boards', 'white'), '#7a2a26'); gapV(62, 34, 132, 'star', 'denim'); gapV(208, 34, 132, 'bigcheck', 'rose'); gapV(342, 34, 132, 'marble', 'olive');
  vwall(132, 158, 42); vwall(132, 248, 64); vwall(316, 158, 42); vwall(316, 248, 64);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#5a1a1a'); for (let a = 206; a < 242; a += 9) R(a, 310, 5, 10, '#e8e4d4'); lamp(224, 300, 62, .75, '255,225,190'); doors.push(['out', 208, 304, 32, 12]);
  winF(44, 30); winF(150, 30); winF(268, 30); winF(380, 30);
  lockDoor(342, 133, '#b8302a');
  lamp(82, 70, 60, .5, '255,205,130'); lamp(230, 68, 56, .55, '255,190,100'); lamp(372, 68, 54, .5, '255,205,130'); lamp(66, 232, 60, .55, '255,190,100'); lamp(224, 222, 84, .6, '255,205,130'); lamp(380, 232, 60, .5, '235,240,250');
  strip(30, 29, 0); strip(236, 29, 0);
  for (let X = 140; X < 312; X += 6) { R(X, 160 + Math.round(Math.sin((X - 140) / 26) * 3), 1, 1, '#2a2a2a'); if (X % 12 === 2) R(X, 162 + Math.round(Math.sin((X - 140) / 26) * 3), 3, 4, ['#c03a2e', '#d9b02a', '#2a6aa8', '#3a8a4a'][(X / 12 | 0) % 4]); }
  // ---- the prize store
  const bears = (a, y, n) => { const k = ['#a8743a', '#c86a8a', '#4a86b4', '#d9b02a', '#7a4a6a'][n % 5]; R(a + 1, y - 7, 7, 7, k); R(a + 2, y - 11, 5, 5, k); R(a + 1, y - 12, 2, 2, k); R(a + 6, y - 12, 2, 2, k); R(a + 3, y - 9, 1, 1, '#17171a'); R(a + 5, y - 9, 1, 1, '#17171a'); R(a + 3, y - 4, 3, 3, lit(k, 1.4)); return 11; };
  const bits = (a, y, n) => { const k = ['#c03a2e', '#3a8a4a', '#2a6aa8'][n % 3]; R(a, y - 6, 6, 6, k); R(a, y - 6, 6, 1, lit(k, 1.4)); R(a + 2, y - 8, 2, 2, '#e8e4d4'); return 8; };
  shelfUnit(14, 34, 66, 38, 281, [bears, bears, bits], '#8a623c'); shelfUnit(86, 34, 66, 38, 283, [bits, bears, bits], '#8a623c'); site('prizes', 'Prize shelves', 46, 88, 'junk, mostly'); site('top', 'Top-shelf prizes', 118, 88, 'the good prizes');
  kStack(14, 100, 41); crate(134, 108, 18, 13, '#a8844e'); for (const [X, Y, k] of [[96, 100, '#c03a2e'], [108, 110, '#2a6aa8'], [88, 112, '#d9b02a']]) { R(X, Y, 9, 9, k); R(X + 1, Y + 1, 3, 3, lit(k, 1.6)); }
  // ---- the candy kitchen
  kStove(170, 34, 0); counter(198, 62, 62, '#a83a32', '#e8e4d4', () => { R(204, 48, 16, 13, '#c8ced2'); R(206, 46, 12, 3, '#8a9298'); R(207, 51, 10, 7, '#c8702e'); for (let i = 0; i < 4; i++) { R(226 + i * 8, 50, 6, 10, '#e8e4d4'); R(226 + i * 8, 50, 2, 10, '#c03a2e'); R(230 + i * 8, 50, 2, 10, '#c03a2e'); } });
  site('candy', 'Candy counter', 228, 92, 'sweets and mix'); kFridge(268, 34, '#e8e4d4'); site('cooler', 'Lemonade cooler', 280, 90, 'drink');
  sack(170, 100); sack(182, 108); sack(172, 116); kTable(244, 108, 40, () => { for (let i = 0; i < 4; i++) { R(249 + i * 9, 100, 1, 8, '#c89a6a'); R(247 + i * 9, 94, 5, 7, ['#c03a2e', '#c8702e'][i % 2]); R(248 + i * 9, 95, 2, 2, '#f8d8c8'); } });
  // ---- the cash office, behind the lock
  kSafe(312, 40); site('lk1', 'Cash safe', 322, 74, 'what they traded for', 1); meds(398, 34, 36, 34, 13); site('lk2', 'Medical trunk', 416, 84, 'medicine', 1);
  counter(342, 66, 48, '#4a4238', '#8a623c', () => { for (let i = 0; i < 5; i++) { R(348 + i * 8, 58 - i % 3, 6, 4 + i % 3, '#c9a24a'); R(348 + i * 8, 58 - i % 3, 6, 1, '#f0d47a'); } R(346, 52, 14, 4, '#5a8a5a'); });
  crate(312, 108, 20, 13, '#4d5a34'); paper(340, 90, 60, 30, 5, 95); chair(358, 92, '#3a4a3a');
  // ---- the ticket office
  pr(14, 164, 108, 26, 8, () => { R(14, 166, 108, 22, '#a8302a'); R(14, 166, 108, 2, '#e8786a'); for (let a = 20; a < 110; a += 34) { R(a, 169, 24, 14, '#2a3a44'); R(a + 2, 171, 4, 10, '#8ab8c8'); R(a + 8, 184, 8, 3, '#e8e4d4'); } });
  site('till', 'Ticket windows', 66, 204, 'the float'); counter(18, 248, 56, '#7a2a26', '#e8d8a8', () => { R(26, 236, 10, 10, '#c8702e'); R(29, 239, 4, 4, '#e8e4d4'); for (let i = 0; i < 14; i++) R(36 + i, 243 + (i % 4 < 2 ? 0 : 1), 1, 2, '#f0c850'); R(56, 238, 12, 8, '#5a6066'); });
  site('spool', 'Booth drawers', 46, 272, 'odds and ends'); chair(36, 280, '#2a6aa8'); kKeys(96, 214, 4); kBin(110, 284); kPoster(14, 280, 16, 24, 'FAIR');
  // ---- the ticket hall: the strength tester, the megaphone stand, the rope
  pr(148, 166, 24, 62, 10, () => { R(150, 214, 20, 12, '#5a1a1a'); R(150, 214, 20, 2, '#a8302a'); R(156, 172, 8, 44, '#e8e4d4'); for (let y = 176; y < 214; y += 6) R(156, y, 8, 2, '#c03a2e'); R(154, 166, 12, 8, '#d9b02a'); R(157, 168, 6, 3, '#f8e080'); R(158, 206, 4, 4, '#2a6aa8'); });
  site('card', 'Strength tester', 164, 244, 'something on a hook'); pr(266, 176, 34, 30, 8, () => { R(268, 190, 30, 14, '#8a623c'); R(268, 190, 30, 2, '#c09a60'); R(272, 182, 8, 8, '#e8e4d4'); R(280, 180, 6, 12, '#c03a2e'); R(286, 176, 8, 20, '#e8e4d4'); R(286, 176, 2, 20, '#c03a2e'); });
  site('lost', 'Lost property', 284, 222, 'bags and coats');
  for (const [a, b] of [[176, 254], [244, 254]]) { for (const X of [a, a + 28]) { R(X, b, 3, 14, '#c9a24a'); R(X - 1, b + 13, 5, 2, '#7a5a1a'); R(X, b - 1, 3, 2, '#f0d47a'); } for (let X = a + 3; X < a + 28; X++) R(X, b + 2 + Math.round(Math.sin((X - a - 3) / 25 * Math.PI) * 4), 1, 2, '#a8302a'); }
  kLitter(146, 250, 160, 56, 12, 97, ['#d9b02a', '#c03a2e', '#e8e4d4', '#2a6aa8']); kDrum(146, 286, '#c03a2e'); plant(298, 286, 1);
  // ---- first aid and the costume rail
  meds(328, 162, 34, 36, 15); site('aid', 'First aid cabinet', 344, 212, 'bandages and pills'); kCot(396, 166, '#7ab0a0');
  kRail(328, 238, 62); for (let i = 0; i < 5; i++) { const X = 332 + i * 12, k = ['#c03a2e', '#d9b02a', '#2a6aa8', '#7a4a8a', '#3a8a4a'][i]; R(X + 3, 240, 2, 3, '#c8ced2'); R(X, 243, 9, 20, k); R(X, 243, 9, 2, lit(k, 1.4)); R(X + 4, 246, 1, 16, '#e8e4d4'); R(X - 1, 258, 11, 3, lit(k, .7)); }
  site('costumes', 'Costume rail', 362, 274, 'pockets'); kBox(406, 280, 18, 13, '#a83a32'); kBox(420, 292, 14, 10); R(392, 290, 10, 6, '#c03a2e'); R(394, 286, 6, 5, '#d9b02a');
  places.push(['Prize store', 8, 28, 150, 104], ['Candy kitchen', 164, 28, 134, 104], ['Cash office', 304, 28, 136, 104], ['Ticket office', 8, 158, 124, 154], ['Ticket hall', 138, 158, 178, 130], ['First aid', 322, 158, 118, 154], ['Way out', 200, 288, 48, 30]);
  return done(); } };
