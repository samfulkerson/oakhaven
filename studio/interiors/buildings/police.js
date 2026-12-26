// Oakhaven police station: p0 ground floor, p1 the basement (evidence, range, armory cage).
globalThis.BUILDING = {
  id: 'police', W: 448, H: 320, floors: ['p0', 'p1'], from: { p0: [224, 296], p1: [244, 74] },
  say: {
    p0: {"Front desk": "The cooler is still full. Nobody stopped for a drink on the way out.", "Offices": "Two desks pushed together. Reyes on one, Kowalski on the other.", "Cells": "Every door is open. Nobody signed them out.", "Dispatch": "The last line in the log is Mill Street.", "Locker room": "Spare uniforms. Some are missing.", "Stairs down": "Evidence and the armory. Bring a light.", "Way out": "Tape across the doors, cut down the middle."},
    p1: {"Evidence room": "Bagged, tagged, and picked through for anything you could eat.", "Property": "What people had in their pockets when they were booked.", "Firing range": "Brass all over the floor.", "Armory": "A bedroll, a neat stack of empty tins, and a chain.", "Stairs up": "Up to the ground floor."}
  },
  draw(fl) {
/*KIT*/
  const bars = (X, Y, w, h, feet) => pr(X, Y, w, h, feet, () => { R(X, Y, w, 3, '#8a9298'); R(X, Y, w, 1, '#d0d8dc'); R(X, Y + 2, w, 1, '#4a5258'); R(X, Y + h - 3, w, 3, '#4a5056'); R(X, Y + h - 3, w, 1, '#8a9298'); R(X, Y + (h >> 1), w, 2, '#6a7278'); R(X, Y + (h >> 1), w, 1, '#a8b0b6');
    for (let a = X + 1; a < X + w - 1; a += 5) { R(a, Y, 2, h, '#6a7278'); R(a, Y, 1, h, '#c0c8ce'); R(a + 1, Y + 1, 1, h - 2, '#444c52'); R(a, Y + (h >> 1), 2, 2, '#98a2a8'); R(a, Y + 1, 1, 1, '#f0f4f6'); if (H2(a, Y, 401) > .7) R(a + 1, Y + 5 + (H2(a, Y, 402) * (h - 10) | 0), 1, 3, '#8a5028'); } });
  const drawer = (X, Y, w, k) => { R(X, Y, w, 6, k); R(X, Y, w, 1, lit(k, 1.35)); R(X, Y + 5, w, 1, lit(k, .6)); R(X + w - 1, Y + 1, 1, 4, lit(k, .7)); R(X + (w >> 1) - 2, Y + 2, 5, 1, '#e0c878'); R(X + (w >> 1) - 2, Y + 3, 5, 1, lit(k, .5)); };
  const desk = (X, Y, name, mug) => pr(X, Y - 8, 38, 30, 14, () => { const k = '#8a623c'; R(X, Y, 38, 7, k); R(X, Y, 38, 1, lit(k, 1.55)); R(X, Y + 1, 1, 6, lit(k, 1.3)); for (let a = 3; a < 32; a += 8) R(X + a, Y + 2 + a % 3, 5, 1, lit(k, .86)); R(X, Y + 7, 38, 15, '#5e4128'); R(X, Y + 7, 38, 1, '#2e1e10'); R(X, Y + 8, 1, 14, '#7a5636'); R(X + 37, Y + 8, 1, 14, '#3c2818'); R(X + 1, Y + 21, 36, 1, '#2a1c0e');
    drawer(X + 2, Y + (name ? 17 : 9), 15, '#6e4c30'); drawer(X + 20, Y + (name ? 17 : 9), 16, '#6e4c30'); if (!name) { drawer(X + 2, Y + 15, 15, '#6e4c30'); drawer(X + 20, Y + 15, 16, '#6e4c30'); }
    pc(X + 4, Y + 3, 0); R(X + 3, Y + 4, 11, 2, '#8a8678'); for (let a = 4; a < 13; a += 2) R(X + a, Y + 4, 1, 1, '#d8d4c4');
    R(X + 17, Y + 1, 9, 5, '#d8d4c4'); R(X + 17, Y + 1, 9, 1, '#eeeade'); R(X + 18, Y + 3, 6, 1, '#7a7a70'); R(X + 18, Y + 5, 4, 1, '#7a7a70'); R(X + 23, Y + 3, 6, 1, '#2a52a8'); R(X + 29, Y + 4, 8, 3, '#c8a860'); R(X + 29, Y + 4, 8, 1, '#e8cc88');
    if (mug) { R(X + 31, Y - 1, 4, 5, mug); R(X + 31, Y - 1, 4, 1, lit(mug, 1.5)); R(X + 32, Y - 1, 2, 1, '#3a2416'); R(X + 34, Y, 1, 4, lit(mug, .6)); R(X + 35, Y + 1, 1, 2, mug); }
    if (name) { R(X + 1, Y + 9, 36, 7, '#c9a24a'); R(X + 1, Y + 9, 36, 1, '#f0d47a'); R(X + 1, Y + 15, 36, 1, '#8a6a22'); TC(name, X + 19, Y + 10, '#2a1c08'); } });
  const shelf = (X, Y, w, n) => cab(X, Y, w, 34, '#4a4c50', () => { R(X + 2, Y + 2, w - 4, 30, '#23262a'); for (let r = 0; r < 3; r++) { const y = Y + 2 + r * 10; let a = X + 3, i = 0; while (a < X + w - 9) { const q = H2(i, r, n), t = H2(i, r, n + 1) * 5 | 0; i++;
        if (q < .14) { a += 5; continue; }
        if (t < 2) { const k = t ? '#a8844e' : '#c8a878', hh = 6 + (q * 17 | 0) % 2; R(a, y + 8 - hh, 8, hh, k); R(a, y + 8 - hh, 8, 1, lit(k, 1.35)); R(a, y + 9 - hh, 1, hh - 1, lit(k, 1.15)); R(a + 7, y + 9 - hh, 1, hh - 1, lit(k, .65)); R(a + 2, y + 10 - hh, 4, 2, '#e4dcc4'); R(a + 3, y + 11 - hh, 2, 1, '#a83a32'); a += 9; }
        else if (t === 2) { R(a, y + 1, 6, 7, '#d8d4c4'); R(a, y + 1, 6, 1, '#f0ece0'); R(a + 1, y + 3, 4, 1, '#c8322a'); R(a + 1, y + 5, 3, 1, '#6a6458'); R(a + 5, y + 2, 1, 6, '#98947e'); a += 7; }
        else if (t === 3) a += jar(a, y + 8, ['#a86a2a', '#5a8a9a'][i % 2]) + 1;
        else a += bottle(a, y + 8, ['#3a7a4a', '#8a3a2a'][i % 2]) + 1; }
      R(X + 1, y + 8, w - 2, 2, '#8a9096'); R(X + 1, y + 8, w - 2, 1, '#c0c8cc'); for (let a = X + 6; a < X + w - 6; a += 14) R(a, y + 9, 5, 1, '#e8e4d4'); } for (const a of [1, w - 3]) { R(X + a, Y + 2, 2, 30, '#6a7278'); R(X + a, Y + 2, 1, 30, '#aab2b8'); } });
  const locker = (X, Y, open) => cab(X, Y, 15, 30, '#4a5a78', () => { R(X + 1, Y + 2, 13, 26, '#3c4a66'); if (open) { R(X + 2, Y + 3, 11, 24, '#10141c'); R(X + 2, Y + 8, 11, 1, '#6a7894'); R(X + 4, Y + 4, 6, 4, '#26324a'); R(X + 4, Y + 4, 6, 1, '#4a5a7a'); R(X + 6, Y + 6, 2, 1, '#d9b84a'); R(X + 4, Y + 10, 7, 12, '#2a3a58'); R(X + 4, Y + 10, 1, 12, '#4a5a80'); R(X + 6, Y + 10, 3, 2, '#d8d4c4'); R(X + 8, Y + 13, 2, 2, '#d9b84a'); R(X + 3, Y + 23, 4, 4, '#17171a'); R(X + 8, Y + 24, 4, 3, '#17171a'); R(X + 3, Y + 23, 4, 1, '#4a4a50'); R(X + 12, Y + 3, 3, 24, '#5a6a8a'); R(X + 12, Y + 3, 1, 24, '#8a9ab8'); }
    else { R(X + 2, Y + 3, 11, 24, '#50628a'); R(X + 2, Y + 3, 11, 1, '#8a9cc0'); R(X + 2, Y + 4, 1, 23, '#6a7ca6'); R(X + 12, Y + 4, 1, 23, '#323e5a'); for (let r = 0; r < 3; r++) { R(X + 4, Y + 5 + r * 3, 7, 1, '#1e2638'); R(X + 4, Y + 6 + r * 3, 7, 1, '#7a8cb4'); } R(X + 4, Y + 14, 7, 4, '#d8d4c4'); R(X + 5, Y + 15, 5, 1, '#6a6458'); R(X + 10, Y + 19, 2, 4, '#e0e4e6'); R(X + 10, Y + 22, 2, 1, '#6a7278'); R(X + 3, Y + 24, 3, 2, '#8a5028'); for (const y of [6, 22]) R(X + 1, Y + y, 1, 3, '#c0c8cc'); } });
  const HW = wall('paint', 'bone', 'tile', 'denim'), BW = wall('concrete', 'ash', 'band', 'ink');
  if (fl === 0) {
    floor('carpettile', 'denim', 8, 28, 188, 104); floor('slab', 'grey', 202, 28, 48, 104); floor('concrete', 'slate', 256, 28, 184, 104); floor('lino', 'ash', 8, 158, 432, 40); floor('carpet', 'slate', 8, 224, 128, 88); floor('terrazzo', 'bone', 142, 198, 164, 114); floor('hex', 'steel', 312, 224, 128, 88);
    for (let X = 8; X < 440; X++) R(X, 177, 1, 2, '#2a3c66');
    shell(); face(8, 6, 188, 22, wall('panel', 'ash', 'wainscot', 'walnut')); face(202, 6, 48, 22, HW); face(256, 6, 184, 22, wall('block', 'steel', 'band', 'ink'));
    hwall(132, [[8, 72], [112, 90], [242, 88], [364, 76]], HW); gapV(80, 32, 132, 'lino', 'ash'); gapV(202, 40, 132, 'lino', 'ash'); gapV(330, 34, 132, 'lino', 'ash'); vwall(196, 6, 132); vwall(250, 6, 132);
    hwall(198, [[8, 50], [90, 52], [306, 50], [388, 52]], HW); gapV(58, 32, 198, 'lino', 'ash'); gapV(356, 32, 198, 'lino', 'ash'); vwall(136, 198, 116); vwall(306, 198, 116); cap(8, 312, 196, 8); cap(244, 312, 196, 8);
    // front doors and lobby
    R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); R(200, 296, 48, 12, '#26324a'); TC('O.P.D.', 224, 300, '#d9b84a'); for (let i = 0; i < 24; i++) R(196 + (H2(i, 1, 61) * 56 | 0), 290 + (H2(i, 2, 61) * 18 | 0), 2, 1, i % 2 ? '#d9b02a' : '#d8f0f4'); lamp(224, 300, 56, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]);
    counter(180, 244, 80, '#33456a', '#c8b48a', () => { R(186, 239, 14, 7, '#e8e4d4'); R(186, 239, 14, 1, '#fff'); R(193, 239, 1, 7, '#8a8a80'); for (let y = 241; y < 245; y += 2) { R(187, y, 5, 1, '#6a7278'); R(195, y, 4, 1, '#6a7278'); } R(206, 238, 9, 6, '#26324a'); R(206, 238, 9, 1, '#5a6a90'); R(204, 236, 3, 3, '#17171a'); R(214, 236, 3, 3, '#17171a'); R(206, 235, 9, 2, '#17171a'); pc(228, 243, 0); R(246, 241, 7, 3, '#8a6a2a'); R(247, 238, 5, 4, '#d9b84a'); R(248, 238, 2, 1, '#fff0b0'); R(220, 241, 4, 4, '#4a6a5a'); R(221, 237, 1, 4, '#2a52a8'); R(223, 238, 1, 3, '#a83a32'); }); TC('FRONT DESK', 220, 251, '#f0e4c4'); site('frontd', 'Front desk', 208, 270, 'ammo');
    pr(276, 232, 14, 32, 10, () => { R(278, 233, 10, 12, '#8ac8e8'); R(279, 232, 8, 1, '#c8ecfa'); R(278, 233, 2, 11, '#d8f4ff'); R(286, 234, 2, 10, '#5a98c0'); R(278, 237, 10, 1, '#b8e4f8'); R(280, 245, 6, 2, '#3a6a88'); R(276, 247, 14, 17, '#d8dee0'); R(276, 247, 14, 1, '#fff'); R(276, 248, 1, 15, '#eef4f4'); R(289, 248, 1, 15, '#98a4aa'); R(278, 250, 10, 7, '#8a969c'); R(279, 250, 8, 1, '#5a666c'); R(280, 251, 2, 3, '#3a6ae8'); R(284, 251, 2, 3, '#d8423a'); R(278, 256, 10, 1, '#c8ced2'); for (let a = 279; a < 287; a += 2) R(a, 259, 1, 3, '#98a4aa'); R(288, 252, 3, 6, '#e8e4d4'); R(288, 252, 3, 1, '#fff'); }); site('cool', 'Water cooler', 283, 268, 'water');
    seats(146, 290, 4); seats(258, 290, 4); plant(146, 228, 1);
    for (const X of [42, 152, 270, 372]) { R(X, 312, 26, 7, '#39424a'); R(X + 2, 313, 22, 5, '#8ab8c8'); R(X + 12, 313, 2, 5, '#39424a'); R(X + 2, 313, 22, 1, '#d8f0f4'); }      // front windows
    // offices: the two partners, side by side
    desk(20, 62, 'REYES', '#c8322a'); desk(60, 62, 'KOWALSKI', '#e8e4d4'); chair(36, 88); chair(76, 88); desk(150, 62); chair(166, 88); desk(122, 100); site('desk1', "Reyes's desk", 39, 90, 'ammo'); site('card', "Kowalski's desk", 79, 90, 'the armory key'); site('desk2', 'Desk', 169, 90, 'ammo');
    for (const [n, X] of [112, 128, 144].entries()) cab(X, 14, 15, 28, '#6a7274', () => { for (let r = 0; r < 3; r++) { const y = 17 + r * 8; R(X + 2, y, 11, 7, '#626a6e'); R(X + 2, y, 11, 1, '#aab4b8'); R(X + 2, y + 6, 11, 1, '#33393c'); R(X + 12, y + 1, 1, 5, '#4a5256'); R(X + 4, y + 2, 7, 2, '#e8e4d4'); R(X + 5, y + 3, 3 + (r + n) % 3, 1, '#6a7278'); R(X + 5, y + 5, 5, 1, '#d8dee2'); } if (n === 1) { R(X + 2, 24, 11, 2, '#14181a'); R(X + 3, 23, 4, 2, '#d8b848'); R(X + 8, 22, 3, 3, '#e8e4d4'); } }); site('files', 'Filing cabinets', 135, 46, 'scrap'); sgn('PATROL', 60, 12, '#26324a'); paper(20, 96, 170, 34, 20, 5); strip(30, 29, 0); strip(140, 29);
    // stairs
    stairs(204, 1, 40); TC('DOWN', 224, 62, '#f0d070'); doors.push(['dn', 206, 44, 36, 12]);
    // cells, doors swung open
    for (const [i, X] of [[0, 256], [1, 318], [2, 379]]) { bed(X + 6, 30, i === 1 ? '#6a7a5a' : '#8a7a62'); pr(X + 42, 30, 10, 14, 8, () => { R(X + 43, 30, 8, 5, '#c8d0d0'); R(X + 43, 30, 8, 1, '#f4f8f8'); R(X + 50, 31, 1, 4, '#8a969a'); R(X + 48, 31, 2, 1, '#6a7278'); R(X + 42, 35, 10, 7, '#dce4e4'); R(X + 42, 35, 10, 1, '#fff'); R(X + 43, 37, 8, 4, '#98a4a8'); R(X + 44, 37, 6, 3, '#5a7a78'); R(X + 45, 38, 3, 1, '#8ab0a8'); R(X + 44, 42, 6, 2, '#aab4b8'); }); bars(X, 68, 18, 28, 5); bars(X + 46, 68, 15, 28, 5); pr(X + 18, 68, 4, 40, 0, () => { R(X + 18, 68, 4, 2, '#8a9298'); for (let a = 0; a < 4; a += 2) R(X + 18 + a, 70 + a * 3, 1, 28, '#b8c0c6'); }); R(X + 24, 22, 14, 8, '#e8e4d4'); TC(String(i + 1), X + 31, 23, '#1a1a1a'); }
    for (const X of [316, 377]) pr(X, 28, 3, 68, 62, () => { R(X, 28, 3, 68, '#6a7278'); R(X, 28, 1, 68, '#b8c0c6'); });
    site('cell1', 'Bunk', 268, 58, 'whatever got left'); site('cell3', 'Bunk', 397, 58, 'whatever got left'); drag(345, 80, 345, 170); grime(262, 40, 170, 80, 12, 3); strip(338, 112, 0);
    // dispatch
    pr(12, 234, 76, 30, 16, () => { R(12, 244, 76, 20, '#3a4650'); R(12, 240, 76, 5, '#6a7884'); R(12, 240, 76, 1, '#a8b6c0'); R(12, 244, 76, 1, '#222a32'); R(12, 245, 1, 19, '#5a6872'); R(87, 245, 1, 19, '#222a32'); R(12, 262, 76, 2, '#222a32');
      for (let i = 0; i < 3; i++) { const X = 16 + i * 24; R(X, 234, 18, 10, '#2a2e34'); R(X, 234, 18, 1, '#6a7278'); R(X + 2, 236, 14, 6, i === 1 ? '#123a4a' : '#101416'); if (i === 1) { R(X + 3, 237, 8, 1, '#7ae0f0'); R(X + 3, 239, 11, 1, '#4a98b0'); } else { R(X + 3, 237, 3, 1, '#3a464c'); R(X + 4, 238, 1, 3, '#3a464c'); } R(X + 7, 244, 4, 1, '#1a1e22');
        R(X + 2, 248, 15, 12, '#2c363e'); R(X + 2, 248, 15, 1, '#5a6a74'); for (let a = 0; a < 5; a++) R(X + 4, 250 + a * 2, 7, 1, '#141a1e'); R(X + 13, 250, 3, 3, '#c8ced2'); R(X + 14, 251, 1, 1, '#4a5258'); R(X + 13, 255, 2, 2, i === 1 ? '#5aff7a' : '#c8322a'); }
      R(34, 241, 5, 3, '#17171a'); R(33, 243, 7, 1, '#8a9298'); for (let a = 0; a < 9; a++) R(40 + a, 243 + (a % 2), 1, 1, '#17171a'); R(62, 240, 9, 4, '#d8d4c4'); R(63, 242, 6, 1, '#6a6458'); R(81, 237, 4, 6, '#a83a32'); R(81, 237, 4, 1, '#d8645a'); }); site('disp', 'Radio console', 50, 272, 'batteries and ammo'); chair(48, 280); R(100, 232, 32, 24, '#d8d0bc'); for (let i = 0; i < 4; i++) { R(102, 236 + i * 5, 28, 1, '#8a9aa0'); R(104 + i * 7, 232, 1, 24, '#8a9aa0'); } R(116, 243, 3, 3, '#c8322a'); sgn('DISPATCH', 112, 300, '#26324a'); paper(20, 270, 100, 34, 12, 8);
    // locker room
    for (let i = 0; i < 6; i++) locker(322 + i * 18 + (i > 2 ? 8 : 0), 230, i === 1 || i === 4); site('lk1', 'Lockers', 347, 264, 'ammo'); site('lk2', 'Lockers', 409, 264, 'ammo'); pr(336, 284, 76, 9, 5, () => { R(336, 284, 76, 5, '#8a623c'); R(336, 284, 76, 1, '#c89a6a'); R(336, 286, 76, 1, '#6e4c2e'); R(336, 288, 76, 1, '#4a3020'); for (const a of [352, 386]) R(a, 285, 1, 4, '#5e4128'); for (const a of [340, 372, 404]) { R(a, 289, 3, 4, '#4a5258'); R(a, 289, 1, 4, '#8a9298'); R(a - 1, 292, 5, 1, '#2a2e32'); } R(346, 283, 14, 4, '#26324a'); R(346, 283, 14, 1, '#4a5a7a'); R(354, 284, 2, 2, '#d9b84a'); R(392, 283, 8, 3, '#d8d4c4'); }); rug(318, 298, 30, 10, '#26324a', '#d9b84a');

    // ======== dressing: nothing above moved
    // offices: the wall of the job
    kCork(12, 9, 32, 16, 1); kBoard(78, 9, 30, 13, 'ROTA', '#d8d4c4', '#26324a'); kClock(160, 10); kExt(186, 9); kShelfW(172, 9, 12, 41);
    kStack(10, 30, 21); kStack(36, 30, 23); kBin(100, 66, '#4a5a78'); kBin(182, 70); kSafe(174, 30);
    kTable(14, 112, 26, () => { R(18, 105, 9, 10, '#2a2c30'); R(18, 105, 9, 2, '#8a9298'); R(20, 108, 5, 5, '#4a6a72'); R(21, 110, 3, 3, '#3a1c0e'); R(30, 110, 4, 5, '#d8d4c4'); R(35, 111, 3, 4, '#a83a32'); });
    kSheets(46, 116, 60, 10, 6, 121); kSheets(150, 118, 34, 10, 4, 123); kLitter(56, 40, 40, 14, 3, 125, ['#d8d4c4', '#26324a', '#8a623c']);
    // cells: scratched days, what was left on the floor
    for (const [X, n] of [[266, 14], [358, 9], [412, 17]]) for (let i = 0; i < n; i++) { R(X + i * 2 + (i / 5 | 0) * 2, 14, 1, 3, '#5a6064'); if (i % 5 === 4) for (let a = 0; a < 8; a++) R(X + i * 2 + (i / 5 | 0) * 2 - 7 + a, 16 - (a >> 2), 1, 1, '#5a6064'); }
    for (const X of [262, 326, 388]) { R(X + 2, 58, 9, 5, '#8a9298'); R(X + 3, 59, 7, 3, '#c8a860'); R(X + 12, 61, 4, 4, '#aab4ba'); R(X + 30, 52, 9, 11, '#6a7a8a'); R(X + 30, 52, 9, 1, '#9aaabb'); R(X + 32, 55, 5, 1, '#4a5a6a'); }
    kSheets(262, 104, 40, 14, 3, 127); kSheets(392, 102, 36, 18, 4, 129); seats(270, 118, 3, '#4a5058'); kBin(424, 114); kRail(268, 9, 0);
    R(416, 100, 14, 9, '#8a623c'); R(418, 101, 10, 6, '#d8d4c4'); for (let i = 0; i < 5; i++) R(398 + i * 4, 122 + (i % 2), 3, 1, '#c8ced2');
    // the hall: notices, the wanted wall, a bench
    kCork(12, 139, 42, 16, 2); kPoster(92, 139, 34, 16, 'WANTED', '#d8d4c4', '#8a2a22'); kPoster(132, 139, 44, 16, 'CURFEW', '#8a2a22'); kClock(184, 142); kExt(246, 139); kPoster(258, 139, 30, 16, 'TIPS', '#26324a'); kCork(292, 139, 34, 16, 3); kFrame(372, 140, 22, 15, '#c9a24a'); R(374, 142, 18, 11, '#26324a'); R(380, 144, 6, 7, '#d9b84a'); R(382, 146, 2, 3, '#8a6a22'); kShelfW(398, 139, 36, 43);
    seats(10, 162, 4, '#2e5a7a'); kBin(138, 160); kStack(410, 160, 25);
    kSheets(100, 180, 80, 14, 6, 131); kSheets(280, 164, 60, 24, 5, 133); kLitter(52, 182, 60, 10, 4, 135, ['#d8d4c4', '#c8982a', '#26324a']);
    // dispatch: the wall map, the files that came off the desk
    kFrame(12, 208, 40, 15, '#8a9298'); R(14, 210, 36, 11, '#c8d0b8'); for (let a = 18; a < 48; a += 9) R(a, 210, 1, 11, '#8a9aa0'); for (let b = 214; b < 221; b += 4) R(14, b, 36, 1, '#8a9aa0'); R(22, 212, 2, 2, '#c8322a'); R(33, 217, 2, 2, '#c8322a'); R(41, 213, 2, 2, '#2a52a8'); kClock(94, 209); kBoard(108, 209, 28, 13, 'CH 4', '#10141a', '#5aff7a');
    kStack(104, 260, 27); kBin(122, 232, '#26324a'); kSheets(42, 286, 36, 10, 4, 137); for (let i = 0; i < 40; i++) R(60 + i, 286 + Math.round(Math.sin(i / 5) * 3), 1, 2, '#17171a');
    // lobby: the queue, the flag, a tipped chair
    rope(150, 178, 262); plant(292, 204, 1); kBin(146, 204); seats(166, 206, 3); seats(246, 206, 3); kMat(204, 276, 40, 13, '#26324a');
    kSheets(150, 248, 24, 36, 4, 139); kSheets(266, 270, 32, 14, 3, 141); kLitter(172, 282, 24, 10, 3, 143, ['#d8d4c4', '#26324a', '#c8982a']);
    // locker room: hooks, showers that don't run, kit bags
    kHooks(312, 208, 40, ['#26324a', null, '#c8d0d4']); kPoster(392, 209, 44, 15, 'WASH UP', '#d8d4c4', '#26324a');
    for (const [X, Y, k] of [[318, 268, '#26324a'], [420, 280, '#3a4a3a']]) pr(X, Y, 16, 10, 6, () => { R(X, Y + 2, 16, 8, k); R(X + 1, Y + 1, 14, 2, lit(k, 1.4)); R(X, Y + 3, 1, 6, lit(k, 1.25)); R(X + 15, Y + 3, 1, 6, lit(k, .6)); R(X + 5, Y, 6, 2, '#17171a'); R(X + 3, Y + 5, 10, 1, lit(k, .65)); R(X + 11, Y + 6, 2, 2, '#d9b84a'); });
    kSheets(364, 298, 40, 8, 3, 145);
    lamp(50, 250, 40, .5, '120,200,220');
    places.push(['Front desk', 180, 230, 112, 56], ['Offices', 8, 28, 188, 104], ['Cells', 256, 28, 184, 104], ['Dispatch', 8, 224, 128, 88], ['Locker room', 312, 224, 128, 88], ['Stairs down', 202, 28, 48, 60], ['Way out', 200, 288, 48, 30]);
  } else {
    floor('slab', 'ash', 8, 28, 208, 104); floor('concrete', 'charcoal', 222, 28, 48, 104); floor('square', 'ash', 276, 28, 164, 104); floor('concrete', 'slate', 8, 158, 432, 40); floor('asphalt', 'slate', 8, 224, 128, 88); floor('plate', 'steel', 142, 198, 298, 114);
    shell(); face(8, 6, 208, 22, BW); face(222, 6, 48, 22, BW); face(276, 6, 164, 22, BW);
    hwall(132, [[8, 80], [120, 102], [262, 74], [370, 70]], BW); gapV(88, 32, 132, 'concrete', 'slate'); gapV(222, 40, 132, 'concrete', 'slate'); gapV(336, 34, 132, 'concrete', 'slate'); vwall(216, 6, 132); vwall(270, 6, 132);
    hwall(198, [[8, 50], [90, 46]], BW); gapV(58, 32, 198, 'concrete', 'slate'); vwall(136, 198, 116); cap(8, 312, 432, 8);
    // stairs
    stairs(224, 0, 40); TC('UP', 244, 62, '#f0d070'); doors.push(['up', 226, 44, 36, 12]);
    // evidence
    shelf(14, 20, 58, 11); shelf(80, 20, 58, 13); shelf(146, 20, 58, 15); shelf(30, 72, 62, 17); shelf(124, 72, 62, 19); site('ev1', 'Evidence shelves', 43, 58, 'food and odds'); site('ev2', 'Evidence shelves', 175, 58, 'food and odds'); site('ev3', 'Evidence boxes', 61, 110, 'food and odds'); crate(196, 112); crate(104, 116); paper(14, 56, 190, 70, 26, 14); lamp(108, 60, 50, .5); sgn('EVIDENCE', 45, 140, '#8a2a22');
    // property
    shelf(282, 20, 70, 23); shelf(362, 20, 70, 29); counter(300, 92, 90, '#4a4e4a', '#a8a89a', () => { R(308, 87, 13, 7, '#b89868'); R(308, 87, 13, 1, '#d8bc8c'); R(312, 89, 5, 3, '#e8e4d4'); R(326, 90, 7, 4, '#5a3c24'); R(327, 90, 5, 1, '#8a623c'); R(340, 88, 10, 6, '#e8e4d4'); R(341, 90, 7, 1, '#6a6458'); R(341, 92, 5, 1, '#6a6458'); R(354, 92, 5, 2, '#d9b84a'); R(355, 90, 2, 2, '#c8ced2'); R(368, 86, 9, 8, '#26324a'); R(368, 86, 9, 1, '#5a6a90'); R(370, 89, 5, 2, '#d8d4c4'); }); site('prop1', 'Property shelves', 317, 58, 'scrap'); site('prop2', 'Property counter', 345, 118, 'scrap'); sgn('PROPERTY', 404, 140, '#4a4e4a');
    // range
    for (const X of [22, 66, 106]) { kFrame(X - 1, 231, 20, 27, '#8a623c'); R(X, 232, 18, 24, '#d8d0bc'); R(X, 232, 18, 1, '#eeeade'); R(X + 6, 235, 6, 7, '#1a1a1e'); R(X + 4, 242, 10, 13, '#1a1a1e'); R(X + 2, 244, 2, 9, '#1a1a1e'); R(X + 14, 244, 2, 9, '#1a1a1e'); for (const r of [5, 3]) rect(x, X + 9 - r, 248 - r, r * 2, r * 2, '#8a8478'); for (let i = 0; i < 7; i++) { const a = X + 3 + (H2(i, X, 31) * 12 | 0), b = 236 + (H2(i, X, 32) * 16 | 0); R(a, b, 2, 2, '#e8b030'); R(a, b, 1, 1, '#4a3410'); } R(X + 8, 229, 2, 3, '#c8ced2'); }
    counter(14, 276, 80, '#5a5444', '#8a8a7c', () => { R(21, 272, 12, 3, '#2a2c30'); R(21, 272, 12, 1, '#6a7278'); R(23, 275, 3, 3, '#1a1a1e'); R(38, 273, 8, 4, '#3a3e42'); R(39, 271, 6, 2, '#3a3e42'); R(40, 274, 4, 1, '#6a7278'); R(48, 270, 13, 8, '#4d5a34'); R(48, 270, 13, 1, '#8a9a60'); R(51, 273, 7, 2, '#d8c890'); R(66, 274, 5, 3, '#d9b02a'); R(73, 272, 10, 5, '#c8a860'); for (let a = 74; a < 82; a += 2) R(a, 273, 1, 3, '#8a6a2a'); }); site('range', 'Shooting bench', 52, 302, 'ammo'); for (let i = 0; i < 60; i++) R(12 + (H2(i, 3, 41) * 118 | 0), 262 + (H2(i, 4, 41) * 48 | 0), 2, 1, '#c9a24a');
    // the armory cage
    bars(142, 198, 28, 26, 26); bars(204, 198, 236, 26, 26);
    R(170, 199, 2, 25, '#2a3036');
    pr(170, 199, 34, 25, 0, () => { R(170, 199, 34, 3, '#8a9298'); R(170, 199, 34, 1, '#d8dee2'); R(170, 221, 34, 3, '#4a5056'); R(170, 221, 34, 1, '#8a9298'); for (let a = 171; a < 204; a += 5) { R(a, 199, 2, 25, '#8a9298'); R(a, 199, 1, 25, '#d0d8dc'); R(a + 1, 200, 1, 23, '#4a5258'); } for (const y of [202, 216]) { R(170, y, 3, 5, '#c0c6ca'); R(170, y + 4, 3, 1, '#3a4046'); } for (let i = 0; i < 30; i += 3) { R(172 + i, 208 + (i % 6 ? 1 : 0), 3, 2, '#c8a860'); R(172 + i, 208 + (i % 6 ? 1 : 0), 1, 1, '#f0d890'); } R(184, 210, 9, 8, '#d9b02a'); R(184, 210, 9, 1, '#fff0a0'); R(192, 211, 1, 7, '#8a6a10'); R(188, 213, 1, 3, '#3a2a08'); R(186, 207, 5, 1, '#c8ced2'); R(186, 207, 1, 3, '#c8ced2'); R(190, 207, 1, 3, '#8a9298'); }); cars[cars.length - 1].tag = 'vdoor';
    for (const X of [220, 262, 304]) cab(X, 232, 36, 30, '#3a3e42', () => { R(X + 2, 235, 32, 23, '#15181a'); R(X + 2, 235, 32, 1, '#05070a'); for (let i = 0; i < 5; i++) { const a = X + 4 + i * 6; if (H2(X, i, 51) > .35) { R(a, 236, 2, 12, '#8a9298'); R(a, 236, 1, 12, '#d0d8dc'); R(a - 1, 243, 4, 6, '#3a3e42'); R(a - 1, 243, 4, 1, '#8a9298'); R(a - 1, 249, 4, 8, '#6e4828'); R(a - 1, 249, 1, 8, '#a87a4e'); R(a + 2, 250, 1, 7, '#3c2818'); } else { R(a - 1, 244, 4, 2, '#4a5258'); R(a, 253, 3, 2, '#e8e4d4'); } } R(X + 2, 247, 32, 2, '#6a7278'); R(X + 2, 247, 32, 1, '#aab2b8'); });
    for (const X of [350, 370]) pr(X, 240, 18, 22, 10, () => { for (let r = 0; r < 3; r++) { const y = 240 + r * 7; R(X, y, 18, 7, '#4d5a34'); R(X, y, 18, 1, '#8a9a60'); R(X, y + 1, 1, 6, '#6a7a44'); R(X + 17, y + 1, 1, 6, '#2e3820'); R(X, y + 6, 18, 1, '#232a16'); R(X + 6, y, 6, 1, '#2a2e32'); TC('9MM', X + 9, y + 1, '#e8d8a0'); } }); site('arm1', 'Ammo cans', 369, 270, 'ammo, lots of it', 1);
    for (const X of [398, 416]) locker(X, 232, 0); site('arm2', 'Riot lockers', 414, 270, 'ammo and scrap', 1);
    // where Reyes slept
    R(216, 290, 40, 14, '#4a5a3a'); R(218, 292, 10, 10, '#c8c0a8'); R(230, 292, 24, 10, '#5a6a46'); for (let i = 0; i < 12; i++) { R(264 + (i % 6) * 6, 298 - (i / 6 | 0) * 6, 5, 5, '#a8b0b4'); R(264 + (i % 6) * 6, 300 - (i / 6 | 0) * 6, 5, 2, '#c8322a'); } lantern(308, 294); lamp(310, 290, 52, .75); pr(280, 204, 40, 9, 0, () => sgn('ARMORY', 300, 204, '#8a2a22'), 225); strip(380, 228);

    // ======== dressing: nothing above moved
    // evidence: tags on the wall, boxes that wouldn't fit, a bicycle wheel nobody claimed
    kBoard(12, 8, 40, 12, 'BAG IT', '#d8d4c4', '#8a2a22'); kClock(150, 8); kStack(190, 66, 31); kStack(10, 72, 33); kBin(96, 66); kDrum(194, 26, '#4a4a3a'); kSheets(100, 108, 90, 16, 6, 151);
    for (const [X, Y] of [[46, 118], [130, 120], [158, 108]]) { R(X, Y, 10, 7, '#d8d4c4'); R(X, Y, 10, 1, '#f0ece0'); R(X + 2, Y + 2, 6, 3, '#8a6a4a'); R(X + 8, Y + 1, 3, 2, '#c8322a'); }
    kSpill(64, 120, 40, 10, 153, ['#c9a24a', '#c8ced2', '#a83a32']);
    // property: hooks full of coats, shoes without laces
    kHooks(280, 7, 72, ['#8a3a2e', '#3a4a6a', null, '#6a5a3a', '#2a2e34']); kBoard(362, 9, 70, 13, 'NO 1-90', '#24303a');
    kStack(280, 108, 35); kBin(422, 72); kStack(400, 108, 37); kSheets(300, 116, 80, 10, 5, 155);
    for (const X of [286, 296, 424]) { R(X, 70, 4, 7, '#3a2a18'); R(X + 5, 71, 4, 7, '#3a2a18'); R(X, 70, 4, 1, '#8a6a4a'); R(X + 5, 71, 4, 1, '#8a6a4a'); }
    // the hall
    kPoster(122, 139, 40, 16, 'SIGN IN', '#d8d4c4', '#26324a'); kShelfW(166, 139, 18, 45); kClock(186, 142); kExt(206, 139); kPoster(268, 139, 40, 16, 'CAMERA', '#26324a'); kCork(311, 139, 23, 16, 1);
    kStack(10, 162, 39); kDrum(36, 164, '#6a5a2a'); seats(278, 162, 3, '#4a5058'); kBin(420, 160); kStack(108, 162, 41); kSheets(100, 178, 70, 14, 4, 157); kSheets(300, 180, 90, 12, 4, 159);
    // range: ear muffs on the wall, a brass bucket
    kHooks(10, 208, 44, ['#a83a32', '#c8982a', '#a83a32']); kBoard(94, 209, 40, 13, 'LANE 3', '#10141a', '#f0d070');
    kBin(116, 282, '#8a7a2a'); kStack(100, 262, 43); kSpill(20, 302, 90, 8, 161, ['#c9a24a', '#e8cc78']);
    // the cage: crates, a gun table half stripped, his washing line
    crate(150, 232, 14, 12); crate(166, 236, 14, 12, '#4d5a34'); crate(154, 246, 14, 12, '#4d5a34'); kDrum(418, 284, '#4d5a34'); kStack(392, 286, 45);
    kTable(146, 288, 46, () => { R(150, 286, 20, 2, '#4a5258'); R(150, 286, 20, 1, '#aab2b8'); R(168, 287, 9, 4, '#6e4828'); R(174, 284, 2, 3, '#4a5258'); R(180, 286, 4, 5, '#c8982a'); R(181, 284, 2, 2, '#e0e4e6'); R(152, 291, 12, 3, '#d8d4c4'); });
    for (let a = 0; a < 60; a++) R(230 + a, 270 + Math.round(Math.sin(a / 60 * 3.14) * 4), 1, 1, '#8a9298'); for (const [a, k] of [[238, '#d8d4c4'], [254, '#26324a'], [270, '#8a9a8a']]) { R(a, 274, 9, 9, k); R(a, 274, 9, 1, lit(k, 1.3)); R(a + 8, 275, 1, 8, lit(k, .7)); R(a + 1, 273, 2, 2, '#c8a860'); }
    kLitter(320, 278, 70, 30, 7, 163, ['#8a9298', '#c8982a', '#4d5a34']); kSheets(330, 292, 40, 14, 2, 165);
    places.push(['Evidence room', 8, 28, 208, 104], ['Property', 276, 28, 164, 104], ['Firing range', 8, 224, 128, 88], ['Armory', 156, 176, 284, 136], ['Stairs up', 222, 28, 48, 60]);
  }
  return done(); } };
