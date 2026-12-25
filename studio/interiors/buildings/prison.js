// Blackrock Penitentiary: bk0 the cell block (in through the west gate: sally port, then two rows of cells on a day room), bk1 the yard end (yard, mess, chapel,
// armory). Shut until the story opens it. The guard tower's door does not open: who lights the lantern up there is not this building's business.
globalThis.BUILDING = {
  id: 'prison', W: 448, H: 320, floors: ['bk0', 'bk1'], from: { bk0: [30, 160], bk1: [24, 110] },
  say: {
    bk0: {"Intake": "Height lines on the wall. The last one up there was over six foot.", "Visiting": "Three phones off the hook.", "Cell row": "Every door is rolled back.", "Day room": "The tables are bolted down. Nothing else stayed put.", "Control booth": "One switch opens every door on the block. It's down.", "Way out": "Two gates, both standing open.", "Yard door": "Out to the yard."},
    bk1: {"Yard": "Jumpsuits still on the line.", "Mess hall": "Trays stacked, benches pushed back.", "Chapel": "The candles are burned down to the tin.", "Guard room": "Vests gone from the pegs. The boots stayed.", "Armory": "Bars from floor to ceiling.", "South wall": "Something took the wall down from outside.", "Tower door": "Iron. It doesn't open from this side.", "Block door": "Back into the cell block."}
  },
  draw(fl) {
/*KIT*/
  const ORANGE = '#d8702a', IRON = '#6a7278';
  const bars = (X, Y, w, h, feet) => pr(X, Y, w, h, feet, () => { R(X, Y, w, 2, '#9aa2a8'); R(X, Y + h - 3, w, 3, '#3a4046'); R(X, Y + (h >> 1) - 3, w, 1, '#7a848a'); for (let a = X; a < X + w; a += 4) { R(a, Y, 1, h, '#b8c0c6'); R(a + 1, Y, 1, h, '#4a5056'); } });
  const wallBit = (X, Y, h) => pr(X, Y, 4, h, h - 6, () => { R(X, Y, 4, h, '#4c5258'); R(X, Y, 4, 3, '#7a828a'); R(X, Y, 1, h, '#8a929a'); R(X + 3, Y, 1, h, '#2a2e34'); });
  const bunk = (X, Y) => pr(X, Y, 14, 30, 24, () => { R(X, Y, 14, 30, '#3a4046'); R(X, Y, 14, 2, '#8a9298'); R(X + 1, Y + 3, 12, 25, '#c8c2ae'); R(X + 3, Y + 4, 8, 5, '#e8e4d4'); R(X + 1, Y + 14, 12, 14, '#5a626a'); R(X + 1, Y + 14, 12, 2, ORANGE); });
  const toilet = (X, Y) => pr(X, Y, 9, 13, 7, () => { R(X, Y, 9, 4, '#9aa2a8'); R(X, Y, 9, 1, '#d0d8dc'); R(X + 4, Y + 1, 2, 1, '#3a4046'); R(X + 3, Y + 4, 3, 2, '#7a848a'); R(X + 2, Y + 5, 5, 1, '#e8eeee'); R(X + 1, Y + 6, 7, 5, '#e8eeee'); R(X + 2, Y + 11, 5, 1, '#e8eeee'); R(X + 3, Y + 7, 3, 3, '#4a6a70'); R(X + 3, Y + 12, 3, 1, '#8a929a'); });
  const tally = (X, Y, n) => { for (let i = 0; i < n; i++) { R(X + i * 2 + (i / 5 | 0) * 2, Y, 1, 5, '#2a2420'); if (i % 5 === 4) R(X + (i - 4) * 2 + (i / 5 | 0) * 2 - 1, Y + 2, 10, 1, '#2a2420'); } };
  if (fl === 0) {
    floor('concrete', 'grey', 8, 28, 98, 284);
    floor('terrazzo', 'slate', 112, 104, 328, 110);
    floor('concrete', 'ash', 112, 28, 328, 76); floor('concrete', 'ash', 112, 214, 328, 98);
    for (let X = 114; X < 436; X += 8) { R(X, 116, 5, 2, '#c9a22a'); R(X, 202, 5, 2, '#c9a22a'); }
    shell(); face(8, 6, 98, 22, wall('block', 'ash', 'band', 'mustard')); face(112, 6, 328, 22, wall('concrete', 'slate', 'band', 'mustard'));
    // the west gate: two barred gates, both open
    R(0, 140, 8, 40, '#2a2e34'); R(2, 144, 6, 32, '#6a6e66'); doors.push(['out', 8, 140, 12, 40]); lamp(14, 160, 44, .8, '225,235,240');
    vwall(106, 6, 128); vwall(106, 186, 126); floor('concrete', 'grey', 106, 134, 6, 52);
    bars(44, 86, 11, 52, 46); bars(44, 182, 11, 52, 46); R(14, 140, 2, 40, '#c9a22a'); R(96, 140, 2, 40, '#c9a22a');
    // intake: the height chart, the desk, the property bins
    R(62, 6, 34, 21, '#d8d4c8'); for (let i = 0; i < 6; i++) { R(62, 8 + i * 3, i % 2 ? 8 : 14, 1, '#2a2a2a'); } TC('6FT', 87, 8, '#2a2a2a');
    pr(16, 56, 50, 28, 16, () => { R(16, 64, 50, 6, '#8a929a'); R(16, 64, 50, 1, '#c8ced2'); R(16, 70, 50, 14, '#4a5258'); pc(22, 67, 0); R(40, 65, 10, 4, '#e8e4d4'); R(54, 63, 7, 6, '#26221e'); });
    site('desk', 'Intake desk', 40, 92, 'what was taken off people');
    for (let i = 0; i < 2; i++) cab(70 + i * 17, 28, 16, 32, '#5a6268', () => { const X = 70 + i * 17; for (let r = 0; r < 3; r++) { R(X + 2, 31 + r * 9, 12, 7, '#2a2e34'); R(X + 3, 33 + r * 9, 8, 4, ['#d8702a', '#8a7448', '#4a5a78'][(r + i) % 3]); } });
    site('bins', 'Property bins', 86, 70, 'odds and ends');
    // visiting: booths, glass, phones off the hook
    for (let i = 0; i < 3; i++) { const X = 12 + i * 30; pr(X, 232, 28, 36, 10, () => { R(X, 232, 28, 26, 'rgba(170,205,215,.35)'); rect(x, X, 232, 28, 26, IRON); R(X + 4, 236, 1, 8, '#e8f4f8'); R(X, 258, 28, 6, '#8a929a'); R(X, 264, 28, 4, '#4a5258'); R(X + 20, 244, 4, 8, '#17171a'); R(X + 18, 252, 1, 7, '#17171a'); R(X + 16, 259, 5, 3, '#17171a'); });
      chair(X + 11, 276, '#4a5258'); }
    // the top row of cells
    for (let i = 0; i < 6; i++) { const X = 113 + i * 54;
      bunk(X + 7, 34); toilet(X + 38, 34); wallBit(X, 28, 78); bars(X + 4, 76, 9, 30, 6); bars(X + 41, 76, 13, 30, 6);
      R(X + 24, 10, 10, 9, '#d8d4c8'); TC(String(i + 1), X + 29, 12, '#1a1a1a'); if (i % 2 === 0) tally(X + 6, 11, 8 + i * 3);
      if (i === 2) { R(X + 36, 12, 8, 7, '#8ab0c8'); R(X + 38, 15, 4, 4, '#5a8a4a'); } if (i === 5) R(X + 42, 62, 8, 3, '#e8e4d4'); }
    wallBit(436, 28, 78);
    site('cell2', 'Bunk, cell 2', 187, 68, 'what got hidden'); site('cell5', 'Bunk, cell 5', 349, 68, 'what got hidden');
    // the bottom row, facing up
    for (let i = 0; i < 6; i++) { const X = 113 + i * 54;
      wallBit(X, 232, 80); bunk(X + 8, 276); toilet(X + 38, 294); bars(X + 4, 214, 9, 30, 6); bars(X + 41, 214, 13, 30, 6);
      R(X + 24, 303, 12, 8, '#d8d4c8'); TC(String(i + 7), X + 30, 304, '#1a1a1a'); if (i % 3 === 1) R(X + 30, 270, 9, 6, '#e8e4d4'); }
    wallBit(436, 232, 80);
    site('cell8', 'Bunk, cell 8', 189, 286, 'what got hidden'); site('cell10', 'Bunk, cell 10', 297, 286, 'what got hidden');
    // the day room
    for (const [X, Y] of [[170, 146], [256, 158]]) { pr(X, Y, 38, 24, 14, () => { R(X + 4, Y, 8, 5, IRON); R(X + 26, Y, 8, 5, IRON); R(X + 2, Y + 5, 34, 10, '#9aa2a8'); R(X + 2, Y + 5, 34, 1, '#d0d8dc'); R(X + 17, Y + 15, 4, 8, '#4a5056'); R(X + 4, Y + 18, 8, 5, IRON); R(X + 26, Y + 18, 8, 5, IRON); R(X + 9, Y + 8, 4, 3, '#e8e4d4'); R(X + 22, Y + 9, 5, 3, ORANGE); }); }
    vend(122, 110, '#7a2c20'); site('vend', 'Snack machine', 129, 142, 'something to eat');
    // the control booth, at the far end
    pr(332, 128, 60, 44, 20, () => { R(332, 128, 60, 26, 'rgba(160,200,212,.3)'); rect(x, 332, 128, 60, 26, IRON); R(352, 128, 2, 26, IRON); R(372, 128, 2, 26, IRON); R(332, 154, 60, 18, '#4a5258'); R(332, 154, 60, 3, '#8a929a'); for (let i = 0; i < 12; i++) R(338 + i * 4, 160, 2, 4, i % 5 === 0 ? '#c8322a' : '#c9a22a'); R(372, 148, 9, 6, '#15181a'); });
    site('booth', 'Control booth', 362, 182, 'batteries, maybe');
    // out to the yard
    R(440, 140, 8, 40, '#2a2e34'); R(440, 144, 5, 32, '#8a929a'); R(441, 158, 3, 4, '#c9a22a'); doors.push(['dn', 428, 140, 12, 40]); TC('YARD', 424, 130, '#f0d070');
    paper(120, 112, 200, 90, 16, 21); paper(14, 96, 30, 60, 6, 4); drag(236, 128, 236, 196);
    lamp(150, 126, 54, .5, '235,240,250'); strip(200, 29, 0); strip(300, 29, 0); lamp(300, 170, 60, .35); lamp(224, 262, 40, .25);
    places.push(['Intake', 8, 28, 98, 100], ['Visiting', 8, 214, 98, 98], ['Cell row', 112, 28, 328, 82], ['Day room', 112, 104, 210, 108], ['Control booth', 322, 118, 80, 78], ['Way out', 8, 132, 44, 56], ['Yard door', 404, 132, 36, 56]);
  } else {
    floor('dirt', 'ash', 8, 28, 288, 156);
    floor('asphalt', 'charcoal', 52, 66, 150, 100);
    floor('diamond', 'slate', 302, 28, 138, 156);
    floor('parquet', 'cherry', 8, 210, 104, 102);
    floor('lino', 'olive', 118, 210, 178, 102);
    floor('dirt', 'ash', 302, 210, 138, 102);
    shell(); face(8, 6, 288, 22, wall('stone', 'grey', 'band', 'mustard')); face(302, 6, 138, 22, wall('block', 'slate', 'steel', 'slate'));
    // walls between the yard and the rooms
    hwall(184, [[8, 38], [78, 102], [214, 82]], wall('block', 'ash', 'band', 'mustard')); gapV(46, 32, 184, '#8a4a3a', '#7e4234'); gapV(180, 34, 184, '#7a7e5a', '#6e7250');
    hwall(184, [[302, 46], [384, 56]], wall('block', 'slate', 'band', 'mustard')); gapV(348, 36, 184, '#8a8a80', '#7e7e74');
    vwall(296, 6, 90); vwall(296, 136, 176); floor('dirt', 'ash', 296, 96, 6, 40); vwall(112, 210, 102);
    cap(8, 312, 432, 8);
    // the way back
    R(0, 90, 8, 40, '#2a2e34'); R(3, 94, 5, 32, '#8a929a'); doors.push(['up', 8, 90, 12, 40]);
    // the painted sheet on the block wall
    R(120, 8, 64, 17, '#e8e4da'); TC('STAY AWAY', 152, 13, '#b8302a'); R(122, 8, 2, 2, IRON); R(180, 8, 2, 2, IRON);
    // the court, the hoop, the weights
    rect(x, 56, 70, 142, 92, '#c8c6be'); for (let a = 0; a < 40; a++) R(126 + Math.round(Math.cos(a / 40 * 6.283) * 15), 116 + Math.round(Math.sin(a / 40 * 6.283) * 13), 1, 1, '#c8c6be'); R(126, 70, 1, 92, '#c8c6be'); rect(x, 56, 98, 24, 36, '#c8c6be'); rect(x, 174, 98, 24, 36, '#c8c6be');
    pr(56, 92, 16, 34, 5, () => { R(58, 94, 2, 30, IRON); R(56, 92, 12, 10, '#e8e4da'); rect(x, 58, 95, 8, 5, '#c8322a'); R(62, 101, 8, 2, '#d8702a'); });
    for (const [X, Y] of [[222, 68], [252, 96]]) pr(X, Y, 30, 20, 10, () => { R(X + 4, Y + 10, 22, 6, '#3a2a22'); R(X + 6, Y + 16, 3, 4, IRON); R(X + 21, Y + 16, 3, 4, IRON); R(X + 2, Y + 4, 26, 2, '#b8c0c6'); for (const a of [0, 25]) R(X + a, Y, 5, 10, '#1a1a1e'); R(X + 6, Y + 6, 2, 10, IRON); R(X + 22, Y + 6, 2, 10, IRON); });
    R(232, 130, 8, 8, '#1a1a1e'); R(246, 134, 6, 6, '#1a1a1e');
    site('weights', 'Gym locker', 271, 152, 'odds and ends'); cab(262, 116, 18, 28, '#5a6a46', () => { R(266, 122, 10, 2, '#2a3420'); R(276, 130, 2, 4, '#c8ced2'); });
    // the washing line
    pr(78, 30, 120, 30, 0, () => { R(78, 30, 2, 28, IRON); R(196, 30, 2, 28, IRON); R(78, 34, 120, 1, '#c8c8c0'); for (let i = 0; i < 6; i++) { const X = 86 + i * 18; if (i === 3) continue; R(X, 35, 11, 9, ORANGE); R(X - 2, 36, 2, 8, '#c8601e'); R(X + 11, 36, 2, 8, '#c8601e'); R(X, 44, 4, 10, ORANGE); R(X + 7, 44, 4, 10, ORANGE); R(X + 5, 35, 1, 9, '#8a4416'); } });
    site('line', 'Laundry basket', 214, 56, 'whatever got left'); pr(206, 30, 18, 16, 8, () => { R(206, 34, 18, 12, '#b89868'); R(206, 34, 18, 2, '#d0b488'); R(208, 30, 9, 6, ORANGE); R(216, 32, 6, 4, '#e8e4d4'); });
    pr(20, 138, 30, 20, 12, () => { R(20, 142, 30, 8, '#8a929a'); R(22, 150, 3, 8, IRON); R(45, 150, 3, 8, IRON); R(24, 138, 8, 4, '#e8e4d4'); });
    // the armory cage, top of the guard room
    cab(310, 14, 34, 40, '#3a3e42', () => { R(312, 18, 30, 32, '#15181a'); for (let i = 0; i < 5; i++) { R(314 + i * 6, 20, 2, 28, '#7a848a'); R(313 + i * 6, 34, 4, 10, '#5a3c24'); } });
    for (const X of [354, 374]) pr(X, 32, 18, 24, 12, () => { for (let r = 0; r < 3; r++) { R(X, 32 + r * 8, 18, 8, '#4d5a34'); R(X, 32 + r * 8, 18, 1, '#7a8a50'); R(X + 5, 35 + r * 8, 8, 2, '#e8d8a0'); } });
    for (const X of [400, 418]) cab(X, 18, 16, 36, '#2a3448', () => { R(X + 3, 24, 10, 14, '#4a5a78'); R(X + 5, 26, 6, 4, '#8ab0c8'); });
    site('lk1', 'Ammo cans', 374, 66, 'ammunition', 1); site('lk2', 'Riot lockers', 418, 66, 'ammo and scrap', 1);
    bars(302, 74, 46, 28, 8); bars(382, 74, 58, 28, 8);
    pr(348, 74, 34, 28, 0, () => { R(348, 74, 34, 2, '#c8ced2'); R(348, 99, 34, 3, '#3a4046'); for (let a = 349; a < 382; a += 4) R(a, 74, 1, 28, '#d8e0e4'); R(360, 85, 10, 9, '#d9b02a'); R(362, 82, 6, 4, '#8a6a2a'); }); cars[cars.length - 1].tag = 'vdoor';
    // the guard room
    for (let i = 0; i < 4; i++) { const X = 392 + i * 11; R(X, 112, 2, 3, '#c9a22a'); R(X - 2, 162, 6, 7, '#1a1a1e'); }
    cab(308, 108, 18, 32, '#4a5a78', () => { for (let r = 0; r < 3; r++) R(312, 112 + r * 3, 10, 1, '#2a3448'); R(321, 124, 2, 4, '#c8ced2'); }); site('glock', "Guards' lockers", 317, 148, 'ammo');
    pr(330, 134, 40, 22, 14, () => { R(330, 138, 40, 9, '#6e4c2e'); R(330, 138, 40, 1, '#9a7048'); R(332, 147, 3, 9, '#3c2818'); R(365, 147, 3, 9, '#3c2818'); R(336, 139, 6, 5, '#e8e4d4'); R(346, 140, 4, 4, '#c8322a'); R(354, 139, 9, 6, '#d8d0bc'); });
    // the mess hall
    counter(126, 222, 70, '#5a6a46', '#c8ccc8', () => { for (let i = 0; i < 4; i++) { R(131 + i * 16, 217, 12, 5, '#8a929a'); R(133 + i * 16, 218, 8, 3, '#3a4046'); } });
    site('serve', 'Serving counter', 160, 246, 'food');
    cab(230, 214, 22, 34, '#dfe5e6', () => { R(230, 228, 22, 1, '#8a969c'); R(247, 218, 2, 8, '#8a969c'); }); site('pantry', 'Kitchen fridge', 241, 258, 'water');
    cab(262, 214, 28, 34, '#8a623c', () => { R(276, 216, 1, 30, '#3c2818'); R(272, 230, 2, 5, '#c9a22a'); R(279, 230, 2, 5, '#c9a22a'); }); site('stores', 'Dry stores', 276, 258, 'food');
    for (const X of [130, 214]) { pr(X, 264, 68, 30, 16, () => { R(X + 4, 264, 60, 6, '#4a5258'); R(X, 272, 68, 12, '#9aa2a8'); R(X, 272, 68, 1, '#d0d8dc'); R(X + 6, 284, 3, 8, IRON); R(X + 59, 284, 3, 8, IRON); R(X + 4, 288, 60, 6, '#4a5258'); for (let i = 0; i < 3; i++) { R(X + 8 + i * 20, 274, 12, 7, '#b86a2a'); R(X + 10 + i * 20, 276, 4, 3, '#e8e4d4'); } }); }
    // the chapel
    R(52, 214, 3, 20, '#d9b84a'); R(46, 219, 15, 3, '#d9b84a'); pr(40, 224, 28, 22, 10, () => { R(40, 234, 28, 12, '#e8e4d4'); R(40, 234, 28, 2, '#f8f6ec'); R(52, 236, 4, 10, '#7a2c20'); for (const a of [43, 63]) { R(a, 229, 3, 5, '#d8d0bc'); R(a, 233, 3, 2, '#8a929a'); } });
    for (let r = 0; r < 2; r++) for (const X of [14, 70]) { const Y = 262 + r * 24; pr(X, Y, 32, 13, 8, () => { R(X, Y, 32, 6, '#6e4a2a'); R(X, Y, 32, 1, '#9a7048'); R(X, Y + 6, 32, 5, '#4a3020'); R(X, Y + 11, 3, 2, '#2a1c10'); R(X + 29, Y + 11, 3, 2, '#2a1c10'); }); }
    R(74, 260, 14, 6, '#26324a'); R(80, 261, 2, 2, '#d9b84a');
    site('card', "Guard's jacket", 84, 280, 'the armory key'); site('box', 'Offering box', 26, 236, 'what somebody gave'); pr(14, 214, 16, 16, 8, () => { R(14, 220, 16, 10, '#5e4128'); R(14, 220, 16, 2, '#9a7048'); R(19, 222, 6, 1, '#1a1008'); });
    // the south yard: the breach, and the tower door
    for (let i = 0; i < 70; i++) { const X = 306 + (H2(i, 1, 88) * 62 | 0), Y = 294 + (H2(i, 2, 88) * 18 | 0); R(X, Y, 3 + (i % 3), 2 + (i % 2), ['#8a8a80', '#6a6a62', '#a8a89a'][i % 3]); }
    R(308, 304, 58, 16, '#8a9a8a'); R(308, 304, 58, 2, '#3a3e36'); for (let X = 308; X < 366; X += 2) R(X, 314 + (H2(X, 3, 89) * 4 | 0), 2, 6, '#5a6a44'); for (let X = 308; X < 366; X += 6) { R(X, 308 + (X % 12 ? 2 : 0), 5, 5, '#8a7a54'); } box(306, 306, 62, 8);
    R(392, 280, 42, 40, '#8a8a80'); R(392, 280, 42, 3, '#b0b0a4'); R(397, 286, 32, 34, '#2a2e34'); R(399, 288, 28, 32, '#4a4642'); for (let a = 401; a < 427; a += 7) R(a, 288, 1, 32, '#2a2622'); R(399, 293, 28, 3, '#1a1c20'); R(399, 309, 28, 3, '#1a1c20'); R(421, 300, 3, 4, '#c9a22a'); box(392, 280, 42, 40);
    paper(20, 70, 260, 100, 9, 31); paper(130, 250, 140, 30, 8, 33);
    lamp(150, 100, 90, .5, '225,235,240'); lamp(360, 120, 50, .45); lamp(208, 236, 46, .35); strip(380, 29, 0); lamp(372, 60, 40, .4); lamp(54, 236, 34, .3); lamp(372, 260, 46, .3, '225,235,240');
    places.push(['Yard', 8, 28, 288, 154], ['Mess hall', 118, 210, 178, 102], ['Chapel', 8, 210, 104, 102], ['Guard room', 302, 104, 138, 80], ['Armory', 302, 28, 138, 74], ['South wall', 302, 260, 70, 52], ['Tower door', 380, 250, 60, 40], ['Block door', 8, 82, 40, 56]);
  }
  return done(); } };
