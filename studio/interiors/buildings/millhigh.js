// Millbrook High: the gym down the left, turned into a shelter; office and the Guard's supply room over the locker hall, classroom and cafeteria under it. Brick, gold and Guard green.
globalThis.BUILDING = {
  id: 'millhigh', W: 448, H: 320, floors: ['mh0'], from: { mh0: [100, 296] }, wear: .7,
  say: { mh0: { 'Gym shelter': 'Cots numbered one to sixty. The blankets are folded.', 'Principal’s office': 'A list of names for the bus. Half are ticked.', 'Guard supply room': 'Stencils and padlocks. The Guard meant to come back.', 'Locker hall': 'Some lockers were cleared out neatly. Some in a hurry.', 'Classroom': 'The date on the board never moved on.', 'Cafeteria': 'Trays stacked. Somebody washed up first.', 'Way out': 'NO SCHOOL, in tape, backwards from in here.' } },
  draw(fl) {
/*KIT*/
  floor('parquet', 'bone', 8, 28, 182, 284); floor('plaid', 'olive', 196, 28, 104, 82); floor('rubber', 'sand', 306, 28, 134, 82); floor('terrazzo', 'rose', 196, 136, 244, 60); floor('check', 'denim', 196, 222, 122, 90); floor('square', 'coral', 324, 222, 116, 90);
  shell(); face(8, 6, 182, 22, wall('brick', 'rust', 'boards', 'walnut')); face(196, 6, 104, 22, wall('damask', 'plum', 'boards', 'walnut')); face(306, 6, 134, 22, wall('shiplap', 'olive', 'hazard', 'mustard'));
  vwall(190, 6, 144); vwall(190, 188, 124); tile(190, 150, 6, 38, 'terrazzo', 'rose'); vwall(300, 6, 104);
  hwall(110, [[196, 36], [268, 80], [382, 58]], wall('subway', 'bone', 'tile', 'sky')); gapV(232, 36, 110, 'terrazzo', 'rose'); hwall(196, [[196, 24], [254, 122], [410, 30]], wall('paint', 'mustard', 'boards', 'walnut')); gapV(220, 34, 196, 'check', 'denim'); gapV(376, 34, 196, 'square', 'coral'); vwall(318, 222, 90);
  cap(8, 312, 72, 8); cap(120, 312, 320, 8); shopDoor(80, 308); lamp(100, 300, 66, .76, '215,232,240'); doors.push(['out', 84, 304, 32, 12]); for (const X of [20, 140, 230, 350, 396]) winF(X, 30);
  lamp(60, 70, 78, .66, '235,240,250'); lamp(140, 160, 84, .62, '235,240,250'); lamp(70, 250, 84, .66, '235,240,250'); lamp(248, 58, 58, .68); lamp(372, 56, 66, .6, '235,240,250'); lamp(316, 166, 92, .6, '235,240,250'); lamp(256, 262, 64, .66); lamp(382, 262, 64, .66);
  for (const [X, on] of [[258, 1], [370, 0]]) strip(X, 138, on);
  lockDoor(348, 111, '#5a6a3a');
  // ---- the gym: court lines under the cots
  const line = 'rgba(160,50,40,.55)'; rect(x, 24, 62, 150, 220, line); R(24, 172, 150, 2, line); for (let a = 0; a < 6.3; a += .08) R(99 + Math.cos(a) * 26, 172 + Math.sin(a) * 26, 2, 2, line); rect(x, 76, 62, 46, 44, line);
  const hoop = (X, Y) => { R(X, Y, 30, 17, '#e8e8e0'); rect(x, X + 9, Y + 6, 12, 9, '#c0302a'); R(X + 10, Y + 16, 10, 2, '#d8601a'); for (let a = 11; a < 19; a += 3) R(X + a, Y + 18, 1, 6, '#e8e8e0'); };
  hoop(84, 8); kBoard(20, 9, 52, 15, 'MILLERS', '#6a1a14', '#f0d47a'); kBoard(128, 9, 46, 15, '24  31', '#1a1a1e', '#ff6a50');
  for (const [X, Y, k, w] of [[20, 74, '#4a5a3a', 0], [46, 74, '#4a5a3a', 1], [134, 74, '#4a5a3a', 2], [160, 74, '#8a3a2e', 0], [20, 124, '#4a5a3a', 1], [46, 124, '#8a3a2e', 2], [134, 124, '#4a5a3a', 0], [160, 124, '#4a5a3a', 1], [20, 214, '#4a5a3a', 2], [46, 214, '#4a5a3a', 0], [160, 214, '#8a3a2e', 1]]) kCot(X, Y, k, w);
  const bleach = (X, Y) => pr(X, Y, 14, 60, 56, () => { for (let i = 0; i < 4; i++) { R(X, Y + i * 15, 14, 9, '#a87a4e'); R(X, Y + i * 15, 14, 1, '#d0a870'); R(X, Y + i * 15 + 9, 14, 6, '#5a3c26'); R(X + 2, Y + i * 15 + 10, 1, 4, '#8a9298'); } });
  bleach(8, 224); site('cots', 'Under a cot', 34, 166, 'odds and ends'); site('bags', 'Family bags', 148, 166, 'anything');
  const trolley = (X, Y) => { pr(X, Y, 30, 22, 9, () => { R(X, Y + 2, 30, 14, '#4a5a34'); R(X, Y + 2, 30, 2, '#8a9a5a'); R(X + 3, Y + 6, 10, 7, '#e8e4d4'); R(X + 7, Y + 7, 2, 5, '#c0302a'); R(X + 5, Y + 9, 6, 1, '#c0302a'); R(X + 17, Y + 6, 10, 2, '#d8c890'); for (const a of [2, 24]) R(X + a, Y + 16, 5, 5, '#17171a'); }); };
  trolley(138, 250); site('aid', 'Aid cart', 152, 286, 'medicine'); kStack(8, 30, 13); kMat(84, 289, 32, 12, '#4a5a3a');
  // ---- principal's office
  kTable(208, 66, 52, () => { pc(214, 68, 0); R(230, 60, 12, 10, '#e8e4d4'); for (let i = 0; i < 4; i++) { R(232, 62 + i * 2, 7, 1, '#8a8478'); if (i < 2) R(240, 62 + i * 2, 1, 1, '#3a8a4a'); } R(248, 62, 8, 7, '#c9a24a'); R(250, 64, 4, 3, '#a8261c'); }, '#5a3420'); chair(226, 40, '#4a2a1c');
  site('card', 'Principal’s desk', 234, 96, 'the supply key'); books(270, 34, 24, 30, 811); kFrame(200, 9, 22, 16, '#c9a24a'); R(203, 12, 16, 10, '#d8d0b8'); kClock(284, 10);
  // ---- the Guard's supply room
  const locker = (X, n) => pr(X, 34, 40, 34, 9, () => { R(X, 34, 40, 32, '#3e4a2e'); R(X, 34, 40, 1, '#8a9a6a'); for (let r = 0; r < 3; r++) { R(X + 2, 37 + r * 10, 36, 8, '#1e2416'); for (let i = 0; i < 3; i++) if ((i + r + n) % 4) { R(X + 4 + i * 11, 38 + r * 10, 10, 7, '#5a6a3e'); R(X + 4 + i * 11, 38 + r * 10, 10, 1, '#9aaa6a'); R(X + 6 + i * 11, 40 + r * 10, 6, 3, ['#e8e4d4', '#d8c890', '#e8e4d4'][(i + r) % 3]); if ((i + r) % 3 === 0) { R(X + 8 + i * 11, 40 + r * 10, 2, 3, '#c0302a'); R(X + 7 + i * 11, 41 + r * 10, 4, 1, '#c0302a'); } } } R(X, 66, 40, 2, '#1a2010'); });
  locker(312, 0); locker(396, 1); site('lk1', 'Guard medical', 332, 80, 'medicine', 1); site('lk2', 'Guard gear', 416, 80, 'the good stuff', 1); box(306, 28, 134, 34); kDrum(312, 84, '#4a5a34'); kStack(408, 86, 15); kBoard(352, 9, 38, 15, 'GUARD', '#3e4a2e');
  // ---- locker hall
  kLocker(268, 130, 3, '#8a6a22', 1); kLocker(382, 130, 3, '#8a6a22'); kLocker(196, 130, 3, '#8a6a22', 0); site('lockers', 'Student lockers', 286, 174, 'odds and ends'); site('lockers2', 'Staff lockers', 400, 174, 'anything');
  kSheets(230, 170, 160, 18, 9, 812); kLitter(300, 172, 80, 14, 4, 813); kExt(424, 140);
  // ---- classroom
  kBoard(258, 202, 56, 18, 'MAY 9', '#1e3a2a', '#d8e0d8');
  for (const [X, Y] of [[204, 260], [240, 260], [276, 260], [204, 290], [240, 290], [276, 290]]) kTable(X, Y, 24, () => { R(X + 6, Y - 4, 9, 6, '#e8e4d4'); R(X + 16, Y - 2, 5, 1, '#d8b02a'); }, '#c0945a');
  site('teacher', 'Teacher’s desk', 296, 246, 'odds and ends'); kTable(278, 232, 34, () => { R(284, 224, 8, 6, '#a83a32'); R(296, 225, 10, 5, '#e8e4d4'); }, '#5a3c26');
  // ---- cafeteria
  counter(330, 240, 66, '#8a9298', '#d8dee2', () => { for (let i = 0; i < 4; i++) { const a = 334 + i * 15; R(a, 230, 12, 7, '#4a5054'); R(a + 1, 231, 10, 5, '#23282e'); } }); vend(422, 224, '#2a4a7a', 'MILK');
  site('kitchen', 'Serving counter', 360, 266, 'food'); kTable(338, 292, 40, () => { for (let i = 0; i < 3; i++) R(342 + i * 12, 286, 9, 5, '#8a9298'); }, '#c0945a'); kTable(394, 292, 34, () => { R(400, 286, 9, 5, '#8a9298'); }, '#c0945a'); kBoard(336, 201, 34, 16, 'LUNCH', '#24303a');
  places.push(['Gym shelter', 8, 28, 182, 250], ['Principal’s office', 196, 28, 104, 82], ['Guard supply room', 306, 28, 134, 82], ['Locker hall', 196, 136, 244, 60], ['Classroom', 196, 222, 122, 90], ['Cafeteria', 324, 222, 116, 90], ['Way out', 76, 288, 48, 30]);
  return done(); } };
