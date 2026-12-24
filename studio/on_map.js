// Scenes the ordinary recording can't stage (a room, a fish on the line, a hand of cards), drawn ON the Oakhaven map.
// Rule (Sam, Day 48): a scene built by hand must look exactly like the map. So nothing here has its own canvas, its own scale or its own light:
// every pixel goes through the game's own f / P() / drawSprite() in world coordinates, and the game lights it, tints it and films it like everything else.
//   ONMAP.room({ from, to, poi, draw(R, t), actors(t) })   the roof comes off a real building (not the laundromat: that has a room of its own, filmed with 'in' camera keys): R is its box on the map
//   ONMAP.cast({ from, to, actors(t) })                    people placed by hand on the open map (sitting at the card table, kneeling at a grave)
//   ONMAP.fish({ from, to, who, spot, hook, land })        someone fishes off a real pier with the game's own rod, line and bobber
//   ONMAP.light({ from, to, at: [x, y, r, a, 'r,g,b'] })   a lamp, a lantern, a muzzle flash
// An actor: { name | look, x, y, face: 'n'|'s'|'e'|'w', walk: true, lying: true, sit: true }
window.ONMAP = (() => {
  const R0 = [], C0 = [], L0 = [], F0 = [], on = (q, t) => t >= q.from && t < q.to;
  const draw1 = (a, t) => { const L = a.look || bareLook(byName[a.name].look), w = a.face === 'w', v = w ? 'e' : a.face || 's', p = a.walk ? ((t * 7 | 0) % 2 ? 'w0' : 'w1') : 'stand', x = Math.round(a.x), y = Math.round(a.y);
    if (a.lying) return drawSprite(sprite(L, 'stand'), x, y, a.flip, 1, 1, true);
    P(f, x - 3, y, 'rgba(0,0,0,.3)', 7, 1);
    if (a.sit) { const im = sprite(L, 'stand:' + v); f.save(); f.translate(x, y); if (w) f.scale(-1, 1); f.drawImage(im, 0, 0, GW, 10, -5, -9, GW, 10); f.restore(); return; }
    drawSprite(sprite(L, p + ':' + v), x, y, w); };
  const cast = (list, t) => list.slice().sort((p, q) => p.y - q.y).forEach(a => a.draw ? a.draw(t) : draw1(a, t));
  const inside = drawInterior; drawInterior = (iv, dark) => { inside(iv, dark); if (!EPI.on) return; for (const q of R0) if (on(q, EPI.t)) { const [x, y, w, h] = POIS[q.poi].box, R = { x, y, w, h };
    for (let b = 0; b < h; b += 2) for (let a = 0; a < w; a += 2) P(f, x + a, y + b, ((a + b) >> 1) % 2 ? '#6e6352' : '#645a4a', 2, 2);      // the same worn floor the laundromat has
    P(f, x, y, '#4a443c', w, 5); P(f, x, y, '#6a6256', w, 1); P(f, x, y, '#2a2622', 1, h); P(f, x + w - 1, y, '#2a2622', 1, h); const d = POIS[q.poi].door[0]; P(f, x, y + h - 2, '#2a2622', d - x - 5, 2); P(f, d + 5, y + h - 2, '#2a2622', x + w - d - 5, 2); P(f, d - 4, y + h - 1, '#5a4a3a', 9, 1);
    if (q.draw) q.draw(R, EPI.t); cast(q.actors(EPI.t), EPI.t); } };
  const fishing = drawFish; const scav = drawCards;
  const late = iv => { for (const q of C0) if (on(q, EPI.t)) cast(q.actors(EPI.t), EPI.t);
    for (const q of F0) if (on(q, EPI.t)) { const s = FISH_SPOTS.find(z => z.id === q.spot), t = EPI.t, e = { x: s.stand[0], y: s.stand[1] }; draw1({ name: q.who, x: e.x, y: e.y, face: q.land && t > q.land + .5 ? 's' : s.flip ? 'w' : Math.abs(s.bob[0] - e.x) > Math.abs(s.bob[1] - e.y) ? 'e' : 'n' }, t); if (q.land && t > q.land) { if (q.after) q.after(t, s); continue; }
      const keep = { ...FISH }, pe = PLAY.e; Object.assign(FISH, { on: true, s, phase: t < q.hook ? 'wait' : 'reel', prog: q.land ? clamp((t - q.hook) / (q.land - q.hook), 0, 1) : .2, tension: .7, surge: Math.sin(t * 3) > 0 ? 1 : 0, nibble: t > q.hook - .8 ? 12 : 0 }); PLAY.e = e; fishing(iv); PLAY.e = pe; for (const k of Object.keys(FISH)) if (!(k in keep)) delete FISH[k]; Object.assign(FISH, keep); } };
  return { room: q => R0.push(q), cast: q => C0.push(q), light: q => L0.push(q), fish: q => F0.push(q), late, lights: () => EPI.on ? L0.filter(q => on(q, EPI.t)).map(q => typeof q.at === 'function' ? q.at(EPI.t) : q.at) : [] };
})();
{ const smoke = dropSmoke; dropSmoke = iv => { if (EPI.on) ONMAP.late(iv); smoke(iv); };          // drawn with the people, before the game's lighting
  const lit = collectLights; collectLights = iv => { const o = lit(iv); for (const q of ONMAP.lights()) o.push([...q, false]); return o; }; }
