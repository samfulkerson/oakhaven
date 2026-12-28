// The church by the graveyard: one tall hall, pews both sides of a red aisle, stained glass all round, a hole in the roof, and a stand of candles.
// The glass drawn here is also what the light on the floor is made from (stain, in the page), so the colours always match.
globalThis.BUILDING = {
  id: 'church', W: 448, H: 400, floors: ['ch0'], from: { ch0: [224, 376] }, wear: .7,
  say: { ch0: { 'Altar': 'Candles burned down to the saucers. Somebody still lights them.', 'Organ': 'It still has its voice. One key sticks.', 'Candles': 'Some of these were lit this week.', 'Pews': 'The board by the organ says 3:16.', 'Way out': 'Mind the graves on the way.' } },
  draw(fl) {
/*KIT*/
  floor('marble', 'bone', 30, 82, 388, 58); floor('slab', 'sand', 30, 140, 388, 252); floor('marble', 'bone', 418, 82, 22, 58);
  shell(); face(8, 6, 432, 76, wall('stone', 'slate'));
  R(30, 139, 388, 2, '#e8dcc0'); R(30, 141, 388, 2, 'rgba(0,0,0,.35)');
  rug(206, 142, 36, 240, '#6a1a2a', '#d8b04a'); rug(176, 116, 96, 20, '#6a1a2a', '#d8b04a');
  // ---- the glass
  const PANE = ['#d8323a', '#2f62e0', '#f0b428', '#2fae6a', '#8a48d0', '#38b4d8', '#ee6a28'], LEAD = '#17161c';
  const pane = (a, b, s) => PANE[(H2(a, b, s) * 997 | 0) % PANE.length];
  // one tall window, u across and v down from the point of the arch
  const paint = (w, h, u, v, s) => { const c = w / 2 - .5, half = v < h * .28 ? (w / 2) * Math.sqrt(Math.max(.04, v / (h * .28))) : w / 2, d = Math.abs(u - c);
    if (d > half) return null; if (d > half - 1.2 || v >= h - 1) return LEAD; const mx = d, my = Math.abs(v - h * .5);
    const M = Math.min(w, h) * .34; if (mx + my * .6 < M) { if (mx < 1.1 || (my < 1.1 && mx < M * .7)) return '#ffe27a'; return mx + my * .6 > M - 1.4 ? LEAD : '#f4ead0'; }
    if (d > half - 3.6) return (v / 6 | 0) % 2 ? '#2f62e0' : '#d8323a';
    const a = Math.round(u + v), b = Math.round(u - v + 200); if (a % 7 === 0 || b % 7 === 0) return LEAD; return pane(a / 7 | 0, b / 7 | 0, s); };
  // years of dust: a brown film thickest along the bottom and round the lead, blotches, fly spots, rain streaks, and the odd pane gone
  const mix = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), c = i => Math.round((p >> i & 255) * (1 - t) + (q >> i & 255) * t); return '#' + (1 << 24 | c(16) << 16 | c(8) << 8 | c(0)).toString(16).slice(1); };
  const soft = (x, y, n, s) => { const a = x / n | 0, b = y / n | 0, f = x / n - a, g = y / n - b; return (H2(a, b, s) * (1 - f) + H2(a + 1, b, s) * f) * (1 - g) + (H2(a, b + 1, s) * (1 - f) + H2(a + 1, b + 1, s) * f) * g; };
  const shade = (k, u, v, low = .5, x = u + 60, y = v + 60) => { if (k === LEAD) return k;
    let c = mix(k, '#7a6c52', Math.min(.66, .16 + .3 * low * low + Math.max(0, soft(x, y, 7, 61) - .45) * .85));
    if (soft(x, y * .18, 2.2, 63) > .7) c = mix(c, '#b4a88c', .3);
    if (H2(x, y, 62) > .93) c = mix(c, '#2a2418', .55);
    return lit(c, .82 + H2(u, v, 5) * .24); };
  const gone = (x, y, w, h) => { for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) if (u + v > 1 && w - u + h - v > 2 + H2(u, v, 64) * 2) R(x + u, y + v, 1, 1, '#121218'); R(x, y + h - 1, 2, 1, '#8a8474'); };
  const lancet = (X, Y, w, h, s) => { for (let v = -3; v < h + 3; v++) for (let u = -3; u < w + 3; u++) { const k = u >= 0 && u < w && v >= 0 && v < h ? paint(w, h, u, v, s) : null;
      if (k) R(X + u, Y + v, 1, 1, shade(k, u, v, v / h, X + u, Y + v)); else if (paint(w + 6, h + 6, u + 3, v + 3, s)) R(X + u, Y + v, 1, 1, u < w / 2 ? '#c8c0ae' : '#8a8474'); }
    R(X - 3, Y + h + 2, w + 6, 3, '#d8d0bc'); R(X - 3, Y + h + 5, w + 6, 1, 'rgba(0,0,0,.4)'); tidy.push([X - 3, Y - 3, w + 6, h + 8]); };
  lancet(122, 14, 22, 60, 3); lancet(154, 14, 22, 60, 9); lancet(272, 14, 22, 60, 15); lancet(304, 14, 22, 60, 21);
  gone(159, 52, 6, 7); gone(276, 30, 5, 6);
  // the rose over the altar
  for (let b = -33; b <= 33; b++) for (let a = -33; a <= 33; a++) { const r = Math.hypot(a, b); if (r > 33) continue; let k; const an = (Math.atan2(b, a) / 6.2832 + 1) % 1, seg = an * 12;
    if (r > 30) k = a + b < 0 ? '#d0c8b4' : '#8a8474'; else if (r > 29 || Math.abs(r - 20) < .7 || Math.abs(r - 9) < .7) k = LEAD; else if (r < 8) k = Math.abs(a) < 1.4 || Math.abs(b) < 1.4 ? '#f4ead0' : '#f0b428';
    else if (Math.min(seg % 1, 1 - seg % 1) * r * .52 < .7) k = LEAD; else if (r < 20) k = seg % 2 < 1 ? '#d8323a' : '#2f62e0'; else k = ['#38b4d8', '#f0b428', '#2fae6a', '#8a48d0'][(seg | 0) % 4];
    R(224 + a, 40 + b, 1, 1, r > 30 ? k : shade(k, a, b, Math.max(r / 34, (b + 30) / 62), 224 + a, 40 + b)); }
  gone(240, 52, 6, 5);
  tidy.push([190, 6, 68, 68]);
  // the two long walls, thick stone, with their windows seen side on
  for (const [X, east] of [[8, 0], [418, 1]]) { const top = 82;
    for (let y = top; y < 392; y++) for (let a = 0; a < 22; a++) { const row = y / 9 | 0, joint = y % 9 === 0 || (a + row * 11) % 22 === 0; R(X + a, y, 1, 1, joint ? '#3a3a40' : lit(east ? '#6a6a70' : '#787880', .9 + H2((a + row * 11) / 22 | 0, row, 6) * .22)); }
    R(east ? X : X + 21, top, 1, 392 - top, east ? '#a8a8a0' : '#2a2a2e'); box(X, top, 22, 392 - top);
    [138, 200, 262, 324].forEach((Y, i) => { for (let y = -3; y < 55; y++) for (let a = -2; a < 20; a++) { const v = east ? 17 - a : a, k = y >= 0 && y < 52 && v >= 0 && v < 18 ? paint(52, 18, y, v, 31 + i * 6 + east * 40) : null;
        if (k) R(X + 2 + a, Y + y, 1, 1, shade(k, a, y, y / 52, X + 2 + a, Y + y)); else if (paint(58, 22, y + 3, v + 2, 1)) R(X + 2 + a, Y + y, 1, 1, '#b8b0a0'); }
      tidy.push([X, Y - 3, 22, 58]); }); }
  // ---- the organ, top left: three towers of tin pipes with flats of little ones between, in a carved case, over a two-row console
  pr(32, 8, 84, 112, 18, () => {
    const oak = '#4e2c1a', gold = '#d8b04a', shine = '#f4dc8a';
    const pipe = (a, top, foot, w) => { const tin = ['#f0f0e8', '#c8ccc8', '#9aa0a0', '#686e74']; for (let i = 0; i < w; i++) R(a + i, top + 1, 1, foot - top - 6, tin[w > 3 ? [1, 0, 2, 3][i] : [0, 1, 3][i]]);
      R(a, top, w, 1, shine); R(a, top + 1, w, 1, '#8a6a2a'); R(a, foot - 13, w, 1, '#3a4046'); R(a + (w > 3 ? 1 : 0), foot - 12, w - (w > 3 ? 2 : 1), 2, '#16181c'); R(a, foot - 10, w, 1, '#e8e8dc');      // the mouth and its lip
      R(a + (w > 3 ? 1 : 0), foot - 5, w - (w > 3 ? 2 : 1), 3, '#8a9094'); R(a + 1, foot - 2, 1, 2, '#585e62'); };
    // the dark inside of the case, behind the pipes
    R(34, 24, 80, 50, '#1c0f08');
    // the towers: tallest in the middle of each, and the middle tower tallest of all
    for (const [x0, lift] of [[35, 6], [63, 0], [93, 6]]) { [10, 4, 0, 4, 10].slice(0, 4).forEach((q, i) => pipe(x0 + i * 5, 16 + lift + [7, 0, 0, 7][i], 73, 4));
      R(x0 - 2, 14 + lift, 24, 3, oak); R(x0 - 2, 14 + lift, 24, 1, gold); R(x0 + 2, 11 + lift, 16, 3, oak); R(x0 + 2, 11 + lift, 16, 1, '#a8704a'); R(x0 + 8, 8 + lift, 4, 3, gold); R(x0 + 9, 8 + lift, 2, 1, shine);
      for (let i = 0; i < 24; i += 4) R(x0 - 1 + i, 17 + lift, 2, 1, gold); }
    // the flats between them
    for (const x0 of [55, 83]) { for (let i = 0; i < 3; i++) pipe(x0 + i * 3 - 0, 40 + Math.abs(i - 1) * -3 + 3, 73, 3); R(x0 - 1, 36, 11, 3, oak); R(x0 - 1, 36, 11, 1, gold); R(x0 + 3, 32, 3, 4, oak); R(x0 + 4, 31, 1, 1, shine); }
    // posts either side of each tower, fluted, with gilt caps
    for (const a of [32, 54, 60, 82, 90, 113]) { R(a, 20, 3, 54, oak); R(a, 20, 1, 54, '#8a5a34'); R(a + 2, 20, 1, 54, '#24120a'); R(a, 19, 3, 2, gold); R(a, 70, 3, 2, gold); }
    // the sill the pipes stand on
    R(32, 73, 84, 5, '#6a3e24'); R(32, 73, 84, 1, '#c89060'); R(32, 77, 84, 1, '#24120a'); for (let a = 36; a < 112; a += 5) R(a, 75, 2, 1, gold);
    // the lower case, with carved arched panels
    R(32, 78, 84, 42, oak); R(32, 78, 2, 42, '#8a5a34'); R(114, 78, 2, 42, '#24120a');
    for (const a of [35, 101]) { R(a, 81, 12, 34, '#24120a'); R(a + 1, 83, 10, 31, '#5a3420'); R(a + 3, 81, 6, 1, '#5a3420'); R(a + 2, 85, 8, 1, '#8a5a34'); R(a + 5, 88, 2, 20, gold); R(a + 3, 94, 6, 2, gold); R(a + 5, 88, 1, 20, shine); }
    // music stand and an open hymnal
    R(60, 79, 28, 12, '#2a160c'); R(60, 90, 28, 2, '#a8704a'); R(62, 80, 12, 10, '#f0e6c4'); R(74, 80, 12, 10, '#d8ceac'); R(74, 80, 1, 10, '#8a7a58'); for (let y = 82; y < 89; y += 3) { R(63, y, 10, 1, '#8a8068'); R(75, y, 10, 1, '#8a8068'); for (let a = 64; a < 84; a += 3) if (H2(a, y, 71) > .45) R(a, y - 1, 1, 2, '#2a241c'); }
    // stop knobs, ivory on dark cheeks
    for (const a of [49, 91]) { R(a, 88, 9, 18, '#2a160c'); R(a, 88, 9, 1, '#8a5a34'); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { R(a + 1 + c * 4, 90 + r * 4, 3, 3, '#e8e2cc'); R(a + 2 + c * 4, 91 + r * 4, 1, 1, r % 2 ? '#8a2a32' : '#3a3a40'); } }
    // two rows of keys
    for (const [y, x0, w] of [[93, 60, 28], [99, 58, 32]]) { R(x0 - 1, y - 1, w + 2, 6, '#1d100a'); R(x0, y, w, 4, '#ece8d8'); R(x0, y + 3, w, 1, '#a8a494'); for (let a = x0 + 1; a < x0 + w; a += 2) R(a, y, 1, 3, '#c8c4b4'); for (let a = x0 + 1, i = 0; a < x0 + w - 1; a += 3, i++) if (i % 4 !== 2) R(a, y, 2, 2, '#14121a'); }
    R(56, 104, 36, 3, '#8a5a34'); R(56, 104, 36, 1, '#c89060');
    // pedal board
    R(52, 108, 44, 12, '#1d100a'); for (let a = 54; a < 94; a += 4) { R(a, 110, 2, 9, '#b08a5a'); R(a, 110, 2, 1, '#d8b47a'); if (a % 12 < 8) R(a + 2, 110, 2, 5, '#2a1c14'); }
    // a candle on each cheek
    for (const a of [50, 96]) { R(a, 85, 3, 1, gold); R(a + 1, 81, 1, 4, '#e8e2cc'); R(a + 1, 80, 1, 1, '#ffd070'); } });
  pr(56, 113, 34, 10, 6, () => { R(56, 113, 34, 5, '#6a3a22'); R(56, 113, 34, 1, '#b07a4a'); R(57, 118, 3, 5, '#3a2010'); R(86, 118, 3, 5, '#3a2010'); R(62, 112, 12, 3, '#8a2a32'); });
  // ---- the altar, its candles, the pulpit and the lectern
  pr(194, 86, 60, 36, 10, () => { R(196, 100, 56, 20, '#6a4a2a'); R(196, 100, 56, 1, '#b08a5a'); R(194, 96, 60, 8, '#c8c4b4'); R(194, 96, 60, 1, '#e8e4d8'); R(212, 104, 24, 14, '#6a1a2a'); R(212, 116, 24, 2, '#d8b04a'); R(223, 106, 2, 9, '#d8b04a'); R(220, 108, 8, 2, '#d8b04a'); R(223, 82 + 4, 2, 12, '#d8b04a'); R(219, 89, 10, 2, '#f0d070'); R(202, 93, 8, 3, '#8a2a32'); R(236, 92, 8, 4, '#d8b04a'); });
  
  for (const a of [178, 266]) { pr(a, 92, 6, 30, 4, () => { R(a + 2, 100, 2, 20, '#b8943a'); R(a, 120, 6, 2, '#8a6a2a'); R(a, 100, 6, 2, '#d8b85a'); R(a + 1, 94, 1, 6, '#e8e2cc'); R(a + 3, 92, 1, 8, '#e8e2cc'); R(a + 5, 95, 1, 5, '#e8e2cc'); for (const [q, y] of [[1, 93], [3, 91], [5, 94]]) R(a + q, y, 1, 1, '#ffd070'); }); glow.push([a + 3, 91, 1, 2, '#ffe6b0']); lamp(a + 3, 98, 50, .28, '255,180,90'); }
  pr(116, 94, 32, 34, 10, () => { R(118, 104, 28, 22, '#5a3420'); R(116, 100, 32, 5, '#8a5a34'); R(116, 100, 32, 1, '#c89060'); for (const a of [121, 133]) { R(a, 108, 10, 15, '#3a2010'); R(a + 1, 109, 8, 13, '#6a3e24'); R(a + 4, 111, 2, 8, '#d8b04a'); } R(124, 96, 14, 5, '#e8e4d4'); R(130, 96, 1, 5, '#8a2a32'); }); 
  pr(300, 98, 18, 28, 7, () => { R(307, 108, 4, 16, '#6a4a2a'); R(302, 122, 14, 3, '#4a3018'); R(300, 100, 18, 9, '#8a5a34'); R(300, 100, 18, 1, '#c89060'); R(302, 99, 7, 7, '#e8e4d4'); R(309, 99, 7, 7, '#d8d4c4'); R(309, 99, 1, 9, '#8a2a32'); });
  // ---- the pews, facing the front. a few have been shoved about
  const pew = (X, Y, w) => pr(X, Y, w, 17, 8, () => { R(X, Y + 2, w, 5, '#8a5a34'); R(X, Y + 2, w, 1, '#c08a58'); R(X, Y + 5, w, 2, '#5a3820'); R(X, Y + 7, w, 8, '#6e4428'); R(X, Y + 7, w, 1, '#b07a4a'); for (let a = X + 4; a < X + w - 4; a += 2) if (H2(a, Y, 9) > .7) R(a, Y + 9 + (H2(a, Y, 10) * 4 | 0), 5, 1, '#5a3620'); R(X, Y + 14, w, 1, '#3a2010'); for (let a = X + 16; a < X + w - 14; a += 34) { R(a, Y + 8, 12, 4, '#3a2010'); if (H2(a, Y, 11) > .35) { const k = ['#8a2a32', '#2f4a7a', '#3a6a4a'][(a + Y) % 3]; R(a + 2, Y + 6, 4, 5, k); R(a + 2, Y + 6, 4, 1, lit(k, 1.5)); R(a + 7, Y + 7, 3, 4, '#8a2a32'); } } for (const a of [X, X + w - 5]) { R(a, Y, 5, 17, '#5a3620'); R(a, Y, 5, 1, '#c89060'); R(a, Y + 1, 1, 16, '#8a5a34'); R(a + 1, Y + 4, 3, 3, '#3a2010'); R(a + 2, Y + 5, 1, 1, '#d8b04a'); } });
  [166, 197, 228, 259, 290, 321].forEach((Y, i) => {
    if (i === 5) { pew(56, Y, 62); pew(134, Y + 4, 62); } else pew(56, Y, 140);
    if (i === 2) pew(252, Y, 44); else if (i === 3) { pew(252, Y - 2, 70); pew(340, Y + 3, 52); } else if (i === 4) pew(252, Y, 96); else pew(252, Y, 140);
    for (let a = 70; a < 380; a += 37) if (H2(a, i, 12) > .62 && (a < 180 || a > 262)) R(a, Y + 2, 6, 4, ['#8a2a32', '#3a4a6a', '#e8e4d4'][(a + i) % 3]); });
  // the roof came in here
  drag(300, 214, 344, 252); paper(286, 226, 70, 30, 18, 41); for (let i = 0; i < 70; i++) { const a = 298 + H2(i, 1, 13) * 54 | 0, b = 224 + H2(i, 2, 13) * 30 | 0; R(a, b, 1 + (i % 3), 1 + (i % 2), ['#5a5a62', '#8a8a84', '#3a3a40', '#6a4a30'][i % 4]); }
  pr(306, 222, 46, 24, 7, () => { for (let i = 0; i < 40; i++) { R(308 + i, 224 + (i * .4 | 0), 3, 6, '#5a3c24'); R(308 + i, 224 + (i * .4 | 0), 2, 1, '#9a6e44'); R(308 + i, 229 + (i * .4 | 0), 2, 1, '#2a1a0c'); } R(307, 223, 4, 8, '#c89a6a'); });
  site('pew', 'Under a pew', 92, 223, 'odds and ends'); R(84, 214, 14, 6, '#35516e'); R(84, 214, 14, 1, '#6a8ab0');
   R(358, 276, 18, 10, '#7a4a2a'); R(358, 276, 18, 1, '#b07a4a'); R(364, 274, 6, 2, '#3a2010'); R(362, 276, 2, 10, '#d8b85a'); R(370, 276, 2, 10, '#d8b85a');
  // ---- by the doors
  pr(36, 348, 18, 38, 8, () => { R(36, 348, 18, 38, '#5a3a22'); R(36, 348, 18, 2, '#b07a4a'); R(36, 350, 1, 36, '#8a5a34'); R(53, 350, 1, 36, '#2a160c'); for (let r = 0; r < 3; r++) { const y = 351 + r * 12; R(38, y, 14, 9, '#1d100a'); for (let i = 0; i < 6; i++) { if (H2(i, r, 77) > .82) continue; const h = 6 + (H2(i, r, 78) * 3 | 0), k = ['#8a2a32', '#2f4a7a', '#3a6a4a', '#a8842a'][(i + r) % 4]; R(39 + i * 2, y + 9 - h, 2, h, k); R(39 + i * 2, y + 9 - h, 1, h, lit(k, 1.4)); R(39 + i * 2, y + 11 - h, 2, 1, '#d8c890'); } R(37, y + 9, 16, 2, '#9a6e44'); } }); 
  kTable(104, 370, 56, () => { for (let i = 0; i < 4; i++) { const a = 108 + i * 13; R(a, 363, 10, 9, '#a8844e'); R(a, 363, 10, 1, '#d8b47a'); R(a + 3, 365, 4, 3, '#e8e2cc'); } }, '#7a5230'); site('food', 'Food drive table', 132, 390, 'food and water');
  pr(268, 366, 14, 22, 8, () => { R(270, 376, 10, 12, '#4a3020'); R(268, 368, 14, 10, '#8a5a34'); R(268, 368, 14, 1, '#d8a870'); R(272, 370, 6, 2, '#111'); R(273, 374, 4, 2, '#d8b04a'); }); site('poor', 'Collection box', 291, 382, 'odds and ends');
  counter(336, 372, 60, '#5a3a24', '#7a5230', () => { kBags(340, 360, 61); }); 
  kBoard(36, 138, 34, 16, '3:16', '#2a1a12', '#e8e4d4');
  // ---- a stand of votive candles where the little room was
  pr(358, 92, 44, 30, 6, () => { R(362, 104, 3, 18, '#3a3a40'); R(395, 104, 3, 18, '#3a3a40'); for (let r = 0; r < 2; r++) { const y = 100 + r * 10; R(358, y + 4, 44, 3, '#5a5a62'); R(358, y + 4, 44, 1, '#8a8a92');
      for (let i = 0; i < 7; i++) { const x = 361 + i * 6, on = H2(i, r, 55) > .45; R(x, y, 3, 4, '#a83a32'); R(x, y, 1, 4, '#d86a5a'); if (on) { R(x + 1, y - 3, 1, 3, '#ffd070'); glow.push([x + 1, y - 3, 1, 2, '#ffe6b0']); } } } });
  lamp(380, 104, 58, .4, '255,180,90');
  // ---- the doors
  cap(8, 392, 196, 8); cap(244, 392, 196, 8); R(204, 388, 40, 12, '#2a160c'); for (const a of [206, 225]) { R(a, 390, 17, 9, '#6a3a22'); R(a, 390, 17, 1, '#b07a4a'); R(a + 3, 392, 11, 1, '#3a2010'); R(a + 3, 396, 11, 1, '#3a2010'); } R(221, 394, 2, 2, '#d8b04a'); R(225, 394, 2, 2, '#d8b04a'); kMat(208, 370, 32, 13, '#4a3a2a'); lamp(224, 380, 58, .6, '255,214,150'); doors.push(['out', 208, 384, 32, 12]);
  lamp(73, 112, 60, .55, '255,180,90'); lantern(410, 360); lamp(412, 364, 54, .55, '255,190,100'); lamp(40, 372, 46, .5, '255,180,90');
  places.push(['Altar', 112, 82, 220, 62], ['Organ', 30, 82, 80, 76], ['Candles', 346, 82, 72, 58], ['Pews', 56, 160, 336, 182], ['Way out', 186, 354, 76, 40]);
  return done(); } };
