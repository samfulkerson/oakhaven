// The cargo ship Mara, bow to the right (so the quay is at the top, as her gangway is on the west side outside). mr0 the main deck: gangway, container stacks, the crew
// house aft, the forecastle. mr1 inside the crew house: cabins, galley, mess, the bridge. mr2 below: engine room aft, the hold, and a watertight door forward that
// stays shut. Shut until the story opens her. What is moving down there is not this building's business.
globalThis.BUILDING = {
  id: 'ship', W: 448, H: 320, floors: ['mr0', 'mr1', 'mr2'], from: { mr0: [172, 40], mr1: [28, 152], mr2: [278, 160] },
  say: {
    mr0: {"Gangway": "It creaks. It holds.", "Main deck": "Forty boxes and no one to sign for them.", "Container alley": "Lashed down for weather that never came.", "Crew house": "The door's hooked back.", "Forecastle": "Both anchors down.", "Stern": "The lifeboats never left."},
    mr1: {"Passage": "Narrow, and it leans a little.", "Captain's cabin": "The bed is made. The safe is not a toy.", "Crew cabin": "Photos taped over the bunks.", "Sick bay": "One cot, one kit.", "Galley": "Pans racked so they can't slide.", "Mess": "Cards still dealt.", "Bridge": "The wheel is lashed. Nobody meant to move her."},
    mr2: {"Engine room": "Cold iron, taller than you.", "Hold": "Crates, straps and standing water.", "Forward door": "Dogged shut. Something behind it shifts, then stops.", "Ladder": "Up is that way."}
  },
  draw(fl) {
/*KIT*/
  const ORANGE = '#e8642a';
  const inset = X => X < 330 ? 0 : Math.round(Math.pow((X - 330) / 110, 1.3) * 92);
  const outside = (col, rip) => { // everything off the hull: stepped toward the bow
    const bands = [[8, 8, 432, 48], [8, 264, 432, 48]];
    for (let X = 330; X < 440; X += 6) { const n = inset(X + 6); bands.push([X, 56, 6, n], [X, 264 - n, 6, n]); }
    for (const [a, b, w, h] of bands) { R(a, b, w, h, col); if (rip) for (let i = 0; i < w * h / 90; i++) R(a + (H2(i, a, 5) * (w - 4) | 0), b + (H2(i, b, 6) * h | 0), Math.min(4, w), 1, rip); }
    return bands;
  };
  const rail = () => { R(8, 55, 432 - 100, 2, '#b8bcb8'); R(8, 263, 332, 2, '#b8bcb8'); for (let X = 330; X < 440; X += 6) { const n = inset(X + 6); R(X, 55 + n, 7, 2, '#b8bcb8'); R(X, 263 - n, 7, 2, '#b8bcb8'); } };
  const cont = (X, Y, w, col, dk, open) => pr(X, Y, w, 26, 22, () => {
    R(X, Y, w, 26, col); for (let j = 3; j < w - 3; j += 4) { R(X + j, Y + 2, 2, 20, dk); } R(X, Y, w, 2, 'rgba(255,255,255,.3)'); R(X, Y + 22, w, 4, 'rgba(0,0,0,.45)'); R(X, Y, 2, 26, dk); R(X + w - 2, Y, 2, 26, dk);
    if (open) { R(X + w - 12, Y + 2, 12, 20, '#14100e'); R(X + w - 10, Y + 12, 7, 8, '#8a6a42'); R(X + w - 9, Y + 5, 5, 6, '#a9885a'); R(X + w - 3, Y - 1, 3, 4, col); }
  });
  const winch = (X, Y) => pr(X, Y, 30, 22, 14, () => { R(X, Y + 14, 30, 7, '#2a2e32'); R(X + 3, Y + 2, 4, 16, '#8a9096'); R(X + 23, Y + 2, 4, 16, '#8a9096'); R(X + 7, Y + 4, 16, 12, '#4a5056'); for (let a = 8; a < 22; a += 3) R(X + a, Y + 4, 2, 12, '#b89a6a'); });
  const boat = (X, Y) => pr(X, Y, 52, 18, 12, () => { R(X + 4, Y, 44, 18, ORANGE); R(X, Y + 4, 52, 10, ORANGE); R(X + 6, Y + 3, 40, 12, '#f6a43a'); R(X + 14, Y + 6, 22, 6, '#c8501e'); R(X + 12, Y, 2, 18, '#d8d8d0'); R(X + 38, Y, 2, 18, '#d8d8d0'); });
  if (fl === 0) {
    floor('plate', 'wine', 8, 56, 432, 208);
    shell();
    const bands = outside('#14303e', '#2a5060'); for (const b of [[8, 6, 148, 50], [188, 6, 252, 50], [8, 264, 432, 56]]) box(...b); for (const b of bands.slice(2)) if (b[3] > 0) box(...b);
    rail();
    // the gangway up to the quay
    floor('planks', 'oak', 156, 8, 32, 50); R(155, 8, 2, 50, '#c8c8c0'); R(187, 8, 2, 50, '#c8c8c0'); for (let y = 14; y < 56; y += 7) R(157, y, 30, 1, '#4a3420'); box(152, 6, 4, 50); box(188, 6, 4, 50); doors.push(['out', 156, 8, 32, 10]);
    R(196, 20, 1, 30, '#c8b890'); R(148, 16, 1, 34, '#c8b890');
    // the crew house aft, with the funnel on top
    pr(8, 92, 76, 136, 130, () => { R(8, 92, 76, 136, '#d8d6cc'); R(8, 92, 76, 4, '#f2f0e8'); R(78, 92, 6, 136, '#a8a69c'); for (let y = 104; y < 222; y += 16) { R(68, y, 6, 6, '#3a4a54'); R(68, y, 6, 1, '#8ab0c0'); }
      R(20, 130, 36, 60, '#1a1a1a'); R(23, 133, 30, 54, '#b8302a'); R(23, 156, 30, 8, '#e8e6de'); R(30, 142, 16, 12, '#141414'); R(30, 168, 16, 12, '#141414'); R(14, 100, 30, 3, '#8a8e90'); R(28, 96, 2, 18, '#8a8e90'); });
    R(84, 140, 8, 40, '#2a2e34'); R(86, 144, 5, 32, '#6a7278'); doors.push(['dn', 84, 140, 12, 40]);
    boat(16, 60); boat(16, 242);
    // three bays of containers, stowed lengthwise
    const C = [['#2e5a8a', '#203e60'], ['#9a3a2a', '#6a2418'], ['#4a7a4a', '#32562f'], ['#c9902a', '#8a601a'], ['#7a7e84', '#54585e']];
    for (let b = 0; b < 3; b++) { const X = 104 + b * 80; for (let r = 0; r < 4; r++) { const Y = [82, 108, 186, 212][r], c = C[(b * 2 + r * 3) % 5]; cont(X, Y, 52, c[0], c[1], (b === 0 && r === 1) || (b === 1 && r === 2) || (b === 2 && r === 0)); } }
    site('c1', 'Open container', 166, 128, 'whatever was shipping'); site('c2', 'Open container', 246, 206, 'whatever was shipping'); site('c3', 'Open container', 326, 102, 'whatever was shipping');
    // the hatch down to the hold
    R(230, 146, 32, 28, '#c9a22a'); R(233, 149, 26, 22, '#0c0e10'); for (let y = 152; y < 170; y += 5) R(238, y, 16, 2, '#8a9096'); R(238, 150, 2, 20, '#8a9096'); R(252, 150, 2, 20, '#8a9096'); doors.push(['dn', 236, 150, 20, 20]); TC('HOLD', 246, 137, '#f0d070');
    for (let X = 100; X < 322; X += 10) { R(X, 160, 1, 1, '#c8c6be'); }
    // the forecastle: breakwater, winches, chains, the mast
    pr(342, 100, 6, 40, 36, () => { R(342, 100, 6, 40, '#8a2a20'); R(342, 100, 6, 2, '#d86a5a'); }); pr(342, 180, 6, 40, 36, () => { R(342, 180, 6, 40, '#8a2a20'); R(342, 180, 6, 2, '#d86a5a'); });
    winch(358, 108); winch(358, 190);
    for (let i = 0; i < 40; i++) { R(388 + i, 122 + (i * .6 | 0), 3, 2, i % 3 ? '#8a8a82' : '#4a4a44'); R(388 + i, 198 - (i * .6 | 0), 3, 2, i % 3 ? '#8a8a82' : '#4a4a44'); }
    pr(398, 150, 14, 20, 10, () => { R(402, 140, 4, 28, '#d8d6cc'); R(394, 146, 20, 3, '#d8d6cc'); R(398, 164, 12, 6, '#3a3e42'); R(402, 138, 4, 3, '#e03a2e'); });
    cab(316, 58, 20, 28, '#4a5a6a', () => { R(319, 64, 14, 2, '#2a343e'); R(319, 70, 14, 2, '#2a343e'); R(332, 74, 2, 6, '#c8ced2'); });
    site('bosun', "Bosun's locker", 326, 76, 'rope, tools, odds');
    cab(96, 58, 18, 24, '#b8b4a4', () => { R(101, 66, 8, 2, '#c8322a'); R(104, 63, 2, 8, '#c8322a'); }); site('raft', 'Lifeboat stores', 105, 76, 'rations and dressings');
    cab(92, 240, 20, 22, '#6a4a2a', () => { R(94, 246, 16, 2, '#3c2818'); }); site('paint', 'Paint locker', 122, 252, 'scrap and odds');
    paper(100, 140, 220, 40, 10, 41); drag(330, 160, 270, 164);
    lamp(172, 70, 60, .4, '235,240,250'); lamp(120, 160, 60, .35); lamp(290, 160, 60, .35); lamp(92, 160, 44, .5, '255,190,100'); lamp(392, 160, 50, .35);
    places.push(['Gangway', 156, 18, 32, 38], ['Main deck', 96, 56, 244, 26], ['Container alley', 100, 136, 240, 48], ['Crew house', 84, 130, 36, 60], ['Forecastle', 348, 96, 60, 128], ['Stern', 8, 228, 82, 36]);
  } else if (fl === 1) {
    floor('lino', 'sand', 8, 124, 288, 54);
    floor('carpet', 'denim', 8, 28, 96, 70); floor('stripe', 'walnut', 112, 28, 88, 70); floor('square', 'bone', 208, 28, 88, 70);
    floor('check', 'seaside', 8, 204, 122, 108); floor('planks', 'cherry', 136, 204, 160, 108);
    floor('rubber', 'slate', 302, 28, 138, 284);
    shell(); face(8, 6, 96, 22, wall('shiplap', 'walnut', 'wainscot', 'cherry')); face(112, 6, 88, 22, wall('panel', 'ash', 'band', 'denim')); face(208, 6, 88, 22, wall('subway', 'bone', 'tile', 'teal')); face(302, 6, 138, 22, wall('metal', 'white', 'steel', 'slate'));
    vwall(104, 6, 92); vwall(200, 6, 92);
    hwall(98, [[8, 40], [80, 56], [176, 56], [260, 36]], wall('metal', 'white', 'band', 'denim')); gapV(48, 32, 98, '#4a5a78', '#42506c'); gapV(136, 40, 98, '#8a6a4a', '#7e5e40'); gapV(232, 28, 98, '#b8b4a8', '#aca89c');
    hwall(178, [[8, 44], [88, 110], [234, 62]], wall('metal', 'white', 'steel', 'slate')); gapV(52, 36, 178, '#6a8a90', '#5e7e84'); gapV(198, 36, 178, '#7a4a34', '#6e422e'); vwall(130, 204, 108);
    vwall(296, 6, 118); vwall(296, 172, 140); floor('rubber', 'slate', 296, 124, 6, 48); cap(8, 312, 432, 8);
    // back out to the deck
    R(0, 132, 8, 40, '#2a2e34'); R(3, 136, 5, 32, '#6a7278'); doors.push(['up', 8, 132, 12, 40]); TC('DECK', 26, 126, '#f0d070');
    // the captain's cabin, locked
    pr(48, 98, 32, 26, 0, () => { R(48, 98, 32, 26, '#5a3420'); R(50, 100, 28, 22, '#7a4a2c'); R(56, 103, 16, 6, '#d9b84a'); R(72, 112, 3, 4, '#d9b84a'); }); cars[cars.length - 1].tag = 'vdoor';
    bed(10, 40, '#26324a');
    cab(52, 20, 22, 36, '#2e3236', () => { R(57, 32, 12, 12, '#1a1c20'); R(61, 36, 4, 4, '#c9a22a'); }); site('lk1', "Captain's safe", 63, 68, 'ammunition', 1);
    cab(80, 18, 22, 38, '#6e4224', () => { R(91, 20, 1, 34, '#3c2414'); R(87, 36, 2, 4, '#d9b84a'); R(93, 36, 2, 4, '#d9b84a'); }); site('lk2', 'Bonded store', 92, 76, "what the crew couldn't touch", 1);
    R(16, 9, 26, 15, '#8a6a2a'); R(18, 11, 22, 11, '#3a6a8a'); R(24, 16, 10, 3, '#1a1a1a');
    // crew cabin: two bunks and the lockers
    bed(116, 34, '#7a2c20'); bed(172, 34, '#4a5a46'); cab(142, 18, 24, 34, '#5a6a7a', () => { R(154, 20, 1, 30, '#2a343e'); for (let r = 0; r < 3; r++) { R(145, 24 + r * 3, 7, 1, '#2a343e'); R(157, 24 + r * 3, 7, 1, '#2a343e'); } });
    site('seabag', 'Crew lockers', 154, 62, 'what a sailor keeps'); for (let i = 0; i < 4; i++) R(116 + i * 7, 12 + (i % 2) * 2, 5, 6, '#e8e4d4');
    // sick bay
    bed(212, 40, '#e8e6de'); meds(260, 16, 24, 36, 7); site('sick', 'Medicine chest', 272, 60, 'medicine');
    // galley
    counter(12, 232, 70, '#8a929a', '#d0d8dc', () => { for (let i = 0; i < 3; i++) { R(18 + i * 20, 226, 13, 8, '#2a2e32'); R(20 + i * 20, 228, 9, 4, i === 1 ? '#8a9096' : '#4a5056'); } });
    cab(96, 214, 26, 40, '#dfe5e6', () => { R(96, 232, 26, 1, '#8a969c'); R(116, 220, 2, 9, '#8a969c'); }); site('fridge', 'Cold store', 109, 264, 'food and water');
    cab(12, 278, 52, 24, '#5a6a46', () => { for (let i = 0; i < 6; i++) R(16 + i * 8, 282, 6, 8, ['#c8322a', '#d9b84a', '#e8e4d4'][i % 3]); }); site('dry', 'Dry stores', 72, 294, 'food');
    for (let i = 0; i < 4; i++) { R(14 + i * 14, 210, 2, 6, '#8a9096'); R(11 + i * 14, 216, 8, 6, '#3a3e42'); }
    // mess: one long bolted table, benches, the snack machine
    pr(154, 250, 100, 26, 16, () => { R(158, 244, 92, 7, '#4a3020'); R(154, 252, 100, 14, '#8a5a34'); R(154, 252, 100, 2, '#b88454'); R(154, 252, 100, 2, '#b88454'); R(162, 266, 4, 9, '#3c2818'); R(242, 266, 4, 9, '#3c2818'); R(158, 278, 92, 6, '#4a3020'); for (let i = 0; i < 9; i++) R(178 + i * 7, 255 + (i % 3) * 2, 4, 6, '#f2eee2'); });
    vend(268, 214, '#2a4a6a'); site('vend', 'Snack machine', 275, 248, 'something to eat');
    // the bridge: the windows look forward, the console under them, the wheel, the chart table
    R(432, 36, 8, 240, '#1c2a34'); for (let y = 36; y < 276; y += 24) R(432, y, 8, 3, '#d8d6cc'); R(433, 40, 2, 228, '#5a8a9a');
    pr(398, 70, 26, 180, 170, () => { R(398, 70, 26, 180, '#3a4248'); R(398, 70, 3, 180, '#8a929a'); for (let y = 78; y < 240; y += 26) { R(404, y, 16, 16, '#0c1a14'); R(406, y + 2, 12, 12, '#1a3a2a'); R(412, y + 4, 1, 8, '#5ac87a'); R(421, y + 4, 2, 2, '#c8322a'); R(421, y + 9, 2, 2, '#c9a22a'); } });
    pr(360, 144, 24, 34, 18, () => { R(368, 164, 8, 14, '#4a5056'); for (let a = 0; a < 24; a++) R(372 + Math.round(Math.cos(a / 24 * 6.283) * 11), 156 + Math.round(Math.sin(a / 24 * 6.283) * 11), 2, 2, '#9a6a3a'); R(361, 155, 24, 2, '#7a5230'); R(371, 145, 2, 24, '#7a5230'); R(369, 153, 6, 6, '#d9b84a'); R(362, 147, 18, 1, '#c8b890'); });
    pr(312, 250, 52, 34, 20, () => { R(312, 254, 52, 20, '#6e4a2a'); R(316, 250, 44, 20, '#d8d0b0'); R(322, 255, 16, 8, '#8ab0c0'); R(342, 258, 12, 9, '#a8b878'); R(318, 264, 34, 1, '#b8302a'); R(314, 274, 3, 10, '#3c2818'); R(359, 274, 3, 10, '#3c2818'); });
    site('chart', 'Chart table', 338, 298, 'what was kept by the maps');
    cab(312, 20, 30, 38, '#8a2a20', () => { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R(315 + c * 9, 26 + r * 9, 7, 7, ['#d9b84a', '#2a52c8', '#e8e4d4'][(r + c) % 3]); }); site('flags', 'Flag locker', 327, 70, 'cloth and cord');
    cab(372, 24, 24, 32, '#c8501e', () => { R(377, 34, 14, 3, '#f2eee2'); R(382, 30, 4, 12, '#f2eee2'); }); site('flare', 'Emergency locker', 384, 70, 'flares, maybe shells');
    chair(330, 160, '#26324a');
    paper(20, 132, 260, 36, 7, 43); paper(312, 90, 70, 150, 8, 45);
    lamp(70, 150, 44, .45); lamp(220, 150, 50, .4, '235,240,250'); lamp(50, 66, 36, .35, '255,190,100'); lamp(156, 66, 36, .3); lamp(252, 66, 36, .35, '235,240,250'); lamp(60, 250, 50, .4, '235,240,250'); lamp(204, 240, 52, .4); lamp(412, 110, 50, .4, '140,255,160'); lamp(412, 210, 50, .4, '140,255,160'); lamp(400, 160, 80, .35, '225,235,240');
    places.push(['Passage', 8, 124, 288, 54], ["Captain's cabin", 8, 28, 96, 70], ['Crew cabin', 112, 28, 88, 70], ['Sick bay', 208, 28, 88, 70], ['Galley', 8, 204, 122, 108], ['Mess', 136, 204, 160, 108], ['Bridge', 302, 28, 138, 284]);
  } else {
    floor('grate', 'charcoal', 8, 56, 142, 208);
    floor('plate', 'rust', 156, 56, 180, 208);
    shell();
    const bands = [[8, 6, 432, 50], [8, 264, 432, 48], [342, 56, 98, 208]]; for (const [a, b, w, h] of bands) { R(a, b, w, h, '#0b0d10'); walls.push([a, b, w, h]); box(a, b, w, b === 264 ? 56 : h); }
    for (let X = 16; X < 340; X += 22) { R(X, 44, 5, 12, '#4a3a34'); R(X, 264, 5, 12, '#4a3a34'); R(X, 44, 5, 2, '#8a6a5a'); }
    face(8, 30, 334, 22, wall('metal', 'slate', 'hazard', 'mustard'));
    // the bulkhead between engine room and hold
    vwall(150, 30, 100); vwall(150, 190, 74); floor('plate', 'rust', 150, 130, 6, 60);
    // the main engine, the biggest thing aboard
    pr(30, 108, 96, 96, 82, () => { R(30, 130, 96, 74, '#3a5a4a'); R(30, 130, 96, 4, '#6a8a76'); R(30, 188, 96, 16, '#24382e'); for (let i = 0; i < 6; i++) { const X = 34 + i * 15; R(X, 108, 12, 26, '#5a7a68'); R(X, 108, 12, 3, '#9ab0a0'); R(X + 3, 112, 6, 6, '#2a2e32'); R(X + 2, 140, 8, 36, '#2e4a3c'); R(X + 4, 146, 4, 4, '#c9a22a'); } R(34, 122, 88, 3, '#b86a2a'); R(36, 180, 84, 4, '#8a9096'); });
    for (const X of [14, 134]) { R(X, 66, 3, 190, '#b86a2a'); R(X, 66, 3, 190, 'rgba(0,0,0,.2)'); }
    cab(22, 52, 40, 34, '#7a2c20', () => { for (let r = 0; r < 4; r++) { R(25, 56 + r * 7, 34, 5, '#9a3a2a'); R(36, 58 + r * 7, 12, 1, '#d0d8dc'); } }); site('tools', 'Tool chest', 42, 94, 'parts and scrap');
    counter(72, 72, 56, '#5a5a48', '#8a8a72', () => { R(78, 64, 10, 6, '#3a3e42'); R(96, 62, 4, 9, '#8a9096'); R(106, 66, 14, 4, '#b86a2a'); }); site('bench', "Engineer's bench", 100, 96, 'parts');
    pr(22, 222, 56, 34, 20, () => { R(22, 226, 56, 26, '#8a8e90'); R(22, 226, 56, 3, '#c8ced2'); R(34, 226, 3, 26, '#5a5e62'); R(60, 226, 3, 26, '#5a5e62'); R(44, 222, 10, 5, '#c9a22a'); R(26, 252, 6, 4, '#2a2e32'); R(68, 252, 6, 4, '#2a2e32'); }); site('tank', 'Spares locker', 90, 246, 'scrap');
    pr(112, 236, 18, 18, 8, () => { R(114, 244, 14, 3, '#6a4a2a'); R(115, 247, 2, 8, '#4a3420'); R(125, 247, 2, 8, '#4a3420'); R(112, 234, 18, 12, '#26324a'); R(116, 237, 3, 3, '#d9b84a'); R(122, 236, 6, 8, '#1c2438'); }); site('card', "Chief's jacket", 104, 250, 'keys, usually');
    // the hold: crates, pallets, drums, a pallet truck
    const crate = (X, Y, w, h) => pr(X, Y, w, h, h - 8, () => { R(X, Y, w, h, '#8a6a42'); R(X, Y, w, 3, '#b8946a'); R(X, Y + h - 6, w, 6, '#4a3822'); R(X, Y, 3, h, '#6a4e30'); R(X + w - 3, Y, 3, h, '#6a4e30'); for (let i = 0; i < w - 6; i += 2) R(X + 3 + i, Y + 4 + (i * (h - 14) / w | 0), 2, 3, '#6a4e30'); });
    crate(172, 62, 34, 32); crate(208, 70, 26, 24); crate(268, 60, 40, 34); crate(172, 222, 42, 34); crate(262, 218, 30, 30); crate(294, 228, 30, 30);
    site('cr1', 'Stacked crates', 189, 106, "somebody's cargo"); site('cr2', 'Tall crate', 288, 106, "somebody's cargo"); site('cr3', 'Stacked crates', 193, 212, "somebody's cargo");
    for (const [X, Y] of [[228, 226], [244, 234]]) pr(X, Y, 14, 20, 12, () => { R(X, Y, 14, 20, '#2e5a8a'); R(X, Y, 14, 4, '#6a9ac8'); R(X, Y + 8, 14, 2, '#1a3450'); R(X, Y + 15, 14, 2, '#1a3450'); }); site('drum', 'Sealed drums', 236, 214, 'water, maybe');
    for (const [X, Y, w, h] of [[186, 140, 34, 12], [278, 186, 40, 14], [208, 192, 22, 8], [288, 120, 22, 8]]) { R(X, Y, w, h, 'rgba(60,100,120,.55)'); R(X + 4, Y + 2, w - 12, 1, 'rgba(200,230,240,.5)'); }
    R(214, 98, 60, 1, '#c9a22a'); R(218, 214, 40, 1, '#c9a22a');
    // the ladder up to the hatch
    R(232, 146, 28, 28, '#3a3e42'); for (let y = 150; y < 172; y += 5) R(238, y, 16, 2, '#c8ced2'); R(237, 146, 2, 28, '#c8ced2'); R(253, 146, 2, 28, '#c8ced2'); doors.push(['up', 236, 150, 20, 20]);
    // the watertight door forward: shut
    R(336, 30, 8, 234, '#4a5056'); R(336, 30, 2, 234, '#8a929a'); walls.push([336, 30, 8, 234]); box(336, 30, 8, 234);
    R(326, 134, 18, 52, '#2a2e34'); R(328, 137, 14, 46, '#8a5a3a'); for (const y of [141, 158, 175]) { R(324, y, 12, 3, '#c9a22a'); } R(331, 154, 8, 12, '#4a5056'); R(333, 157, 4, 6, '#c8ced2'); TC('No 1', 326, 124, '#f0d070');
    paper(170, 110, 140, 90, 12, 47); drag(322, 160, 280, 170);
    lamp(80, 96, 56, .4); lamp(90, 226, 44, .3); lamp(246, 160, 56, .4, '225,235,240'); lamp(200, 100, 40, .25); lamp(318, 120, 34, .45, '255,120,90');
    places.push(['Engine room', 8, 56, 142, 208], ['Hold', 156, 56, 150, 208], ['Forward door', 306, 130, 30, 60], ['Ladder', 222, 136, 48, 48]);
  }
  return done(); } };
