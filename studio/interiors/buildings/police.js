// Oakhaven police station: p0 ground floor, p1 the basement (evidence, range, armory cage).
globalThis.BUILDING = {
  id: 'police', W: 448, H: 320, floors: ['p0', 'p1'], from: { p0: [224, 296], p1: [244, 74] },
  say: {
    p0: {"Front desk": "The cooler is still full. Nobody stopped for a drink on the way out.", "Offices": "Two desks pushed together. Reyes on one, Kowalski on the other.", "Cells": "Every door is open. Nobody signed them out.", "Dispatch": "The last line in the log is Mill Street.", "Locker room": "Spare uniforms. Some are missing.", "Stairs down": "Evidence and the armory. Bring a light.", "Way out": "Tape across the doors, cut down the middle."},
    p1: {"Evidence room": "Bagged, tagged, and picked through for anything you could eat.", "Property": "What people had in their pockets when they were booked.", "Firing range": "Brass all over the floor.", "Armory": "A bedroll, a neat stack of empty tins, and a chain.", "Stairs up": "Up to the ground floor."}
  },
  draw(fl) {
/*KIT*/
  const bars = (X, Y, w, h, feet) => pr(X, Y, w, h, feet, () => { R(X, Y, w, 2, '#8a9298'); R(X, Y + h - 3, w, 3, '#4a5056'); R(X, Y + (h >> 1), w, 1, '#6a7278'); for (let a = X + 1; a < X + w; a += 5) { R(a, Y, 2, h, '#6a7278'); R(a, Y, 1, h, '#b8c0c6'); } });
  const desk = (X, Y, name, mug) => pr(X, Y - 8, 38, 30, 14, () => { R(X, Y, 38, 7, '#8a623c'); R(X, Y, 38, 1, '#b4875a'); R(X, Y + 7, 38, 15, '#5e4128'); R(X + 1, Y + 19, 36, 1, '#3c2818'); pc(X + 4, Y + 3, 0); R(X + 18, Y + 2, 8, 4, '#e8e4d4'); R(X + 19, Y + 3, 5, 1, '#8a8a80'); if (mug) { R(X + 30, Y + 1, 3, 4, mug); } if (name) { R(X + 1, Y + 9, 36, 8, '#c9a24a'); TC(name, X + 19, Y + 10, '#2a1c08'); } });
  const shelf = (X, Y, w, n) => cab(X, Y, w, 34, '#4a4c50', () => { for (let r = 0; r < 3; r++) { R(X + 1, Y + 9 + r * 10, w - 2, 2, '#8a9096'); for (let a = X + 3; a < X + w - 9; a += 10) if (H2(a, r, n) > .22) { R(a, Y + 2 + r * 10, 8, 7, H2(a, r, n + 1) > .5 ? '#b89868' : '#d8d0bc'); R(a + 2, Y + 4 + r * 10, 4, 2, '#c8322a'); } } });
  const locker = (X, Y, open) => cab(X, Y, 15, 30, '#4a5a78', () => { if (open) { R(X + 2, Y + 3, 11, 24, '#141820'); R(X + 4, Y + 6, 7, 10, '#26324a'); R(X + 6, Y + 8, 2, 2, '#d9b84a'); } else { for (let r = 0; r < 3; r++) R(X + 3, Y + 4 + r * 3, 9, 1, '#2a3448'); R(X + 11, Y + 16, 2, 4, '#c8ced2'); } });
  const A = ['#aab0b2', '#999fa2'], W = ['#b9c2c8', '#3f567a'];
  if (fl === 0) {
    tile(8, 28, 188, 104, '#9c8a6a', '#8e7d60', 10); tile(202, 28, 48, 104, '#80848a', '#74787e', 10); tile(256, 28, 184, 104, '#7c807c', '#707470', 16); tile(8, 158, 432, 40, A[0], A[1], 10); tile(8, 224, 128, 88, '#4e6470', '#465a66', 10); tile(142, 198, 164, 114, '#c2c4bc', '#8e9aa6', 12); tile(312, 224, 128, 88, '#8c8f8a', '#7f827d', 10);
    for (let X = 8; X < 440; X++) R(X, 177, 1, 2, '#2a3c66');
    shell(); face(8, 6, 188, 22, '#d4ccb4', '#6a5236'); face(202, 6, 48, 22, ...W); face(256, 6, 184, 22, '#9a9e9a', '#545a58');
    hwall(132, [[8, 72], [112, 90], [242, 88], [364, 76]], ...W); gapV(80, 32, 132, ...A); gapV(202, 40, 132, ...A); gapV(330, 34, 132, ...A); vwall(196, 6, 132); vwall(250, 6, 132);
    hwall(198, [[8, 50], [90, 52], [306, 50], [388, 52]], ...W); gapV(58, 32, 198, ...A); gapV(356, 32, 198, ...A); vwall(136, 198, 116); vwall(306, 198, 116); cap(8, 312, 196, 8); cap(244, 312, 196, 8);
    // front doors and lobby
    R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); R(200, 296, 48, 12, '#26324a'); TC('O.P.D.', 224, 300, '#d9b84a'); for (let i = 0; i < 24; i++) R(196 + (H2(i, 1, 61) * 56 | 0), 290 + (H2(i, 2, 61) * 18 | 0), 2, 1, i % 2 ? '#d9b02a' : '#d8f0f4'); lamp(224, 300, 56, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]);
    counter(180, 244, 80, '#33456a', '#c8b48a', () => { R(186, 240, 14, 5, '#e8e4d4'); R(206, 238, 9, 6, '#26324a'); pc(228, 243, 0); R(246, 239, 6, 5, '#d9b84a'); }); TC('FRONT DESK', 220, 251, '#f0e4c4'); site('frontd', 'Front desk', 208, 270, 'ammo');
    pr(276, 232, 14, 32, 10, () => { R(278, 232, 10, 13, '#8ac8e8'); R(279, 233, 2, 10, '#d8f4ff'); R(280, 245, 6, 2, '#5a8aa8'); R(276, 247, 14, 17, '#dfe5e6'); R(276, 247, 14, 1, '#fff'); R(280, 251, 2, 3, '#2a52c8'); R(284, 251, 2, 3, '#c8322a'); R(278, 257, 10, 2, '#8a969c'); }); site('cool', 'Water cooler', 283, 268, 'water');
    seats(146, 290, 4); seats(258, 290, 4); plant(146, 228, 1);
    for (const X of [42, 152, 270, 372]) { R(X, 312, 26, 7, '#39424a'); R(X + 2, 313, 22, 5, '#8ab8c8'); R(X + 12, 313, 2, 5, '#39424a'); R(X + 2, 313, 22, 1, '#d8f0f4'); }      // front windows
    // offices: the two partners, side by side
    desk(20, 62, 'REYES', '#c8322a'); desk(60, 62, 'KOWALSKI', '#e8e4d4'); chair(36, 88); chair(76, 88); desk(150, 62); chair(166, 88); desk(122, 100); site('desk1', "Reyes's desk", 39, 90, 'ammo'); site('card', "Kowalski's desk", 79, 90, 'the armory key'); site('desk2', 'Desk', 169, 90, 'ammo');
    for (const X of [112, 128, 144]) cab(X, 14, 15, 28, '#6a7274', () => { for (let r = 0; r < 3; r++) { R(X + 2, 17 + r * 8, 11, 6, '#545a5c'); R(X + 5, 19 + r * 8, 5, 1, '#c8ced2'); } }); site('files', 'Filing cabinets', 135, 46, 'scrap'); sgn('PATROL', 60, 12, '#26324a'); paper(20, 96, 170, 34, 20, 5); strip(30, 29, 0); strip(140, 29);
    // stairs
    stairs(204, 1, 40); TC('DOWN', 224, 62, '#f0d070'); doors.push(['dn', 206, 44, 36, 12]);
    // cells, doors swung open
    for (const [i, X] of [[0, 256], [1, 318], [2, 379]]) { bed(X + 6, 30, i === 1 ? '#6a7a5a' : '#8a7a62'); pr(X + 42, 30, 10, 14, 8, () => { R(X + 43, 30, 8, 5, '#c8d0d0'); R(X + 42, 35, 10, 7, '#e8eeee'); R(X + 44, 37, 6, 3, '#6a8a90'); }); bars(X, 68, 18, 28, 5); bars(X + 46, 68, 15, 28, 5); pr(X + 18, 68, 4, 40, 0, () => { R(X + 18, 68, 4, 2, '#8a9298'); for (let a = 0; a < 4; a += 2) R(X + 18 + a, 70 + a * 3, 1, 28, '#b8c0c6'); }); R(X + 24, 22, 14, 8, '#e8e4d4'); TC(String(i + 1), X + 31, 23, '#1a1a1a'); }
    for (const X of [316, 377]) pr(X, 28, 3, 68, 62, () => { R(X, 28, 3, 68, '#6a7278'); R(X, 28, 1, 68, '#b8c0c6'); });
    site('cell1', 'Bunk', 268, 58, 'whatever got left'); site('cell3', 'Bunk', 397, 58, 'whatever got left'); drag(345, 80, 345, 170); grime(262, 40, 170, 80, 12, 3); strip(338, 112, 0);
    // dispatch
    pr(12, 234, 76, 30, 16, () => { R(12, 244, 76, 20, '#3a4650'); R(12, 240, 76, 5, '#6a7884'); for (let i = 0; i < 3; i++) { const X = 16 + i * 24; R(X, 234, 18, 10, '#1a1e22'); R(X + 2, 236, 14, 6, i === 1 ? '#123a4a' : '#15181a'); R(X + 4, 250, 10, 6, '#20262c'); R(X + 5, 251, 2, 2, i === 1 ? '#5aff7a' : '#c8322a'); } }); site('disp', 'Radio console', 50, 272, 'batteries and ammo'); chair(48, 280); R(100, 232, 32, 24, '#d8d0bc'); for (let i = 0; i < 4; i++) { R(102, 236 + i * 5, 28, 1, '#8a9aa0'); R(104 + i * 7, 232, 1, 24, '#8a9aa0'); } R(116, 243, 3, 3, '#c8322a'); sgn('DISPATCH', 112, 300, '#26324a'); paper(20, 270, 100, 34, 12, 8);
    // locker room
    for (let i = 0; i < 6; i++) locker(322 + i * 18 + (i > 2 ? 8 : 0), 230, i === 1 || i === 4); site('lk1', 'Lockers', 347, 264, 'ammo'); site('lk2', 'Lockers', 409, 264, 'ammo'); pr(336, 284, 76, 9, 5, () => { R(336, 284, 76, 5, '#8a623c'); R(340, 289, 3, 4, '#3c2818'); R(404, 289, 3, 4, '#3c2818'); }); rug(318, 298, 30, 10, '#26324a', '#d9b84a');
    lamp(50, 250, 40, .5, '120,200,220');
    places.push(['Front desk', 180, 230, 112, 56], ['Offices', 8, 28, 188, 104], ['Cells', 256, 28, 184, 104], ['Dispatch', 8, 224, 128, 88], ['Locker room', 312, 224, 128, 88], ['Stairs down', 202, 28, 48, 60], ['Way out', 200, 288, 48, 30]);
  } else {
    const F = ['#6c6e6c', '#626462'], P2 = ['#8a8c84', '#4a4e4a'];
    tile(8, 28, 208, 104, '#77726a', '#6c675f', 16); tile(222, 28, 48, 104, F[0], F[1], 16); tile(276, 28, 164, 104, '#6e6a72', '#635f68', 16); tile(8, 158, 432, 40, F[0], F[1], 16); tile(8, 224, 128, 88, '#5c6468', '#545c60', 16); tile(142, 198, 298, 114, '#565c4e', '#4e5446', 16);
    shell(); face(8, 6, 208, 22, ...P2); face(222, 6, 48, 22, ...P2); face(276, 6, 164, 22, ...P2);
    hwall(132, [[8, 80], [120, 102], [262, 74], [370, 70]], ...P2); gapV(88, 32, 132, ...F); gapV(222, 40, 132, ...F); gapV(336, 34, 132, ...F); vwall(216, 6, 132); vwall(270, 6, 132);
    hwall(198, [[8, 50], [90, 46]], ...P2); gapV(58, 32, 198, ...F); vwall(136, 198, 116); cap(8, 312, 432, 8);
    // stairs
    stairs(224, 0, 40); TC('UP', 244, 62, '#f0d070'); doors.push(['up', 226, 44, 36, 12]);
    // evidence
    shelf(14, 20, 58, 11); shelf(80, 20, 58, 13); shelf(146, 20, 58, 15); shelf(30, 72, 62, 17); shelf(124, 72, 62, 19); site('ev1', 'Evidence shelves', 43, 58, 'food and odds'); site('ev2', 'Evidence shelves', 175, 58, 'food and odds'); site('ev3', 'Evidence boxes', 61, 110, 'food and odds'); crate(196, 112); crate(104, 116); paper(14, 56, 190, 70, 26, 14); lamp(108, 60, 50, .5); sgn('EVIDENCE', 45, 140, '#8a2a22');
    // property
    shelf(282, 20, 70, 23); shelf(362, 20, 70, 29); counter(300, 92, 90, '#4a4e4a', '#a8a89a', () => { R(308, 88, 12, 6, '#b89868'); R(340, 89, 9, 4, '#e8e4d4'); R(368, 87, 8, 7, '#26324a'); }); site('prop1', 'Property shelves', 317, 58, 'scrap'); site('prop2', 'Property counter', 345, 118, 'scrap'); sgn('PROPERTY', 404, 140, '#4a4e4a');
    // range
    for (const X of [22, 66, 106]) { R(X, 232, 18, 24, '#d8d0bc'); R(X + 6, 236, 6, 6, '#1a1a1e'); R(X + 4, 242, 10, 12, '#1a1a1e'); for (let i = 0; i < 7; i++) R(X + 3 + (H2(i, X, 31) * 12 | 0), 236 + (H2(i, X, 32) * 16 | 0), 1, 1, '#e8b030'); }
    counter(14, 276, 80, '#5a5444', '#8a8a7c', () => { R(22, 272, 10, 4, '#1a1a1e'); R(48, 271, 12, 6, '#4d5a34'); R(74, 273, 9, 3, '#d9b02a'); }); site('range', 'Shooting bench', 52, 302, 'ammo'); for (let i = 0; i < 60; i++) R(12 + (H2(i, 3, 41) * 118 | 0), 262 + (H2(i, 4, 41) * 48 | 0), 2, 1, '#c9a24a');
    // the armory cage
    bars(142, 198, 28, 26, 26); bars(204, 198, 236, 26, 26);
    R(170, 199, 2, 25, '#2a3036');
    pr(170, 199, 34, 25, 0, () => { R(170, 199, 34, 2, '#b8c0c6'); R(170, 221, 34, 3, '#4a5056'); for (let a = 171; a < 204; a += 5) { R(a, 199, 2, 25, '#8a9298'); R(a, 199, 1, 25, '#c8ced2'); } for (let i = 0; i < 30; i += 3) R(172 + i, 208 + (i % 6 ? 1 : 0), 3, 2, '#c8a860'); R(184, 210, 7, 7, '#d9b02a'); R(186, 207, 3, 3, '#8a6a2a'); }); cars[cars.length - 1].tag = 'vdoor';
    for (const X of [220, 262, 304]) cab(X, 232, 36, 30, '#3a3e42', () => { R(X + 2, 235, 32, 22, '#15181a'); for (let i = 0; i < 5; i++) if (H2(X, i, 51) > .35) { R(X + 4 + i * 6, 237, 2, 18, '#6a7278'); R(X + 3 + i * 6, 247, 4, 8, '#5a3c24'); } });
    for (const X of [350, 370]) pr(X, 240, 18, 22, 10, () => { for (let r = 0; r < 3; r++) { R(X, 240 + r * 7, 18, 7, '#4d5a34'); R(X, 240 + r * 7, 18, 1, '#7a8a50'); TC('9MM', X + 9, 241 + r * 7, '#e8d8a0'); } }); site('arm1', 'Ammo cans', 369, 270, 'ammo, lots of it', 1);
    for (const X of [398, 416]) locker(X, 232, 0); site('arm2', 'Riot lockers', 414, 270, 'ammo and scrap', 1);
    // where Reyes slept
    R(216, 290, 40, 14, '#4a5a3a'); R(218, 292, 10, 10, '#c8c0a8'); R(230, 292, 24, 10, '#5a6a46'); for (let i = 0; i < 12; i++) { R(264 + (i % 6) * 6, 298 - (i / 6 | 0) * 6, 5, 5, '#a8b0b4'); R(264 + (i % 6) * 6, 300 - (i / 6 | 0) * 6, 5, 2, '#c8322a'); } lantern(308, 294); lamp(310, 290, 52, .75); pr(280, 204, 40, 9, 0, () => sgn('ARMORY', 300, 204, '#8a2a22'), 225); strip(380, 228);
    places.push(['Evidence room', 8, 28, 208, 104], ['Property', 276, 28, 164, 104], ['Firing range', 8, 224, 128, 88], ['Armory', 156, 176, 284, 136], ['Stairs up', 222, 28, 48, 60]);
  }
  return done(); } };
