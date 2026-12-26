// Millbrook, Clinic: a corridor down the middle, exam room, lab and dispensary behind it; cot ward, waiting room and break room in front. White, teal and one red.
globalThis.BUILDING = {
  id: 'millclinic', W: 448, H: 320, floors: ['mq0'], from: { mq0: [268, 296] }, wear: .7,
  say: { mq0: { 'Exam room': 'The paper on the table was never changed.', 'Lab': 'Samples, labelled. Nobody read the results.', 'Dispensary': 'Behind a door built to stop people exactly like you.', 'Cot ward': 'They ran out of beds before they ran out of people.', 'Waiting room': 'The numbers stop at 88.', 'Break room': 'Somebody’s coat, still on the chair.', 'Way out': 'Triage tags on the floor. Mostly yellow.' } },
  draw(fl) {
/*KIT*/
  floor('hex', 'sky', 8, 28, 142, 104); floor('diamond', 'mint', 156, 28, 136, 104); floor('mosaic', 'teal', 298, 28, 142, 104); floor('lino', 'sky', 8, 158, 432, 38); floor('slab', 'mint', 8, 222, 182, 90); floor('bigcheck', 'sky', 196, 222, 144, 90); floor('parquet', 'teal', 346, 222, 94, 90);
  shell(); face(8, 6, 142, 22, wall('tile', 'white', 'tile', 'sky')); face(156, 6, 136, 22, wall('shiplap', 'sky', 'tile', 'white')); face(298, 6, 142, 22, wall('metal', 'white', 'steel', 'steel'));
  hwall(132, [[8, 54], [96, 118], [248, 82], [364, 76]], wall('paint', 'teal', 'tile', 'white')); gapV(62, 34, 132, 'lino', 'sky'); gapV(214, 34, 132, 'lino', 'sky'); vwall(150, 6, 132); vwall(292, 6, 132); tile(330, 132, 34, 27, 'lino', 'sky');
  hwall(196, [[8, 70], [112, 130], [276, 94], [404, 36]], wall('pinstripe', 'sky', 'boards', 'white')); gapV(78, 34, 196, 'lino', 'sky'); gapV(242, 34, 196, 'lino', 'sky'); gapV(370, 34, 196, 'lino', 'sky'); vwall(190, 222, 90); vwall(340, 222, 90);
  cap(8, 312, 240, 8); cap(288, 312, 152, 8); shopDoor(248, 308); lamp(268, 300, 66, .78, '215,232,240'); doors.push(['out', 252, 304, 32, 12]); for (const X of [30, 140, 210, 390]) winF(X, 30);
  lamp(76, 58, 70, .6, '215,232,240'); lamp(222, 58, 70, .68, '215,232,240'); lamp(368, 58, 70, .62, '215,232,240'); lamp(120, 176, 70, .6, '235,240,250'); lamp(330, 176, 70, .55, '235,240,250'); lamp(96, 262, 80, .66); lamp(268, 250, 70, .55, '235,240,250'); lamp(392, 262, 56, .72);
  for (const [X, on] of [[40, 1], [170, 0], [300, 1]]) strip(X, 160, on);
  lockDoor(330, 133, '#2a8a8a');
  const cross = (X, Y, s = 1) => { R(X, Y, 11, 11, '#e8ece8'); R(X + 4, Y + 1, 3, 9, '#c0302a'); R(X + 1, Y + 4, 9, 3, '#c0302a'); R(X, Y + 11, 11, 1, 'rgba(0,0,0,.3)'); };
  // ---- exam room
  const exam = (X, Y) => pr(X, Y, 46, 22, 14, () => { R(X, Y + 6, 46, 10, '#3a7a78'); R(X, Y + 6, 46, 1, '#7ac0ba'); R(X, Y, 13, 9, '#4a8a88'); R(X, Y, 13, 1, '#8ad0ca'); R(X + 10, Y + 6, 30, 7, '#d8dcd4'); for (let a = 14; a < 40; a += 6) R(X + a, Y + 7, 1, 5, '#b8bcb4'); R(X + 42, Y + 5, 6, 7, '#c8ccc4'); for (const a of [2, 40]) { R(X + a, Y + 16, 4, 6, '#98a2a8'); R(X + a, Y + 16, 1, 6, '#d8dee2'); } });
  exam(30, 62); meds(96, 34, 36, 34); site('exam', 'Exam cabinet', 114, 80, 'medicine'); cross(68, 9);
  const stand = (X, Y) => pr(X, Y, 10, 30, 5, () => { R(X + 4, Y + 2, 1, 24, '#aab2b8'); R(X + 1, Y, 8, 1, '#c8ced2'); R(X + 1, Y + 1, 5, 8, 'rgba(210,232,240,.85)'); R(X + 1, Y + 1, 5, 1, '#f4fcff'); R(X + 2, Y + 5, 3, 3, '#e0c860'); R(X + 2, Y + 26, 6, 2, '#6a7278'); });
  stand(16, 52); chair(20, 100, '#3a6a6a'); kBin(132, 100, '#b8c2c6'); kFrame(20, 9, 20, 16, '#8a9298'); R(22, 11, 16, 12, '#e8e8e0'); R(29, 13, 3, 3, '#c8907a'); R(27, 16, 7, 6, '#c8907a');
  // ---- lab
  const scope = (X, Y) => { R(X + 2, Y + 8, 9, 3, '#2a2a2e'); R(X + 5, Y, 3, 8, '#3a4248'); R(X + 3, Y - 2, 4, 3, '#8a9298'); R(X + 3, Y + 5, 6, 1, '#c8ced2'); };
  counter(164, 52, 62, '#3a7a78', '#dce4e2', () => { scope(170, 36); for (let i = 0; i < 6; i++) { const a = 188 + i * 5; R(a, 40, 3, 9, 'rgba(220,240,244,.8)'); R(a, 44, 3, 5, ['#a8262a', '#d8b848', '#5a9a6a'][i % 3]); R(a, 39, 3, 1, '#2a2a2e'); } R(185, 49, 33, 3, '#8a623c'); });
  site('lab', 'Lab bench', 196, 82, 'medical parts'); kFridge(262, 34, '#d8e0e0'); site('cold', 'Sample fridge', 272, 80, 'medicine'); kShelfW(166, 9, 70, 611); kSpill(200, 96, 30, 18, 612, ['#a8262a', '#d8e8ea', '#d8b848']);
  // ---- dispensary
  meds(304, 34, 40, 36); meds(350, 34, 40, 36); meds(396, 34, 40, 36); site('lk1', 'Drug cabinet', 326, 82, 'medicine', 1); site('lk2', 'Drug cabinet', 418, 82, 'medicine', 1); cross(362, 9);
  kStack(306, 90, 7); kStack(408, 96, 9);
  // ---- corridor
  gurney(150, 168, 1); wheelch(402, 172); kExt(14, 138); kCork(112, 137, 50, 18); kPoster(166, 137, 40, 19, 'WASH', '#2a8a8a'); kNote(252, 139, 14, 16, '#c0302a'); kClock(408, 141);
  for (let i = 0; i < 26; i++) { const a = 20 + (H2(i, 1, 621) * 390 | 0), b = 166 + (H2(i, 2, 622) * 26 | 0); R(a, b, 4, 2, ['#e0c040', '#e0c040', '#c0302a', '#3a8a4a'][i % 4]); R(a - 2, b, 2, 1, '#8a8478'); }
  // ---- cot ward
  kCot(14, 232, '#3a7a78', 0); kCot(52, 232, '#8a8a7a', 1); kCot(100, 232, '#3a7a78', 2); curtV(40, 230, 46, '#5aa09a'); stand(140, 236); site('cots', 'Under the cots', 82, 286, 'odds and ends'); kBin(170, 230, '#c0302a'); site('waste', 'Supply trolley', 160, 290, 'medical parts'); counter(146, 292, 32, '#b8c2c2', '#eef2f0', () => { for (let i = 0; i < 4; i++) R(150 + i * 7, 278, 5, 7, ['#e8e4d4', '#4a86b4'][i % 2]); });
  // ---- waiting room
  seats(202, 234, 4, '#2a7a78'); seats(294, 234, 4, '#2a7a78'); kBoard(206, 201, 30, 17, '88', '#1a1a1e', '#ff6a50'); counter(300, 292, 36, '#3a7a78', '#dce4e2', () => { pc(308, 282, 0); R(322, 276, 10, 6, '#e8e4d4'); }); site('desk', 'Front desk', 318, 304, 'odds and ends');
  plant(200, 280, 1); kSheets(212, 262, 90, 26, 6, 631); kLitter(230, 270, 70, 20, 4, 632);
  // ---- break room
  kLocker(402, 228, 3, '#3a6a78'); site('lockers', 'Staff lockers', 420, 272, 'anything');
  chair(358, 250, '#5a3c26'); pr(354, 236, 14, 18, 0, () => { R(355, 238, 12, 15, '#c8c0aa'); R(355, 238, 12, 1, '#eee8d4'); R(360, 239, 2, 13, '#8a8472'); R(357, 246, 3, 4, '#a8a08a'); R(358, 236, 6, 3, '#d8d0b8'); });
  site('card', 'Coat on the chair', 362, 270, 'the dispensary key'); kTable(380, 292, 34, () => { R(386, 286, 6, 6, '#c0302a'); R(398, 287, 8, 5, '#e8e4d4'); }, '#8a623c'); kRail(352, 201, 14);
  places.push(['Exam room', 8, 28, 142, 104], ['Lab', 156, 28, 136, 104], ['Dispensary', 298, 28, 142, 104], ['Cot ward', 8, 222, 182, 90], ['Break room', 346, 222, 94, 90], ['Way out', 244, 288, 48, 30], ['Waiting room', 196, 222, 144, 70]);
  return done(); } };
