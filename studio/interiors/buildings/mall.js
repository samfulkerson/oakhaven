// Oakhaven Mall: m0 the ground floor, m1 upstairs.
globalThis.BUILDING = {
  id: 'mall', W: 960, H: 320, floors: ['m0', 'm1'], from: { m0: [480, 296], m1: [500, 74] },
  say: {
    m0: {"Electronics": "Every screen is black. The walkie-talkie pegs are mostly bare.", "Food court": "The freezers died with the backup generator.", "Christmas shop": "The lights aisle has one box-sized gap after another.", "Sporting goods": "The shutter is down. Somebody locked it from outside.", "Fountain": "Coins still in the water. A lot of wishes.", "Stairs up": "The cinema is upstairs.", "Bookshop": "Every map is gone. The romance shelf is untouched.", "Pharmacy": "The counter was cleared in a hurry.", "Shoes": "Hundreds of boxes. All the boots went first.", "Toys": "A train set, stopped halfway round.", "Bakery": "The bread went green, then grey.", "Hardware": "Every axe hook is empty.", "Music": "One guitar left, three strings.", "Camping": "A display tent. Someone lived in it.", "Way out": "A FEMA banner hangs over the doors."},
    m1: {"Cinema": "Popcorn on the floor. The show never finished.", "Security": "A sign-in sheet. Somebody kept counting.", "Clothing": "The mannequins were never dressed for winter.", "Furniture": "Six beds, all slept in.", "Arcade": "Every machine wants a coin it will never get.", "Salon": "Hair on the floor from one last trim.", "Pet shop": "Every cage is open. Somebody let them go.", "Candy": "The jars smell of sugar and mice.", "Jeweller": "Glass everywhere. Nobody can eat a ring.", "Gym": "A water cooler, and a towel nobody came back for.", "Photo studio": "A family backdrop, and an empty stool.", "Office": "A memo about holiday hours.", "Stairs down": "Back down to the ground floor."}
  },
  draw(fl) {
    // two wings drawn apart and joined: the middle and east (704 wide) sit 256 to the right of the west wing
    const A = this.part.call({ ...this, W: 264 }, fl, true), M = this.part.call({ ...this, W: 704 }, fl, false), D = 256, [c, g] = mk(960, 320);
    g.drawImage(A.c, 0, 0); g.drawImage(M.c, D, 0); g.drawImage(c, 372, 132, 24, 66, 248, 132, 24, 66);
    const at = (list, i) => list.map(q => { const r = q.slice(); r[i] += D; return r; }), seam = (q, x) => q[0] === x && q[1] === 6 && q[2] === 8;
    const join = (k, i) => A[k].concat(at(M[k], i));
    return { c, W: 960, H: 320, cars: A.cars.concat(M.cars.map(q => ({ ...q, x: q.x + D }))), sol: A.sol.filter(q => !seam(q, 256)).concat(at(M.sol.filter(q => !seam(q, 0)), 0), [[256, 6, 8, 152], [256, 198, 8, 122]]),
      cols: join('cols', 0), lights: join('lights', 0), glow: join('glow', 0), smoke: join('smoke', 0), places: join('places', 1), sites: join('sites', 2), doors: join('doors', 1), walls: join('walls', 0) };
  },
  part(fl, west) {
/*KIT*/
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  const tvs = (X, Y) => cab(X, Y, 56, 34, '#3a4046', () => { for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { R(X + 3 + i * 18, Y + 4 + r * 15, 14, 10, '#0c1014'); R(X + 4 + i * 18, Y + 5 + r * 15, 4, 1, '#4a6a7a'); } });
  const racks = (X, Y, n) => pr(X, Y, 40, 24, 8, () => { R(X, Y + 2, 40, 2, '#c8ced2'); R(X + 2, Y + 2, 2, 22, '#8a9298'); R(X + 36, Y + 2, 2, 22, '#8a9298'); for (let i = 0; i < 8; i++) { const k = ['#8a3a2e', '#3f5a86', '#4a7a4a', '#a8782a', '#6a4a86'][H2(i, n, 3) * 5 | 0]; R(X + 5 + i * 4, Y + 4, 3, 13 + (i % 3), k); R(X + 5 + i * 4, Y + 4, 3, 1, shadeHex(k, 1.4)); } });
  const row = (X, Y, n) => pr(X, Y, n * 14, 14, 8, () => { for (let i = 0; i < n; i++) { R(X + i * 14 + 1, Y, 12, 9, '#8a2a2e'); R(X + i * 14 + 1, Y, 12, 2, '#b8484c'); R(X + i * 14 + 2, Y + 9, 10, 3, '#5a1a1e'); R(X + i * 14, Y + 4, 1, 10, '#2a2a2e'); } });
  const tree = (X, Y) => pr(X, Y, 26, 36, 10, () => { for (let r = 0; r < 4; r++) { const w = 10 + r * 5; R(X + 13 - (w >> 1), Y + 4 + r * 7, w, 8, r % 2 ? '#2a5a34' : '#34683c'); for (let i = 2; i < w - 2; i += 5) R(X + 13 - (w >> 1) + i, Y + 8 + r * 7, 2, 2, ['#e8403a', '#f0d070', '#7ab0e8'][(i + r) % 3]); } R(X + 11, Y, 4, 4, '#f0d070'); R(X + 11, Y + 32, 4, 4, '#5a3a22'); });
  const arc = (X, Y, k) => pr(X, Y, 16, 30, 9, () => { R(X, Y, 16, 30, k); R(X, Y, 16, 4, shadeHex(k, 1.5)); R(X + 2, Y + 6, 12, 10, '#0c1014'); R(X + 4, Y + 9, 3, 2, '#7ae08a'); R(X + 9, Y + 12, 3, 2, '#e8403a'); R(X + 1, Y + 18, 14, 4, '#1a1a1e'); R(X + 4, Y + 17, 2, 3, '#d9b02a'); });
  const W = ['#ccc4b4', '#7a4a5a'], C = ['#c8c0b0', '#bab2a0'];
  if (west) {
    const C = ['#c8c0b0', '#bab2a0'], W = ['#ccc4b4', '#7a4a5a'];
    const F = fl === 0 ? [['#c89a62', '#b88a54'], ['#6a6e72', '#606468'], ['#4a2a4a', '#422442'], ['#4a6a3a', '#426032']] : [['#2a2a34', '#24242e'], ['#3a6a7a', '#34606e'], ['#b8b8b0', '#aaaaa2'], ['#7a5a3a', '#6e5032']];
    tile(8, 28, 120, 104, ...F[0], 10); tile(134, 28, 122, 104, ...F[1], 10); tile(8, 224, 120, 88, ...F[2], 10); tile(134, 224, 122, 88, ...F[3], 10); tile(8, 158, 248, 40, ...C, 16);
    shell(); face(8, 6, 120, 22, ...W); face(134, 6, 122, 22, ...W);
    for (const y of [132, 198]) { hwall(y, [[8, 35], [77, 96], [207, 49]], ...W); gapV(43, 34, y, ...C); gapV(173, 34, y, ...C); }
    vwall(128, 6, 132); vwall(128, 198, 116); cap(8, 312, 248, 8); win2(52); win2(180);
    if (fl === 0) {
      counter(30, 56, 72, '#a8682a', '#f0e8d8', () => { for (let i = 0; i < 5; i++) R(36 + i * 13, 51, 9, 5, '#c89a5a'); }); cab(14, 90, 30, 30, '#8a5a3a', () => { R(18, 96, 22, 12, '#2a1a10'); R(20, 104, 18, 3, '#e8803a'); }); site('bake', 'Bakery counter', 66, 80, 'food'); sgn('BAKERY', 66, 12, '#a8682a');
      for (const X of [142, 210]) cab(X, 34, 36, 36, '#7a6a5a', () => { for (let i = 0; i < 4; i++) { R(X + 5 + i * 8, 40, 2, 22, '#c8a060'); R(X + 3 + i * 8, 40, 6, 5, '#5a6066'); } }); crate(150, 100); crate(166, 104); crate(226, 98); site('tools', 'Tool racks', 160, 82, 'batteries and scrap'); sgn('HARDWARE', 195, 12, '#8a4a1a');
      for (let i = 0; i < 4; i++) { const X = 16 + i * 28; R(X + 5, 228, 3, 14, '#5a3a22'); R(X + 1, 240, 11, 12, ['#c03a2e', '#d9b02a', '#2a52a8', '#2a8a5a'][i]); R(X + 5, 243, 3, 4, '#1a1010'); } caseG(44, 274, 48, 22, () => { for (let i = 0; i < 6; i++) R(49 + i * 7, 280, 4, 8, '#2a2a2e'); }); site('music', 'Music cases', 68, 308, 'what people kept'); sgn('MUSIC', 100, 204, '#6a2a6a');
      pr(146, 236, 48, 34, 14, () => { for (let r = 0; r < 24; r++) R(170 - r, 238 + r, r * 2 + 1, 1, r % 6 ? '#c87a2a' : '#a8601a'); R(166, 248, 9, 14, '#3a2410'); }); crate(214, 242); crate(228, 250); crate(216, 292); site('camp', 'Camping gear', 224, 278, 'odds and ends'); rug(150, 282, 44, 20, '#2a3a5a', '#d9b02a'); sgn('CAMPING', 222, 204, '#3a5a2a');
      places.push(['Bakery', 8, 28, 120, 104], ['Hardware', 134, 28, 122, 104], ['Music', 8, 224, 120, 88], ['Camping', 134, 224, 122, 88]);
    } else {
      for (const X of [16, 72]) caseG(X, 46, 44, 24, () => { for (let i = 0; i < 6; i++) R(X + 5 + i * 6, 54 + (i % 2) * 3, 3, 3, i % 3 ? '#f0d070' : '#c8e8f0'); }); counter(36, 98, 56, '#3a3a4a', '#c8ccd0'); site('jewel', 'Display cases', 38, 86, 'what people kept'); paper(14, 76, 100, 40, 18, 141); sgn('JEWELLER', 66, 12, '#2a2a3a');
      for (const X of [144, 190]) pr(X, 44, 34, 26, 10, () => { R(X, 54, 34, 6, '#2a2a2e'); R(X + 2, 46, 5, 22, '#4a4e52'); R(X + 27, 46, 5, 22, '#4a4e52'); R(X + 4, 48, 26, 2, '#b8c0c4'); }); vend(226, 86, '#2a6aa8'); site('gym', 'Water cooler', 233, 116, 'water'); rug(146, 90, 56, 26, '#2a4a5a', '#8ab8c8'); sgn('GYM', 195, 12, '#1a5a6a');
      R(24, 226, 60, 24, '#8a9ab8'); R(24, 226, 60, 3, '#c8d0e0'); chair(50, 262); cab(96, 232, 24, 32, '#4a4a52', () => { R(100, 240, 16, 1, '#1a1a1e'); R(100, 250, 16, 1, '#1a1a1e'); }); site('photo', 'Studio cabinet', 108, 280, 'what people kept'); sgn('PHOTOS', 100, 204, '#4a4a6a');
      for (const [X, Y] of [[142, 248], [200, 248], [142, 290]]) counter(X, Y, 40, '#6e4c2e', '#8a6a4a', () => { pc(X + 6, Y - 1, 0); R(X + 22, Y - 4, 12, 4, '#e8e4d4'); }); site('office', 'Desk drawers', 220, 272, 'odds and ends'); paper(140, 260, 100, 40, 20, 151); sgn('OFFICE', 222, 204, '#5a4a3a');
      places.push(['Jeweller', 8, 28, 120, 104], ['Gym', 134, 28, 122, 104], ['Photo studio', 8, 224, 120, 88], ['Office', 134, 224, 122, 88]);
    }
    return done();
  }
  if (fl === 0) {
    tile(8, 28, 188, 104, '#3a4a5e', '#34425a', 12); tile(202, 28, 48, 104, C[0], C[1], 12); tile(256, 28, 184, 104, '#c8b890', '#8a4a3a', 12); tile(8, 158, 688, 40, C[0], C[1], 16); tile(8, 224, 128, 88, '#3e6a48', '#386040', 10); tile(142, 198, 164, 114, '#d4ccbc', '#c2baa8', 16); tile(312, 224, 128, 88, '#8a8e92', '#80848a', 10);
    tile(446, 28, 124, 104, '#9a7a54', '#8e704c', 10); tile(576, 28, 120, 104, '#d8e0dc', '#c4d0ca', 10); tile(446, 224, 124, 88, '#7a6a72', '#70606a', 10); tile(576, 224, 120, 88, '#5a6a9a', '#54628e', 10);
    shell(); face(446, 6, 124, 22, ...W); face(576, 6, 120, 22, ...W); face(8, 6, 188, 22, ...W); face(202, 6, 48, 22, ...W); face(256, 6, 184, 22, ...W);
    hwall(132, [[8, 72], [112, 90], [242, 88], [364, 127], [525, 94], [653, 43]], ...W); gapV(491, 34, 132, ...C); gapV(619, 34, 132, ...C); vwall(440, 6, 132); vwall(570, 6, 132); gapV(80, 32, 132, ...C); gapV(202, 40, 132, ...C); gapV(330, 34, 132, ...C); vwall(196, 6, 132); vwall(250, 6, 132);
    hwall(198, [[8, 50], [90, 52], [306, 50], [390, 101], [525, 94], [653, 43]], ...W); gapV(491, 34, 198, ...C); gapV(619, 34, 198, ...C); vwall(440, 198, 116); vwall(570, 198, 116); gapV(58, 32, 198, ...C); gapV(356, 34, 198, ...C); vwall(136, 198, 116); vwall(306, 198, 116); cap(8, 312, 196, 8); cap(244, 312, 452, 8);
    R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); lamp(224, 300, 56, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); win2(40); win2(150); win2(268); win2(492); win2(620);
    // electronics
    tvs(16, 30); tvs(128, 30); sgn('ELECTRONICS', 100, 12, '#2a6aa8'); for (const [i, X] of [[1, 20], [2, 130]]) { counter(X, 84, 52, '#2a4a6a', '#c8ccd0', () => { for (let a = 0; a < 4; a++) R(X + 5 + a * 12, 80, 6, 6, '#1a1e22'); }); site('elec' + i, 'Display counter', X + 26, 108, 'batteries and scrap'); } paper(20, 66, 160, 40, 14, 61); strip(90, 29, 0);
    stairs(204, 0, 40); TC('UP', 224, 62, '#f0d070'); doors.push(['up', 206, 44, 36, 12]);
    // food court
    for (const [i, X, k] of [[1, 264, '#8a2a22'], [2, 330, '#a8782a']]) { counter(X, 52, 50, k, '#d8d8d0', () => { R(X + 6, 46, 12, 8, '#8a9298'); R(X + 30, 49, 8, 5, '#c89a5a'); }); site('stall' + i, 'Food stall', X + 25, 76, 'food'); } sgn('FOOD COURT', 320, 12, '#8a2a22');
    meds(398, 40, 34, 40, 71); R(398, 40, 34, 3, '#e8ecec'); site('freez', 'Freezer', 415, 88, 'food and drink'); for (const X of [272, 326, 392]) { pr(X, 98, 22, 14, 7, () => { R(X, 98, 22, 9, '#d8d4c4'); R(X + 9, 107, 4, 5, '#5a5a5a'); R(X + 4, 100, 6, 4, '#c03a2e'); }); chair(X + 26, 100); }
    // fountain and cots
    pr(190, 222, 68, 34, 22, () => { R(190, 230, 68, 24, '#a8a8a0'); R(190, 230, 68, 3, '#d0d0c8'); R(195, 235, 58, 15, '#4a7a86'); R(218, 222, 12, 20, '#b8b8b0'); R(214, 222, 20, 3, '#d8d8d0'); for (let i = 0; i < 14; i++) R(198 + (H2(i, 1, 5) * 50 | 0), 238 + (H2(i, 2, 5) * 9 | 0), 2, 1, '#d9b02a'); });
    for (const [X, k] of [[152, '#4a5a3a'], [172, '#5a4a6a'], [264, '#4a5a3a'], [286, '#6a3a32']]) bed(X, 266, k); site('cot1', 'Cots', 168, 298, 'what people kept'); site('cot2', 'Cots', 280, 298, 'what people kept'); R(196, 201, 56, 12, '#e8e4da'); TC('FEMA', 224, 204, '#1f3f8a'); plant(146, 204, 1); plant(290, 204, 1);
    // christmas shop
    tree(14, 232); meds(92, 230, 36, 32, 81); site('xmas1', 'Shelves', 110, 268, 'odds and ends'); crate(60, 284); crate(78, 290); crate(20, 290); site('xmas2', 'Stock boxes', 74, 310, 'odds and ends'); for (let X = 12; X < 130; X += 7) R(X, 226 + (X % 14 ? 2 : 0), 2, 2, ['#e8403a', '#f0d070', '#7ab0e8', '#7ae08a'][X % 4]); sgn('HOLIDAY', 34, 204, '#2a5a34');
    // sporting goods, locked
    pr(356, 199, 34, 25, 0, () => { R(356, 199, 34, 25, '#7a8288'); for (let y = 201; y < 224; y += 3) R(356, y, 34, 1, '#4a5258'); R(370, 218, 6, 4, '#d9b02a'); }); cars[cars.length - 1].tag = 'vdoor';
    cab(316, 230, 40, 34, '#4a3a2a', () => { for (let i = 0; i < 6; i++) { R(320 + i * 6, 234, 2, 26, '#c8a060'); R(319 + i * 6, 234, 4, 8, '#a87838'); } }); cab(400, 230, 38, 34, '#3a4a34', () => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { R(403 + i * 9, 234 + r * 10, 7, 7, '#4d5a34'); R(403 + i * 9, 236 + r * 10, 7, 2, '#d9b02a'); } });
    crate(326, 292); crate(346, 294); crate(408, 292); site('lk1', 'Hunting racks', 336, 272, 'ammo', 1); site('lk2', 'Stock shelves', 418, 272, 'the best of the mall', 1); sgn('SPORTS', 416, 206, '#10141a'); strip(364, 229, 0);
    // the east wing
    books(452, 34, 34, 34, 101); books(530, 34, 34, 34, 103); books(462, 92, 40, 24, 105); site('book', 'Bookshelves', 469, 80, 'odds and ends'); paper(452, 72, 110, 44, 16, 107); sgn('BOOKS', 508, 12, '#5a3a22');
    meds(582, 34, 34, 36, 111); meds(656, 34, 34, 36, 113); counter(608, 92, 56, '#3a7a6a', '#e8ecec', () => { R(616, 87, 8, 6, '#e8e4d4'); R(640, 89, 6, 4, '#c03a2e'); }); site('rx', 'Pharmacy counter', 636, 116, 'medicine'); sgn('PHARMACY', 636, 12, '#2a7a4a');
    for (const [X, Y] of [[452, 232], [462, 232], [452, 241], [540, 232], [550, 232], [540, 241], [452, 290], [464, 292], [548, 290]]) crate(X, Y, 10, 8, '#b89a70'); seats(482, 268, 3); site('shoe', 'Shoe boxes', 458, 266, 'what people kept'); sgn('SHOES', 468, 204, '#4a3a5a');
    books(582, 230, 34, 30, 121); meds(656, 230, 34, 32, 123); pr(610, 274, 52, 24, 10, () => { R(610, 274, 52, 24, '#3a6a3a'); rect(x, 616, 278, 40, 16, '#8a8a84'); R(622, 276, 10, 6, '#c03a2e'); R(633, 277, 8, 5, '#2a52c8'); }); site('toys', 'Toy shelves', 599, 272, 'batteries and scrap'); sgn('TOYS', 596, 204, '#2a52a8');
    places.push(['Bookshop', 446, 28, 124, 104], ['Pharmacy', 576, 28, 120, 104], ['Shoes', 446, 224, 124, 88], ['Toys', 576, 224, 120, 88]);
    places.push(['Electronics', 8, 28, 188, 104], ['Food court', 256, 28, 184, 104], ['Christmas shop', 8, 224, 128, 88], ['Sporting goods', 340, 176, 70, 136], ['Fountain', 160, 198, 130, 70], ['Stairs up', 202, 28, 48, 60], ['Way out', 200, 288, 48, 30]);
  } else {
    tile(8, 28, 208, 104, '#3a1e2a', '#351a26', 6); tile(222, 28, 48, 104, C[0], C[1], 12); tile(276, 28, 164, 104, '#5a6468', '#525c60', 10); tile(8, 158, 688, 40, C[0], C[1], 16); tile(8, 224, 128, 88, '#d0c4b8', '#c0b4a8', 8); tile(142, 198, 164, 114, C[0], C[1], 16); tile(312, 224, 128, 88, '#9a7a54', '#8e704c', 10);
    tile(446, 28, 124, 104, '#2a2440', '#241e38', 8); tile(576, 28, 120, 104, '#d8ccd0', '#c6b8be', 8); tile(446, 224, 124, 88, '#7a8a6a', '#6e7e60', 10); tile(576, 224, 120, 88, '#e0a8b8', '#d498a8', 8);
    shell(); face(446, 6, 124, 22, ...W); face(576, 6, 120, 22, ...W); face(8, 6, 208, 22, '#5a2a3a', '#3a1a28'); face(222, 6, 48, 22, ...W); face(276, 6, 164, 22, ...W);
    hwall(132, [[8, 80], [120, 102], [262, 74], [370, 121], [525, 94], [653, 43]], ...W); gapV(491, 34, 132, ...C); gapV(619, 34, 132, ...C); vwall(440, 6, 132); vwall(570, 6, 132); gapV(88, 32, 132, ...C); gapV(222, 40, 132, ...C); gapV(336, 34, 132, ...C); vwall(216, 6, 132); vwall(270, 6, 132);
    hwall(198, [[8, 50], [90, 52], [306, 50], [388, 103], [525, 94], [653, 43]], ...W); gapV(491, 34, 198, ...C); gapV(619, 34, 198, ...C); vwall(440, 198, 116); vwall(570, 198, 116); gapV(58, 32, 198, ...C); gapV(356, 32, 198, ...C); vwall(136, 198, 116); vwall(306, 198, 116); cap(8, 312, 688, 8); win2(160); win2(208); win2(256); win2(492); win2(620);
    stairs(224, 1, 40); TC('DOWN', 244, 62, '#f0d070'); doors.push(['dn', 226, 44, 36, 12]);
    // cinema
    R(40, 6, 140, 24, '#10141a'); R(44, 9, 132, 18, '#d8dce0'); R(44, 9, 132, 2, '#f4f8fa'); for (const Y of [52, 80, 108]) { row(18, Y, 5); row(122, Y, 5); } site('seats1', 'Under the seats', 52, 74, 'dropped snacks'); site('seats2', 'Under the seats', 158, 102, 'dropped snacks'); paper(20, 50, 180, 74, 26, 91);
    // security office
    sgn('SECURITY', 358, 12, '#10141a'); counter(362, 62, 56, '#4a5660', '#aab4bc', () => { pc(368, 61, 1); pc(386, 61, 0); R(404, 58, 12, 7, '#e8e4d4'); }); site('card', 'Security desk', 390, 86, 'the shutter key'); for (let i = 0; i < 3; i++) cab(284 + i * 15, 36, 14, 28, '#3a4a6a', () => { R(286 + i * 15, 40, 10, 1, '#1a2438'); R(286 + i * 15, 43, 10, 1, '#1a2438'); }); site('lockr', 'Guard lockers', 306, 78, 'ammo'); R(412, 12, 22, 16, '#e8e4d4'); for (let i = 0; i < 5; i++) R(415, 15 + i * 2, 14 - i * 2, 1, '#3a3a3a'); chair(350, 92); paper(290, 96, 130, 24, 10, 93); strip(330, 29);
    // clothing
    racks(14, 230, 5); racks(92, 230, 9); racks(14, 278, 13); racks(92, 278, 17); site('cloth1', 'Clothing racks', 34, 264, 'pockets'); site('cloth2', 'Clothing racks', 112, 264, 'pockets'); sgn('OUTFITTERS', 34, 206, '#6a2a5a');
    // furniture: the beds somebody slept in
    for (const [i, k] of ['#3f5a86', '#8a3a2e', '#4a7a4a', '#6a4a86', '#a8782a', '#2e7a7a'].entries()) bed(320 + (i % 3) * 22, i < 3 ? 232 : 278, k); cab(400, 234, 30, 30, '#7a5636', () => { R(403, 240, 24, 1, '#38241a'); R(403, 250, 24, 1, '#38241a'); R(413, 244, 4, 2, '#d9b02a'); }); site('dress', 'Dresser', 415, 272, 'what people kept');
    seats(160, 270, 4); seats(240, 270, 4); seats(160, 222, 4); seats(240, 222, 4); vend(190, 232, '#8a2a22'); site('vend', 'Vending machine', 197, 262, 'food'); plant(290, 228, 1); sgn('CINEMA', 154, 140, '#8a2a22');
    // the east wing
    for (const [i, k] of ['#6a2a8a', '#2a52a8', '#8a2a2a'].entries()) { arc(452 + i * 20, 36, k); arc(510 + i * 20, 36, k); } arc(470, 90, '#2a6a5a'); arc(530, 90, '#a8782a'); site('arc', 'Arcade machines', 480, 76, 'batteries and scrap'); sgn('ARCADE', 508, 12, '#6a2a8a');
    for (const X of [590, 626, 662]) { R(X, 30, 22, 26, '#8ab8c8'); R(X, 30, 22, 2, '#d8f0f4'); chair(X + 8, 62); } meds(652, 92, 34, 30, 131); site('salon', 'Salon cabinet', 668, 130, 'medicine'); sgn('SALON', 636, 12, '#a84a6a');
    for (const [X, Y] of [[452, 232], [470, 232], [530, 232], [548, 232], [452, 286], [470, 286]]) pr(X, Y, 16, 16, 8, () => { R(X, Y, 16, 16, '#4a4e52'); for (let a = 2; a < 15; a += 3) R(X + a, Y + 2, 1, 13, '#b8c0c4'); }); sack(516, 290); sack(528, 294); sack(540, 290); site('pet', 'Feed sacks', 530, 310, 'food'); sgn('PETS', 468, 204, '#3a6a3a');
    counter(600, 262, 72, '#a84a6a', '#f0e0e4', () => { for (let i = 0; i < 6; i++) { R(606 + i * 11, 255, 7, 8, ['#e8403a', '#f0d070', '#7ab0e8', '#7ae08a'][i % 4]); R(606 + i * 11, 254, 7, 1, '#d8d8d0'); } }); site('candy', 'Candy counter', 636, 288, 'food'); sgn('CANDY', 596, 204, '#a84a6a');
    places.push(['Arcade', 446, 28, 124, 104], ['Salon', 576, 28, 120, 104], ['Pet shop', 446, 224, 124, 88], ['Candy', 576, 224, 120, 88]);
    places.push(['Cinema', 8, 28, 208, 104], ['Security', 276, 28, 164, 104], ['Clothing', 8, 224, 128, 88], ['Furniture', 312, 224, 128, 88], ['Stairs down', 222, 28, 48, 60]);
  }
  return done(); } };
