// Oakhaven airport terminal: t0 the ground floor, t1 departures.
globalThis.BUILDING = {
  id: 'terminal', W: 448, H: 320, floors: ['t0', 't1'], from: { t0: [224, 296], t1: [244, 74] },
  say: {
    t0: {"Check-in": "The queue ropes are still up. The queue left without them.", "Security": "Shoes, belts, a tray of keys. Nobody came back through.", "Cafe": "Coffee dried to a ring in every cup.", "Unclaimed baggage": "Every bag that never found its owner, and then every other one.", "Stairs up": "Departures are upstairs.", "Way out": "The doors are wedged open with a suitcase."},
    t1: {"Boarding lounge": "Coats over the seats, saving places.", "Gate 4": "Boarding was about to start. The door to the jet bridge is chained.", "Duty free": "Perfume, mostly. The whole room reeks of it.", "Crew room": "Four hats on the hooks and a roster for Friday.", "Stairs down": "Back down to the ground floor."}
  },
  draw(fl) {
/*KIT*/
  const BAG = ['#3f5a86', '#6a4a86', '#4a7a4a', '#a8782a', '#8a3a2e', '#2a2e34', '#2e7a7a'];
  const bag = (X, Y, w, h, k) => { R(X + 1, Y + h, w, 1, 'rgba(0,0,0,.35)'); R(X, Y, w, h, k); R(X, Y, w, 1, shadeHex(k, 1.4)); R(X + (w >> 1) - 2, Y - 2, 4, 2, '#1a1a1a'); R(X + 2, Y + 1, 1, h - 2, shadeHex(k, .7)); R(X + w - 3, Y + 1, 1, h - 2, shadeHex(k, .7)); };
  const pile = (X, Y, w, h, n) => pr(X, Y - 2, w, h + 2, 8, () => { for (let r = 0; r * 8 + 8 <= h; r++) for (let a = 0; a + 11 <= w; a += 12) if (r || H2(a, r, n) > .3) bag(X + a, Y + h - 8 - r * 8, 10, 7, BAG[H2(a, r, n + 1) * 7 | 0]); });
  const rack = (X, Y, w, n) => cab(X, Y, w, 34, '#5a6066', () => { for (let r = 0; r < 3; r++) { R(X + 1, Y + 11 + r * 10, w - 2, 1, '#aab0b4'); for (let a = X + 3; a < X + w - 10; a += 12) if (H2(a, r, n) > .15) bag(a, Y + 4 + r * 10, 10, 7, BAG[H2(a, r, n + 2) * 7 | 0]); } });
  const win2 = X => { R(X, 312, 30, 7, '#39424a'); R(X + 2, 313, 26, 5, '#8ab8c8'); R(X + 14, 313, 2, 5, '#39424a'); R(X + 2, 313, 26, 1, '#d8f0f4'); };
  const W = ['#c4ccce', '#2e6a72'], C = ['#b6bab8', '#a6aaa8'];
  if (fl === 0) {
    tile(8, 28, 188, 104, '#8a94a0', '#7c8692', 12); tile(202, 28, 48, 104, C[0], C[1], 12); tile(256, 28, 184, 104, '#9a9c94', '#8c8e86', 12); tile(8, 158, 432, 40, C[0], C[1], 16); tile(8, 224, 128, 88, '#b89a74', '#a68864', 10); tile(142, 198, 164, 114, '#c8c6bc', '#b4b2a8', 16); tile(312, 224, 128, 88, '#6a6c70', '#606266', 10);
    for (let X = 8; X < 440; X++) R(X, 177, 1, 2, '#e8b82a');
    shell(); face(8, 6, 188, 22, ...W); face(202, 6, 48, 22, ...W); face(256, 6, 184, 22, ...W);
    hwall(132, [[8, 72], [112, 90], [242, 88], [364, 76]], ...W); gapV(80, 32, 132, ...C); gapV(202, 40, 132, ...C); gapV(330, 34, 132, ...C); vwall(196, 6, 132); vwall(250, 6, 132);
    hwall(198, [[8, 50], [90, 52], [306, 50], [390, 50]], ...W); gapV(58, 32, 198, ...C); gapV(356, 34, 198, ...C); vwall(136, 198, 116); vwall(306, 198, 116); cap(8, 312, 196, 8); cap(244, 312, 196, 8);
    R(204, 308, 40, 12, '#39424a'); R(206, 310, 17, 10, '#8ab8c8'); R(225, 310, 17, 10, '#2a3840'); R(223, 308, 2, 12, '#c8ced2'); bag(196, 300, 12, 8, '#8a3a2e'); lamp(224, 300, 56, .85, '225,235,240'); doors.push(['out', 208, 304, 32, 12]); win2(150); win2(268); win2(40);
    // the hall: the carousel and the board
    pr(178, 236, 92, 34, 24, () => { R(178, 242, 92, 26, '#8a9096'); R(182, 246, 84, 18, '#1e2226'); R(186, 250, 76, 10, '#aab0b4'); for (let a = 182; a < 266; a += 6) R(a, 246, 1, 18, '#3a4046'); bag(186, 241, 13, 8, BAG[0]); bag(214, 240, 11, 9, BAG[4]); bag(244, 242, 14, 8, BAG[3]); bag(232, 259, 12, 8, BAG[2]); });
    site('belt1', 'Carousel', 200, 276, 'what people packed'); site('belt2', 'Carousel', 250, 276, 'what people packed');
    pile(146, 296, 26, 14, 3); plant(294, 228, 1); seats(270, 290, 4);
    // check-in
    for (const [i, X] of [[0, 14], [1, 76], [2, 138]]) { counter(X, 66, 48, '#2e6a72', '#c8ccd0', () => { pc(X + 6, 65, 0); R(X + 22, 62, 16, 5, '#e8e4d4'); }); sgn(String(i + 1), X + 24, 14, '#10141a'); R(X + 8, 32, 32, 10, '#3a4046'); }
    pile(64, 74, 12, 16, 9); rope(16, 72, 118); rope(120, 184, 118); bag(92, 104, 12, 9, BAG[1]); bag(30, 98, 10, 7, BAG[2]); site('chk1', 'Check-in desk', 38, 90, 'what people packed'); site('chk2', 'Check-in desk', 162, 90, 'what people packed'); paper(20, 96, 170, 30, 18, 5); strip(30, 29, 0); strip(140, 29, 0);
    stairs(204, 0, 40); TC('UP', 224, 62, '#f0d070'); doors.push(['up', 206, 44, 36, 12]);
    // security
    pr(268, 62, 76, 24, 12, () => { R(268, 74, 76, 12, '#5a6066'); R(268, 72, 76, 3, '#1e2226'); R(286, 62, 30, 18, '#8a9298'); R(286, 62, 30, 2, '#c8ced2'); R(290, 68, 22, 10, '#15181a'); R(270, 70, 12, 4, '#d8d4c4'); R(322, 70, 16, 4, '#8a3a2e'); }); site('xray', 'X-ray belt', 300, 96, 'scrap'); pr(372, 44, 26, 40, 8, () => { R(372, 44, 26, 5, '#8a9298'); R(372, 44, 5, 40, '#6a7278'); R(393, 44, 5, 40, '#6a7278'); R(383, 45, 4, 2, '#e8403a'); });
    for (const X of [408, 424]) for (const Y of [48, 62]) R(X, Y, 13, 10, '#c8c8b8'); pr(406, 88, 30, 18, 8, () => { for (let i = 0; i < 3; i++) { R(406, 100 - i * 5, 30, 5, '#d8d8cc'); R(406, 100 - i * 5, 30, 1, '#8a8a80'); } R(410, 88, 6, 4, '#c9a24a'); }); site('tray', 'Trays', 420, 116, 'odds and ends'); sgn('SECURITY', 348, 12, '#10141a'); drag(344, 90, 346, 168); strip(300, 29);
    // cafe
    counter(14, 248, 76, '#8a5a3a', '#d8d8d0', () => { R(20, 242, 14, 8, '#8a9298'); R(40, 246, 5, 4, '#e8e4d4'); R(52, 246, 5, 4, '#e8e4d4'); R(66, 243, 16, 6, '#c89a5a'); }); site('cafe', 'Cafe counter', 52, 272, 'food'); vend(108, 236, '#2a52a8'); site('vend', 'Vending machine', 115, 266, 'food'); for (const X of [22, 74]) { pr(X, 284, 22, 14, 7, () => { R(X, 284, 22, 9, '#c8a878'); R(X + 9, 293, 4, 5, '#4a3a28'); R(X + 5, 286, 4, 3, '#e8e4d4'); }); chair(X + 26, 286); } sgn('CAFE', 34, 230, '#8a2a22');
    // unclaimed baggage, locked
    pr(356, 199, 34, 25, 0, () => { R(356, 199, 34, 25, '#4a5660'); R(356, 199, 34, 1, '#aab4bc'); R(372, 200, 2, 24, '#2a343c'); R(360, 204, 9, 7, '#9ac8d8'); R(377, 204, 9, 7, '#9ac8d8'); R(368, 214, 3, 3, '#d9b02a'); }); cars[cars.length - 1].tag = 'vdoor';
    rack(316, 230, 40, 11); rack(400, 230, 38, 17); pile(318, 290, 38, 18, 5); pile(398, 290, 38, 18, 7); site('lost1', 'Luggage racks', 336, 270, 'the best of the luggage', 1); site('lost2', 'Luggage racks', 418, 270, 'the best of the luggage', 1); sgn('UNCLAIMED', 416, 206, '#10141a'); strip(364, 229, 0);
    places.push(['Check-in', 8, 28, 188, 104], ['Security', 256, 28, 184, 104], ['Cafe', 8, 224, 128, 88], ['Unclaimed baggage', 340, 176, 70, 136], ['Stairs up', 202, 28, 48, 60], ['Way out', 200, 288, 48, 30]);
  } else {
    const K = ['#4a5a7a', '#44526e'];
    tile(8, 28, 208, 104, K[0], K[1], 6); tile(222, 28, 48, 104, C[0], C[1], 12); tile(276, 28, 164, 104, '#5a6a6e', '#526266', 6); tile(8, 158, 432, 40, C[0], C[1], 16); tile(8, 224, 128, 88, '#d0c8c0', '#bcb4ac', 8); tile(142, 198, 164, 114, K[0], K[1], 6); tile(312, 224, 128, 88, '#8a7a64', '#7e6e5a', 10);
    shell(); face(8, 6, 208, 22, ...W); face(222, 6, 48, 22, ...W); face(276, 6, 164, 22, ...W);
    hwall(132, [[8, 80], [120, 102], [262, 74], [370, 70]], ...W); gapV(88, 32, 132, ...C); gapV(222, 40, 132, ...C); gapV(336, 34, 132, ...C); vwall(216, 6, 132); vwall(270, 6, 132);
    hwall(198, [[8, 50], [90, 52], [306, 50], [388, 52]], ...W); gapV(58, 32, 198, ...C); gapV(356, 32, 198, ...C); vwall(136, 198, 116); vwall(306, 198, 116); cap(8, 312, 432, 8); win2(160); win2(208); win2(256);
    stairs(224, 1, 40); TC('DOWN', 244, 62, '#f0d070'); doors.push(['dn', 226, 44, 36, 12]);
    // boarding lounge
    for (const Y of [50, 92]) for (const X of [20, 70, 132]) seats(X, Y, 4); bag(58, 60, 10, 8, BAG[0]); bag(112, 100, 11, 8, BAG[3]); bag(176, 62, 10, 9, BAG[5]); R(30, 50, 8, 7, '#8a3a2e'); R(150, 92, 8, 7, '#d9b02a'); site('seat1', 'Bags by the seats', 62, 74, 'what people packed'); site('seat2', 'Bags by the seats', 118, 116, 'what people packed'); paper(14, 40, 180, 88, 16, 21);
    // gate 4
    R(290, 8, 64, 18, '#10141a'); R(294, 10, 56, 8, '#8ab8c8'); TC('GATE 4', 322, 20, '#f0d070'); counter(372, 62, 52, '#2e6a72', '#c8ccd0', () => { pc(378, 61, 1); R(398, 58, 14, 5, '#e8e4d4'); R(414, 60, 5, 3, '#d9b02a'); }); site('card', 'Gate desk', 398, 86, 'the baggage room key');
    pr(398, 14, 26, 32, 6, () => { R(398, 14, 26, 32, '#4a5660'); R(400, 16, 22, 28, '#2a343c'); for (let i = 0; i < 22; i += 3) R(400 + i, 30 + (i % 2), 3, 2, '#c8a860'); }); seats(286, 92, 4); seats(336, 92, 4); rope(282, 352, 62); strip(380, 29);
    // duty free
    for (const [X, n] of [[14, 31], [94, 37]]) meds(X, 230, 36, 32, n); caseG(52, 278, 40, 22, () => { for (let i = 0; i < 5; i++) R(57 + i * 7, 284, 4, 8, ['#c87a9a', '#d9b02a', '#7ab0c8'][i % 3]); }); site('duty1', 'Shop shelves', 32, 268, 'food and drink'); site('duty2', 'Shop shelves', 112, 268, 'food and drink'); sgn('DUTY FREE', 34, 206, '#6a2a5a');
    // crew room
    for (let i = 0; i < 3; i++) cab(320 + i * 17, 230, 15, 30, '#3a4a6a', () => { R(322 + i * 17, 234, 11, 1, '#1a2438'); R(322 + i * 17, 237, 11, 1, '#1a2438'); }); site('crew', 'Crew lockers', 344, 264, 'what people packed'); pr(400, 270, 28, 24, 12, () => { R(400, 270, 28, 24, '#b8bcc0'); R(400, 270, 28, 2, '#e4e8ea'); for (let r = 0; r < 3; r++) R(403, 275 + r * 6, 22, 4, '#6a7278'); }); site('cart', 'Drinks cart', 414, 298, 'water'); for (const X of [386, 398, 410, 422]) { R(X, 232, 9, 3, '#16203a'); R(X - 1, 235, 11, 1, '#d9b84a'); } rug(322, 280, 40, 18, '#26324a', '#d9b84a');
    pile(150, 228, 26, 16, 41); seats(164, 260, 4); seats(240, 260, 4); plant(290, 228, 1); sgn('DEPARTURES', 154, 140, '#10141a');
    places.push(['Boarding lounge', 8, 28, 208, 104], ['Gate 4', 276, 28, 164, 104], ['Duty free', 8, 224, 128, 88], ['Crew room', 312, 224, 128, 88], ['Stairs down', 222, 28, 48, 60]);
  }
  return done(); } };
