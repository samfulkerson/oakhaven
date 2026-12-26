// Maple Court: one house. Kids' room left as it was, bathroom, locked pantry across the back; kitchen, living room and garage across the front.
globalThis.BUILDING = {
  id: 'maple', W: 448, H: 320, floors: ['mc0'], from: { mc0: [208, 292] },
  say: { mc0: { 'Kids\u2019 room': 'Beds made. Nobody has touched it.', 'Bathroom': 'Three toothbrushes, one cup.', 'Pantry': 'Stocked for a long winter.', 'Kitchen': 'The calendar stops on a dentist visit.', 'Living room': 'The chairs still face the window.', 'Garage': 'Packing started, then stopped.', 'Way out': 'Shoes by the door, in a row.' } },
  wear: .9,
  draw(fl) {
/*KIT*/
  floor('carpet', 'sky', 8, 28, 160, 104); floor('hex', 'teal', 174, 28, 110, 104); floor('slab', 'oak', 290, 28, 150, 104);
  floor('check', 'mint', 8, 158, 144, 154); floor('parquet', 'mustard', 152, 158, 160, 154); floor('terrazzo', 'grey', 312, 158, 128, 154);
  tidy.push([8, 6, 160, 126]);
  shell(); face(8, 6, 160, 22, wall('dots', 'sky', 'beadboard', 'white')); face(174, 6, 110, 22, wall('subway', 'white', 'tile', 'teal')); face(290, 6, 150, 22, wall('plaster', 'sand'));
  vwall(168, 6, 132); vwall(284, 6, 132);
  hwall(132, [[8, 62], [104, 96], [234, 108], [376, 64]], wall('floral', 'rose', 'boards', 'walnut'), '#4a2e22'); gapV(70, 34, 132, 'carpet', 'sky'); gapV(200, 34, 132, 'hex', 'teal'); gapV(342, 34, 132, 'slab', 'oak');
  vwall(148, 158, 44); vwall(148, 248, 64); vwall(312, 158, 44); vwall(312, 248, 64);
  cap(8, 312, 180, 8); cap(228, 312, 212, 8); R(188, 308, 40, 12, '#3a2a20'); R(190, 310, 36, 10, '#5a7a9a'); R(190, 310, 36, 1, '#9ab4ca'); R(220, 314, 3, 2, '#f0d47a'); lamp(208, 300, 62, .75, '225,235,240'); doors.push(['out', 192, 304, 32, 12]);
  winF(36, 40); winF(116, 26); winF(244, 40); winF(360, 30);
  lockDoor(342, 133, '#c9a24a');
  lamp(86, 70, 62, .5, '255,205,130'); lamp(228, 70, 48, .5, '235,240,250'); lamp(364, 68, 54, .55, '255,190,100'); lamp(78, 232, 66, .55, '255,205,130'); lamp(232, 224, 80, .6, '255,190,100'); lamp(376, 232, 58, .45, '235,240,250');
  strip(70, 29, 0); strip(366, 29, 0);
  // ---- the kids' room
  kCot(14, 40, '#3a7a9a'); kCot(140, 40, '#c86a8a'); rug(58, 66, 60, 36, '#5a7a4a', '#e8d870');
  pr(52, 34, 62, 30, 8, () => { R(52, 36, 62, 26, '#e8e4d4'); R(52, 36, 62, 2, '#fff'); R(52, 48, 62, 2, '#a8a494'); for (let i = 0; i < 9; i++) { const k = ['#a83a32', '#3a5a8a', '#c8982a', '#3a7a4a'][i % 4]; R(55 + i * 6, 39 + i % 3, 4, 9 - i % 3, k); R(55 + i * 6, 39 + i % 3, 4, 1, lit(k, 1.4)); }
    R(57, 52, 10, 9, '#a8743a'); R(59, 50, 2, 2, '#a8743a'); R(63, 50, 2, 2, '#a8743a'); R(60, 55, 1, 1, '#17171a'); R(63, 55, 1, 1, '#17171a'); R(72, 53, 14, 8, '#3a5a8a'); R(74, 61, 3, 1, '#17171a'); R(81, 61, 3, 1, '#17171a'); R(92, 52, 8, 9, '#d8d4c4'); R(94, 54, 4, 4, '#a83a32'); });
  site('toys', 'Toy shelf', 82, 72, 'batteries and bits'); kBox(130, 108, 18, 13, '#3a7a9a'); for (const [X, Y, k] of [[66, 82, '#a83a32'], [74, 88, '#c8982a'], [68, 91, '#3a5a8a']]) { R(X, Y, 6, 5, k); R(X, Y, 6, 1, lit(k, 1.5)); }
  kFrame(20, 9, 26, 16, '#c9a24a'); pict(22, 11, 22, 12, sea); kNote(124, 9, 12, 14, '#3a7a4a'); kClock(146, 11);
  // ---- the bathroom
  pr(176, 36, 24, 62, 40, () => { R(176, 38, 24, 58, '#e8ecee'); R(176, 38, 24, 2, '#fff'); R(179, 43, 18, 48, '#b8c8cc'); R(181, 52, 14, 36, '#8ab0b8'); R(183, 55, 2, 12, '#d8f0f4'); R(186, 40, 4, 5, '#8a9298'); R(197, 40, 3, 56, '#c8ced2'); for (let y = 40; y < 74; y += 3) R(195, y, 5, 2, '#d8c870'); });
  meds(248, 34, 32, 34, 9); site('medicine', 'Medicine cabinet', 262, 82, 'medicine'); counter(206, 52, 34, '#e0e4e6', '#c8ced2', () => { R(214, 44, 14, 6, '#8ab0b8'); R(220, 39, 2, 6, '#8a9298'); R(232, 39, 5, 8, '#d8d4c4'); for (let i = 0; i < 3; i++) R(233 + i, 35 + i % 2, 1, 5, ['#a83a32', '#3a5a8a', '#3a7a4a'][i]); });
  kFrame(212, 9, 22, 17, '#d8dcd8'); R(214, 11, 18, 13, '#8aaab4'); R(216, 13, 2, 8, '#d8f0f4');
  pr(260, 98, 20, 24, 8, () => { R(262, 100, 16, 10, '#e8ecee'); R(262, 100, 16, 2, '#fff'); R(264, 110, 12, 10, '#c8d0d4'); R(266, 111, 8, 5, '#8ab0b8'); }); kBin(176, 108, '#8a9298'); kMat(206, 96, 30, 12, '#4a8a8a');
  // ---- the pantry, behind the lock
  const tins = (a, y, n) => can(a, y, ['#c8982a', '#a83a32', '#3a5a8a', '#3a7a4a'][n % 4]), jars = (a, y, n) => jar(a, y, ['#c8702e', '#7a9a4a', '#b83c32', '#8a5a7a'][n % 4]), bots = (a, y, n) => { bottle(a, y, ['#4a86b4', '#3a7a4a'][n % 2]); return 4; };
  shelfUnit(296, 34, 56, 34, 241, [jars, tins, jars], '#8a623c'); shelfUnit(380, 34, 56, 34, 243, [bots, tins, bots], '#8a623c'); site('lk1', 'Canned goods', 320, 84, 'sealed food', 1); site('lk2', 'Water shelves', 408, 84, 'water', 1);
  sack(304, 104); sack(316, 110); sack(308, 116); kBarrel(420, 98, '#3a5a7a'); crate(386, 108, 18, 12, '#8a6a42');
  // ---- the kitchen
  kFridge(14, 160, '#d8c8a0'); site('fridge', 'Fridge', 24, 204, 'food and drink'); kStove(40, 158, 0); counter(70, 184, 70, '#6a8a6a', '#e0dcc8', () => { R(78, 172, 14, 11, '#c8ced2'); R(80, 174, 10, 6, '#6a7278'); R(98, 176, 8, 8, '#a83a32'); R(98, 176, 8, 1, '#e8786a'); R(112, 179, 14, 3, '#e8e4d4'); R(130, 170, 5, 12, '#3a7a4a'); });
  site('cupboards', 'Cupboards', 104, 212, 'food'); kTable(40, 262, 60, () => { for (const a of [46, 66, 84]) { R(a, 255, 10, 7, '#e8e4d4'); R(a + 2, 257, 6, 3, '#a8c0d0'); } R(58, 251, 5, 8, '#d8d4c4'); }); chair(46, 246, '#8a623c'); chair(84, 246, '#8a623c'); chair(48, 280, '#8a623c'); chair(86, 282, '#8a623c'); kKeys(122, 165, 3); paper(16, 232, 40, 16, 4, 61); kBin(132, 284);
  // ---- the living room, and the front hall
  rug(188, 204, 88, 50, '#7a3a32', '#d8b85a'); kCouch(194, 164, 60, '#5a7a5a'); site('couch', 'Sofa', 224, 194, 'loose change'); kTable(208, 232, 44, () => { R(214, 226, 14, 8, '#3a5a8a'); R(214, 226, 14, 1, '#7a9aca'); R(232, 224, 6, 7, '#e8e4d4'); R(242, 228, 7, 4, '#17171a'); });
  books(274, 164, 32, 46, 63); plant(160, 164, 0);
  pr(150, 282, 26, 28, 9, () => { R(161, 292, 3, 18, '#6e4c2e'); R(152, 284, 22, 13, '#3a5a7a'); R(152, 284, 22, 4, '#6a8aaa'); R(155, 290, 16, 2, '#17171a'); R(172, 279, 2, 9, '#a83a32'); R(174, 279, 4, 4, '#a83a32'); });
  site('card', 'Mailbox', 164, 276, 'something that rattles'); pr(246, 280, 46, 20, 6, () => { R(246, 290, 46, 8, '#8a623c'); R(246, 290, 46, 1, '#c09a60'); for (const [a, k] of [[249, '#4a3420'], [259, '#a83a32'], [271, '#24221e'], [281, '#c86a8a']]) { R(a, 284, 7, 6, k); R(a, 284, 7, 1, lit(k, 1.5)); } });
  // ---- the garage
  kShelfW(322, 140, 1); kRail(380, 140, 56); kHooks(382, 143, 50, ['#8a9298', '#c8982a', '#3a7a4a']);
  counter(378, 184, 58, '#5a6066', '#8a623c', () => { R(384, 172, 16, 9, '#a83a32'); R(384, 172, 16, 2, '#e8786a'); R(404, 178, 14, 2, '#c8ced2'); R(422, 170, 8, 12, '#c8982a'); }); site('bench', 'Tool bench', 402, 212, 'tools and scrap');
  pr(352, 232, 76, 42, 16, () => { R(354, 270, 74, 4, 'rgba(0,0,0,.35)'); R(356, 246, 68, 20, '#7a3a32'); R(356, 246, 68, 3, '#c8705a'); R(368, 234, 38, 14, '#7a3a32'); R(372, 237, 14, 9, '#5a8aa0'); R(389, 237, 14, 9, '#5a8aa0'); R(374, 239, 2, 5, '#cfe6f0'); R(386, 252, 1, 12, '#4a1a14'); R(391, 254, 5, 2, '#c8ced2');
    for (const a of [362, 406]) { R(a, 262, 14, 12, '#17171a'); R(a + 4, 266, 6, 5, '#8a9298'); } R(420, 251, 4, 5, '#f0d47a'); kBox(372, 224, 14, 10); kBox(388, 226, 12, 8, '#3a5a7a'); });
  site('car', 'Packed car', 388, 290, 'what they meant to take'); kStack(322, 280, 15); kTyres(420, 284, 2); kBox(322, 190, 16, 12);
  places.push(['Kids\u2019 room', 8, 28, 160, 104], ['Bathroom', 174, 28, 110, 104], ['Pantry', 290, 28, 150, 104], ['Kitchen', 8, 158, 140, 154], ['Living room', 154, 158, 158, 118], ['Garage', 318, 158, 122, 154], ['Way out', 184, 288, 48, 30]);
  return done(); } };
