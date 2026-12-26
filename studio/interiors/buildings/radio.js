// KOAK 88.1: studio, record library and the manager's office (locked) over a lobby with the generator cage, kitchenette left, transmitter right.
globalThis.BUILDING = {
  id: 'radio', W: 448, H: 320, floors: ['rd0'], from: { rd0: [224, 292] },
  say: { rd0: { 'Studio': 'The on-air lamp is dark.', 'Record library': 'Filed by mood, not by name.', 'Manager\u2019s office': 'Somebody kept the good things up here.', 'Lobby': 'Every seat faces the speaker.', 'Kitchenette': 'A rota for who makes the coffee.', 'Transmitter room': 'Smells of warm dust.', 'Way out': 'The tower creaks overhead.' } },
  draw(fl) {
/*KIT*/
  floor('carpet', 'rose', 8, 28, 172, 104); floor('planks', 'olive', 186, 28, 112, 104); floor('herringbone', 'cherry', 304, 28, 136, 104);
  floor('terrazzo', 'jade', 8, 158, 432, 154); floor('check', 'coral', 8, 158, 128, 154); floor('plate', 'ink', 312, 158, 128, 154);
  shell(); face(8, 6, 172, 22, wall('padded', 'wine')); face(186, 6, 112, 22, wall('panel', 'walnut')); face(304, 6, 136, 22, wall('damask', 'plum', 'wainscot', 'cherry'));
  vwall(180, 6, 132); vwall(298, 6, 132);
  hwall(132, [[8, 60], [102, 110], [246, 84], [364, 76]], wall('stripe', 'teal'), '#2f4a46'); gapV(68, 34, 132, 'carpet', 'rose'); gapV(212, 34, 132, 'planks', 'olive'); gapV(330, 34, 132, 'herringbone', 'cherry');
  vwall(136, 158, 40); vwall(136, 244, 68); vwall(306, 158, 40); vwall(306, 244, 68);
  cap(8, 312, 196, 8); cap(244, 312, 196, 8); R(204, 308, 40, 12, '#3a2226'); R(206, 310, 36, 10, '#8a3a34'); R(206, 310, 36, 1, '#c86a5a'); R(236, 314, 3, 2, '#f0d47a'); lamp(224, 300, 60, .75, '225,235,240'); doors.push(['out', 208, 304, 32, 12]);
  winF(40, 34); winF(150, 30); winF(270, 30); winF(380, 34);
  lockDoor(330, 133, '#b8302a');
  lamp(70, 80, 66, .6, '255,150,120'); lamp(240, 66, 54, .5, '255,205,130'); lamp(372, 72, 62, .6, '255,205,130'); lamp(222, 220, 80, .55, '255,190,100'); lamp(70, 232, 56, .5, '235,240,250'); lamp(374, 232, 60, .55, '140,255,160');
  strip(30, 29, 0); strip(214, 29, 0); strip(412, 29, 0);
  // ---- the studio: the desk, the microphones, the glass
  sgn('ON AIR', 92, 10, '#5a1a1a', '#c87a6a'); for (const [X, k] of [[12, 0], [136, 1]]) { R(X, 9, 38, 17, '#2a2226'); R(X + 2, 11, 34, 13, '#5a8aa0'); R(X + 2, 11, 34, 2, '#8ab8c8'); for (let i = 0; i < 8; i++) R(X + 6 + i + k * 12, 22 - i, 1, 2, '#cfe6f0'); R(X + 18, 11, 2, 13, '#2a2226'); }
  pr(36, 46, 112, 44, 20, () => { R(38, 66, 108, 20, '#5a3a2a'); R(38, 66, 108, 2, '#a8744e'); R(38, 82, 108, 4, '#3a2418'); for (let a = 44; a < 142; a += 16) { R(a, 70, 12, 11, '#6e4430'); R(a, 70, 12, 1, '#96684a'); R(a + 5, 74, 2, 2, '#c9a24a'); }
    R(58, 54, 60, 14, '#4a5058'); R(58, 54, 60, 2, '#a8b0ba'); for (let i = 0; i < 11; i++) { R(62 + i * 5, 58, 1, 8, '#17171a'); R(61 + i * 5, 59 + i * 3 % 6, 3, 2, i % 4 ? '#d8d4c4' : '#c8702e'); } R(90, 56, 2, 1, '#8affa8'); R(110, 56, 2, 1, '#a8261c');
    for (const X of [44, 126]) { R(X, 64, 10, 3, '#2a2c2e'); R(X + 4, 50, 2, 14, '#8a9298'); R(X + 1, 46, 8, 7, '#2a2c2e'); R(X + 2, 47, 6, 1, '#8a9298'); R(X + 2, 49, 6, 1, '#6a7278'); R(X + 1, 46, 8, 1, '#c8ced2'); }
    R(134, 60, 8, 6, '#e8e4d4'); R(135, 62, 6, 1, '#5a5a6a'); R(37, 58, 5, 8, '#d8d4c4'); R(38, 60, 3, 3, '#a83a32'); });
  site('desk', 'Mixing desk', 92, 96, 'batteries'); chair(66, 100, '#7a3a34'); chair(116, 102, '#3a3440'); pr(12, 96, 16, 30, 8, () => { R(12, 98, 16, 26, '#2a2c2e'); R(12, 98, 16, 1, '#6a7278'); for (const [b, r] of [[101, 3], [111, 5]]) { R(20 - r, b, r * 2, r * 2, '#4a5056'); R(19, b + r - 1, 2, 2, '#c8ced2'); } });
  pr(150, 50, 26, 40, 9, () => { R(150, 52, 26, 36, '#3a3440'); R(150, 52, 26, 1, '#8a808e'); for (let y = 56; y < 84; y += 9) { R(152, y, 22, 7, '#1c181e'); for (let i = 0; i < 5; i++) R(154 + i * 4, y + 2, 3, 4, ['#c8702e', '#4a86b4', '#d8d4c4'][(i + y) % 3]); } });
  site('tapes', 'Tape rack', 162, 98, 'odds and ends'); kLitter(30, 108, 130, 18, 4, 51);
  // ---- the record library
  const lps = (a, y, n) => { const k = ['#a83a32', '#3a5a8a', '#3a7a4a', '#c8982a', '#7a4a6a', '#d8d4c4'][(n * 5 + (a % 7)) % 6], h = 6 + n % 3; R(a, y - h, 2, h, k); R(a, y - h, 1, h, lit(k, 1.35)); R(a, y - h + 2, 2, 1, lit(k, .65)); return n % 9 === 8 ? 5 : 2; };
  shelfUnit(190, 34, 50, 34, 231, [lps, lps, lps], '#8a623c'); shelfUnit(244, 34, 50, 34, 233, [lps, lps, lps], '#8a623c'); site('records', 'Record shelves', 214, 84, 'odds and ends'); site('sleeves', 'Back catalogue', 268, 84, 'whatever got filed');
  kTable(196, 108, 40, () => { R(204, 102, 20, 9, '#4a3428'); R(204, 102, 20, 1, '#8a6a52'); R(207, 103, 10, 7, '#17171a'); R(211, 105, 2, 2, '#a83a32'); R(219, 104, 4, 1, '#c8ced2'); R(220, 104, 1, 5, '#c8ced2'); });
  crate(268, 108, 18, 12, '#8a6a42'); paper(250, 100, 40, 26, 6, 53); kRail(200, 9, 1); pict(214, 10, 22, 14, sea); kNote(250, 9, 12, 15, '#7a4a6a'); kClock(272, 11);
  // ---- the manager's office, behind the lock
  kSafe(410, 40); site('lk1', 'Office safe', 420, 72, 'what was put by', 1); meds(308, 34, 34, 34, 7); site('lk2', 'Supply cabinet', 326, 82, 'the good stock', 1);
  rug(346, 76, 60, 34, '#4a2a3a', '#c9a24a'); counter(352, 72, 50, '#5a3a2a', '#8a5a3a', () => { R(360, 62, 12, 9, '#2a3a44'); R(361, 63, 10, 6, '#5a8aa0'); R(378, 66, 8, 5, '#e8e4d4'); R(390, 60, 2, 10, '#c9a24a'); R(387, 58, 8, 4, '#3a6a4a'); }); chair(372, 96, '#5a2a22'); plant(420, 92, 1); kFrame(356, 9, 20, 16, '#c9a24a'); pict(382, 10, 24, 13, sea); plaq(318, 14, 11);
  // ---- the lobby: the generator cage, the speaker, the waiting seats
  pr(178, 168, 88, 52, 20, () => { R(182, 196, 80, 22, 'rgba(0,0,0,.3)'); R(190, 186, 56, 26, '#c8982a'); R(190, 186, 56, 3, '#f0c850'); R(190, 208, 56, 4, '#7a5a1a'); R(196, 192, 20, 14, '#2a2c2e'); for (let i = 0; i < 6; i++) R(198 + i * 3, 194, 1, 10, '#6a6e72'); R(222, 192, 18, 9, '#3a4046'); R(224, 194, 4, 4, '#e8e4d4'); R(230, 194, 4, 4, '#e8e4d4'); R(236, 195, 2, 2, '#a8261c'); R(246, 190, 8, 6, '#4a5056'); R(252, 180, 3, 12, '#4a5056');
    for (let a = 180; a <= 264; a += 7) { R(a, 172, 1, 46, '#9aa4aa'); R(a + 1, 172, 1, 46, 'rgba(0,0,0,.25)'); } R(178, 170, 88, 2, '#c8ced2'); R(178, 217, 88, 3, '#6a7278'); R(178, 193, 88, 1, '#8a9298'); R(232, 204, 6, 5, '#c9a24a'); });
  site('card', 'Generator cage', 222, 228, 'something taped inside'); kBoard(156, 165, 20, 12, '88.1', '#5a1a1a');
  seats(160, 262, 5, '#8a3a2e'); seats(246, 262, 5, '#8a3a2e'); kTable(160, 290, 30, () => { R(165, 284, 12, 8, '#e8e4d4'); R(166, 286, 9, 1, '#b8302a'); R(180, 283, 6, 7, '#d8d4c4'); });
  plant(292, 160, 1); plant(142, 284, 1); kExt(143, 164); paper(160, 232, 120, 24, 8, 55);
  // ---- the kitchenette
  kFridge(14, 160, '#c8d4c8'); site('fridge', 'Fridge', 22, 204, 'food and drink'); counter(36, 184, 70, '#3a6a6a', '#d8dcd8', () => { R(44, 172, 12, 12, '#6a7278'); R(44, 172, 12, 2, '#c8ced2'); R(47, 177, 6, 6, '#4a2a14'); for (let i = 0; i < 4; i++) { R(62 + i * 8, 178, 5, 6, ['#a83a32', '#e8e4d4', '#3a5a8a', '#c8982a'][i]); R(67 + i * 8, 179, 1, 3, '#c8ced2'); } R(96, 180, 8, 3, '#8a9298'); });
  site('cupboard', 'Coffee cupboards', 70, 212, 'tins'); kTable(44, 260, 46, () => { R(52, 254, 10, 6, '#e8e4d4'); R(54, 255, 6, 3, '#a8844e'); R(68, 252, 5, 8, '#3a7a4a'); R(69, 250, 3, 2, '#c8ced2'); }); chair(48, 278, '#c8702e'); chair(78, 280, '#c8702e'); kBin(14, 284); kCork(104, 164, 26, 20, 5);
  // ---- the transmitter room
  for (const [i, X] of [[0, 326], [1, 362], [2, 398]]) pr(X, 160, 32, 50, 12, () => { R(X, 162, 32, 46, '#4a545c'); R(X, 162, 32, 2, '#a8b4bc'); R(X, 164, 1, 44, '#7a868e'); R(X + 31, 164, 1, 44, '#2a3238'); for (let r = 0; r < 3; r++) { const y = 167 + r * 12; R(X + 4, y, 24, 9, '#1c2226'); for (let k = 0; k < 3; k++) { R(X + 6 + k * 7, y + 2, 5, 5, '#d8d4c4'); R(X + 8 + k * 7, y + 3 + (k + r + i) % 3, 1, 2, '#a8261c'); } R(X + 27, y + 1, 1, 1, (r + i) % 2 ? '#8affa8' : '#f0c850'); } });
  site('rack', 'Transmitter racks', 378, 220, 'scrap'); kRadio(350, 266, 56); site('radio', 'Spare receiver', 378, 296, 'batteries');
  pr(418, 262, 22, 34, 9, () => { R(420, 280, 18, 14, '#6e4c2e'); R(420, 280, 18, 1, '#b08a58'); for (let i = 0; i < 6; i++) { R(421 + i * 3, 270 + i % 3 * 3, 2, 10 - i % 3 * 3, '#8a9298'); R(421 + i * 3, 269 + i % 3 * 3, 2, 2, '#c8702e'); } });
  for (let i = 0; i < 60; i++) R(314 + i * 2, 246 + Math.round(Math.sin(i / 4) * 6), 3, 1, '#17171a'); crate(318, 290, 18, 14, '#4d5a34');
  places.push(['Studio', 8, 28, 172, 104], ['Record library', 186, 28, 112, 104], ['Manager\u2019s office', 304, 28, 136, 104], ['Lobby', 142, 158, 164, 130], ['Kitchenette', 8, 158, 128, 154], ['Transmitter room', 312, 158, 128, 154], ['Way out', 200, 288, 48, 30]);
  return done(); } };
