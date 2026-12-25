  // ---- floors and walls to choose from. Any design goes with any colour:
  //   floor('hex', 'mint', x, y, w, h)     or anywhere tile and gapV take two colours: tile(x, y, w, h, 'hex', 'mint'), gapV(x, w, y, 'hex', 'mint')
  //   wall('brick', 'rust', 'steel', 'slate')     goes where face and hwall take their paint: hwall(y, segs, wall('brick', 'rust')). The last two are what's under the rail
  // Look at them all: build.py _floors --look and build.py _walls --look
  const rgb = k => [1, 3, 5].map(q => parseInt(k.slice(q, q + 2), 16)), mul = (k, a) => [k[0] * a, k[1] * a, k[2] * a], mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mod = (a, b) => ((a % b) + b) % b;
  // each colour set: the main one, its partner, and the one for lines and small details
  const COLOURS = Object.fromEntries(Object.entries({
    bone: '#c9c3b0 #b5ad98 #8f8671', sand: '#c4ab7e #ad9367 #83693f', oak: '#a47a4c #8f673c #61432a', walnut: '#6e4c33 #5c3e29 #38251a', ash: '#a89d8c #948978 #6a6053', cherry: '#8a4a36 #763c2b #4b231a',
    grey: '#a3a8a6 #8f9593 #6a706f', slate: '#6d767c #5c656b #3d454a', charcoal: '#4b4e52 #3f4246 #26282b', white: '#d6d8d2 #c2c6c0 #979d99', steel: '#8b979e #76838b #505b63', ink: '#36404f #2b3442 #181e29',
    rust: '#a3593b #8c4a30 #5b2f20', wine: '#7a3340 #672a36 #401922', rose: '#c08d8c #a97675 #7a5150', coral: '#c9785c #b0644a #7a4231', mustard: '#c09a3e #a78433 #6f5620', olive: '#7f8150 #6c6e43 #46482b',
    moss: '#5e7350 #4f6243 #333f2b', mint: '#9dbfa9 #87aa94 #5e7e6b', jade: '#4f8a78 #427565 #294a40', teal: '#3f7c80 #34696d #1f4346', sky: '#8fb0c4 #7a9bb0 #52707f', denim: '#4c6a92 #3f597c #28394f', plum: '#6b4c74 #5a3f62 #38273d', lilac: '#a598b8 #9083a3 #645a74',
    domino: '#d3d1c6 #2c2e31 #8b8b86', diner: '#b8433a #d8d1bf #6e2822', racing: '#2f5a43 #d3c9a4 #1b3427', seaside: '#4f86a0 #d9d6c6 #2e5264', harvest: '#c98a3c #7a4a2c #4a2d1b', arcade: '#2c2a4a #d0558a #48c0c8', cinema: '#6e2233 #c9973e #2f1018', hotel: '#3a4a5e #b99a5a #1f2a38', nursery: '#e0cf9a #a5c4c0 #c98f86', toxic: '#8a9a3e #59652b #33391c' }).map(([k, v]) => [k, v.split(' ').map(rgb)]));
  const cset = k => { const C = COLOURS[k]; if (!C) throw new Error('no colour called ' + k); return C; };
  // floors: what colour is the pixel x, y into the room (X, Y on the floor). Then how it breaks: a number is the size of a tile, 0 boards, -2 one piece (it only cracks), -1 soft (it wears thin)
  const FLOORS = {
    check:       [10, (x, y, X, Y, a, b, c) => x % 10 === 0 || y % 10 === 0 ? mul((x / 10 + (y / 10 | 0) | 0) % 2 ? a : b, .84) : ((x / 10 | 0) + (y / 10 | 0)) % 2 ? a : b],
    bigcheck:    [16, (x, y, X, Y, a, b, c) => { const k = ((x >> 4) + (y >> 4)) % 2 ? a : b; return x % 16 === 0 || y % 16 === 0 ? mul(k, .82) : x % 16 === 1 || y % 16 === 1 ? mul(k, 1.08) : k; }],
    square:      [8, (x, y, X, Y, a, b, c) => x % 8 === 0 || y % 8 === 0 ? c : H2(x >> 3, y >> 3, 201) > .7 ? b : a],
    slab:        [20, (x, y, X, Y, a, b, c) => x % 20 === 0 || y % 20 === 0 ? c : x % 20 === 1 || y % 20 === 1 ? mul(a, 1.1) : mix3(a, b, H2(x / 20 | 0, y / 20 | 0, 202))],
    offset:      [12, (x, y, X, Y, a, b, c) => { const r = y / 6 | 0, q = x + (r % 2 ? 6 : 0); return y % 6 === 0 || q % 12 === 0 ? c : mix3(a, b, H2(q / 12 | 0, r, 203)); }],
    diamond:     [12, (x, y, X, Y, a, b, c) => { const u = x + y, v = x - y + 960; return u % 12 === 0 || v % 12 === 0 ? c : ((u / 12 | 0) + (v / 12 | 0)) % 2 ? a : b; }],
    octagon:     [12, (x, y, X, Y, a, b, c) => { const u = mod(x, 12) - 6, v = mod(y, 12) - 6, d = 6 - Math.abs(u) + 6 - Math.abs(v); return d < 4 ? b : d === 4 || Math.abs(u) === 6 || Math.abs(v) === 6 ? c : a; }],
    hex:         [10, (x, y, X, Y, a, b, c) => { let d1 = 99, d2 = 99, id = 0; const r0 = Math.floor(y / 8); for (let r = r0 - 1; r <= r0 + 1; r++) for (let q = Math.floor(x / 10) - 1; q <= Math.floor(x / 10) + 1; q++) { const d = Math.hypot(x - (q * 10 + (mod(r, 2) ? 9.5 : 4.5)), (y - (r * 8 + 4)) * 1.08); if (d < d1) { d2 = d1; d1 = d; id = H2(q + 50, r + 50, 204); } else if (d < d2) d2 = d; } return d2 - d1 < 1.15 ? c : id > .8 ? b : id < .12 ? mul(a, 1.1) : a; }],
    penny:       [0.5, (x, y, X, Y, a, b, c) => { const r = y >> 2, q = x + (r % 2 ? 2 : 0), u = q % 4, v = y % 4; return u === 3 || v === 3 ? c : u === 1 && v === 0 ? mul(H2(q >> 2, r, 205) > .85 ? b : a, 1.12) : H2(q >> 2, r, 205) > .85 ? b : a; }],
    mosaic:      [4, (x, y, X, Y, a, b, c) => x % 4 === 0 || y % 4 === 0 ? c : H2(x >> 2, y >> 2, 206) > .66 ? b : H2(x >> 2, y >> 2, 207) > .88 ? mul(a, 1.14) : a],
    star:        [16, (x, y, X, Y, a, b, c) => { const u = Math.abs(mod(x, 16) - 8), v = Math.abs(mod(y, 16) - 8), s = Math.max(u, v), d = u + v; return x % 16 === 0 || y % 16 === 0 ? mul(a, .85) : d < 5 ? b : s < 5 && d < 8 && (u === v || u === 0 || v === 0) ? c : d === 7 ? c : a; }],
    terrazzo:    [-2, (x, y, X, Y, a, b, c) => { const n = H2(X >> 1, Y, 208), m = H2(X, Y >> 1, 209); return x % 48 === 0 || y % 48 === 0 ? mul(a, .8) : n > .93 ? c : m > .92 ? b : m < .05 ? mul(a, 1.16) : a; }],
    marble:      [24, (x, y, X, Y, a, b, c) => { const t = H2(x / 24 | 0, y / 24 | 0, 210), v = Math.sin((X * .22 + Y * .16) + Math.sin(Y * .13 + t * 9) * 2.6 + t * 20); return x % 24 === 0 || y % 24 === 0 ? c : v > .965 ? mix3(a, c, .55) : v > .86 ? mix3(a, b, .8) : a; }],
    concrete:    [-2, (x, y, X, Y, a, b, c) => { const n = H2(X >> 2, Y >> 2, 211) * .5 + H2(X >> 3, Y >> 3, 212) * .5; return x % 56 === 0 || y % 56 === 0 ? c : x % 56 === 1 || y % 56 === 1 ? mul(a, 1.08) : mix3(a, b, Math.floor(n * 4) / 3); }],
    asphalt:     [-2, (x, y, X, Y, a, b, c) => { const n = H2(X, Y, 213); return n > .9 ? mul(b, 1.25) : n < .16 ? c : mix3(a, b, .7); }],
    lino:        [28, (x, y, X, Y, a, b, c) => { const n = H2(X >> 2, Y, 214) + H2(X, Y >> 2, 215); return x % 28 === 0 || y % 28 === 0 ? mul(a, .86) : n > 1.62 ? b : n < .3 ? mul(a, 1.08) : a; }],
    flagstone:   [-2, (x, y, X, Y, a, b, c) => { let d1 = 99, d2 = 99, id = 0; const gx = Math.floor(X / 15), gy = Math.floor(Y / 13); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = (gx + i + .15 + H2(gx + i, gy + j, 216) * .7) * 15, q = (gy + j + .15 + H2(gx + i, gy + j, 217) * .7) * 13, d = Math.max(Math.abs(X - p), Math.abs(Y - q) * 1.1) * .6 + Math.hypot(X - p, Y - q) * .4; if (d < d1) { d2 = d1; d1 = d; id = H2(gx + i, gy + j, 218); } else if (d < d2) d2 = d; } return d2 - d1 < 1.3 ? c : mix3(a, b, id); }],
    cobble:      [-2, (x, y, X, Y, a, b, c) => { const r = Y / 6 | 0, q = X + (r % 2 ? 4 : 0), u = q % 8, v = Y % 6, t = H2(q >> 3, r, 219); return u === 0 || v === 0 || (u === 1 || u === 7) && (v === 1 || v === 5) ? c : v === 1 ? mul(mix3(a, b, t), 1.15) : mix3(a, b, t); }],
    planks:      [0, (x, y, X, Y, a, b, c) => { const r = Y / 6 | 0, o = H2(r, 1, 220) * 40 | 0, q = X + o, t = H2(q / 40 | 0, r, 221); return Y % 6 === 5 || q % 40 === 0 ? c : H2(q >> 3, Y, 222) > .82 ? mul(mix3(a, b, t), .92) : mix3(a, b, t); }],
    parquet:     [0, (x, y, X, Y, a, b, c) => { const f = ((x >> 4) + (y >> 4)) % 2, u = f ? y % 16 : x % 16, v = f ? x % 16 : y % 16; return v === 15 || u % 4 === 3 ? mul(c, 1.15) : mix3(a, b, H2((x >> 4) * 4 + (u >> 2), y >> 4, 223)); }],
    herringbone: [0, (x, y, X, Y, a, b, c) => { const g = mod(x >> 2, 8), k = mod(y >> 2, 8), t = mod(g + k, 8), across = t < 4, L = across ? y >> 2 : x >> 2, e = across ? y % 4 === 3 : x % 4 === 3, cut = across ? t === 0 && x % 4 === 0 : t === 4 && y % 4 === 0; return e || cut ? c : across ? mix3(a, b, H2(L, (x >> 2) - t >> 2, 224) * .5) : mix3(a, b, .5 + H2(L, (y >> 2) - t >> 2, 225) * .5); }],
    basket:      [0, (x, y, X, Y, a, b, c) => { const f = ((x / 9 | 0) + (y / 9 | 0)) % 2, u = f ? y % 9 : x % 9, v = f ? x % 9 : y % 9; return u % 3 === 2 || v === 8 ? c : f ? a : b; }],
    carpet:      [-1, (x, y, X, Y, a, b, c) => { const n = H2(X, Y, 226); return n > .78 ? b : n < .14 ? mul(a, 1.12) : a; }],
    carpettile:  [-1, (x, y, X, Y, a, b, c) => { const f = ((x / 14 | 0) + (y / 14 | 0)) % 2, u = f ? y : x; return mix3(f ? a : b, c, u % 3 === 0 ? .3 : H2(X, Y, 227) > .85 ? .15 : 0); }],
    stripe:      [-1, (x, y, X, Y, a, b, c) => { const u = x % 18; return u === 0 || u === 9 ? c : H2(X, Y, 228) > .82 ? mul(u < 9 ? a : b, .92) : u < 9 ? a : b; }],
    plaid:       [-1, (x, y, X, Y, a, b, c) => { const p = x % 20 < 7, q = y % 20 < 7, w = x % 20 === 13 || y % 20 === 13; return w ? c : p && q ? b : p || q ? mix3(a, b, (X + Y) % 2 ? .75 : .3) : a; }],
    damask:      [-1, (x, y, X, Y, a, b, c) => { const r = y / 18 | 0, u = Math.abs(mod(x + (r % 2 ? 9 : 0), 18) - 9), v = Math.abs(mod(y, 18) - 9), d = u + v; return d < 2 ? c : d < 5 && (u === 0 || v === 0 || u === v) ? b : d === 6 || d === 7 && u % 2 === 0 ? b : u > 6 && v > 6 ? mul(a, .85) : H2(X, Y, 229) > .9 ? mul(a, .92) : a; }],
    confetti:    [-1, (x, y, X, Y, a, b, c) => { const g = X >> 3, k = Y >> 3, q = H2(g, k, 230), u = X % 8, v = Y % 8; if (q > .45 && (q > .8 ? u === v && u > 1 && u < 6 : q > .62 ? v === 3 && u > 1 && u < 6 : Math.hypot(u - 3, v - 3) < 1.6)) return H2(g, k, 231) > .5 ? b : c; return H2(X, Y, 232) > .9 ? mul(a, 1.15) : a; }],
    turf:        [-1, (x, y, X, Y, a, b, c) => { const n = H2(X, Y >> 1, 233); return n > .7 ? b : n < .16 ? mul(a, 1.2) : n < .22 ? c : a; }],
    plate:       [-2, (x, y, X, Y, a, b, c) => { const u = mod(X + (Y / 4 | 0) % 2 * 4, 8), v = Y % 4; return x % 40 === 0 || y % 40 === 0 ? c : v === 1 && u > 1 && u < 5 || v === 2 && u > 0 && u < 4 ? mul(a, v === 1 ? 1.24 : .98) : v === 3 && u > 0 && u < 4 ? mul(b, .86) : b; }],
    grate:       [-2, (x, y, X, Y, a, b, c) => x % 4 === 0 ? a : y % 12 === 0 ? b : mul(c, .5)],
    rubber:      [-1, (x, y, X, Y, a, b, c) => { const u = x % 6, v = y % 6; return u > 1 && u < 4 && v > 1 && v < 4 ? (u === 2 && v === 2 ? mul(a, 1.25) : a) : u === 4 && v > 1 && v < 5 || v === 4 && u > 1 && u < 5 ? c : b; }],
    dirt:        [-1, (x, y, X, Y, a, b, c) => { const n = H2(X >> 1, Y >> 1, 234), m = H2(X, Y, 235); return m > .97 ? mul(a, 1.3) : n > .72 ? b : n < .12 ? c : m > .8 ? mul(a, .92) : a; }] };
  const paintPx = (X0, Y0, w, h, f) => { X0 |= 0; Y0 |= 0; w |= 0; h |= 0; const I = x0.createImageData(w, h), d = I.data; for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const k = f(X, y), p = (y * w + X) * 4; d[p] = k[0]; d[p + 1] = k[1]; d[p + 2] = k[2]; d[p + 3] = 255; } x0.putImageData(I, X0, Y0); };
  function floor(design, colour, X0, Y0, w, h) {
    const F = FLOORS[design], [a, b, c] = cset(colour); if (!F) throw new Error('no floor called ' + design); const [s, f] = F, grain = s === -1 || design === 'terrazzo' || design === 'asphalt';
    paintPx(X0, Y0, w, h, (x, y) => { const X = X0 + x, Y = Y0 + y, k = f(x, y, X, Y, a, b, c); return !grain && H2(X, Y, 10) > .955 ? mul(k, .86) : k; }); floors.push([X0, Y0, w, h, s < 1 && s > 0 ? -2 : s]); mark(X0, Y0, w, h, 1);
    if (s === -1) for (let y = Math.max(0, Y0); y < Math.min(MH, Y0 + h); y++) for (let X = Math.max(0, X0); X < Math.min(MW, X0 + w); X++) SOFT[y * MW + X] = 1;
  }
  // walls, above the rail: x along the wall, y down it
  const WALLS = {
    paint:      (x, y, X, Y, a, b, c) => H2(X, Y, 13) > .96 ? mul(a, .84) : a,
    stripe:     (x, y, X, Y, a, b, c) => { const u = x % 8; return u < 3 ? b : u === 3 || u === 7 ? mul(a, .93) : a; },
    pinstripe:  (x, y, X, Y, a, b, c) => x % 5 === 0 ? c : H2(X, Y, 13) > .96 ? mul(a, .88) : a,
    damask:     (x, y, X, Y, a, b, c) => { const r = y / 8 | 0, u = Math.abs(mod(x + (r % 2 ? 5 : 0), 10) - 5), v = Math.abs(mod(y, 8) - 4), d = u + v; return d < 2 ? c : d === 3 || d === 4 && u !== v ? b : a; },
    floral:     (x, y, X, Y, a, b, c) => { const g = x / 9 | 0, k = (y + (g % 2) * 5) / 10 | 0, u = x % 9 - 3, v = (y + (g % 2) * 5) % 10 - 3; return u === 0 && v === 0 ? mul(a, 1.25) : Math.abs(u) + Math.abs(v) === 1 ? c : u === 2 && v === 2 || u === 1 && v === 3 || u === 3 && v === 3 ? b : a; },
    dots:       (x, y, X, Y, a, b, c) => { const r = y / 4 | 0; return mod(x + (r % 2 ? 3 : 0), 6) < 2 && y % 4 < 2 ? b : a; },
    plaid:      (x, y, X, Y, a, b, c) => { const p = x % 10 < 3, q = y % 10 < 3; return x % 10 === 6 || y % 10 === 6 ? c : p && q ? b : p || q ? mix3(a, b, .45) : a; },
    diamond:    (x, y, X, Y, a, b, c) => { const u = (x + y) % 8, v = mod(x - y, 8); return u === 0 || v === 0 ? c : u < 5 && v < 5 && u > 2 && v > 2 ? b : a; },
    subway:     (x, y, X, Y, a, b, c) => { const r = y / 4 | 0, q = x + (r % 2 ? 4 : 0); return y % 4 === 3 || q % 8 === 7 ? c : y % 4 === 0 ? mul(a, 1.1) : H2(q >> 3, r, 240) > .8 ? b : a; },
    tile:       (x, y, X, Y, a, b, c) => x % 6 === 5 || y % 6 === 5 ? c : (x % 6 === 0 || y % 6 === 0) ? mul(a, 1.1) : H2(x / 6 | 0, y / 6 | 0, 241) > .84 ? b : a,
    mosaic:     (x, y, X, Y, a, b, c) => x % 3 === 2 || y % 3 === 2 ? c : H2(x / 3 | 0, y / 3 | 0, 242) > .6 ? b : a,
    brick:      (x, y, X, Y, a, b, c) => { const r = y / 4 | 0, q = x + (r % 2 ? 5 : 0), t = H2(q / 10 | 0, r, 243); return y % 4 === 3 || q % 10 === 9 ? mix3(c, [150, 142, 128], .45) : y % 4 === 0 ? mul(mix3(a, b, t), 1.12) : t > .9 ? mul(b, .8) : mix3(a, b, t); },
    block:      (x, y, X, Y, a, b, c) => { const r = y / 7 | 0, q = x + (r % 2 ? 9 : 0); return y % 7 === 6 || q % 18 === 17 ? c : y % 7 === 0 || q % 18 === 0 ? mul(a, 1.1) : H2(X, Y, 244) > .88 ? b : a; },
    stone:      (x, y, X, Y, a, b, c) => { const r = y / 6 | 0, o = H2(r, 3, 245) * 12 | 0, q = x + o, w = 9 + (r % 2) * 4, t = H2(q / w | 0, r, 246); return y % 6 === 5 || q % w === 0 ? c : y % 6 === 0 ? mul(mix3(a, b, t), 1.14) : mix3(a, b, t); },
    concrete:   (x, y, X, Y, a, b, c) => x % 34 === 0 ? c : (x % 34 === 5 || x % 34 === 29) && (y === 3 || y === 10) ? c : mix3(a, b, Math.floor((H2(X >> 2, Y >> 1, 247) * .6 + H2(X >> 3, Y >> 2, 248) * .4) * 4) / 3),
    plaster:    (x, y, X, Y, a, b, c) => { const n = H2(X >> 2, Y, 249) + H2(X, Y >> 2, 250); return n > 1.5 ? mul(a, 1.09) : n < .5 ? b : a; },
    panel:      (x, y, X, Y, a, b, c) => { const u = x % 7; return u === 0 ? c : u === 1 ? mul(a, 1.12) : H2(x / 7 | 0, 5, 251) > .5 ? (H2(X, Y >> 2, 252) > .8 ? b : a) : (H2(X, Y >> 2, 252) > .8 ? mul(b, .9) : b); },
    shiplap:    (x, y, X, Y, a, b, c) => y % 5 === 4 ? c : y % 5 === 0 ? mul(a, 1.1) : H2(X >> 3, y / 5 | 0, 253) > .85 ? b : a,
    log:        (x, y, X, Y, a, b, c) => mul([a, mul(a, 1.12), a, b, c][y % 5], H2(X >> 2, Y, 254) > .85 ? .9 : 1),
    corrugated: (x, y, X, Y, a, b, c) => [mul(a, 1.2), a, b, c, b][x % 5],
    metal:      (x, y, X, Y, a, b, c) => { const u = x % 24; return u === 0 ? c : u === 1 ? mul(a, 1.18) : (u === 3 || u === 21) && y % 5 === 2 ? mul(c, .9) : H2(X >> 3, Y, 255) > .8 ? b : a; },
    padded:     (x, y, X, Y, a, b, c) => { const u = mod(x + y, 10), v = mod(x - y, 10); return u === 0 && v === 0 ? mul(a, 1.3) : u === 0 || v === 0 ? c : u < 4 && v > 5 ? mul(a, 1.1) : a; },
    glassblock: (x, y, X, Y, a, b, c) => { const u = x % 7, v = y % 7; return u === 6 || v === 6 ? c : u + v < 3 ? mul(a, 1.25) : u === 5 || v === 5 ? b : (u + v) % 4 === 0 ? mul(a, 1.08) : a; } };
  // and under it: the last 8 px
  const LOWERS = {
    boards:   (x, y, X, Y, a, b, c) => x % 9 === 0 ? c : H2(X, Y, 13) > .93 ? mul(a, 1.12) : a,
    wainscot: (x, y, X, Y, a, b, c) => { const u = x % 14; return u === 0 ? c : y < 1 ? mul(a, 1.18) : u > 2 && u < 12 && y > 1 && y < 7 ? (u === 3 || y === 2 ? c : u === 11 || y === 6 ? mul(a, 1.15) : b) : a; },
    beadboard: (x, y, X, Y, a, b, c) => [a, mul(a, 1.1), c][x % 3],
    tile:     (x, y, X, Y, a, b, c) => x % 5 === 4 || y % 4 === 3 ? c : y % 4 === 0 ? mul(a, 1.12) : a,
    brick:    (x, y, X, Y, a, b, c) => { const r = y >> 2, q = x + (r % 2 ? 4 : 0); return y % 4 === 3 || q % 8 === 7 ? c : mix3(a, b, H2(q >> 3, r, 256)); },
    stone:    (x, y, X, Y, a, b, c) => (x + (y > 3 ? 6 : 0)) % 12 === 0 || y === 3 ? c : H2((x + (y > 3 ? 6 : 0)) / 12 | 0, y > 3 ? 1 : 0, 257) > .5 ? b : a,
    steel:    (x, y, X, Y, a, b, c) => x % 30 === 0 ? c : y === 0 ? mul(a, 1.3) : y === 1 ? mul(a, 1.12) : (X + Y) % 9 === 0 ? mul(a, 1.08) : a,
    band:     (x, y, X, Y, a, b, c) => y < 2 ? c : H2(X, Y, 13) > .95 ? mul(a, .88) : a,
    hazard:   (x, y, X, Y, a, b, c) => y < 1 || y > 6 ? c : mod(x + y, 8) < 4 ? [201, 158, 46] : [36, 34, 32],
    skirting: null };      // nothing under the rail but a skirting board: the wall runs down to the floor
  const wall = (design, colour, lower = 'skirting', lowerColour = 'walnut') => { if (!WALLS[design]) throw new Error('no wall called ' + design); if (!(lower in LOWERS)) throw new Error('no lower wall called ' + lower); return { how: /subway|tile|mosaic|glass/.test(design) ? 'tiles' : /corrugated|metal/.test(design) ? 'rust' : /brick|block|stone|concrete|panel|shiplap|log|padded/.test(design) ? 'damp' : 'peel', up: WALLS[design], C: cset(colour), low: LOWERS[lower], L: cset(lowerColour) }; };
  function faceOf(X0, Y0, w, h, k) {
    const [a, b, c] = k.C, [d, e, f] = k.L, r = k.low ? h - 8 : h - 2; paintPx(X0, Y0, w, h, (x, y) => { const X = X0 + x, Y = Y0 + y; return y < r ? k.up(x, y, X, Y, a, b, c) : k.low ? k.low(x, y - r, X, Y, d, e, f) : y === r ? mul(d, 1.2) : e; });
    R(X0, Y0, w, 1, '#d8c890'); R(X0, Y0 + 1, w, 1, 'rgba(0,0,0,.3)'); if (k.low) { R(X0, Y0 + r - 1, w, 1, `rgb(${mul(d, 1.35).map(q => Math.min(255, q | 0)).join()})`); R(X0, Y0 + r, w, 1, 'rgba(0,0,0,.25)'); } R(X0, Y0 + h - 1, w, 1, '#2a1c12'); R(X0, Y0 + h, w, 2, 'rgba(0,0,0,.28)'); R(X0, Y0 + h + 2, w, 2, 'rgba(0,0,0,.13)'); box(X0, Y0, w, h - 2);
    faces.push([X0, Y0, w, h, k.how]); mark(X0, Y0, w, h, 2);
  }
