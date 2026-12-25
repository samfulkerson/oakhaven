// Oakhaven Fire Station 3: fs0 the apparatus bay (two bays, Engine 3 in one, the other empty), fs1 the crew's floor (bunk room, kitchen, Cap's office).
// The front matches the outside: left bay door down, right bay door up with the engine nosing out, the people's door between them.
// The pole only goes one way. Engine 3's valves are rusted and its keys are on the hook (the run log, and the "Fire truck water" job).
globalThis.BUILDING = {
  id: 'firestation', W: 448, H: 320, floors: ['fs0', 'fs1'], from: { fs0: [224, 292], fs1: [408, 76] },
  say: {
    fs0: {"Engine 3": "She still looks ready. The tank valves are rusted shut.", "Empty bay": "Whatever parked here went out. It hasn't backed in since.", "Turnout gear": "Most of the hooks still have a coat.", "Watch desk": "The last three calls in the book are Mill Street.", "Supply cage": "Medical stock, behind wire. Somebody was careful with it.", "Shop bench": "A saw in pieces and nobody to finish it.", "Stairs up": "Bunks and the kitchen are upstairs.", "Way out": "The only door on this side that's shut."},
    fs1: {"Bunk room": "Some beds are made. Some were left in a hurry.", "Kitchen": "Supper for a full shift, never cleared.", "Day room": "Two recliners and a television that isn't coming back on.", "Cap's office": "The chair is pushed in. The radio charger is empty.", "Washroom": "One towel still on the hook.", "Fire pole": "It only goes one way.", "Stairs down": "Back down to the bays."}
  },
  draw(fl) {
/*KIT*/
  const RED = '#a8342a', BRASS = '#d9b84a';
  const tank = (X, Y) => { R(X, Y + 2, 6, 14, '#c9b23a'); R(X + 1, Y + 2, 1, 14, '#f0dc78'); R(X + 5, Y + 2, 1, 14, '#8a7a22'); R(X + 2, Y, 2, 2, '#8a9298'); };
  const locker = (X, Y, seed) => cab(X, Y, 18, 36, '#4a3a30', () => { R(X + 2, Y + 2, 14, 31, '#1c1512'); const has = H2(X, seed, 71) > .22;
    if (has) { R(X + 5, Y + 3, 8, 3, H2(X, 2, 72) > .6 ? '#e8e4d4' : '#c9a22a'); R(X + 4, Y + 6, 10, 2, '#8a6a1a'); R(X + 3, Y + 9, 12, 17, '#8a7448'); R(X + 8, Y + 9, 1, 17, '#3a3020'); R(X + 3, Y + 18, 12, 2, '#d8e860'); R(X + 3, Y + 20, 12, 1, '#a8b0b4'); } else R(X + 7, Y + 5, 4, 2, '#8a9298');
    R(X + 3, Y + 28, 5, 5, has ? '#26221e' : '#1c1512'); R(X + 10, Y + 28, 5, 5, has ? '#26221e' : '#1c1512'); R(X + 4, Y + 1, 10, 2, '#e8e4d4'); });
  const bunk = (X, Y, k, made) => { pr(X, Y, 30, 17, 13, () => { R(X, Y, 3, 17, '#5e4128'); R(X, Y, 3, 1, '#9a7048'); R(X + 3, Y + 3, 26, 11, '#d8d0bc'); R(X + 4, Y + 4, 6, 9, '#f0ece0'); if (made) { R(X + 12, Y + 3, 17, 11, k); R(X + 12, Y + 3, 3, 11, '#e8e4d4'); } else { R(X + 16, Y + 6, 13, 9, k); R(X + 14, Y + 9, 6, 6, shadeHex(k, .8)); R(X + 22, Y + 4, 6, 3, shadeHex(k, 1.2)); } R(X + 28, Y + 2, 2, 14, '#5e4128'); }); };
  const foot = (X, Y) => pr(X, Y, 15, 10, 7, () => { R(X, Y, 15, 10, '#5a2a22'); R(X, Y, 15, 2, '#8a4436'); R(X + 6, Y + 3, 3, 3, BRASS); });
  if (fl === 0) {
    floor('concrete', 'ash', 8, 28, 432, 284);
    floor('plate', 'slate', 8, 28, 98, 74);                                   // the cage
    floor('rubber', 'charcoal', 112, 28, 222, 34);                            // gear wall
    floor('square', 'sand', 176, 232, 96, 80);                                // the watch area between the bays
    // lines painted on the bay floor, the two parking places
    for (const [a, b] of [[20, 162], [284, 428]]) { R(a, 124, b - a, 2, '#c9a22a'); R(a, 124, 2, 184, '#c9a22a'); R(b - 2, 124, 2, 184, '#c9a22a'); }
    shell(); face(8, 6, 432, 22, wall('brick', 'rust', 'band', 'bone'));
    // the front: left door down, right door up, the people's door between
    for (const X of [24, 296]) R(X - 4, 308, 136, 12, '#2a2220');
    for (let r = 0; r < 4; r++) { R(24, 308 + r * 3, 128, 2, '#8a9296'); R(24, 310 + r * 3, 128, 1, '#4a5056'); } for (let i = 0; i < 4; i++) R(36 + i * 30, 311, 14, 3, '#8ab8c8');
    R(296, 308, 128, 12, '#4a4a46'); R(296, 308, 128, 3, '#8a9296'); for (let i = 0; i < 40; i++) R(298 + (H2(i, 1, 61) * 122 | 0), 312 + (H2(i, 2, 61) * 7 | 0), 2, 1, i % 3 ? '#9aa0a4' : '#d8d6cc');
    R(208, 308, 32, 12, '#3a2420'); R(210, 310, 13, 10, '#8ab8c8'); R(225, 310, 13, 10, '#2a3840'); doors.push(['out', 208, 304, 32, 12]); lamp(224, 302, 46, .8, '225,235,240');
    // supply cage, back left
    const mesh = (X, Y, w, h, feet) => pr(X, Y, w, h, feet, () => { R(X, Y, w, 2, '#b8c0c6'); R(X, Y + h - 3, w, 3, '#4a5056'); R(X, Y + (h >> 1), w, 1, '#8a9298'); for (let a = X; a < X + w; a += 4) R(a, Y, 1, h, '#8a9298'); });
    cab(12, 14, 38, 36, '#c8d0d0', () => { for (let r = 0; r < 3; r++) { R(14, 17 + r * 11, 34, 9, '#2a3a40'); for (let i = 0; i < 8; i++) if (H2(i, r, 74) > .2) R(15 + i * 4, 19 + r * 11, 3, 7, ['#e8e4d4', '#c8322a', '#8ab8c8'][(i + r) % 3]); } });
    for (let i = 0; i < 2; i++) { const X = 56 + i * 24; cab(X, 18, 22, 32, '#7a2c20', () => { R(X + 8, 26, 6, 16, '#e8e4d4'); R(X + 3, 31, 16, 6, '#e8e4d4'); }); }
    site('lk1', 'Medical cabinet', 31, 60, 'medicine, the good kind', 1); site('lk2', 'Trauma bags', 79, 60, 'a bit of everything', 1);
    mesh(8, 74, 32, 26, 25); mesh(74, 74, 30, 26, 25); R(40, 74, 2, 25, '#2a3036'); mesh(103, 26, 4, 74, 70);
    pr(40, 74, 34, 25, 0, () => { R(40, 74, 34, 2, '#b8c0c6'); R(40, 96, 34, 3, '#4a5056'); for (let a = 41; a < 74; a += 4) R(a, 74, 1, 25, '#c8ced2'); R(52, 84, 10, 9, '#d9b02a'); R(54, 81, 6, 4, '#8a6a2a'); }); cars[cars.length - 1].tag = 'vdoor';
    pr(8, 100, 50, 10, 0, () => sgn('SUPPLY', 33, 100, '#7a2a22'), 122);
    // turnout gear along the back wall, names taped over each hook
    for (let i = 0; i < 9; i++) locker(116 + i * 22 + (i > 4 ? 6 : 0), 12, i);
    site('gear1', 'Turnout gear', 147, 58, 'whatever was in the pockets'); site('gear2', 'Turnout gear', 285, 58, 'whatever was in the pockets');
    pr(150, 72, 130, 10, 6, () => { R(150, 72, 130, 5, '#8a623c'); R(150, 72, 130, 1, '#b4875a'); R(154, 77, 3, 5, '#3c2818'); R(274, 77, 3, 5, '#3c2818'); });
    R(170, 68, 9, 5, '#c9a22a'); R(172, 66, 5, 3, '#e8c84a'); R(240, 84, 4, 6, '#26221e'); R(246, 86, 4, 6, '#26221e');
    // stairs and the pole
    stairs(388, 0, 40); TC('UP', 408, 62, '#f0d070'); doors.push(['up', 390, 44, 36, 12]);
    R(348, 6, 16, 8, '#0b0d10'); rect(x, 347, 5, 18, 10, BRASS);
    pr(353, 8, 6, 88, 5, () => { R(354, 8, 4, 84, BRASS); R(354, 8, 1, 84, '#fff0b0'); R(357, 8, 1, 84, '#8a6a2a'); R(353, 90, 6, 6, '#3a3438'); });
    R(342, 92, 28, 14, '#26221e'); rect(x, 344, 94, 24, 10, '#c9a22a');
    // the empty bay
    for (let i = 0; i < 200; i++) { const a = H2(i, 5, 75) * 6.28, r = H2(i, 6, 75); R(92 + Math.cos(a) * r * 24 | 0, 214 + Math.sin(a) * r * 13 | 0, 2, 1, 'rgba(12,10,8,.55)'); }
    R(60, 270, 64, 5, '#3a3e42'); for (let a = 62; a < 122; a += 4) R(a, 271, 2, 3, '#0b0d10');
    for (let i = 0; i < 120; i++) { const X = 30 + i, Y = 150 + Math.round(Math.sin(i / 14) * 9); R(X, Y, 2, 3, '#c8b890'); R(X, Y + 2, 2, 1, '#8a7a58'); } R(148, 152, 8, 5, BRASS);
    for (const [X, Y] of [[36, 176], [142, 250]]) { R(X - 2, Y + 8, 11, 3, '#1a1a1e'); R(X, Y + 3, 7, 6, '#e8701a'); R(X + 2, Y, 3, 4, '#e8701a'); R(X + 1, Y + 4, 5, 2, '#e8e4d4'); }
    // the key board, by the way to the engine
    pr(264, 116, 20, 40, 5, () => { R(272, 134, 3, 21, '#4a4e52'); R(264, 116, 20, 20, '#8a623c'); R(264, 116, 20, 1, '#b4875a'); R(266, 122, 16, 1, '#3c2818'); R(268, 123, 1, 4, BRASS); R(267, 127, 3, 5, '#d8d6cc'); R(268, 130, 1, 4, '#d8d6cc'); R(278, 123, 1, 3, '#8a9298'); TC('E3', 274, 117, '#f0e4c4'); }, 156);
    // shop bench and air bottles, left wall
    pr(10, 180, 24, 66, 60, () => { R(10, 180, 24, 66, '#6b4a2c'); R(10, 180, 24, 2, '#9a7048'); R(32, 180, 2, 66, '#3c2818'); R(14, 188, 15, 8, '#c8322a'); R(29, 190, 4, 3, '#b8c0c6'); R(15, 206, 12, 3, '#9aa2a8'); R(22, 209, 3, 10, '#9aa2a8'); R(16, 228, 10, 10, '#3a3e42'); R(19, 231, 4, 4, '#8a9298'); });
    site('bench', 'Shop bench', 40, 214, 'scrap');
    pr(10, 254, 34, 30, 14, () => { R(10, 268, 34, 16, '#3a3e42'); for (let i = 0; i < 4; i++) tank(13 + i * 8, 254 + (i % 2) * 2); R(10, 276, 34, 2, '#8a9298'); });
    site('air', 'Air bottles rack', 52, 278, 'scrap');
    // watch desk
    pr(180, 240, 26, 56, 46, () => { R(180, 240, 26, 56, '#5e4128'); R(180, 240, 26, 3, '#9a7048'); R(204, 240, 2, 56, '#3c2818'); R(184, 248, 14, 11, '#e8e4d4'); R(191, 248, 1, 11, '#8a8a80'); for (let i = 0; i < 4; i++) { R(185, 250 + i * 2, 5, 1, '#8a9aa0'); R(193, 250 + i * 2, 4, 1, '#8a9aa0'); } R(184, 266, 16, 10, '#1a1e22'); R(186, 268, 5, 4, '#123a4a'); R(194, 269, 3, 3, '#c8322a'); R(186, 282, 5, 7, '#c8322a'); });
    site('watch', 'Watch desk', 214, 270, 'what somebody packed'); chair(216, 250); pr(246, 240, 20, 36, 8, () => { R(246, 240, 20, 30, '#d8d0bc'); for (let i = 0; i < 6; i++) { R(249, 243 + i * 4, 14, 1, i < 3 ? '#c8322a' : '#4a5056'); } R(246, 240, 20, 2, '#8a623c'); R(254, 270, 4, 6, '#3c2818'); });
    // Engine 3, nose to the open door
    pr(316, 122, 88, 184, 164, () => {
      for (const Y of [142, 250, 280]) { R(316, Y, 9, 22, '#17171a'); R(395, Y, 9, 22, '#17171a'); R(317, Y + 3, 2, 16, '#3a3a3e'); R(401, Y + 3, 2, 16, '#3a3a3e'); }
      R(321, 126, 78, 122, RED); R(321, 126, 78, 2, '#d85a48'); R(321, 126, 3, 122, '#c84a3a'); R(396, 126, 3, 122, '#701a14');
      R(336, 132, 48, 108, '#3a2a20'); for (let i = 0; i < 7; i++) { R(339 + i * 6, 135, 5, 102, i % 2 ? '#c8b890' : '#b4a478'); R(339 + i * 6, 135, 1, 102, '#e0d4ac'); }        // the hose bed
      for (const X of [325, 389]) { R(X, 134, 6, 96, '#b8c0c6'); R(X + 1, 134, 4, 96, '#5a6468'); for (let Y = 138; Y < 228; Y += 7) R(X, Y, 6, 2, '#c8ced2'); }        // ladders
      R(321, 246, 78, 6, '#3a3e42');
      R(320, 252, 80, 48, RED); R(320, 252, 80, 3, '#d85a48'); R(328, 258, 64, 14, '#c84a3a');        // the cab roof
      R(336, 261, 48, 6, '#3a3e42'); for (let i = 0; i < 6; i++) R(338 + i * 8, 262, 6, 4, i < 3 ? '#d8362a' : '#2a52c8');
      R(324, 274, 72, 14, '#1c2a34'); R(359, 274, 2, 14, RED); R(328, 276, 12, 2, '#8ab8c8'); R(366, 276, 12, 2, '#8ab8c8');
      R(320, 288, 80, 8, '#e8e4da'); TC('ENGINE 3', 360, 289, '#9a2a22');
      R(320, 296, 80, 6, '#b8c0c6'); R(344, 297, 32, 4, '#4a5056'); for (let a = 346; a < 374; a += 4) R(a, 297, 2, 4, '#8a9298'); R(324, 297, 8, 4, '#f8f0c0'); R(388, 297, 8, 4, '#f8f0c0');
      // the pump panel and its rusted valves, on the side you can get at
      R(316, 170, 12, 62, '#b8c0c6'); R(316, 170, 12, 1, '#e8eef0'); for (let i = 0; i < 3; i++) { R(319, 174 + i * 9, 6, 6, '#e8e4d4'); R(321, 176 + i * 9, 2, 2, '#1a1a1e'); } for (let i = 0; i < 2; i++) { R(318, 206 + i * 12, 8, 8, '#8a4a22'); R(320, 208 + i * 12, 4, 4, '#5a2a14'); R(321, 207 + i * 12, 2, 6, '#b8682a'); } });
    R(318, 232, 14, 4, 'rgba(90,50,20,.35)');
    site('comp', 'Side compartment', 308, 158, 'first aid, maybe'); site('pump', 'Pump side locker', 308, 232, 'scrap');
    paper(186, 298, 60, 10, 6, 3); paper(40, 120, 100, 20, 5, 9);
    lamp(92, 190, 54, .35); strip(84, 29, 0); strip(196, 29); lamp(50, 76, 30, .4); lamp(360, 312, 80, .8, '225,235,240'); lantern(208, 242);
    places.push(['Engine 3', 292, 118, 124, 188], ['Empty bay', 24, 130, 138, 170], ['Turnout gear', 112, 28, 220, 60], ['Watch desk', 176, 232, 96, 62], ['Supply cage', 8, 98, 100, 30], ['Shop bench', 8, 178, 58, 72], ['Stairs up', 370, 30, 70, 70], ['Way out', 200, 290, 48, 28]);
  } else {
    floor('planks', 'oak', 8, 28, 192, 284);
    floor('square', 'bone', 206, 28, 234, 150);
    floor('carpet', 'wine', 300, 116, 140, 62);
    floor('herringbone', 'walnut', 206, 204, 122, 108);
    floor('penny', 'white', 334, 204, 106, 108);
    shell(); face(8, 6, 192, 22, wall('shiplap', 'bone', 'wainscot', 'cherry')); face(206, 6, 234, 22, wall('subway', 'white', 'tile', 'cherry'));
    // bunk room wall, with its doorway
    vwall(200, 6, 90); vwall(200, 134, 178); floor('planks', 'oak', 200, 96, 6, 38); walls.push([200, 122, 6, 12]);
    hwall(178, [[206, 40], [280, 90], [404, 36]], wall('brick', 'rust', 'band', 'bone')); gapV(246, 34, 178, '#8a623c', '#7e5836'); gapV(370, 34, 178, '#c8ccc8', '#bcc0bc'); vwall(328, 178, 134);
    cap(8, 312, 432, 8);
    for (const X of [38, 148, 248, 378]) { R(X, 312, 26, 7, '#39424a'); R(X + 2, 313, 22, 5, '#8ab8c8'); R(X + 12, 313, 2, 5, '#39424a'); R(X + 2, 313, 22, 1, '#d8f0f4'); }
    // bunks, two rows, a footlocker at the end of most
    const K = ['#3f567a', '#7a2c20', '#5a6a46', '#3f567a'];
    for (let i = 0; i < 4; i++) { const Y = 56 + i * 58; bunk(12, Y, K[i], i % 3 === 0); bunk(160, Y, K[(i + 2) % 4], i === 1); }
    foot(46, 62); foot(46, 178); foot(141, 120); site('bunk1', 'Footlocker', 53, 82, 'what somebody packed'); site('bunk2', 'Footlocker', 53, 198, 'what somebody packed'); site('bunk3', 'Footlocker', 148, 140, 'what somebody packed');
    for (let i = 0; i < 5; i++) cab(14 + i * 17, 12, 15, 30, '#7a2c20', () => { const X = 14 + i * 17; for (let r = 0; r < 3; r++) R(X + 3, 16 + r * 3, 9, 1, '#4a1a14'); R(X + 11, 28, 2, 4, '#c8ced2'); });
    for (const Y of [96, 214]) { R(52, Y, 8, 4, '#26221e'); R(62, Y + 2, 8, 4, '#26221e'); } paper(70, 250, 70, 40, 7, 5); rug(78, 128, 46, 88, '#4a2a26', '#c9a24a');
    // kitchen: along the back wall, and the long table
    pr(212, 12, 22, 38, 10, () => { R(212, 12, 22, 38, '#dfe5e6'); R(212, 12, 22, 2, '#fff'); R(212, 26, 22, 1, '#8a969c'); R(229, 16, 2, 8, '#8a969c'); R(229, 29, 2, 12, '#8a969c'); R(216, 17, 7, 5, '#c8322a'); });
    site('fridge', 'Fridge', 223, 60, 'food');
    counter(238, 36, 84, '#7a2c20', '#c8ccc8', () => { R(244, 30, 16, 8, '#3a3e42'); R(246, 31, 5, 4, '#1a1a1e'); R(253, 31, 5, 4, '#1a1a1e'); R(266, 27, 10, 10, '#8a9298'); R(266, 27, 10, 2, '#c8ced2'); R(292, 33, 14, 4, '#e8eeee'); R(310, 29, 5, 8, '#8a623c'); });
    cab(326, 14, 26, 36, '#8a623c', () => { R(338, 16, 1, 32, '#3c2818'); R(335, 30, 2, 5, BRASS); R(340, 30, 2, 5, BRASS); }); site('pantry', 'Pantry', 339, 60, 'food');
    pr(226, 76, 68, 30, 18, () => { R(226, 80, 68, 18, '#8a623c'); R(226, 80, 68, 2, '#b4875a'); R(230, 98, 4, 8, '#3c2818'); R(286, 98, 4, 8, '#3c2818'); R(226, 98, 68, 2, '#5e4128'); for (let i = 0; i < 4; i++) { const X = 231 + i * 16; R(X, 83, 8, 5, '#e8eeee'); R(X + 2, 84, 4, 3, '#8a7a48'); R(X + 1, 91, 8, 4, '#e8eeee'); R(X + 10, 85, 2, 4, '#8ab8c8'); } R(256, 86, 10, 7, '#3a3e42'); R(258, 87, 6, 3, '#7a4a22'); });
    for (let i = 0; i < 4; i++) { chair(232 + i * 16, 70, RED); chair(232 + i * 16 + (i === 2 ? 8 : 0), 110 + (i === 2 ? 4 : 0), RED); }
    // day room
    for (const [X, k] of [[316, '#5a3c24'], [348, '#4a5a46']]) pr(X, 136, 22, 24, 14, () => { R(X, 136, 22, 24, shadeHex(k, .8)); R(X + 4, 140, 14, 14, k); R(X + 2, 154, 18, 6, shadeHex(k, 1.3)); R(X, 142, 4, 16, shadeHex(k, 1.15)); R(X + 18, 142, 4, 16, shadeHex(k, 1.15)); });
    pr(386, 120, 26, 24, 10, () => { R(386, 134, 26, 10, '#5e4128'); R(387, 120, 24, 16, '#1a1a1e'); R(389, 122, 17, 12, '#20282c'); R(408, 124, 2, 2, '#8a9298'); R(408, 129, 2, 2, '#8a9298'); });
    // the pole and its rail
    R(414, 148, 22, 22, '#0b0d10'); rect(x, 413, 147, 24, 24, BRASS);
    pr(422, 100, 6, 64, 4, () => { R(423, 100, 4, 62, BRASS); R(423, 100, 1, 62, '#fff0b0'); R(426, 100, 1, 62, '#8a6a2a'); }); doors.push(['dn', 412, 164, 26, 10]);
    // stairs
    stairs(388, 1, 40); TC('DOWN', 408, 62, '#f0d070'); doors.push(['dn', 390, 44, 36, 12]);
    // Cap's office
    pr(236, 244, 56, 30, 14, () => { R(236, 252, 56, 7, '#6e4c2e'); R(236, 252, 56, 1, '#b4875a'); R(236, 259, 56, 15, '#4a3020'); pc(242, 256, 0); R(262, 254, 12, 4, '#e8e4d4'); R(279, 253, 7, 5, '#1a1e22'); R(281, 254, 3, 2, '#3a3e42'); });
    site('card', "Cap's desk", 264, 284, 'the cage key'); chair(260, 230);
    books(210, 210, 26, 34, 5); cab(300, 212, 20, 34, '#6a7274', () => { for (let r = 0; r < 3; r++) { R(302, 215 + r * 10, 16, 8, '#545a5c'); R(307, 218 + r * 10, 6, 1, '#c8ced2'); } }); site('files', 'Filing cabinet', 310, 254, 'scrap');
    pict(250, 214, 26, 14, sea); plaq(282, 220); bed(214, 282, '#3f567a'); pr(306, 262, 12, 22, 6, () => { R(311, 268, 2, 16, '#3c2818'); R(307, 262, 10, 12, '#e8e4d4'); R(309, 260, 6, 3, '#f8f8f0'); });
    // washroom
    for (let i = 0; i < 2; i++) { const X = 396, Y = 232 + i * 36; pr(X, Y, 40, 30, 0, () => { R(X, Y, 40, 2, '#c8ced2'); R(X, Y, 2, 30, '#8a9298'); R(X + 30, Y + 4, 7, 3, '#8a9298'); R(X + 14, Y + 22, 8, 4, '#4a5056'); for (let a = X + 3; a < X + 18; a += 1) R(a, Y + 2, 1, 22, a % 4 < 2 ? '#8ab0c0' : '#6a94a4'); }); }
    for (let i = 0; i < 2; i++) { const X = 340 + i * 20; R(X, 208, 14, 12, '#8ab0c0'); R(X, 208, 14, 2, '#d8f0f4'); pr(X, 222, 14, 12, 8, () => { R(X, 222, 14, 8, '#e8eeee'); R(X + 3, 224, 8, 4, '#8aa8b0'); R(X + 6, 230, 3, 4, '#a8b0b4'); }); }
    meds(410, 204, 26, 26, 81); site('rx', 'Medicine cabinet', 418, 240, 'medicine'); R(336, 270, 3, 16, '#c8322a');
    pr(344, 278, 40, 9, 5, () => { R(344, 278, 40, 5, '#8a623c'); R(348, 283, 3, 4, '#3c2818'); R(377, 283, 3, 4, '#3c2818'); });
    paper(230, 280, 80, 26, 8, 12); strip(96, 29, 0); strip(264, 29); lamp(104, 180, 48, .35); lamp(364, 140, 40, .5, '140,200,255'); lantern(286, 250); lamp(384, 250, 36, .5);
    places.push(['Bunk room', 8, 28, 192, 284], ['Kitchen', 206, 28, 150, 92], ['Day room', 300, 116, 110, 62], ["Cap's office", 206, 204, 122, 108], ['Washroom', 334, 204, 106, 108], ['Fire pole', 400, 140, 40, 38], ['Stairs down', 370, 30, 70, 62]);
  }
  return done(); } };
