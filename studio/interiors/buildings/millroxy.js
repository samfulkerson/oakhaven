// Millbrook, the Roxy: the screening room across the top, the lobby and snack counter along the front, the projection booth between them. Wine, gold and walnut.
globalThis.BUILDING = {
  id: 'millroxy', W: 448, H: 320, floors: ['ry0'], from: { ry0: [112, 292] }, wear: .75,
  say: { ry0: { 'Screen': 'Still waiting on the second reel.', 'Screening room': 'A coat saving a seat. Nobody came back for it.', 'Ticket booth': 'Two dollars Tuesdays. The roll stops mid-ticket.', 'Snack counter': 'Butter, salt, and a year of dust.', 'Projection booth': 'Reels labelled by week. Spring is empty.', 'Way out': 'The marquee still says spring.' } },
  draw(fl) {
/*KIT*/
  floor('carpet', 'plum', 8, 28, 432, 140); floor('confetti', 'cinema', 8, 194, 432, 118); floor('plate', 'slate', 176, 194, 96, 46);
  rug(202, 62, 44, 104, '#6e2233', '#c9973e');
  shell(); face(8, 6, 432, 22, wall('damask', 'cinema', 'wainscot', 'walnut'));
  hwall(168, [[8, 32], [74, 300], [408, 32]], wall('stripe', 'mustard', 'wainscot', 'cherry')); gapV(40, 34, 168, 'carpet', 'plum'); gapV(374, 34, 168, 'carpet', 'plum');
  vwall(170, 194, 46); vwall(272, 194, 46); hwall(240, [[170, 38], [242, 36]], wall('padded', 'charcoal')); gapV(208, 34, 240, 'plate', 'slate'); vwall(352, 6, 52);
  front(96, [20, 150, 230, 330, 390], '#6e2233');
  lamp(224, 46, 112, .6, '235,240,250'); lamp(30, 120, 62, .48); lamp(418, 122, 62, .48); lamp(400, 40, 44, .55, '255,180,90'); lamp(224, 214, 52, .62, '255,180,90');
  lamp(60, 232, 74, .7); lamp(340, 226, 88, .72, '255,214,150'); lamp(422, 230, 42, .62, '255,160,80'); lamp(150, 262, 60, .5);
  lockDoor(208, 241, '#c9973e');
  // ---- the screen, the stage and the drapes
  R(124, 7, 200, 38, '#0c0a0e'); R(128, 9, 192, 34, '#b8bcc4'); R(128, 9, 192, 1, '#d8dce0'); R(128, 10, 1, 33, '#ccd0d6'); R(319, 10, 1, 33, '#8a8e98'); R(128, 42, 192, 1, '#7a7e88');
  for (let i = 0; i < 70; i++) R(130 + (hash2(i, 1, 901) * 186 | 0), 11 + (hash2(i, 2, 901) * 29 | 0), 2, 1, i % 2 ? '#aaaeb8' : '#c4c8ce');
  for (let i = 0; i < 16; i++) R(286 + (i >> 1), 12 + i, 1, 1, '#2a2a30'); R(288, 20, 5, 1, '#2a2a30'); for (let i = 0; i < 8; i++) R(150 + i, 34 + (i % 3), 2, 1, '#8a7a5a');
  R(112, 45, 224, 9, '#5a3a22'); R(112, 45, 224, 1, '#b08458'); R(112, 52, 224, 2, '#2e1c10'); for (let a = 118; a < 334; a += 13) R(a, 46, 1, 6, '#3a2414'); box(112, 30, 224, 24);
  for (let a = 130; a < 320; a += 16) { R(a, 47, 3, 3, '#c9a24a'); R(a, 47, 1, 1, '#fff0b0'); glow.push([a + 1, 48, 1, 2, '#ffdc80']); }
  const drape = X => pr(X, 6, 26, 50, 8, () => { for (let i = 0; i < 26; i++) { const f = [1.35, 1.15, 1, .8, .62, .8, 1][i % 7]; R(X + i, 8, 1, 46 - (i % 7 > 3 ? 1 : 0), lit('#8a2434', f)); R(X + i, 53 - (i % 7 > 3 ? 1 : 0), 1, 1, '#c9973e'); } R(X - 1, 6, 28, 4, '#5a1420'); R(X - 1, 6, 28, 1, '#a83a48'); for (let a = 1; a < 26; a += 4) R(X + a, 10, 2, 2, '#c9973e'); R(X + 2, 32, 22, 2, '#c9973e'); R(X + 2, 32, 22, 1, '#f0d47a'); R(X + 11, 34, 2, 6, '#e0b44a'); });
  drape(98); drape(324); box(326, 28, 26, 24); box(96, 28, 24, 24);
  // ---- backstage: the key is in the prop trunk behind the screen
  kBox(360, 14, 16, 12); kBox(363, 4, 12, 9, '#8a6a4a');
  pr(388, 32, 34, 24, 10, () => { R(388, 38, 34, 18, '#3a4a5a'); R(388, 38, 34, 1, '#8a9ab0'); R(388, 39, 1, 17, '#5a6a80'); R(421, 39, 1, 17, '#1e2a34'); R(388, 32, 34, 7, '#4a5a6e'); R(388, 32, 34, 1, '#a0b0c4'); R(388, 45, 34, 1, '#1e2a34'); for (const a of [394, 414]) { R(a, 32, 3, 24, '#8a6a3a'); R(a, 32, 1, 24, '#c89a5a'); } R(403, 44, 5, 5, '#c9a24a'); R(404, 46, 2, 2, '#3a2a10'); R(390, 40, 2, 1, '#8a5028'); R(408, 29, 9, 4, '#c8a8c0'); R(410, 28, 4, 2, '#e8c8e0'); });
  site('card', 'Prop trunk', 405, 68, 'the booth key'); R(362, 40, 2, 16, '#a87a4e'); R(358, 54, 10, 4, '#c8a84a'); R(358, 54, 10, 1, '#f0d47a');
  // ---- usher's cupboard
  cab(14, 28, 30, 36, '#6a4428', () => { R(17, 32, 11, 26, '#7a5230'); R(30, 32, 11, 26, '#7a5230'); R(17, 32, 11, 1, '#b08458'); R(30, 32, 11, 1, '#b08458'); R(26, 44, 2, 4, '#e0c05a'); R(30, 44, 2, 4, '#e0c05a'); R(19, 36, 7, 4, '#d8d4c4'); R(20, 38, 5, 1, '#6a5a48'); }); site('usher', 'Usher’s cupboard', 29, 72, 'tools and parts'); kExt(52, 10); kClock(70, 9);
  pr(58, 42, 12, 8, 0, () => { R(58, 45, 9, 4, '#2a2e32'); R(58, 45, 9, 1, '#8a9298'); R(67, 43, 4, 8, '#c8ced2'); R(69, 44, 2, 6, '#fff0b0'); });
  // ---- the rows. You come at them from behind: red backs, brass numbers, walnut arms
  const row = (X, Y, seed) => pr(X, Y, 151, 18, 9, () => { for (let i = 0; i < 10; i++) { const a = X + i * 15, q = hash2(i, seed, 902), k = q > .8 ? '#7a2230' : q < .2 ? '#98303e' : '#8a2636';
      R(a, Y + 6, 2, 11, '#5a3a22'); R(a, Y + 6, 2, 1, '#b08458'); R(a + 1, Y + 16, 2, 2, '#1c1a1c');
      if (q > .92) { R(a + 3, Y + 11, 10, 4, lit(k, .7)); R(a + 3, Y + 11, 10, 1, k); R(a + 5, Y + 13, 3, 2, '#d8c8a0'); continue; }
      R(a + 3, Y + 1, 10, 1, lit(k, 1.7)); R(a + 2, Y + 2, 12, 12, k); R(a + 2, Y + 2, 1, 12, lit(k, 1.35)); R(a + 13, Y + 2, 1, 12, lit(k, .6)); R(a + 4, Y + 4, 8, 1, lit(k, .72)); R(a + 4, Y + 5, 8, 1, lit(k, 1.18)); R(a + 6, Y + 8, 4, 3, '#c9a24a'); R(a + 6, Y + 8, 4, 1, '#f0d47a'); R(a + 7, Y + 9, 2, 1, '#6a4e1a'); R(a + 2, Y + 14, 12, 2, '#3a2416'); R(a + 2, Y + 14, 12, 1, '#7a5636');
      if (q > .55 && q < .6) { R(a + 6, Y + 4, 2, 6, '#d8c890'); R(a + 7, Y + 7, 2, 3, '#1a1a1c'); } } R(X + 150, Y + 6, 2, 11, '#5a3a22'); });
  row(44, 70, 1); row(254, 70, 2); row(44, 97, 3); row(254, 97, 4); row(44, 124, 5); row(254, 124, 6);
  const tub = (X, Y) => { R(X, Y, 6, 7, '#e8e4d4'); for (const a of [1, 4]) R(X + a, Y, 1, 7, '#a83a32'); R(X, Y - 2, 6, 2, '#f0d890'); R(X + 1, Y - 3, 2, 1, '#fff0b0'); };
  pr(316, 94, 18, 16, 0, () => { R(318, 98, 14, 11, '#3a5a4a'); R(318, 98, 14, 1, '#7a9a88'); R(316, 101, 3, 9, '#2a4438'); R(332, 101, 3, 9, '#2a4438'); R(324, 99, 2, 10, '#22382e'); R(321, 96, 8, 3, '#4a6a58'); R(327, 103, 1, 1, '#e0c05a'); }, 116);
  site('coat', 'Coat on a seat', 325, 95, 'odds and ends'); site('under', 'Under the seats', 104, 148, 'anything');
  tub(140, 146); tub(236, 92); for (let i = 0; i < 60; i++) R(60 + (hash2(i, 5, 903) * 340 | 0), 86 + (hash2(i, 6, 903) * 76 | 0), 2, 1, i % 3 ? '#e8d890' : '#fff0b0'); paper(60, 140, 120, 22, 9, 904);
  for (let y = 66; y < 166; y += 14) for (const a of [199, 248]) { R(a, y, 2, 2, '#c9a24a'); glow.push([a, y, 1, 2, '#ffdc80']); }
  // the booth's little window, lit from behind
  R(212, 175, 24, 10, '#2a2226'); R(214, 176, 20, 8, '#c9a24a'); R(216, 177, 16, 6, '#e8f0f8'); R(218, 178, 5, 2, '#ffffff'); glow.push([216, 177, 16, 6, '#e8f4ff']);
  // ---- projection booth
  const cans = X => cab(X, 196, 26, 30, '#4a5258', () => { for (let r = 0; r < 3; r++) { const y = 199 + r * 8; R(X + 2, y, 22, 7, '#1e2428'); for (let i = 0; i < 3; i++) { const a = X + 3 + i * 7, k = ['#b8bec2', '#c9a24a', '#8a949c'][(r + i) % 3]; if (hash2(i, r, X) < .2) continue; R(a, y + 2, 6, 4, k); R(a + 1, y + 1, 4, 1, lit(k, 1.3)); R(a, y + 5, 6, 1, lit(k, .6)); R(a + 2, y + 3, 2, 2, '#e8e4d4'); } } });
  cans(178); cans(244); site('lk1', 'Film shelves', 191, 232, 'food', 1); site('lk2', 'Film shelves', 257, 232, 'water', 1);
  pr(211, 196, 26, 22, 8, () => { for (const [a, y] of [[214, 196], [226, 198]]) { R(a + 1, y, 6, 8, '#3a4248'); R(a, y + 1, 8, 6, '#3a4248'); R(a + 1, y + 1, 6, 1, '#98a2a8'); R(a + 3, y + 3, 2, 2, '#c8ced2'); } R(216, 204, 17, 8, '#5a646c'); R(216, 204, 17, 1, '#c0c8cc'); R(218, 207, 5, 3, '#2a3238'); R(230, 206, 2, 2, '#c03a2e'); R(233, 205, 4, 4, '#e8f0f8'); R(219, 212, 2, 6, '#2a2e32'); R(229, 212, 2, 6, '#2a2e32'); R(216, 217, 17, 1, '#17171a'); });
  kNote(264, 176, 10, 12, '#3a5a8a');
  // ---- posters on the lobby side
  const bill = (X, k, w) => { kFrame(X, 172, 24, 21, '#c9a24a'); R(X + 2, 174, 20, 17, k); R(X + 2, 174, 20, 1, lit(k, 1.5)); R(X + 8, 176, 7, 6, '#e8c8a0'); R(X + 7, 182, 9, 3, lit(k, .5)); TC(w, X + 12.5, 185, '#f0e8d0'); };
  bill(78, '#1e3a6a', 'TIDE'); bill(108, '#2a6a6a', 'MOTH'); bill(300, '#7a2226', 'NOON'); bill(348, '#4a3a7a', 'LUNA');
  // ---- ticket booth
  pr(14, 196, 50, 48, 14, () => { R(14, 202, 50, 42, '#8a2434'); R(14, 202, 1, 42, '#c85a5a'); R(63, 202, 1, 42, '#4a101a'); R(12, 196, 54, 7, '#c9a24a'); R(12, 196, 54, 1, '#f0d47a'); R(12, 202, 54, 1, '#6a4e1a'); TC('TICKETS', 39.5, 197, '#3a1010'); R(19, 205, 40, 20, '#c9a24a'); R(21, 207, 36, 17, '#1a2a34'); for (let i = 0; i < 12; i++) R(24 + i, 220 - i, 1, 1, '#4a6a7a'); for (let a = 33; a < 46; a += 4) R(a, 207, 1, 12, '#c9a24a'); R(17, 226, 44, 4, '#6a4428'); R(17, 226, 44, 1, '#b08458'); R(23, 221, 9, 5, '#98a2a8'); R(24, 222, 5, 2, '#2a3238'); R(46, 224, 7, 2, '#e8d890'); R(52, 225, 2, 6, '#e8d890'); for (let a = 19; a < 56; a += 12) { R(a, 233, 9, 8, '#7a1e2c'); R(a, 233, 9, 1, '#c85a5a'); R(a + 3, 236, 3, 2, '#e0b44a'); } });
  site('till', 'Ticket till', 40, 252, 'odds and ends');
  rope(74, 130, 270);
  // ---- coat check
  kHooks(120, 195, 46, ['#35516e', null, '#6a4a3a', '#4d5e3a']);
  pr(128, 214, 36, 18, 8, () => { R(128, 220, 36, 12, '#6a4428'); R(128, 220, 36, 1, '#b08458'); R(130, 224, 32, 1, '#3a2414'); R(132, 214, 12, 7, '#5a4668'); R(132, 214, 12, 1, '#8a7698'); R(147, 216, 13, 5, '#3a6a68'); R(150, 213, 5, 3, '#2a2a2e'); R(141, 225, 10, 4, '#e8e2cc'); R(143, 226, 6, 1, '#6a5a48'); });
  site('coats', 'Lost coats', 146, 242, 'odds and ends');
  // ---- snack counter
  shelfUnit(312, 196, 60, 32, 905, stock(['carton', '#c8982a'], ['bottle', '#3a6a8a'], ['carton', '#a83a32'], ['jar', '#8a5a3a'], ['gap']), '#c9a24a'); sgn('SNACKS', 389, 198, '#7a2226', '#f0d47a');
  counter(296, 244, 100, '#7a2434', '#d8d0bc', () => { R(304, 236, 40, 10, '#31464e'); R(304, 236, 40, 1, '#c8e0e8'); for (let i = 0; i < 9; i++) { const a = 307 + i * 4, k = ['#c8982a', '#a83a32', '#3a7a4a', '#5a4668'][i % 4]; if (i !== 5) { R(a, 240, 3, 5, k); R(a, 240, 3, 1, lit(k, 1.6)); } } R(354, 234, 11, 11, '#98a2a8'); R(354, 234, 11, 1, '#e0e4e6'); R(356, 237, 7, 4, '#1a2a34'); R(372, 237, 5, 8, '#e8e4d4'); R(373, 234, 1, 4, '#c03a2e'); R(379, 238, 5, 7, '#e8e4d4'); R(379, 238, 5, 1, '#a83a32'); });
  site('candy', 'Candy case', 324, 268, 'food');
  pr(406, 196, 30, 42, 11, () => { R(406, 196, 30, 8, '#a8261c'); R(406, 196, 30, 1, '#e8786a'); TC('POP', 421.5, 198, '#f0e8d0'); R(408, 204, 26, 20, '#31464e'); R(408, 204, 1, 20, '#c8ced2'); R(433, 204, 1, 20, '#c8ced2'); R(416, 204, 10, 2, '#6a7278'); R(417, 206, 8, 6, '#98a2a8'); R(417, 206, 8, 1, '#e0e4e6'); for (let i = 0; i < 46; i++) R(410 + (hash2(i, 7, 906) * 21 | 0), 217 + (hash2(i, 8, 906) * 5 | 0), 2, 2, ['#f0d890', '#fff0b0', '#c8a85a'][i % 3]); for (let i = 0; i < 10; i++) R(411 + i, 214 - i, 1, 1, '#c8e0e8'); R(406, 224, 30, 12, '#a8261c'); R(406, 224, 30, 1, '#e8786a'); R(410, 227, 22, 6, '#c9a24a'); R(412, 229, 18, 2, '#7a1e16'); R(408, 236, 4, 2, '#1c1a1c'); R(430, 236, 4, 2, '#1c1a1c'); });
  glow.push([409, 217, 24, 5, '#ffe6a0']); site('popcorn', 'Popcorn machine', 421, 250, 'food');
  vend(416, 262, '#2a5a8a'); site('soda', 'Soda machine', 423, 296, 'water');
  tub(288, 268); tub(350, 292); kSpill(300, 262, 60, 16, 907, ['#f0d890', '#fff0b0']); kBin(282, 252); plant(166, 270, 1); drag(200, 300, 260, 284);
  places.push(['Screen', 96, 28, 256, 40], ['Screening room', 8, 68, 432, 100], ['Ticket booth', 8, 194, 84, 80], ['Snack counter', 278, 194, 162, 90], ['Projection booth', 176, 194, 96, 46], ['Way out', 84, 284, 56, 28]);
  return done(); } };
