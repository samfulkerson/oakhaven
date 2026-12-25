// Fort Corran: fc0 the yard (in by the rear vehicle gate the buses used: quarantine camp, parade ground, mess tent, the chained HQ), fc1 the gym (rows of cots),
// fc2 the east side (ammo bunkers behind their own fence, the Black Hawk, the motor pool). Shut until the story opens it. Somebody keeps a fire behind the trucks:
// there is no way to it from here, and who they are is not this building's business.
globalThis.BUILDING = {
  id: 'fort', W: 448, H: 320, floors: ['fc0', 'fc1', 'fc2'], from: { fc0: [230, 286], fc1: [224, 280], fc2: [28, 176] },
  say: {
    fc0: {"Rear gate": "The bus lane. The paint still says one way.", "Parade ground": "The flag is still up.", "Quarantine camp": "Cots dragged outside. Nobody dragged them back.", "Mess tent": "Trays on the tables.", "Headquarters": "Chained from outside.", "Gym doors": "Propped open with a boot.", "East gate": "The motor pool is through here."},
    fc1: {"Gym": "Cots in rows to the far wall.", "Bleachers": "Coats left on the seats.", "Coach's office": "A sign-in sheet, pages of it.", "Way out": "Back to the yard."},
    fc2: {"Ammo bunkers": "Three doors. One hangs open.", "Helipad": "The rotor is tied down.", "Motor pool": "Parked in a line, keys gone.", "Camo netting": "Smoke, behind the trucks. Somebody's keeping it small.", "Yard gate": "Back to the parade ground."}
  },
  draw(fl) {
/*KIT*/
  const block = (a, b, w, h) => { walls.push([a, b, w, h]); box(a, b, w, h); };
  const hesco = (X, Y, w, h) => { block(X, Y, w, h); const vert = h > w; for (let k = 0; k < (vert ? h : w); k += 12) { const a = vert ? X : X + k, b = vert ? Y + k : Y, ww = vert ? w : Math.min(11, w - k), hh = vert ? Math.min(11, h - k) : h; R(a, b, ww, hh, '#a08a5a'); R(a, b, ww, 2, '#d0b884'); R(a, b + hh - 3, ww, 3, '#5e5030'); for (let i = 2; i < ww - 1; i += 3) R(a + i, b + 2, 1, hh - 5, '#7a6a44'); } };
  const humvee = (X, Y, k = '#5a5a3e', burnt) => pr(X, Y, 34, 46, 38, () => { for (const a of [X, X + 29]) { R(a, Y + 6, 5, 11, '#0c0c0c'); R(a, Y + 31, 5, 11, '#0c0c0c'); } R(X + 3, Y, 28, 46, k); R(X + 3, Y, 28, 2, burnt ? '#5a4a40' : '#8a8a62'); R(X + 7, Y + 12, 20, 9, burnt ? '#0a0806' : '#1c2a34'); R(X + 7, Y + 23, 20, 15, burnt ? '#2a1e18' : '#4a4a32'); R(X + 7, Y + 40, 5, 3, '#c9a22a'); R(X + 22, Y + 40, 5, 3, '#c9a22a'); if (!burnt) { R(X + 14, Y + 27, 6, 6, '#d8d4c8'); R(X + 16, Y + 25, 2, 10, '#d8d4c8'); } });
  const tent = (X, Y, w, h, k, dk, cross) => pr(X, Y, w, h, h - 10, () => { R(X, Y, w, h, k); R(X, Y + (h >> 1), w, h - (h >> 1), dk); R(X, Y + (h >> 1) - 1, w, 2, '#6a6a60'); R(X, Y, w, 2, 'rgba(255,255,255,.4)'); for (let a = 8; a < w - 4; a += 14) R(X + a, Y + 2, 1, h - 4, 'rgba(0,0,0,.18)'); R(X + (w >> 1) - 7, Y + h - 16, 14, 16, '#1e1e1a'); R(X + (w >> 1) + 3, Y + h - 16, 4, 16, dk); if (cross) { R(X + (w >> 1) - 3, Y + 4, 6, 18, '#c03a2e'); R(X + (w >> 1) - 9, Y + 10, 18, 6, '#c03a2e'); } });
  const cot = (X, Y, blanket) => pr(X, Y, 14, 26, 20, () => { R(X, Y, 14, 26, '#3a3e30'); R(X + 1, Y + 2, 12, 22, '#6a7448'); R(X + 3, Y + 3, 8, 5, '#e0dccb'); if (blanket) { R(X + 1, Y + 12, 12, 12, blanket); R(X + 1, Y + 12, 12, 2, '#e0dccb'); } R(X, Y + 25, 2, 3, '#1a1a1a'); R(X + 12, Y + 25, 2, 3, '#1a1a1a'); });
  const ammo = (X, Y, w, h) => pr(X, Y, w, h, h - 6, () => { R(X, Y, w, h, '#4d5a34'); R(X, Y, w, 2, '#7a8a50'); R(X, Y + h - 4, w, 4, '#2a3420'); R(X + 3, Y + (h >> 1) - 1, w - 6, 2, '#d9b02a'); });
  if (fl === 0) {
    floor('dirt', 'ash', 8, 56, 432, 256);
    floor('asphalt', 'charcoal', 152, 72, 152, 150);
    floor('concrete', 'grey', 202, 222, 56, 90);
    shell(); face(8, 6, 432, 22, wall('brick', 'rose', 'band', 'olive')); block(8, 6, 190, 50); block(250, 6, 190, 50);
    R(8, 30, 432, 26, '#6a3c32'); for (let X = 8; X < 440; X += 24) { R(X, 30, 1, 26, '#4a2820'); } R(8, 54, 432, 2, '#2a1a14');
    // the gym's doors
    R(198, 6, 52, 50, '#2a2e34'); R(202, 10, 20, 46, '#4a5a34'); R(226, 10, 20, 46, '#4a5a34'); R(218, 32, 2, 6, '#c9a22a'); R(228, 32, 2, 6, '#c9a22a'); doors.push(['dn', 204, 46, 40, 14]); TC('GYM', 224, 16, '#e8dcb0');
    for (let i = 0; i < 4; i++) for (const X of [30 + i * 40, 280 + i * 40]) { R(X, 12, 16, 12, '#1c2a34'); R(X, 12, 16, 2, '#8a8a80'); }
    // the walls round the yard, the rear gate in the south one
    hesco(8, 304, 190, 14); hesco(262, 304, 178, 14);
    R(198, 296, 4, 22, '#c9a22a'); R(258, 296, 4, 22, '#c9a22a'); doors.push(['out', 206, 304, 48, 12]); for (let X = 208; X < 252; X += 10) R(X, 312, 5, 2, '#c9a22a');
    for (let y = 236; y < 296; y += 22) { R(229, y, 2, 12, '#c8c4b8'); } TC('ONE WAY', 230, 226, '#c8c4b8');
    // the parade ground and the flag
    rect(x, 158, 78, 140, 138, '#c8c4b8'); for (let a = 0; a < 48; a++) R(228 + Math.round(Math.cos(a / 48 * 6.283) * 30), 150 + Math.round(Math.sin(a / 48 * 6.283) * 24), 2, 1, '#c8c4b8');
    pr(218, 88, 34, 66, 8, () => { R(226, 90, 3, 62, '#b8c0c6'); R(225, 88, 5, 3, '#d9b02a'); R(229, 94, 22, 3, '#2a3a8a'); R(229, 97, 22, 2, '#e8e4da'); R(229, 99, 22, 3, '#b8302a'); R(229, 102, 18, 2, '#e8e4da'); R(229, 104, 18, 3, '#b8302a'); R(229, 94, 9, 7, '#1c2a6a'); R(220, 148, 15, 5, '#6a6a66'); });
    // the quarantine camp: its own chain-link, white tents, cots dragged out
    const chain = (X, Y, w, h) => pr(X, Y, w, h, h > 20 ? h - 2 : h, () => { if (h > w) { for (let y = Y; y < Y + h; y += 3) { R(X, y, 1, 3, '#a6aaac'); R(X + w - 1, y + 1, 1, 2, '#7a7e80'); R(X, y, w, 1, '#8a8e90'); } } else { R(X, Y, w, 1, '#c8ced2'); R(X, Y + h - 2, w, 1, '#8a8e90'); for (let a = X; a < X + w; a += 4) R(a, Y, 1, h, '#a6aaac'); } });
    chain(140, 70, 4, 76); chain(140, 190, 4, 110);
    R(142, 148, 30, 7, '#e8e4da'); R(142, 148, 30, 1, '#c03a2e'); TC('CAMP', 157, 149, '#c03a2e');
    tent(16, 66, 52, 40, '#d8d4c8', '#b0ac9e'); tent(82, 66, 48, 40, '#d8d4c8', '#b0ac9e'); tent(16, 158, 52, 40, '#d8d4c8', '#b0ac9e'); tent(16, 240, 60, 48, '#e2ded2', '#c0bcb0', true);
    cot(92, 150, '#4a5a34'); cot(114, 160, null); cot(94, 224, '#5a626a'); cot(118, 232, '#4a5a34');
    R(30, 130, 90, 1, '#c8c8c0'); for (let i = 0; i < 6; i++) R(36 + i * 14, 131, 8, 9, ['#4a6a8a', '#c8c4b8', '#8a4a3a'][i % 3]);
    site('t1', 'White tent', 42, 116, 'what a family carried in'); site('t2', 'White tent', 106, 116, 'what a family carried in'); site('t3', 'White tent', 42, 208, 'what a family carried in'); site('red', 'Red cross tent', 90, 282, 'medicine');
    // the HQ, chained, the warning on the roof
    pr(324, 64, 108, 68, 60, () => { R(324, 64, 108, 42, '#6a6e66'); R(324, 64, 108, 3, '#8a8e84'); R(324, 106, 108, 26, '#8a8a7c'); R(367, 108, 22, 24, '#141210'); R(369, 110, 18, 22, '#3a3e32'); for (let i = 0; i < 22; i += 3) { R(366 + i, 116 + (i >> 1), 3, 2, '#c8ced2'); R(387 - i, 116 + (i >> 1), 3, 2, '#c8ced2'); } R(375, 122, 6, 5, '#d9b02a'); for (const X of [334, 408]) { R(X, 112, 16, 12, '#1c2a34'); R(X, 118, 16, 1, '#8a8a80'); } TC('KEEP OUT', 378, 82, '#c8322a'); R(350, 90, 1, 8, '#b8302a'); R(404, 90, 1, 6, '#b8302a'); });
    // the mess tent, open-sided, and what was stacked round it
    tent(308, 164, 112, 44, '#5a6a3e', '#47552e'); TC('MESS', 364, 172, '#e8dcb0');
    for (const X of [322, 384]) pr(X, 226, 46, 24, 12, () => { R(X + 3, 226, 40, 5, '#4a3822'); R(X, 232, 46, 10, '#8a6a42'); R(X, 232, 46, 1, '#b8946a'); R(X + 6, 242, 3, 8, '#3c2818'); R(X + 37, 242, 3, 8, '#3c2818'); for (let i = 0; i < 3; i++) R(X + 6 + i * 13, 234, 9, 5, '#8a9096'); });
    site('mess', 'Mess kitchen boxes', 376, 218, 'food'); ammo(316, 262, 26, 22);
    pr(354, 262, 34, 26, 16, () => { R(354, 282, 34, 6, '#7a6044'); for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { R(356 + c * 8, 264 + r * 9, 6, 8, '#9ac8e0'); R(358 + c * 8, 262 + r * 9, 2, 3, '#2a52c8'); } });
    site('water', 'Water pallet', 371, 298, 'water'); site('supply', 'Supply crate', 329, 296, 'what was issued');
    humvee(264, 236, '#33302c', true); site('wreck', 'Burned Humvee', 281, 294, 'scrap');
    // the way east
    R(436, 140, 12, 46, '#2a2e34'); R(438, 144, 4, 38, '#d9b02a'); doors.push(['dn', 428, 144, 12, 40]); TC('MOTORS', 420, 134, '#f0d070');
    paper(30, 110, 100, 170, 26, 51); paper(160, 230, 90, 60, 8, 53); drag(230, 250, 170, 170);
    lamp(224, 60, 46, .5, '255,220,140'); lamp(230, 150, 80, .35, '255,240,210'); lamp(72, 140, 60, .4, '235,240,255'); lamp(370, 150, 50, .35); lamp(230, 290, 46, .45, '255,235,190'); lamp(370, 260, 50, .3);
    places.push(['Rear gate', 200, 250, 60, 54], ['Parade ground', 158, 78, 140, 138], ['Quarantine camp', 8, 58, 132, 244], ['Mess tent', 310, 206, 126, 60], ['Headquarters', 316, 130, 120, 30], ['Gym doors', 196, 56, 56, 24], ['East gate', 400, 138, 40, 54]);
  } else if (fl === 1) {
    floor('planks', 'oak', 8, 28, 432, 284);
    shell(); face(8, 6, 432, 22, wall('padded', 'olive', 'band', 'mustard'));
    rect(x, 20, 76, 312, 226, '#e8e4da'); R(176, 76, 2, 226, '#e8e4da'); for (let a = 0; a < 48; a++) R(177 + Math.round(Math.cos(a / 48 * 6.283) * 34), 190 + Math.round(Math.sin(a / 48 * 6.283) * 28), 2, 1, '#e8e4da');
    rect(x, 20, 150, 54, 80, '#b8302a'); rect(x, 278, 150, 54, 80, '#b8302a');
    // the hoops
    for (const [X, a] of [[8, 1], [426, -1]]) pr(X, 160, 14, 40, 0, () => { R(a > 0 ? X : X + 8, 164, 6, 32, '#e8e4da'); rect(x, a > 0 ? X : X + 8, 170, 6, 20, '#c8322a'); R(a > 0 ? X + 6 : X + 2, 186, 6, 3, '#e8782a'); });
    // the bleachers along the far wall, the scoreboard over them
    pr(60, 28, 240, 34, 30, () => { for (let r = 0; r < 4; r++) { R(60, 28 + r * 8, 240, 6, r % 2 ? '#a8783a' : '#b8884a'); R(60, 34 + r * 8, 240, 2, '#5a3a1a'); } for (let X = 100; X < 300; X += 60) R(X, 28, 4, 34, '#6a6e72'); for (const [X, k] of [[72, '#4a5a34'], [124, '#4a6a8a'], [188, '#8a3a2a'], [240, '#3a3a3e']]) { R(X, 34, 12, 8, k); R(X + 2, 31, 8, 4, k); } });
    R(330, 7, 42, 19, '#14171a'); TC('00  00', 351, 13, '#e8782a');
    // the cots
    const BL = ['#4a5a34', '#5a626a', null, '#6a4a3a', '#4a5a34', null, '#3a4a6a'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { if (r === 1 && (c === 3)) continue; if (r === 2 && (c === 4)) continue; cot(42 + c * 40, 92 + r * 66, BL[(r * 3 + c) % 7]); }
    for (let i = 0; i < 20; i++) { const X = 30 + (H2(i, 1, 61) * 290 | 0), Y = 120 + (H2(i, 2, 61) * 180 | 0); R(X, Y, 5, 3, ['#8a4a3a', '#4a6a8a', '#d8d0bc'][i % 3]); }
    site('cot1', 'Under a cot', 90, 130, 'what somebody packed'); site('cot2', 'Under a cot', 290, 130, 'what somebody packed'); site('cot3', 'Under a cot', 130, 196, 'what somebody packed'); site('cot4', 'Under a cot', 250, 262, 'what somebody packed');
    site('bleach', 'Coats on the bleachers', 130, 70, 'odds and ends');
    cab(14, 30, 34, 30, '#4a5a34', () => { R(18, 38, 26, 1, '#2a3420'); R(28, 44, 6, 3, '#c9a22a'); }); site('card', "Duty officer's bag", 30, 70, 'keys');
    cab(308, 28, 16, 36, '#c8d0d0', () => { R(312, 34, 8, 2, '#c8322a'); R(315, 31, 2, 8, '#c8322a'); }); site('nurse', "Nurse's cart", 316, 74, 'medicine');
    // the coach's office in the corner
    vwall(340, 214, 30); vwall(340, 276, 36); hwall(188, [[340, 100]], wall('block', 'bone', 'band', 'olive')); floor('carpettile', 'moss', 346, 214, 94, 98);
    pr(372, 226, 52, 24, 14, () => { R(372, 230, 52, 10, '#6e4c2e'); R(372, 230, 52, 1, '#9a7048'); R(375, 240, 3, 10, '#3c2818'); R(418, 240, 3, 10, '#3c2818'); R(380, 231, 12, 7, '#f2eee2'); R(396, 232, 10, 6, '#e8e4d4'); R(412, 227, 5, 8, '#4a5a34'); });
    site('sheet', "Coach's desk", 398, 262, 'what was taken off people');
    cab(408, 266, 28, 40, '#5a6a7a', () => { R(421, 268, 1, 36, '#2a343e'); for (let r = 0; r < 3; r++) { R(411, 272 + r * 3, 8, 1, '#2a343e'); R(424, 272 + r * 3, 8, 1, '#2a343e'); } }); site('lock', 'Office lockers', 396, 292, 'lost and found');
    // back to the yard
    R(198, 312, 52, 8, '#2a2e34'); R(204, 313, 40, 6, '#4a5a34'); doors.push(['up', 204, 300, 40, 12]); TC('EXIT', 224, 290, '#e8422a');
    paper(30, 110, 300, 180, 22, 55);
    lamp(90, 120, 60, .3); lamp(230, 190, 70, .35, '235,240,250'); lamp(224, 296, 46, .5, '225,235,240'); strip(150, 29, 0); strip(280, 29, 0); lamp(398, 240, 46, .5, '255,190,100');
    places.push(['Gym', 8, 76, 328, 200], ['Bleachers', 56, 56, 250, 24], ["Coach's office", 346, 214, 94, 98], ['Way out', 196, 270, 56, 40]);
  } else {
    floor('dirt', 'ash', 8, 28, 432, 284);
    floor('concrete', 'grey', 16, 40, 210, 112);
    floor('asphalt', 'charcoal', 8, 196, 328, 116);
    shell(); face(8, 6, 432, 22, wall('concrete', 'grey', 'hazard', 'mustard'));
    // the three bunkers: earth over concrete faces
    for (let i = 0; i < 3; i++) { const X = 22 + i * 70; pr(X, 34, 58, 58, 52, () => { R(X + 8, 34, 42, 8, '#56652e'); R(X + 3, 40, 52, 10, '#4f5e33'); R(X, 48, 58, 18, '#47552e'); R(X + 3, 60, 52, 32, '#8a8a80'); R(X + 3, 60, 52, 3, '#b0b0a4');
        if (i === 0) { R(X + 15, 66, 28, 26, '#0c0e10'); R(X + 43, 68, 9, 24, '#4a5a34'); R(X + 20, 80, 12, 8, '#4d5a34'); R(X + 20, 84, 12, 1, '#d9b02a'); } else { R(X + 15, 66, 28, 26, '#4a5a34'); R(X + 28, 66, 2, 26, '#2a2a22'); R(X + 23, 78, 3, 3, '#d9b02a'); R(X + 33, 78, 3, 3, '#d9b02a'); } TC(String(i + 1), X + 10, 70, '#1a1a1a'); }); }
    ammo(34, 104, 22, 16); ammo(104, 100, 22, 18); ammo(174, 100, 22, 18);
    site('lk1', 'Spilled ammo crates', 45, 130, 'ammunition', 1); site('lk2', 'Bunker two crates', 115, 130, 'ammunition', 1); site('lk3', 'Bunker three crates', 185, 130, 'ammunition', 1);
    // their own fence, and the gate in it
    const chain = (X, Y, w, h, feet) => pr(X, Y, w, h, feet, () => { if (h > 30) { for (let y = Y; y < Y + h; y += 3) { R(X, y, 1, 3, '#a6aaac'); R(X + w - 1, y + 1, 1, 2, '#7a7e80'); R(X, y, w, 1, '#8a8e90'); } } else { R(X, Y, w, 2, '#c8ced2'); R(X, Y + h - 3, w, 2, '#8a8e90'); for (let a = X; a < X + w; a += 4) { R(a, Y, 1, h, '#a6aaac'); R(a + 2, Y + 3, 1, h - 6, '#6a6e70'); } } });
    chain(8, 144, 92, 24, 8); chain(134, 144, 92, 24, 8); chain(226, 28, 5, 140, 136); box(224, 28, 9, 8);   // the fence meets the wall: no way round the back
    pr(100, 144, 34, 24, 0, () => { R(100, 144, 34, 2, '#d9b02a'); R(100, 165, 34, 2, '#d9b02a'); for (let a = 101; a < 134; a += 4) R(a, 144, 1, 23, '#d8e0e4'); R(112, 152, 10, 9, '#d9b02a'); R(114, 149, 6, 4, '#8a6a2a'); }); cars[cars.length - 1].tag = 'vdoor';
    pr(150, 148, 34, 11, 0, () => { R(150, 148, 34, 11, '#d9b02a'); rect(x, 150, 148, 34, 11, '#1a1a1a'); TC('AMMO', 167, 151, '#1a1a1a'); }, 172);
    // the Black Hawk on its pad
    for (let a = 0; a < 160; a++) { const an = a / 160 * 6.283; R(336 + Math.round(Math.cos(an) * 88), 108 + Math.round(Math.sin(an) * 70), 3, 2, '#d9b02a'); }
    R(306, 150, 3, 20, '#e8e4da'); R(366, 150, 3, 20, '#e8e4da'); R(306, 159, 63, 3, '#e8e4da');
    for (let i = -11; i <= 11; i++) { const hw = 70 * Math.sqrt(1 - (i / 12) ** 2) | 0; R(344 - hw, 122 + i, hw * 2, 1, 'rgba(0,0,0,.28)'); }
    // the Black Hawk, side on, nose to the west, rotor tied down
    pr(262, 38, 172, 94, 40, () => {
      const poly = (p, k) => { const ys = p.map(q => q[1]); for (let y = Math.min(...ys); y < Math.max(...ys); y++) { const at = []; for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length]; if ((ay <= y + .5) !== (by <= y + .5)) at.push(ax + (bx - ax) * (y + .5 - ay) / (by - ay)); } at.sort((m, n) => m - n); for (let i = 0; i + 1 < at.length; i += 2) R(Math.round(at[i]), y, Math.max(1, Math.round(at[i + 1]) - Math.round(at[i])), 1, k); } };
      const line = (ax, ay, bx, by, k, t = 1) => { const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (let i = 0; i <= n; i++) R(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), t, t, k); };
      const blade = (tx, ty) => { const mx = (336 + tx) / 2, my = (64 + ty) / 2 - 3; for (const [ax, ay, bx, by] of [[336, 64, mx, my], [mx, my, tx, ty]]) { line(ax, ay, bx, by, '#15171a', 3); line(ax, ay, bx, by, '#4a5058'); } R(tx, ty, 3, 3, '#d9b02a'); };
      const wheel = (cx, cy, r) => { for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(r * r - y * y + r * .6)); R(cx - hw, cy + y, hw * 2 + 1, 1, '#0c0d0e'); } R(cx - 1, cy - 1, 3, 3, '#6a7074'); };
      const OD = '#3f4a32', HI = '#5b6845', LO = '#283022', INK = '#141812', GL = '#1d3a4c', SHINE = '#7fb0c6';
      blade(281, 46); blade(392, 45);                                   // the two far blades
      // tail: the fin swept back, the stabilator, the tail rotor
      poly([[392, 93], [410, 66], [421, 66], [414, 100], [398, 102]], OD); line(410, 66, 392, 93, HI); line(421, 66, 414, 100, LO);
      poly([[391, 103], [424, 100], [428, 105], [396, 109]], LO); line(391, 103, 424, 100, HI);
      // tail boom
      poly([[352, 88], [406, 91], [410, 101], [356, 113]], OD); line(354, 88, 406, 91, HI, 2); line(357, 111, 408, 101, LO, 2); for (let X = 368; X < 404; X += 12) R(X, 92, 1, 12, LO);
      // gear: the main leg under the cockpit, the tail wheel on its long strut
      line(308, 112, 314, 122, '#1c1f18', 3); line(322, 116, 314, 122, '#1c1f18', 2); wheel(314, 123, 6);
      line(388, 104, 396, 119, '#1c1f18', 2); wheel(397, 123, 4);
      // the body: rounded nose, stepped windscreen, deep cabin
      const BODY = [[268, 106], [271, 100], [279, 96], [288, 94], [300, 84], [312, 81], [352, 81], [364, 89], [366, 106], [356, 116], [296, 118], [278, 115], [270, 111]];
      poly(BODY, OD); poly([[270, 110], [366, 104], [356, 116], [296, 118], [278, 115]], LO); line(300, 84, 312, 81, HI); line(312, 81, 352, 81, HI, 2); line(288, 94, 300, 84, HI);
      for (let i = 0; i < BODY.length; i++) { const [ax, ay] = BODY[i], [bx, by] = BODY[(i + 1) % BODY.length]; line(ax, ay, bx, by, INK); }
      // cockpit glass, framed, and the chin window
      poly([[289, 94], [299, 85], [305, 85], [303, 95]], GL); poly([[308, 85], [318, 85], [318, 98], [306, 97]], GL); poly([[276, 107], [284, 105], [286, 111], [279, 112]], GL);
      line(293, 92, 299, 86, SHINE); line(309, 87, 313, 87, SHINE); line(311, 89, 309, 95, SHINE); R(278, 107, 2, 1, SHINE);
      // the cabin door slid back: seats and a litter inside
      R(323, 87, 24, 24, INK); R(325, 89, 20, 20, '#0a0c0a'); R(327, 94, 5, 9, '#6a2e26'); R(336, 94, 5, 9, '#6a2e26'); R(325, 104, 20, 3, '#8a8a72'); R(327, 101, 7, 3, '#d8d4c8');
      R(347, 87, 14, 24, '#465238'); rect(x, 347, 87, 14, 24, INK); R(350, 91, 8, 7, GL); R(350, 91, 5, 1, SHINE); R(349, 102, 4, 1, '#c8ced2'); R(320, 111, 44, 2, '#6a7256'); R(318, 116, 26, 2, '#1c1f18');
      // engine cowling on the roof, intake forward, exhaust aft
      poly([[314, 81], [318, 72], [354, 71], [366, 81], [368, 89], [358, 82]], OD); line(318, 72, 354, 71, HI, 2); line(314, 81, 318, 72, INK); line(354, 71, 366, 81, INK);
      R(318, 74, 5, 6, '#0a0c0a'); R(323, 74, 1, 6, '#8a929a'); R(357, 77, 8, 6, '#2a2622'); R(359, 79, 6, 3, '#0a0806'); for (let X = 330; X < 350; X += 4) R(X, 75, 2, 4, LO);
      // mast, hub and links
      R(333, 63, 6, 10, '#2a2e32'); R(328, 63, 16, 4, '#4a5058'); R(331, 61, 10, 3, '#7a828a'); R(334, 58, 4, 3, '#2a2e32');
      blade(266, 76); blade(404, 72);                                   // the two near blades
      line(267, 78, 264, 128, '#c8b890'); line(405, 74, 428, 126, '#c8b890');   // tie-downs
      // tail rotor, turned edge to us, and its hub
      for (const [dx, dy] of [[-12, -12], [12, 12], [-12, 12], [12, -12]]) { line(415, 74, 415 + dx, 74 + dy, '#15171a', 2); R(415 + dx, 74 + dy, 2, 2, '#d9b02a'); } R(413, 72, 6, 6, '#7a828a'); R(415, 74, 2, 2, INK);
      // nose sensor, pitot, aerials, markings
      wheel(273, 114, 3); R(262, 104, 7, 1, '#8a929a'); R(384, 82, 1, 8, '#1c1f18'); R(296, 80, 1, 6, '#1c1f18'); R(352, 69, 2, 2, '#c8322a');
      TC('US ARMY', 380, 96, '#c9c6a8'); R(303, 101, 14, 1, INK); R(303, 101, 1, 12, INK); R(317, 101, 1, 12, INK); R(313, 106, 3, 1, '#c8ced2');
    });
    site('heli', "Crew chief's kit", 318, 142, 'dressings and pills'); pr(256, 126, 18, 14, 8, () => { R(256, 128, 18, 11, '#c8322a'); R(262, 130, 6, 6, '#e8e4da'); }); site('flight', 'Flight bag', 265, 150, 'what a pilot carries');
    // the motor pool
    for (const X of [20, 72, 124]) humvee(X, 216);
    site('hum1', 'Humvee', 37, 272, 'scrap and odds'); site('hum2', 'Humvee', 141, 272, 'scrap and odds');
    pr(184, 228, 54, 36, 24, () => { R(184, 232, 54, 26, '#4a5a34'); R(184, 232, 54, 3, '#6a7a4a'); for (let a = 188; a < 214; a += 5) R(a, 238, 2, 14, '#1e2616'); R(218, 238, 15, 12, '#14171a'); R(220, 240, 3, 3, '#c8322a'); R(238, 244, 8, 3, '#2a2e32'); R(190, 258, 10, 6, '#0c0c0c'); R(222, 258, 10, 6, '#0c0c0c'); });
    site('gen', 'Generator trailer', 210, 278, 'parts');
    for (const Y of [210, 236]) pr(256, Y, 44, 20, 14, () => { R(256, Y + 3, 44, 15, '#2a2a22'); R(260, Y, 36, 20, '#2a2a22'); R(261, Y + 3, 34, 12, '#3a3a30'); R(264, Y + 4, 24, 2, '#4a4a3e'); R(276, Y + 1, 5, 3, '#c9a22a'); }); site('fuel', 'Fuel bladders', 278, 268, 'odds and scrap');
    // the trucks nose to tail, and behind them somebody's smoke
    R(342, 196, 98, 116, '#3a3c2c'); block(336, 190, 104, 122);
    for (const [X, Y] of [[338, 188], [372, 186], [406, 190]]) humvee(X, Y, '#4a4a32');
    pr(338, 236, 102, 76, 70, () => { for (let a = 0; a < 102; a += 3) for (let b = 0; b < 76; b += 3) { const q = H2(a, b, 71); if (q > .22) R(338 + a, 236 + b, 4, 4, q > .7 ? '#56662f' : q > .45 ? '#3f4c24' : '#4a582a'); } for (const X of [346, 392, 434]) R(X, 236, 2, 76, '#5a4a34'); });
    smoke.push([392, 252, 2]); smoke.push([398, 246, 1]);
    // back west
    R(0, 156, 8, 40, '#2a2e34'); R(3, 160, 5, 32, '#d9b02a'); doors.push(['up', 8, 156, 12, 40]); TC('YARD', 28, 176 - 34 + 40, '#f0d070');
    paper(240, 170, 90, 30, 6, 57); paper(40, 180, 180, 30, 8, 59); drag(300, 196, 200, 180);
    lamp(392, 252, 46, .7, '255,160,80'); lamp(336, 110, 80, .35, '235,240,255'); lamp(118, 120, 60, .35, '255,235,190'); lamp(100, 250, 60, .3); lamp(240, 190, 50, .3); lamp(28, 176, 40, .4);
    places.push(['Ammo bunkers', 8, 28, 218, 114], ['Helipad', 236, 28, 204, 140], ['Motor pool', 8, 196, 300, 116], ['Camo netting', 296, 176, 40, 134], ['Yard gate', 8, 148, 48, 48]);
  }
  return done(); } };
