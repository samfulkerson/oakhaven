// Hardware store: one floor, three back rooms (the right one locked) over the shop floor.
globalThis.BUILDING = {
  id: 'hardware', W: 448, H: 320, floors: ['sh0'], from: { sh0: [224, 296] },
  say: { sh0: {"Office": "A bag of rock salt by the door, slumped over.", "Cutting room": "Sawdust, and one chain cut short.", "Stockroom": "Old habits. It was locked.", "Way out": "SOLD OUT OF PLYWOOD, in marker."} },
  draw(fl) {
/*KIT*/
  const frame = (X, Y, w, h, k = '#8a5a2a') => { R(X, Y, w, h, k); R(X, Y, w, 1, lit(k, 1.6)); R(X, Y, 1, h, lit(k, 1.3)); R(X + w - 1, Y + 1, 1, h - 1, lit(k, .6)); R(X + 1, Y + h - 1, w - 1, 1, lit(k, .55)); R(X + 1, Y + h, w, 1, 'rgba(0,0,0,.35)'); };
  const coil = (cx, cy, r, k) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const d = Math.hypot(a, b * 1.15); if (d > r + .3 || d < r - 2.6) continue; R(cx + a, cy + b, 1, 1, (d | 0) % 2 ? lit(k, .7) : a + b < 0 ? lit(k, 1.35) : k); } };
  // ---- floors and walls
  floor('carpet', 'olive', 8, 28, 140, 104); floor('planks', 'sand', 154, 28, 138, 104); floor('slab', 'charcoal', 298, 28, 142, 104); floor('offset', 'bone', 8, 158, 432, 154);
  const W = wall('dots', 'sand', 'boards', 'cherry');
  shell(); face(8, 6, 140, 22, wall('pinstripe', 'sand', 'boards', 'oak')); face(154, 6, 138, 22, wall('panel', 'oak', 'band', 'walnut')); face(298, 6, 142, 22, wall('corrugated', 'grey', 'hazard', 'grey'));
  hwall(132, [[8, 58], [100, 112], [246, 112], [392, 48]], W); gapV(66, 34, 132, 'offset', 'bone'); gapV(212, 34, 132, 'offset', 'bone'); gapV(358, 34, 132, 'offset', 'bone'); vwall(148, 6, 132); vwall(292, 6, 132);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); shopDoor(204, 308); lamp(224, 300, 70, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); winF(60, 30); winF(130, 30); winF(290, 30); winF(360, 30);
  rug(200, 289, 48, 14, '#3a3c40', '#8a8e92');
  for (let i = 0; i < 190; i++) { const q = H2(i, 3, 91), X = 160 + (H2(i, 4, 92) * 122 | 0), Y = 68 + (q * q * 56 | 0); R(X, Y, 1 + i % 3 % 2, 1, ['#e8cc90', '#d8b06a', '#f4dca8'][i % 3]); }
  lockDoor(358, 133);
  strip(70, 29, 0); strip(360, 29, 0);

  // ---- the office: the books, the keys, and the salt that never got used
  counter(30, 72, 60, '#6e4c2e', '#8a6a4a', () => {
    R(38, 68, 20, 7, '#2a4a3a'); R(39, 69, 9, 5, '#e8e4d4'); R(49, 69, 8, 5, '#dcd8c4'); R(48, 68, 1, 7, '#1a2e24'); for (let r = 0; r < 3; r++) { R(40, 70 + r * 1.5 | 0, 7, 1, '#8a8478'); R(50, 70 + r * 1.5 | 0, 6 - r, 1, '#8a8478'); } R(52, 73, 7, 1, '#d9b02a'); R(59, 73, 1, 1, '#2a2a2e');
    R(63, 66, 14, 8, '#7a3a2a'); R(63, 66, 14, 1, '#b86a52'); R(65, 68, 6, 4, '#2a1a14'); for (let a = 66; a < 71; a += 2) R(a, 68, 1, 4, '#8a6a52'); R(73, 68, 2, 2, '#e8c86a'); R(73, 71, 2, 2, '#c8ced2'); R(75, 61, 1, 5, '#c8ced2');
    R(80, 69, 4, 5, '#3a5a8a'); R(80, 69, 4, 1, '#4a2a18'); R(84, 70, 1, 2, '#3a5a8a'); R(80, 70, 1, 4, '#6a8aba');
    R(34, 73, 3, 1, '#8a9298'); R(35, 66, 1, 7, '#c8ced2'); R(32, 68, 7, 4, '#f0ece0'); R(33, 69, 5, 1, '#8a8478'); });
  lantern(85, 82); 
  // rock salt: one bag down and split, two still standing
  const salt = (X, Y) => { R(X + 1, Y + 9, 10, 1, 'rgba(0,0,0,.35)'); R(X, Y + 1, 10, 8, '#d8d4c8'); R(X + 1, Y, 8, 1, '#f0ece0'); R(X, Y + 1, 1, 7, '#f0ece0'); R(X + 9, Y + 2, 1, 7, '#98948a'); R(X, Y + 8, 10, 1, '#8a867c'); R(X + 1, Y + 2, 8, 1, '#b8b4a8'); R(X + 1, Y + 3, 8, 4, '#2a5a8a'); R(X + 1, Y + 3, 8, 1, '#5a8aba'); R(X + 3, Y + 4, 1, 2, '#f0f4f8'); R(X + 5, Y + 4, 2, 1, '#f0f4f8'); R(X + 5, Y + 6, 3, 1, '#c8d8e8'); R(X + 3, Y - 1, 4, 1, '#b8b4a8'); };
  salt(107, 70); salt(119, 72); salt(112, 60); for (let i = 0; i < 40; i++) R(104 + (H2(i, 6, 93) * 30 | 0), 81 + (H2(i, 7, 94) * 7 | 0), 1 + i % 2, 1, i % 4 ? '#e8ecf0' : '#ffffff');
  site('card', 'Rock salt bag', 120, 96, 'the back door key');
  frame(18, 9, 26, 16, '#6e4c2e'); R(20, 11, 22, 12, '#3a2a1c'); for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const X = 22 + i * 4, Y = 12 + r * 6; R(X, Y, 1, 1, '#c8ced2'); if (H2(i, r, 95) > .25) { R(X, Y + 1, 1, 3, i % 2 ? '#d9b02a' : '#c8ced2'); R(X + 1, Y + 3, 1, 1, i % 2 ? '#d9b02a' : '#c8ced2'); } }
  frame(56, 9, 15, 16, '#d8d4c8'); R(57, 10, 13, 5, '#2a5a8a'); R(60, 11, 7, 2, '#e8c86a'); for (let r = 0; r < 4; r++) for (let a = 0; a < 6; a++) R(58 + a * 2, 16 + r * 2, 1, 1, r < 1 ? '#c03a2e' : '#7a7468');
  frame(92, 10, 30, 13, '#a87a4e'); R(94, 12, 26, 9, '#e8e4d4'); R(96, 14, 20, 1, '#a83a32'); R(96, 16, 16, 1, '#6a5a48'); R(96, 18, 21, 1, '#6a5a48');

  // ---- the cutting room
  pr(176, 52, 70, 30, 12, () => {
    for (const X of [180, 238]) { R(X, 74, 4, 8, '#6e4a2a'); R(X, 74, 1, 8, '#a87a4e'); R(X + 3, 74, 1, 8, '#3a2414'); R(X, 80, 4, 2, '#4a4e52'); }
    R(184, 76, 54, 2, '#6e4a2a'); R(184, 76, 54, 1, '#94694a'); R(190, 71, 14, 5, '#a83a32'); R(190, 71, 14, 1, '#d8645a'); R(195, 70, 4, 1, '#2a2a2e'); R(196, 73, 2, 1, '#e0c05a'); R(212, 72, 10, 4, '#5a6066'); R(212, 72, 10, 1, '#98a2a8');
    R(176, 62, 70, 9, '#a87838'); for (let r = 0; r < 3; r++) { R(176, 62 + r * 3, 70, 1, '#c8985a'); R(176, 64 + r * 3, 70, 1, '#7a5428'); for (let i = 0; i < 9; i++) R(178 + (H2(i, r, 96) * 62 | 0), 63 + r * 3, 3, 1, i % 2 ? '#94682e' : '#b88848'); } R(176, 62, 70, 1, '#e0b878'); R(176, 71, 70, 3, '#6e4a22'); R(176, 71, 70, 1, '#94682e'); for (const X of [178, 242]) R(X, 72, 1, 1, '#d8dcde');
    R(179, 57, 9, 6, '#3a5a7a'); R(179, 57, 9, 1, '#7a9aba'); R(178, 55, 11, 3, '#8a9298'); R(178, 55, 11, 1, '#e0e4e6'); R(183, 60, 1, 6, '#c8ced2'); R(179, 65, 9, 1, '#6a7278'); R(180, 63, 7, 2, '#2e4a66');
    for (let a = 0; a < 9; a++) R(192 + a * 3, 66 + (a % 2), 3, 2, a % 2 ? '#aab4ba' : '#d0d6da'); R(219, 68, 3, 1, '#7a8288');
    R(196, 59, 20, 4, '#c8ced2'); R(196, 59, 20, 1, '#f4f8f8'); for (let a = 197; a < 216; a += 2) R(a, 63, 1, 1, '#c8ced2'); R(216, 57, 8, 7, '#a86a2a'); R(216, 57, 8, 1, '#d89a5a'); R(218, 59, 4, 3, '#5a3a1a');
    R(228, 63, 10, 2, '#94682e'); R(236, 60, 5, 8, '#5a6066'); R(236, 60, 5, 1, '#aab4ba');
    for (let i = 0; i < 12; i++) R(225 + (H2(i, 8, 97) * 18 | 0), 68 + (H2(i, 9, 98) * 3 | 0), 1, 1, i % 2 ? '#e0e4e6' : '#6a7278'); R(244, 66, 2, 9, '#e8c86a'); R(244, 74, 2, 2, '#c03a2e'); });
  site('bench', 'Workbench', 210, 104, 'batteries and scrap');
  R(172, 9, 112, 1, '#3a2414'); R(172, 8, 112, 1, '#a87a4e');
  for (const [X, w] of [[176, 24], [204, 18]]) { R(X, 10, 6, 8, '#8a5a2a'); R(X + 1, 12, 3, 3, '#3a2414'); for (let a = 0; a < w - 6; a++) { R(X + 6 + a, 11, 1, 6 - (a * 4 / w | 0), '#c8ced2'); R(X + 6 + a, 17 - (a * 4 / w | 0), 1, a % 2, '#8a9298'); } R(X + 6, 11, w - 6, 1, '#f4f8f8'); }
  coil(238, 17, 7, '#c8a060'); coil(256, 17, 6, '#8a9298');
  for (let i = 0; i < 5; i++) { R(272 - i % 2, 9 + i * 3, 3, 3, '#aab4ba'); R(273 - i % 2, 10 + i * 3, 1, 1, '#3a2414'); } R(270, 24, 4, 1, '#f0f4f4');

  // ---- the stockroom
  const stock = [(a, y, n) => { const k = ['#8a9298', '#c8a060', '#5a6a7a'][n % 3]; R(a, y - 5, 7, 5, k); R(a, y - 5, 7, 1, lit(k, 1.5)); R(a + 6, y - 4, 1, 4, lit(k, .6)); R(a + 1, y - 4, 5, 1, '#1e2226'); for (let i = 0; i < 4; i++) R(a + 1 + i, y - 6 + i % 2, 1, 1, '#d0d6d8'); R(a + 2, y - 2, 3, 1, '#e4dcc4'); return 7; }, (a, y, n) => { coil(a + 4, y - 4, 4, ['#c87a3a', '#8a9298', '#c8a060'][n % 3]); return 8; }, (a, y, n) => can(a, y, ['#d9b02a', '#c03a2e', '#2a6a4a'][n % 3]), (a, y, n) => carton(a, y, ['#b89a6a', '#c8702e'][n % 2], 6 + n % 3, 5 + n % 3)];
  shelfUnit(306, 34, 40, 30, 95, stock); shelfUnit(394, 34, 40, 30, 97, stock); site('lk1', 'Stock shelves', 324, 82, 'the best scrap', 1); site('lk2', 'Stock shelves', 414, 82, 'the best scrap', 1); crate(360, 40); crate(372, 48); sgn('STOCK', 366, 12, '#10141a');
  frame(306, 10, 14, 14, '#a87a4e'); R(308, 12, 10, 11, '#e8e4d4'); R(311, 10, 4, 2, '#8a9298'); for (let r = 0; r < 4; r++) R(309, 14 + r * 2, 4 + r % 2 * 3, 1, '#7a7468');
  R(420, 10, 6, 13, '#b0261c'); R(420, 10, 6, 1, '#e8786a'); R(421, 8, 3, 2, '#2a2a2e'); R(421, 15, 4, 3, '#e8e4d4'); R(425, 11, 1, 11, '#7a1a14');

  // ---- the shop floor: four aisle ends, none of them alike
  const bins = (a, y, n) => { const k = ['#c03a2e', '#2a52a8', '#d9b02a', '#2a7a4a'][n % 4]; R(a, y - 5, 8, 5, k); R(a, y - 5, 8, 1, lit(k, 1.5)); R(a, y - 4, 1, 4, lit(k, 1.25)); R(a + 7, y - 4, 1, 4, lit(k, .6)); R(a + 1, y - 6, 6, 1, '#2a2e32'); for (let i = 0; i < 4; i++) R(a + 1 + i * 2 % 6, y - 6 - i % 2, 1, 1, '#d8dcde'); R(a + 2, y - 3, 4, 2, '#e8e2cc'); return 8; },
    tin = (a, y, n) => { const k = ['#c03a2e', '#e8e4da', '#2a6a9a', '#5a9a5a', '#d9b02a'][n % 5]; R(a, y - 6, 6, 6, '#aab2b8'); R(a, y - 6, 6, 1, '#f0f4f4'); R(a + 5, y - 5, 1, 5, '#6a7278'); R(a, y - 4, 6, 3, k); R(a, y - 4, 1, 3, lit(k, 1.35)); if (n % 3 === 0) { R(a + 2, y - 6, 2, 4, k); R(a + 2, y - 2, 1, 1, k); } return 6; },
    pipe = (a, y, n) => { const k = ['#c87a4a', '#aab2b8', '#e8e4da'][n % 3]; for (let i = 0; i < 3; i++) { R(a + i * 2, y - 7 + i, 2, 7 - i, k); R(a + i * 2, y - 7 + i, 1, 7 - i, lit(k, 1.35)); R(a + i * 2, y - 7 + i, 2, 1, '#3a2a1c'); } return 6; },
    bulb = (a, y, n) => { R(a, y - 7, 5, 7, '#c8a060'); R(a, y - 7, 5, 1, '#e8cc90'); R(a + 1, y - 6, 3, 3, '#f8f0c0'); R(a + 1, y - 6, 1, 1, '#ffffff'); R(a + 1, y - 3, 3, 1, '#8a9298'); R(a + 1, y - 2, 3, 1, '#7a3a2a'); return 5; };
  shelfUnit(30, 186, 64, 30, 101, [bins, bins, (a, y, n) => carton(a, y, '#b89a6a', 6, 5 + n % 3)]);
  shelfUnit(30, 246, 64, 30, 103, [pipe, (a, y, n) => { coil(a + 4, y - 4, 4, n % 2 ? '#3a8a4a' : '#c87a4a'); return 8; }, bins]);
  shelfUnit(116, 186, 64, 30, 107, [bulb, bulb, (a, y, n) => can(a, y, ['#c03a2e', '#2a2a2e'][n % 2]), (a, y, n) => carton(a, y, '#d9b02a', 5, 6)]);
  shelfUnit(116, 246, 64, 30, 109, [tin, tin, tin, (a, y) => { R(a, y - 8, 2, 8, '#a87a4e'); R(a - 1, y - 3, 4, 3, '#e8dcb0'); return 4; }]);
  site('nails', 'Parts bins', 60, 228, 'batteries and scrap'); site('paint', 'Paint shelf', 148, 288, 'scrap');
  for (const [X, Y, k] of [[152, 280, '#e4e2d8'], [186, 262, '#2a6a9a']]) { for (let i = 0; i < 26; i++) { const a = H2(i, X, 99) * 6.28, r = H2(i, Y, 99) * 6; R(X + Math.cos(a) * r * 1.4 | 0, Y + Math.sin(a) * r * .6 | 0, 2, 1, k); } }
  // the tool wall: what's left on its pegs, and the outlines of what isn't
  cab(262, 180, 70, 34, '#7a5a38', () => {
    R(265, 183, 64, 27, '#c8a878'); R(265, 183, 64, 1, '#8a6a42'); for (let a = 267; a < 328; a += 4) for (let b = 186; b < 209; b += 4) R(a, b, 1, 1, '#6e5030');
    R(268, 189, 2, 16, '#a87038'); R(268, 189, 1, 16, '#d09a5a'); R(266, 186, 7, 4, '#5a6066'); R(266, 186, 7, 1, '#c8ced2');
    R(277, 186, 2, 18, '#c8ced2'); R(275, 185, 6, 4, '#aab4ba'); R(277, 185, 2, 2, '#c8a878'); R(275, 202, 6, 4, '#aab4ba'); R(277, 204, 2, 2, '#c8a878');
    for (let i = 0; i < 4; i++) { const X = 285 + i * 4; R(X, 186, 2, 5, ['#c03a2e', '#d9b02a', '#2a52a8', '#2a7a4a'][i]); R(X, 186, 1, 5, 'rgba(255,255,255,.35)'); R(X, 191, 1, 6 + i % 3 * 2, '#d0d6d8'); }
    R(302, 186, 5, 6, '#8a5a2a'); R(303, 187, 3, 3, '#c8a878'); for (let a = 0; a < 18; a++) R(303 + (a * 2 / 9 | 0), 192 + a * .8 | 0, 5 - (a / 6 | 0), 1, '#c8ced2');
    for (const X of [313, 318]) { R(X, 188, 2, 8, '#8a9298'); R(X, 196, 2, 9, '#b0261c'); } R(315, 195, 3, 2, '#aab4ba');
    for (let a = 0; a < 8; a++) { R(322, 187 + a * 2, 1, 1, '#f0ece0'); R(327, 187 + a * 2, 1, 1, '#f0ece0'); } R(323, 187, 4, 1, '#f0ece0'); });
  site('tools', 'Tool wall', 296, 228, 'scrap');
  // timber on the floor, ends showing their rings
  for (let i = 0; i < 4; i++) pr(360, 190 + i * 24, 70, 10, 6, () => { const Y = 190 + i * 24; for (let r = 0; r < 2; r++) { const y = Y + r * 4, a = 360 + (H2(i, r, 111) * 6 | 0), w = 70 - (H2(i, r, 112) * 9 | 0) - (a - 360), k = ['#c8a060', '#b88e52', '#d4ae70', '#a87c44'][(i + r * 2) % 4]; R(a, y, w, 4, k); R(a, y, w, 1, lit(k, 1.35)); R(a, y + 3, w, 1, lit(k, .6)); for (let n = 0; n < 5; n++) R(a + 6 + (H2(n, i * 2 + r, 113) * (w - 18) | 0), y + 1 + n % 2, 4 + n % 3, 1, lit(k, .8)); R(a + w - 5, y, 5, 4, lit(k, 1.12)); R(a + w - 4, y + 1, 3, 2, lit(k, .75)); R(a + w - 3, y + 1, 1, 1, lit(k, 1.3)); } R(374, Y, 2, 8, '#3a4a5a'); R(412, Y, 2, 8, '#3a4a5a'); R(374, Y, 2, 1, '#8a9aaa'); if (i === 1) { R(392, Y + 1, 8, 4, '#e8e4d4'); R(393, Y + 2, 5, 1, '#3a3a3e'); } });
  site('lumber', 'Lumber stack', 346, 262, 'odds and ends');
  counter(262, 274, 60, '#8a5a2a', '#c8ccd0', () => { pc(270, 273, 0);
    for (const [i, k] of ['#c03a2e', '#d9882a', '#d9b02a', '#5a9a5a', '#2a6a9a', '#7a5a8a'].entries()) { R(283 + i * 3, 271 - (i % 2), 3, 4, k); R(283 + i * 3, 271 - (i % 2), 3, 1, lit(k, 1.5)); }
    R(303, 268, 7, 7, '#aab2b8'); R(303, 268, 7, 1, '#f0f4f4'); R(303, 270, 7, 3, '#e8e4da'); R(305, 268, 2, 4, '#e8e4da'); R(312, 271, 6, 3, '#d8b85a'); R(314, 269, 2, 2, '#f8e490'); R(294, 275, 8, 1, '#a87a4e'); });
  site('till', 'Paint counter', 292, 302, 'odds and ends'); frame(162, 162, 49, 13, '#6e4c2e'); sgn('HARDWARE', 186, 164, '#8a5a2a'); for (const a of [164, 208]) R(a, 168, 1, 1, '#e0c05a');

  // ---- on the shop's walls
  coil(24, 148, 8, '#3a8a4a'); R(23, 139, 2, 3, '#aab4ba');
  frame(120, 140, 44, 15, '#d8d4c8'); R(122, 142, 40, 11, '#e8e4d4'); TC('SOLD OUT', 142, 145, '#1a1a1e');
  frame(178, 140, 26, 14, '#8a5a2a'); R(180, 142, 22, 10, '#c8a878'); for (let i = 0; i < 4; i++) { R(182 + i * 5, 143, 1, 3, '#8a9298'); R(181 + i * 5, 146, 3, 5, i % 2 ? '#c8ced2' : '#d9b02a'); }
  for (let i = 0; i < 6; i++) { const X = 258 + i * 7; R(X, 140, 1, 2, '#c8ced2'); R(X - 1, 142, 3, 3 + i % 2, ['#8a9298', '#5a6066'][i % 2]); R(X, 145, 1, 7 + i % 3 * 2, '#8a5a2a'); R(X - 2, 151 + i % 3 * 2, 5, 3, i % 3 ? '#5a6066' : '#8a9298'); }
  R(312, 139, 13, 13, '#c8ced2'); R(314, 141, 9, 9, '#f0ece0'); R(318, 142, 1, 4, '#1a1a1e'); R(318, 146, 3, 1, '#a83a32');
  coil(342, 148, 7, '#c8a060'); paper(230, 280, 40, 18, 5, 41);
  for (let i = 0; i < 16; i++) { const X = 320 + (H2(i, 7, 133) * 100 | 0), Y = 90 + (H2(i, 8, 134) * 32 | 0); R(X, Y, 4, 1, '#c8ced2'); R(X + (i % 2 ? 4 : -1), Y - 1, 1, 3, '#8a9298'); }
  coil(410, 106, 9, '#c8a060'); R(330, 104, 22, 14, '#8a6a42'); R(330, 104, 22, 1, '#b89a68'); R(340, 104, 2, 14, '#c8b890'); R(344, 108, 6, 4, '#e8e4d4');
  for (const [X, Y] of [[168, 98], [252, 112], [262, 74]]) { R(X, Y, 16, 4, '#c8a060'); R(X, Y, 16, 1, '#e8cc90'); R(X + 13, Y, 3, 4, '#a87c44'); R(X + 14, Y + 1, 1, 2, '#e8cc90'); }
  places.push(['Office', 8, 28, 140, 104], ['Cutting room', 154, 28, 138, 104], ['Stockroom', 298, 28, 142, 104], ['Way out', 200, 288, 48, 30]);
  return done(); } };
